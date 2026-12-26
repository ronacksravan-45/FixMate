import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { ROLES } from '../config.js';
import { safeJsonParse } from '../utils/bookingId.js';
import { updateBookingStatusSchema } from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.js';
import { uploadDocuments, uploadImages } from '../middleware/upload.js';

const router = Router();
router.use(requireAuth, requireRole(ROLES.TECHNICIAN));

async function getTechProfile(userId: string) {
  const tech = await prisma.technicianProfile.findUnique({
    where: { userId },
    include: {
      user: {
        select: { id: true, name: true, email: true, phone: true, avatarUrl: true },
      },
      categories: { include: { category: true } },
      availability: { orderBy: { dayOfWeek: 'asc' } },
    },
  });
  if (!tech) throw new ApiError(404, 'Technician profile not found.');
  return tech;
}

// GET /api/tech-portal/dashboard
router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const tech = await getTechProfile(req.user!.id);

    const bookings = await prisma.booking.findMany({
      where: { technicianId: tech.id },
      include: {
        service: { select: { name: true, basePrice: true } },
        category: { select: { name: true, icon: true } },
        customer: { select: { name: true, phone: true } },
        payment: true,
        review: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const reviews = await prisma.review.findMany({
      where: { technicianId: tech.id, isVisible: true },
      include: {
        customer: { select: { name: true, preferredCity: true } },
        booking: { select: { bookingCode: true, service: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const incoming = bookings.filter((b) =>
      ['Pending', 'Confirmed', 'Technician Assigned'].includes(b.status)
    );
    const active = bookings.filter((b) =>
      ['On The Way', 'Service Started'].includes(b.status)
    );
    const completed = bookings.filter((b) => b.status === 'Completed');
    const cancelled = bookings.filter((b) => b.status === 'Cancelled');
    const totalEarnings = completed.reduce((acc, b) => acc + b.serviceCharge, 0);

    res.json({
      profile: {
        id: tech.id,
        name: tech.user.name,
        email: tech.user.email,
        phone: tech.user.phone,
        avatarUrl: tech.user.avatarUrl,
        specialization: tech.specialization,
        experienceYears: tech.experienceYears,
        bio: tech.bio,
        startingPrice: tech.startingPrice,
        serviceLocations: safeJsonParse<string[]>(tech.serviceLocations, []),
        isAvailable: tech.isAvailable,
        approvalStatus: tech.approvalStatus,
        rejectionReason: tech.rejectionReason,
        isDemo: tech.isDemo,
        idProofUrl: tech.idProofUrl,
        certificateUrl: tech.certificateUrl,
        ratingAvg: Number(tech.ratingAvg.toFixed(1)),
        reviewCount: tech.reviewCount,
        completedJobs: tech.completedJobs,
        categories: tech.categories.map((c) => c.category),
        availability: tech.availability,
      },
      stats: {
        incomingCount: incoming.length,
        activeCount: active.length,
        completedCount: completed.length,
        cancelledCount: cancelled.length,
        totalEarnings,
      },
      bookings: bookings.map((b) => ({
        ...b,
        problemImages: safeJsonParse<string[]>(b.problemImagesJson, []),
        statusHistory: safeJsonParse<any[]>(b.statusHistoryJson, []),
      })),
      reviews,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tech-portal/profile
router.put('/profile', async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(80).optional(),
      phone: z.string().trim().min(10).max(16).optional(),
      specialization: z.string().trim().min(3).max(120).optional(),
      experienceYears: z.coerce.number().int().min(0).max(50).optional(),
      bio: z.string().trim().min(10).max(1000).optional(),
      startingPrice: z.coerce.number().int().min(99).max(50000).optional(),
      serviceLocations: z.array(z.string().min(1)).min(1).optional(),
      isAvailable: z.boolean().optional(),
      categoryIds: z.array(z.string().min(1)).min(1).optional(),
    });
    const data = schema.parse(req.body);
    const tech = await getTechProfile(req.user!.id);

    if (data.name || data.phone) {
      await prisma.user.update({
        where: { id: req.user!.id },
        data: {
          ...(data.name ? { name: data.name } : {}),
          ...(data.phone ? { phone: data.phone } : {}),
        },
      });
    }

    await prisma.technicianProfile.update({
      where: { id: tech.id },
      data: {
        ...(data.specialization !== undefined ? { specialization: data.specialization } : {}),
        ...(data.experienceYears !== undefined ? { experienceYears: data.experienceYears } : {}),
        ...(data.bio !== undefined ? { bio: data.bio } : {}),
        ...(data.startingPrice !== undefined ? { startingPrice: data.startingPrice } : {}),
        ...(data.serviceLocations !== undefined
          ? { serviceLocations: JSON.stringify(data.serviceLocations) }
          : {}),
        ...(data.isAvailable !== undefined ? { isAvailable: data.isAvailable } : {}),
      },
    });

    if (data.categoryIds) {
      await prisma.technicianCategory.deleteMany({ where: { technicianId: tech.id } });
      await prisma.technicianCategory.createMany({
        data: data.categoryIds.map((categoryId) => ({
          technicianId: tech.id,
          categoryId,
        })),
      });
    }

    res.json({ message: 'Technician profile updated.' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/tech-portal/availability
router.put('/availability', async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      schedule: z
        .array(
          z.object({
            dayOfWeek: z.number().int().min(0).max(6),
            startTime: z.string().regex(/^\d{2}:\d{2}$/),
            endTime: z.string().regex(/^\d{2}:\d{2}$/),
            isActive: z.boolean(),
          })
        )
        .length(7),
    });
    const data = schema.parse(req.body);
    const tech = await getTechProfile(req.user!.id);

    for (const day of data.schedule) {
      await prisma.availability.upsert({
        where: {
          technicianId_dayOfWeek: {
            technicianId: tech.id,
            dayOfWeek: day.dayOfWeek,
          },
        },
        create: {
          technicianId: tech.id,
          dayOfWeek: day.dayOfWeek,
          startTime: day.startTime,
          endTime: day.endTime,
          isActive: day.isActive,
        },
        update: {
          startTime: day.startTime,
          endTime: day.endTime,
          isActive: day.isActive,
        },
      });
    }

    res.json({ message: 'Availability schedule updated.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/tech-portal/upload-avatar
router.post('/upload-avatar', uploadImages.single('avatar'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.file) throw new ApiError(400, 'Please upload an image file.');
    const url = `/uploads/${req.file.filename}`;
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { avatarUrl: url },
    });
    res.json({ message: 'Profile photo updated.', avatarUrl: url });
  } catch (err) {
    next(err);
  }
});

// POST /api/tech-portal/upload-documents
router.post(
  '/upload-documents',
  uploadDocuments.fields([
    { name: 'idProof', maxCount: 1 },
    { name: 'certificate', maxCount: 1 },
  ]),
  async (req: AuthRequest, res, next) => {
    try {
      const files = req.files as { [field: string]: Express.Multer.File[] };
      const tech = await getTechProfile(req.user!.id);
      const updates: { idProofUrl?: string; certificateUrl?: string } = {};

      if (files?.idProof?.[0]) {
        updates.idProofUrl = `/uploads/${files.idProof[0].filename}`;
      }
      if (files?.certificate?.[0]) {
        updates.certificateUrl = `/uploads/${files.certificate[0].filename}`;
      }

      if (Object.keys(updates).length === 0) {
        throw new ApiError(400, 'Please select a document to upload.');
      }

      const updated = await prisma.technicianProfile.update({
        where: { id: tech.id },
        data: updates,
        select: { idProofUrl: true, certificateUrl: true },
      });

      res.json({ message: 'Documents uploaded successfully.', ...updated });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/tech-portal/bookings/:id/respond (accept or reject)
router.post('/bookings/:id/respond', async (req: AuthRequest, res, next) => {
  try {
    const action = req.body.action === 'reject' ? 'reject' : 'accept';
    const note = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    const tech = await getTechProfile(req.user!.id);

    if (tech.approvalStatus !== 'APPROVED') {
      throw new ApiError(403, 'Your account must be approved by an admin before accepting jobs.');
    }

    const booking = await prisma.booking.findUnique({ where: { id: String(req.params.id) } });
    if (!booking || booking.technicianId !== tech.id) {
      throw new ApiError(404, 'Booking request not found.');
    }

    const history = safeJsonParse<any[]>(booking.statusHistoryJson, []);

    if (action === 'accept') {
      history.push({
        status: 'Technician Assigned',
        timestamp: new Date().toISOString(),
        note: note || `Accepted by ${tech.user.name}`,
      });
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: 'Technician Assigned',
          statusHistoryJson: JSON.stringify(history),
          ...(note ? { technicianNotes: note } : {}),
        },
      });
      await prisma.notification.create({
        data: {
          userId: booking.customerId,
          title: `Technician Confirmed (${booking.bookingCode})`,
          message: `${tech.user.name} accepted your booking request.`,
          type: 'BOOKING',
          link: `/bookings/${booking.id}`,
        },
      });
      res.json({ message: 'Booking accepted!' });
    } else {
      history.push({
        status: 'Cancelled',
        timestamp: new Date().toISOString(),
        note: note || `Declined by ${tech.user.name}`,
      });
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: 'Cancelled',
          cancellationReason: note || 'Technician unavailable for this slot',
          statusHistoryJson: JSON.stringify(history),
        },
      });
      await prisma.notification.create({
        data: {
          userId: booking.customerId,
          title: `Booking Declined (${booking.bookingCode})`,
          message: `${tech.user.name} could not take this slot. Please book another technician.`,
          type: 'BOOKING',
          link: `/bookings/${booking.id}`,
        },
      });
      res.json({ message: 'Booking declined.' });
    }
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tech-portal/bookings/:id/status
router.patch('/bookings/:id/status', async (req: AuthRequest, res, next) => {
  try {
    const data = updateBookingStatusSchema.parse(req.body);
    const tech = await getTechProfile(req.user!.id);

    if (tech.approvalStatus !== 'APPROVED') {
      throw new ApiError(403, 'Account pending admin approval.');
    }

    const booking = await prisma.booking.findUnique({ where: { id: String(req.params.id) } });
    if (!booking || booking.technicianId !== tech.id) {
      throw new ApiError(404, 'Booking not found.');
    }

    const history = safeJsonParse<any[]>(booking.statusHistoryJson, []);
    history.push({
      status: data.status,
      timestamp: new Date().toISOString(),
      note: data.note || `Updated by ${tech.user.name}`,
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: data.status,
        statusHistoryJson: JSON.stringify(history),
        ...(data.technicianNotes ? { technicianNotes: data.technicianNotes } : {}),
      },
    });

    if (data.status === 'Completed' && booking.status !== 'Completed') {
      await prisma.technicianProfile.update({
        where: { id: tech.id },
        data: { completedJobs: { increment: 1 } },
      });
    }

    await prisma.notification.create({
      data: {
        userId: booking.customerId,
        title: `Booking ${booking.bookingCode}: ${data.status}`,
        message: data.note || `Your booking status is now "${data.status}".`,
        type: 'BOOKING',
        link: `/bookings/${booking.id}`,
      },
    });

    res.json({ message: `Status updated to ${data.status}.` });
  } catch (err) {
    next(err);
  }
});

export default router;

