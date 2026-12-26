import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { ROLES } from '../config.js';
import { safeJsonParse, slugify } from '../utils/bookingId.js';
import { categorySchema, serviceSchema, updateBookingStatusSchema } from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole(ROLES.ADMIN));

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalCustomers,
      totalTechnicians,
      pendingApprovals,
      totalBookings,
      completedBookings,
      cancelledBookings,
      allBookings,
      recentBookings,
      categories,
      contactMessages,
    ] = await Promise.all([
      prisma.user.count({ where: { role: ROLES.CUSTOMER } }),
      prisma.technicianProfile.count(),
      prisma.technicianProfile.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'Completed' } }),
      prisma.booking.count({ where: { status: 'Cancelled' } }),
      prisma.booking.findMany({
        select: { status: true, totalAmount: true, city: true, categoryId: true, createdAt: true },
      }),
      prisma.booking.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true } },
          service: { select: { name: true } },
          category: { select: { name: true } },
          technician: { include: { user: { select: { name: true } } } },
        },
      }),
      prisma.serviceCategory.findMany({ select: { id: true, name: true } }),
      prisma.contactMessage.count(),
    ]);

    const completedRevenue = allBookings
      .filter((b) => b.status === 'Completed')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const projectedRevenue = allBookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const catNameMap = new Map(categories.map((c) => [c.id, c.name]));
    const byCategoryMap = new Map<string, { name: string; count: number; revenue: number }>();
    const byCityMap = new Map<string, number>();

    for (const b of allBookings) {
      const catName = catNameMap.get(b.categoryId) || 'Other';
      const entry = byCategoryMap.get(catName) || { name: catName, count: 0, revenue: 0 };
      entry.count += 1;
      if (b.status !== 'Cancelled') entry.revenue += b.totalAmount;
      byCategoryMap.set(catName, entry);

      byCityMap.set(b.city, (byCityMap.get(b.city) || 0) + 1);
    }

    res.json({
      metrics: {
        totalCustomers,
        totalTechnicians,
        pendingApprovals,
        totalBookings,
        completedBookings,
        cancelledBookings,
        activeBookings: totalBookings - completedBookings - cancelledBookings,
        completedRevenue,
        projectedRevenue,
        contactMessages,
      },
      bookingsByCategory: Array.from(byCategoryMap.values()).sort((a, b) => b.count - a.count),
      bookingsByCity: Array.from(byCityMap.entries())
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count),
      recentBookings,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/customers
router.get('/customers', async (_req, res, next) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: ROLES.CUSTOMER },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        preferredCity: true,
        isActive: true,
        createdAt: true,
        _count: { select: { customerBookings: true, reviewsGiven: true } },
      },
    });
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id/toggle-active
router.patch('/users/:id/toggle-active', async (req: AuthRequest, res, next) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: String(req.params.id) } });
    if (!target) throw new ApiError(404, 'User not found.');
    if (target.id === req.user!.id) {
      throw new ApiError(400, 'You cannot deactivate your own admin account.');
    }
    const updated = await prisma.user.update({
      where: { id: target.id },
      data: { isActive: !target.isActive },
      select: { id: true, isActive: true },
    });
    res.json({
      message: updated.isActive ? 'Account activated.' : 'Account deactivated.',
      user: updated,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/technicians
router.get('/technicians', async (_req, res, next) => {
  try {
    const technicians = await prisma.technicianProfile.findMany({
      orderBy: [{ approvalStatus: 'asc' }, { createdAt: 'desc' }],
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true },
        },
        categories: { include: { category: { select: { id: true, name: true } } } },
      },
    });

    res.json({
      technicians: technicians.map((t) => ({
        id: t.id,
        userId: t.user.id,
        name: t.user.name,
        email: t.user.email,
        phone: t.user.phone,
        isActive: t.user.isActive,
        specialization: t.specialization,
        experienceYears: t.experienceYears,
        bio: t.bio,
        startingPrice: t.startingPrice,
        serviceLocations: safeJsonParse<string[]>(t.serviceLocations, []),
        isAvailable: t.isAvailable,
        approvalStatus: t.approvalStatus,
        rejectionReason: t.rejectionReason,
        isDemo: t.isDemo,
        idProofUrl: t.idProofUrl,
        certificateUrl: t.certificateUrl,
        ratingAvg: Number(t.ratingAvg.toFixed(1)),
        reviewCount: t.reviewCount,
        completedJobs: t.completedJobs,
        categories: t.categories.map((c) => c.category),
        createdAt: t.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/technicians/:id/approval
router.patch('/technicians/:id/approval', async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
      reason: z.string().trim().max(400).optional(),
    });
    const data = schema.parse(req.body);

    const tech = await prisma.technicianProfile.findUnique({
      where: { id: req.params.id },
      include: { user: { select: { id: true, name: true } } },
    });
    if (!tech) throw new ApiError(404, 'Technician not found.');

    await prisma.technicianProfile.update({
      where: { id: tech.id },
      data: {
        approvalStatus: data.status,
        rejectionReason: data.status === 'REJECTED' ? data.reason || 'Application did not meet criteria.' : null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: tech.user.id,
        title:
          data.status === 'APPROVED'
            ? 'Application Approved!'
            : data.status === 'REJECTED'
            ? 'Application Rejected'
            : 'Application Reset to Pending',
        message:
          data.status === 'APPROVED'
            ? 'Congratulations! Your technician profile is now live and can receive bookings.'
            : data.status === 'REJECTED'
            ? `Your application was rejected. Reason: ${data.reason || 'Please review your profile details.'}`
            : 'Your application status was set back to pending review.',
        type: 'APPROVAL',
        link: '/technician/dashboard',
      },
    });

    res.json({ message: `Technician status updated to ${data.status}.` });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        services: { orderBy: { basePrice: 'asc' } },
        _count: { select: { bookings: true, technicians: true } },
      },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/categories
router.post('/categories', async (req, res, next) => {
  try {
    const data = categorySchema.parse(req.body);
    const slug = slugify(data.name);
    const cat = await prisma.serviceCategory.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        icon: data.icon,
        startingPrice: data.startingPrice,
        isActive: data.isActive ?? true,
        sortOrder: data.sortOrder ?? 99,
      },
    });
    res.status(201).json({ message: 'Category created.', category: cat });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/categories/:id
router.put('/categories/:id', async (req, res, next) => {
  try {
    const data = categorySchema.partial().parse(req.body);
    const cat = await prisma.serviceCategory.update({
      where: { id: req.params.id },
      data: {
        ...data,
        ...(data.name ? { slug: slugify(data.name) } : {}),
      },
    });
    res.json({ message: 'Category updated.', category: cat });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/services
router.post('/services', async (req, res, next) => {
  try {
    const data = serviceSchema.parse(req.body);
    const slug = `${slugify(data.name)}-${Date.now().toString(36).slice(-4)}`;
    const service = await prisma.service.create({
      data: {
        categoryId: data.categoryId,
        name: data.name,
        slug,
        description: data.description,
        basePrice: data.basePrice,
        durationMins: data.durationMins,
        isPopular: data.isPopular ?? false,
        isActive: data.isActive ?? true,
      },
    });
    res.status(201).json({ message: 'Service added.', service });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/bookings
router.get('/bookings', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const bookings = await prisma.booking.findMany({
      where: status && status !== 'All' ? { status } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, email: true, phone: true } },
        technician: { include: { user: { select: { name: true } } } },
        service: { select: { name: true } },
        category: { select: { name: true } },
        payment: true,
      },
    });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/bookings/:id
router.patch('/bookings/:id', async (req, res, next) => {
  try {
    const data = updateBookingStatusSchema.partial().extend({
      technicianId: z.string().optional().nullable(),
    }).parse(req.body);

    const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new ApiError(404, 'Booking not found.');

    const history = safeJsonParse<any[]>(existing.statusHistoryJson, []);
    if (data.status && data.status !== existing.status) {
      history.push({
        status: data.status,
        timestamp: new Date().toISOString(),
        note: data.note || 'Updated by Administrator',
      });
    }

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: {
        ...(data.status ? { status: data.status, statusHistoryJson: JSON.stringify(history) } : {}),
        ...(data.technicianId !== undefined ? { technicianId: data.technicianId } : {}),
      },
    });

    res.json({ message: 'Booking updated.', booking: updated });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reviews
router.get('/reviews', async (_req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, email: true } },
        technician: { include: { user: { select: { name: true } } } },
        booking: { select: { bookingCode: true, service: { select: { name: true } } } },
      },
    });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/reviews/:id/toggle
router.patch('/reviews/:id/toggle', async (req, res, next) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) throw new ApiError(404, 'Review not found.');

    const updated = await prisma.review.update({
      where: { id: review.id },
      data: { isVisible: !review.isVisible },
    });

    // Recompute tech rating
    const stats = await prisma.review.aggregate({
      where: { technicianId: review.technicianId, isVisible: true },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.technicianProfile.update({
      where: { id: review.technicianId },
      data: {
        ratingAvg: stats._avg.rating || 0,
        reviewCount: stats._count.rating || 0,
      },
    });

    res.json({
      message: updated.isVisible ? 'Review visible.' : 'Review hidden.',
      review: updated,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/settings
router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await prisma.platformSetting.findMany({ orderBy: { key: 'asc' } });
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ settings, messages });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/settings
router.put('/settings', async (req, res, next) => {
  try {
    const schema = z.object({
      settings: z.array(
        z.object({
          key: z.string().min(1),
          value: z.string(),
        })
      ),
    });
    const data = schema.parse(req.body);
    for (const item of data.settings) {
      await prisma.platformSetting.upsert({
        where: { key: item.key },
        create: { key: item.key, value: item.value },
        update: { value: item.value },
      });
    }
    res.json({ message: 'Platform settings saved.' });
  } catch (err) {
    next(err);
  }
});

export default router;

