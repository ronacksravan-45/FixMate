import { Router } from 'express';
import { prisma } from '../db.js';
import { safeJsonParse } from '../utils/bookingId.js';
import { ApiError } from '../middleware/error.js';

const router = Router();

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';

    const categories = await prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        services: {
          where: { isActive: true },
          orderBy: { basePrice: 'asc' },
        },
        technicians: {
          where: {
            technician: {
              approvalStatus: 'APPROVED',
              isAvailable: true,
            },
          },
          include: {
            technician: {
              select: {
                id: true,
                serviceLocations: true,
              },
            },
          },
        },
      },
    });

    const formatted = categories.map((cat) => {
      const availableTechs = city
        ? cat.technicians.filter((tc) => {
            const locs = safeJsonParse<string[]>(tc.technician.serviceLocations, []);
            return locs.some((l) => l.toLowerCase() === city.toLowerCase());
          })
        : cat.technicians;

      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        startingPrice: cat.startingPrice,
        imageUrl: cat.imageUrl,
        serviceCount: cat.services.length,
        availableTechnicians: availableTechs.length,
        totalApprovedTechnicians: cat.technicians.length,
        services: cat.services.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          description: s.description,
          basePrice: s.basePrice,
          durationMins: s.durationMins,
          isPopular: s.isPopular,
        })),
      };
    });

    res.json({ categories: formatted });
  } catch (err) {
    next(err);
  }
});

// GET /api/categories/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const cat = await prisma.serviceCategory.findFirst({
      where: {
        OR: [{ slug: req.params.slug }, { id: req.params.slug }],
        isActive: true,
      },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { basePrice: 'asc' },
        },
      },
    });
    if (!cat) throw new ApiError(404, 'Service category not found.');
    res.json({ category: cat });
  } catch (err) {
    next(err);
  }
});

export default router;

