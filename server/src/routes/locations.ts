import { Router } from 'express';
import { TAMIL_NADU_CITIES, TIME_SLOTS } from '../config.js';
import { prisma } from '../db.js';
import { contactSchema } from '../utils/validation.js';

const router = Router();

// GET /api/locations
router.get('/locations', (_req, res) => {
  res.json({
    defaultCity: 'Karur',
    state: 'Tamil Nadu',
    cities: TAMIL_NADU_CITIES,
    timeSlots: TIME_SLOTS,
  });
});

// GET /api/public/settings
router.get('/public/settings', async (_req, res, next) => {
  try {
    const settings = await prisma.platformSetting.findMany();
    const map: Record<string, string> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }
    res.json({ settings: map });
  } catch (err) {
    next(err);
  }
});

// POST /api/public/contact
router.post('/public/contact', async (req, res, next) => {
  try {
    const data = contactSchema.parse(req.body);
    const created = await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
      },
    });
    res.status(201).json({
      message: 'Thanks for reaching out! Our team has received your message.',
      id: created.id,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/testimonials (from visible real/demo DB reviews)
router.get('/public/testimonials', async (_req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isVisible: true, rating: { gte: 4 } },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, preferredCity: true } },
        booking: {
          select: {
            category: { select: { name: true } },
            city: true,
          },
        },
        technician: {
          select: {
            isDemo: true,
            user: { select: { name: true } },
          },
        },
      },
    });

    res.json({
      testimonials: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        customerName: r.customer.name,
        city: r.booking.city || r.customer.preferredCity,
        serviceCategory: r.booking.category.name,
        technicianName: r.technician.user.name,
        isDemo: r.technician.isDemo,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

