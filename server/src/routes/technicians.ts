import { Router } from 'express';
import { prisma } from '../db.js';
import { TIME_SLOTS } from '../config.js';
import { safeJsonParse } from '../utils/bookingId.js';
import { ApiError } from '../middleware/error.js';

const router = Router();

function formatTechnician(t: {
  id: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  startingPrice: number;
  serviceLocations: string;
  isAvailable: boolean;
  approvalStatus: string;
  isDemo: boolean;
  ratingAvg: number;
  reviewCount: number;
  completedJobs: number;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
    preferredCity: string;
  };
  categories: {
    category: {
      id: string;
      name: string;
      slug: string;
      icon: string;
    };
  }[];
  availability?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isActive: boolean;
  }[];
}) {
  return {
    id: t.id,
    userId: t.user.id,
    name: t.user.name,
    avatarUrl: t.user.avatarUrl,
    specialization: t.specialization,
    experienceYears: t.experienceYears,
    bio: t.bio,
    startingPrice: t.startingPrice,
    serviceLocations: safeJsonParse<string[]>(t.serviceLocations, []),
    isAvailable: t.isAvailable,
    approvalStatus: t.approvalStatus,
    isDemo: t.isDemo,
    ratingAvg: Number(t.ratingAvg.toFixed(1)),
    reviewCount: t.reviewCount,
    completedJobs: t.completedJobs,
    categories: t.categories.map((c) => c.category),
    availability: t.availability ?? [],
  };
}

// GET /api/technicians?city=&category=&q=&minPrice=&maxPrice=&minRating=&available=&sort=
router.get('/', async (req, res, next) => {
  try {
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : 0;
    const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
    const availableOnly = req.query.available === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'rating';

    const techs = await prisma.technicianProfile.findMany({
      where: {
        approvalStatus: 'APPROVED',
        user: { isActive: true },
        ...(availableOnly ? { isAvailable: true } : {}),
        ...(minPrice > 0 ? { startingPrice: { gte: minPrice } } : {}),
        ...(maxPrice > 0 ? { startingPrice: { lte: maxPrice } } : {}),
        ...(minRating > 0 ? { ratingAvg: { gte: minRating } } : {}),
        ...(category
          ? {
              categories: {
                some: {
                  category: {
                    OR: [{ slug: category }, { id: category }],
                  },
                },
              },
            }
          : {}),
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, preferredCity: true },
        },
        categories: {
          include: {
            category: {
              select: { id: true, name: true, slug: true, icon: true },
            },
          },
        },
        availability: { orderBy: { dayOfWeek: 'asc' } },
      },
    });

    let list = techs.map(formatTechnician);

    if (city && city.toLowerCase() !== 'all') {
      list = list.filter((t) =>
        t.serviceLocations.some((l) => l.toLowerCase() === city.toLowerCase())
      );
    }

    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.specialization.toLowerCase().includes(q) ||
          t.bio.toLowerCase().includes(q) ||
          t.categories.some((c) => c.name.toLowerCase().includes(q)) ||
          t.serviceLocations.some((l) => l.toLowerCase().includes(q))
      );
    }

    switch (sort) {
      case 'price_asc':
        list.sort((a, b) => a.startingPrice - b.startingPrice);
        break;
      case 'price_desc':
        list.sort((a, b) => b.startingPrice - a.startingPrice);
        break;
      case 'experience':
        list.sort((a, b) => b.experienceYears - a.experienceYears);
        break;
      case 'jobs':
        list.sort((a, b) => b.completedJobs - a.completedJobs);
        break;
      default:
        list.sort((a, b) => b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount);
        break;
    }

    res.json({ technicians: list, total: list.length });
  } catch (err) {
    next(err);
  }
});

// GET /api/technicians/:id
router.get('/:id', async (req, res, next) => {
  try {
    const tech = await prisma.technicianProfile.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true, preferredCity: true },
        },
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                icon: true,
                services: {
                  where: { isActive: true },
                  orderBy: { basePrice: 'asc' },
                },
              },
            },
          },
        },
        availability: { orderBy: { dayOfWeek: 'asc' } },
        reviews: {
          where: { isVisible: true },
          orderBy: { createdAt: 'desc' },
          include: {
            customer: { select: { name: true, preferredCity: true } },
            booking: { select: { service: { select: { name: true } } } },
          },
        },
      },
    });

    if (!tech || tech.approvalStatus !== 'APPROVED') {
      throw new ApiError(404, 'Technician profile not found.');
    }

    res.json({
      technician: {
        ...formatTechnician(tech),
        servicesOffered: tech.categories.flatMap((tc) =>
          tc.category.services.map((s) => ({
            ...s,
            categoryName: tc.category.name,
            categorySlug: tc.category.slug,
          }))
        ),
        reviews: tech.reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          customerName: r.customer.name,
          customerCity: r.customer.preferredCity,
          serviceName: r.booking.service.name,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/technicians/:id/slots?date=YYYY-MM-DD
router.get('/:id/slots', async (req, res, next) => {
  try {
    const dateStr = typeof req.query.date === 'string' ? req.query.date : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      throw new ApiError(400, 'Please pass a valid date (YYYY-MM-DD).');
    }

    const tech = await prisma.technicianProfile.findUnique({
      where: { id: req.params.id },
      include: { availability: true },
    });
    if (!tech) throw new ApiError(404, 'Technician not found.');

    const dateObj = new Date(`${dateStr}T00:00:00`);
    const dayOfWeek = dateObj.getDay();
    const dayConfig = tech.availability.find((a) => a.dayOfWeek === dayOfWeek);

    if (dayConfig && !dayConfig.isActive) {
      res.json({
        date: dateStr,
        dayAvailable: false,
        slots: TIME_SLOTS.map((slot) => ({ slot, available: false, reason: 'Day off' })),
      });
      return;
    }

    const booked = await prisma.booking.findMany({
      where: {
        technicianId: tech.id,
        scheduledDate: dateStr,
        status: { notIn: ['Cancelled'] },
      },
      select: { timeSlot: true },
    });
    const bookedSet = new Set(booked.map((b) => b.timeSlot));

    res.json({
      date: dateStr,
      dayAvailable: tech.isAvailable,
      slots: TIME_SLOTS.map((slot) => ({
        slot,
        available: tech.isAvailable && !bookedSet.has(slot),
        reason: !tech.isAvailable
          ? 'Technician currently unavailable'
          : bookedSet.has(slot)
          ? 'Already booked'
          : null,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

