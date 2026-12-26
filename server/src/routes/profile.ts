import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { safeJsonParse } from '../utils/bookingId.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(10).max(16).optional(),
  preferredCity: z.string().trim().min(2).max(50).optional(),
  emailNotifications: z.boolean().optional(),
  smsNotifications: z.boolean().optional(),
});

// GET /api/profile
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        preferredCity: true,
        avatarUrl: true,
        emailNotifications: true,
        smsNotifications: true,
        createdAt: true,
        customerProfile: true,
        addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
      },
    });
    const recentSlugs = safeJsonParse<string[]>(
      user?.customerProfile?.recentlyViewedJson,
      []
    );
    res.json({ profile: user, recentlyViewed: recentSlugs });
  } catch (err) {
    next(err);
  }
});

// PUT /api/profile
router.put('/', async (req: AuthRequest, res, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        preferredCity: true,
        avatarUrl: true,
        emailNotifications: true,
        smsNotifications: true,
        createdAt: true,
      },
    });
    res.json({ message: 'Profile updated successfully.', user: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/recently-viewed
router.post('/recently-viewed', async (req: AuthRequest, res, next) => {
  try {
    const slug = typeof req.body.slug === 'string' ? req.body.slug.trim() : '';
    if (!slug) {
      res.json({ recentlyViewed: [] });
      return;
    }

    const existing = await prisma.customerProfile.upsert({
      where: { userId: req.user!.id },
      create: { userId: req.user!.id, recentlyViewedJson: JSON.stringify([slug]) },
      update: {},
    });

    const list = safeJsonParse<string[]>(existing.recentlyViewedJson, []).filter(
      (s) => s !== slug
    );
    list.unshift(slug);
    const trimmed = list.slice(0, 6);

    await prisma.customerProfile.update({
      where: { userId: req.user!.id },
      data: { recentlyViewedJson: JSON.stringify(trimmed) },
    });

    res.json({ recentlyViewed: trimmed });
  } catch (err) {
    next(err);
  }
});

export default router;

