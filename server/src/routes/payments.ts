import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../db.js';
import { config } from '../config.js';
import { safeJsonParse } from '../utils/bookingId.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/payments/config
router.get('/config', (_req, res) => {
  res.json({
    onlinePaymentConfigured: config.isRazorpayConfigured,
    mode: config.isRazorpayConfigured ? 'RAZORPAY_TEST' : 'DEMO_ONLY',
    supportedMethods: [
      {
        id: 'CASH_ON_SERVICE',
        label: 'Cash on Service',
        description: 'Pay directly to the technician after the job is completed (working demo option).',
        isDemo: true,
      },
      {
        id: 'ONLINE_TEST',
        label: 'Online Payment (Test Mode)',
        description: config.isRazorpayConfigured
          ? 'Razorpay test gateway configured. No real money is charged.'
          : 'Gateway credentials not configured — simulated test-mode checkout only. Never processes real payments.',
        isDemo: true,
        requiresGatewayConfig: !config.isRazorpayConfigured,
      },
    ],
    keyId: config.isRazorpayConfigured ? config.razorpayKeyId : null,
  });
});

// POST /api/payments/:bookingId/confirm-cash
router.post('/:bookingId/confirm-cash', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: String(req.params.bookingId) },
      include: { payment: true },
    });
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if (booking.customerId !== req.user!.id) {
      throw new ApiError(403, 'Not authorized to pay for this booking.');
    }
    if (booking.status === 'Cancelled') {
      throw new ApiError(400, 'Cannot confirm payment for a cancelled booking.');
    }

    const payment = await prisma.payment.upsert({
      where: { bookingId: booking.id },
      create: {
        bookingId: booking.id,
        method: 'CASH_ON_SERVICE',
        status: 'DEMO_CONFIRMED',
        amount: booking.totalAmount,
        isDemo: true,
        gateway: 'CASH',
        notes: 'Demo mode: Cash on Service selected. Pay after completion.',
      },
      update: {
        method: 'CASH_ON_SERVICE',
        status: 'DEMO_CONFIRMED',
        isDemo: true,
        gateway: 'CASH',
        notes: 'Demo mode: Cash on Service selected. Pay after completion.',
      },
    });

    if (booking.status === 'Pending') {
      const history = safeJsonParse<any[]>(booking.statusHistoryJson, []);
      history.push({
        status: 'Confirmed',
        timestamp: new Date().toISOString(),
        note: 'Confirmed with Cash on Service (demo)',
      });
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: 'Confirmed',
          statusHistoryJson: JSON.stringify(history),
        },
      });
    }

    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        title: `Booking ${booking.bookingCode} Confirmed`,
        message: `Cash on Service (₹${booking.totalAmount}) selected in demo mode. Pay upon completion.`,
        type: 'PAYMENT',
        link: `/bookings/${booking.id}`,
      },
    });

    res.json({
      message: 'Booking confirmed with Cash on Service (demo option).',
      payment,
      realChargeProcessed: false,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/:bookingId/create-online-order
router.post(
  '/:bookingId/create-online-order',
  requireAuth,
  async (req: AuthRequest, res, next) => {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: String(req.params.bookingId) },
      });
      if (!booking) throw new ApiError(404, 'Booking not found.');
      if (booking.customerId !== req.user!.id) {
        throw new ApiError(403, 'Not authorized.');
      }

      const orderId = `order_test_${crypto.randomBytes(6).toString('hex')}`;
      await prisma.payment.upsert({
        where: { bookingId: booking.id },
        create: {
          bookingId: booking.id,
          method: 'ONLINE_TEST',
          status: 'PENDING',
          amount: booking.totalAmount,
          isDemo: true,
          gateway: config.isRazorpayConfigured ? 'RAZORPAY_TEST' : 'DEMO_GATEWAY',
          gatewayOrderId: orderId,
          notes: 'Test-mode order initialized. No real payment charged.',
        },
        update: {
          method: 'ONLINE_TEST',
          gateway: config.isRazorpayConfigured ? 'RAZORPAY_TEST' : 'DEMO_GATEWAY',
          gatewayOrderId: orderId,
          notes: 'Test-mode order initialized. No real payment charged.',
        },
      });

      res.json({
        orderId,
        amount: booking.totalAmount,
        currency: 'INR',
        isTestMode: true,
        gatewayConfigured: config.isRazorpayConfigured,
        disclaimer:
          'Online payment is in TEST/DEMO mode. Real payment confirmation requires configured gateway keys and webhook verification.',
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/payments/:bookingId/complete-test-online
router.post(
  '/:bookingId/complete-test-online',
  requireAuth,
  async (req: AuthRequest, res, next) => {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: String(req.params.bookingId) },
      });
      if (!booking) throw new ApiError(404, 'Booking not found.');
      if (booking.customerId !== req.user!.id) {
        throw new ApiError(403, 'Not authorized.');
      }

      const fakePaymentId = `pay_test_${crypto.randomBytes(6).toString('hex')}`;
      const payment = await prisma.payment.update({
        where: { bookingId: booking.id },
        data: {
          status: 'PAID_TEST',
          gatewayPaymentId: fakePaymentId,
          paidAt: new Date(),
          isDemo: true,
          notes: 'Simulated test-mode transaction only — NOT a real payment.',
        },
      });

      if (booking.status === 'Pending') {
        const history = safeJsonParse<any[]>(booking.statusHistoryJson, []);
        history.push({
          status: 'Confirmed',
          timestamp: new Date().toISOString(),
          note: 'Test-mode online payment recorded (demo only, no real charge)',
        });
        await prisma.booking.update({
          where: { id: booking.id },
          data: {
            status: 'Confirmed',
            statusHistoryJson: JSON.stringify(history),
          },
        });
      }

      res.json({
        message:
          'Test-mode checkout recorded! No real money was charged (demo simulation).',
        payment,
        realChargeProcessed: false,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

