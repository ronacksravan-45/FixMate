import { Router } from 'express';
import { prisma } from '../db.js';
import { createReviewSchema } from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

// POST /api/reviews
router.post('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = createReviewSchema.parse(req.body);
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { review: true },
    });

    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.customerId !== req.user!.id) {
      throw new ApiError(403, 'You can only review your own bookings.');
    }
    if (booking.status !== 'Completed') {
      throw new ApiError(400, 'Reviews can only be submitted after a booking is completed.');
    }
    if (!booking.technicianId) {
      throw new ApiError(400, 'No technician is assigned to this booking.');
    }
    if (booking.review) {
      throw new ApiError(409, 'You have already reviewed this booking.');
    }

    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId: req.user!.id,
        technicianId: booking.technicianId,
        rating: data.rating,
        comment: data.comment,
        isVisible: true,
      },
    });

    // Recompute technician average rating & review count
    const stats = await prisma.review.aggregate({
      where: { technicianId: booking.technicianId, isVisible: true },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const tech = await prisma.technicianProfile.update({
      where: { id: booking.technicianId },
      data: {
        ratingAvg: stats._avg.rating || 0,
        reviewCount: stats._count.rating || 0,
      },
      select: { userId: true },
    });

    await prisma.notification.create({
      data: {
        userId: tech.userId,
        title: `New ${data.rating}-Star Review`,
        message: `${req.user!.name} left a review for booking ${booking.bookingCode}.`,
        type: 'REVIEW',
        link: '/technician/dashboard',
      },
    });

    res.status(201).json({
      message: 'Thank you for your review!',
      review,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

