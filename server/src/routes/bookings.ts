import { Router } from 'express';
import { prisma } from '../db.js';
import { CANCELLABLE_STATUSES, ROLES } from '../config.js';
import { generateBookingCode, safeJsonParse } from '../utils/bookingId.js';
import { createBookingSchema } from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';

const router = Router();

function formatBooking(b: any) {
  return {
    id: b.id,
    bookingCode: b.bookingCode,
    status: b.status,
    autoAssign: b.autoAssign,
    city: b.city,
    serviceAddressText: b.serviceAddressText,
    scheduledDate: b.scheduledDate,
    timeSlot: b.timeSlot,
    problemDescription: b.problemDescription,
    problemImages: safeJsonParse<string[]>(b.problemImagesJson, []),
    statusHistory: safeJsonParse<{ status: string; timestamp: string; note?: string }[]>(
      b.statusHistoryJson,
      []
    ),
    cancellationReason: b.cancellationReason,
    technicianNotes: b.technicianNotes,
    serviceCharge: b.serviceCharge,
    visitCharge: b.visitCharge,
    taxAmount: b.taxAmount,
    discountAmount: b.discountAmount,
    totalAmount: b.totalAmount,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    service: b.service,
    category: b.category,
    customer: b.customer
      ? {
          id: b.customer.id,
          name: b.customer.name,
          phone: b.customer.phone,
          email: b.customer.email,
        }
      : undefined,
    technician: b.technician
      ? {
          id: b.technician.id,
          name: b.technician.user?.name,
          phone: b.technician.user?.phone,
          avatarUrl: b.technician.user?.avatarUrl,
          specialization: b.technician.specialization,
          ratingAvg: Number((b.technician.ratingAvg ?? 0).toFixed(1)),
          isDemo: b.technician.isDemo,
        }
      : null,
    payment: b.payment ?? null,
    review: b.review ?? null,
  };
}

const bookingInclude = {
  service: { select: { id: true, name: true, slug: true, basePrice: true, durationMins: true } },
  category: { select: { id: true, name: true, slug: true, icon: true } },
  customer: { select: { id: true, name: true, phone: true, email: true } },
  technician: {
    include: {
      user: { select: { name: true, phone: true, avatarUrl: true } },
    },
  },
  payment: true,
  review: true,
};

// POST /api/bookings/upload-images
router.post(
  '/upload-images',
  requireAuth,
  uploadImages.array('images', 5),
  (req, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    const urls = files.map((f) => `/uploads/${f.filename}`);
    res.json({ urls });
  }
);

