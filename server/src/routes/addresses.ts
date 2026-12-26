import { Router } from 'express';
import { prisma } from '../db.js';
import { addressSchema } from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

// GET /api/addresses
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
});

// POST /api/addresses
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const data = addressSchema.parse(req.body);

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: req.user!.id,
        label: data.label,
        line1: data.line1,
        line2: data.line2 || null,
        landmark: data.landmark || null,
        city: data.city,
        state: data.state || 'Tamil Nadu',
        pincode: data.pincode,
        isDefault: Boolean(data.isDefault),
      },
    });

    res.status(201).json({ message: 'Address saved.', address });
  } catch (err) {
    next(err);
  }
});

// PUT /api/addresses/:id
router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.address.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== req.user!.id) {
      throw new ApiError(404, 'Address not found.');
    }
    const data = addressSchema.parse(req.body);

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user!.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.update({
      where: { id: existing.id },
      data: {
        label: data.label,
        line1: data.line1,
        line2: data.line2 || null,
        landmark: data.landmark || null,
        city: data.city,
        state: data.state || 'Tamil Nadu',
        pincode: data.pincode,
        isDefault: Boolean(data.isDefault),
      },
    });

    res.json({ message: 'Address updated.', address });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/addresses/:id
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.address.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== req.user!.id) {
      throw new ApiError(404, 'Address not found.');
    }
    await prisma.address.delete({ where: { id: existing.id } });
    res.json({ message: 'Address deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;

