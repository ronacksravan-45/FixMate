import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

// GET /api/services?q=&category=&popular=
router.get('/', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const popular = req.query.popular === 'true';

    const services = await prisma.service.findMany({
      where: {
        isActive: true,
        ...(popular ? { isPopular: true } : {}),
        ...(category
          ? {
              category: {
                OR: [{ slug: category }, { id: category }],
              },
            }
          : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q } },
                { description: { contains: q } },
                { category: { name: { contains: q } } },
              ],
            }
          : {}),
      },
      include: {
        category: {
          select: { id: true, name: true, slug: true, icon: true },
        },
      },
      orderBy: [{ isPopular: 'desc' }, { basePrice: 'asc' }],
    });

    res.json({ services });
  } catch (err) {
    next(err);
  }
});

export default router;