// POST /api/bookings/estimate
router.post('/estimate', async (req, res, next) => {
  try {
    const serviceId = String(req.body.serviceId || '');
    const promoCode = String(req.body.promoCode || '').trim().toUpperCase();
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new ApiError(404, 'Service not found.');

    const visitSetting = await prisma.platformSetting.findUnique({
      where: { key: 'visit_charge' },
    });
    const taxSetting = await prisma.platformSetting.findUnique({
      where: { key: 'tax_rate_percent' },
    });

    const serviceCharge = service.basePrice;
    const visitCharge = Number(visitSetting?.value ?? 99);
    const taxRate = Number(taxSetting?.value ?? 18);
    let discountAmount = 0;
    let promoMessage: string | null = null;

    if (promoCode === 'FIRST100') {
      discountAmount = Math.min(100, serviceCharge);
      promoMessage = '₹100 off applied (FIRST100)';
    } else if (promoCode === 'FIXMATE10') {
      discountAmount = Math.round(serviceCharge * 0.1);
      promoMessage = '10% discount applied (FIXMATE10)';
    } else if (promoCode) {
      promoMessage = 'Invalid promo code. Try FIRST100 or FIXMATE10.';
    }

    const subtotal = Math.max(0, serviceCharge + visitCharge - discountAmount);
    const taxAmount = Math.round((subtotal * taxRate) / 100);
    const totalAmount = subtotal + taxAmount;

    res.json({
      serviceCharge,
      visitCharge,
      discountAmount,
      taxRatePercent: taxRate,
      taxAmount,
      totalAmount,
      promoMessage,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings
router.post('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = createBookingSchema.parse(req.body);

    const service = await prisma.service.findUnique({
      where: { id: data.serviceId },
      include: { category: true },
    });
    if (!service || !service.isActive) {
      throw new ApiError(404, 'Selected service is not available.');
    }

    let assignedTechId: string | null = null;
    let assignedTechUserId: string | null = null;
    let initialStatus = 'Pending';

    if (data.autoAssign || !data.technicianId) {
      // Auto-assign best approved available technician matching category & city
      const candidates = await prisma.technicianProfile.findMany({
        where: {
          approvalStatus: 'APPROVED',
          isAvailable: true,
          user: { isActive: true },
          categories: { some: { categoryId: service.categoryId } },
        },
        include: { user: { select: { id: true } } },
        orderBy: [{ ratingAvg: 'desc' }, { completedJobs: 'desc' }],
      });

      const cityMatch = candidates.find((c) => {
        const locs = safeJsonParse<string[]>(c.serviceLocations, []);
        return locs.some((l) => l.toLowerCase() === data.city.toLowerCase());
      });

      const picked = cityMatch || candidates[0];
      if (picked) {
        assignedTechId = picked.id;
        assignedTechUserId = picked.user.id;
        initialStatus = 'Technician Assigned';
      }
    } else {
      const tech = await prisma.technicianProfile.findUnique({
        where: { id: data.technicianId },
        include: { user: { select: { id: true, isActive: true } } },
      });
      if (!tech || tech.approvalStatus !== 'APPROVED' || !tech.user.isActive) {
        throw new ApiError(404, 'Selected technician is not available.');
      }
      assignedTechId = tech.id;
      assignedTechUserId = tech.user.id;
      initialStatus = 'Pending';
    }

    // Pricing calculation server-side
    const visitSetting = await prisma.platformSetting.findUnique({
      where: { key: 'visit_charge' },
    });
    const taxSetting = await prisma.platformSetting.findUnique({
      where: { key: 'tax_rate_percent' },
    });
    const serviceCharge = service.basePrice;
    const visitCharge = Number(visitSetting?.value ?? 99);
    const taxRate = Number(taxSetting?.value ?? 18);
    const promo = (data.promoCode || '').trim().toUpperCase();
    const discountAmount =
      promo === 'FIRST100'
        ? Math.min(100, serviceCharge)
        : promo === 'FIXMATE10'
        ? Math.round(serviceCharge * 0.1)
        : 0;
    const subtotal = Math.max(0, serviceCharge + visitCharge - discountAmount);
    const taxAmount = Math.round((subtotal * taxRate) / 100);
    const totalAmount = subtotal + taxAmount;

    // Ensure unique booking code
    let bookingCode = generateBookingCode();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.booking.findUnique({ where: { bookingCode } });
      if (!exists) break;
      bookingCode = generateBookingCode();
    }

    const nowIso = new Date().toISOString();
    const statusHistory = [
      {
        status: 'Pending',
        timestamp: nowIso,
        note: 'Booking created by customer',
      },
    ];
    if (initialStatus === 'Technician Assigned') {
      statusHistory.push({
        status: 'Technician Assigned',
        timestamp: nowIso,
        note: 'Auto-assigned best available technician',
      });
    }

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        customerId: req.user!.id,
        technicianId: assignedTechId,
        categoryId: service.categoryId,
        serviceId: service.id,
        addressId: data.addressId || null,
        serviceAddressText: data.serviceAddressText,
        city: data.city,
        scheduledDate: data.scheduledDate,
        timeSlot: data.timeSlot,
        problemDescription: data.problemDescription,
        problemImagesJson: JSON.stringify(data.problemImages || []),
        autoAssign: data.autoAssign || !data.technicianId,
        status: initialStatus,
        statusHistoryJson: JSON.stringify(statusHistory),
        serviceCharge,
        visitCharge,
        taxAmount,
        discountAmount,
        totalAmount,
        payment: {
          create: {
            method: 'CASH_ON_SERVICE',
            status: 'PENDING',
            amount: totalAmount,
            isDemo: true,
            gateway: 'CASH',
          },
        },
      },
      include: bookingInclude,
    });

    // Notify customer
    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        title: `Booking ${bookingCode} Created`,
        message: `${service.name} scheduled for ${data.scheduledDate} (${data.timeSlot}). Proceed to payment confirmation.`,
        type: 'BOOKING',
        link: `/payment/${booking.id}`,
      },
    });

    // Notify technician if assigned
    if (assignedTechUserId) {
      await prisma.notification.create({
        data: {
          userId: assignedTechUserId,
          title: `New Job Request (${bookingCode})`,
          message: `${service.name} in ${data.city} on ${data.scheduledDate} (${data.timeSlot}).`,
          type: 'BOOKING',
          link: '/technician/dashboard',
        },
      });
    }

    res.status(201).json({
      message: 'Booking created successfully.',
      booking: formatBooking(booking),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings (Customer's bookings)
router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const group = typeof req.query.group === 'string' ? req.query.group : '';
    const where: any = { customerId: req.user!.id };

    if (group === 'upcoming') {
      where.status = { notIn: ['Completed', 'Cancelled'] };
    } else if (group === 'completed') {
      where.status = 'Completed';
    } else if (group === 'cancelled') {
      where.status = 'Cancelled';
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: bookingInclude,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ bookings: bookings.map(formatBooking) });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id
router.get('/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const booking = await prisma.booking.findFirst({
      where: {
        OR: [{ id: String(req.params.id) }, { bookingCode: String(req.params.id) }],
      },
      include: bookingInclude,
    });
    if (!booking) throw new ApiError(404, 'Booking not found.');

    const isOwner = booking.customerId === req.user!.id;
    const isAssignedTech =
      req.user!.technicianProfileId &&
      booking.technicianId === req.user!.technicianProfileId;
    const isAdmin = req.user!.role === ROLES.ADMIN;

    if (!isOwner && !isAssignedTech && !isAdmin) {
      throw new ApiError(403, 'You do not have access to this booking.');
    }

    res.json({ booking: formatBooking(booking) });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const reason =
      typeof req.body.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim().slice(0, 300)
        : 'Cancelled by customer';

    const booking = await prisma.booking.findUnique({
      where: { id: String(req.params.id) },
      include: { technician: { select: { userId: true } } },
    });
    if (!booking) throw new ApiError(404, 'Booking not found.');

    if (booking.customerId !== req.user!.id && req.user!.role !== ROLES.ADMIN) {
      throw new ApiError(403, 'Only the customer or admin can cancel this booking.');
    }

    if (!CANCELLABLE_STATUSES.includes(booking.status)) {
      throw new ApiError(
        400,
        `Cannot cancel booking once it is "${booking.status}".`
      );
    }

    const history = safeJsonParse<any[]>(booking.statusHistoryJson, []);
    history.push({
      status: 'Cancelled',
      timestamp: new Date().toISOString(),
      note: reason,
    });

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: 'Cancelled',
        cancellationReason: reason,
        statusHistoryJson: JSON.stringify(history),
      },
      include: bookingInclude,
    });

    if (booking.technician?.userId) {
      await prisma.notification.create({
        data: {
          userId: booking.technician.userId,
          title: `Booking ${booking.bookingCode} Cancelled`,
          message: `Reason: ${reason}`,
          type: 'BOOKING',
          link: '/technician/dashboard',
        },
      });
    }

    res.json({
      message: 'Booking cancelled successfully.',
      booking: formatBooking(updated),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

