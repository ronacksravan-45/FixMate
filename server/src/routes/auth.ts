import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../db.js';
import { ROLES, TAMIL_NADU_CITIES } from '../config.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/jwt.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  techRegisterSchema,
} from '../utils/validation.js';
import { ApiError } from '../middleware/error.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

function formatUserResponse(user: {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  preferredCity: string;
  avatarUrl: string | null;
  emailNotifications: boolean;
  smsNotifications: boolean;
  createdAt: Date;
  technicianProfile?: {
    id: string;
    approvalStatus: string;
    rejectionReason: string | null;
    isAvailable: boolean;
    specialization: string;
    isDemo: boolean;
  } | null;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    preferredCity: user.preferredCity,
    avatarUrl: user.avatarUrl,
    emailNotifications: user.emailNotifications,
    smsNotifications: user.smsNotifications,
    createdAt: user.createdAt,
    technicianProfile: user.technicianProfile ?? null,
  };
}

// POST /api/auth/register (Customer Signup)
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = await hashPassword(data.password);
    const validCity =
      TAMIL_NADU_CITIES.find(
        (c) => c.name.toLowerCase() === (data.preferredCity || 'Karur').toLowerCase()
      )?.name || 'Karur';

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email,
        phone: data.phone,
        passwordHash,
        role: ROLES.CUSTOMER,
        preferredCity: validCity,
        customerProfile: {
          create: {
            recentlyViewedJson: '[]',
          },
        },
        notifications: {
          create: {
            title: 'Welcome to FixMate!',
            message: `Your account is ready. Explore verified-style demo home service pros in ${validCity}, Tamil Nadu.`,
            type: 'INFO',
            link: '/home',
          },
        },
      },
      include: { technicianProfile: true },
    });

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/technician/register (Technician Onboarding — stays PENDING)
router.post('/technician/register', async (req, res, next) => {
  try {
    const data = techRegisterSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const validCategories = await prisma.serviceCategory.findMany({
      where: { id: { in: data.categoryIds } },
      select: { id: true },
    });
    if (validCategories.length === 0) {
      throw new ApiError(400, 'Please select valid service categories.');
    }

    const passwordHash = await hashPassword(data.password);
    const primaryCity = data.serviceLocations[0] || 'Karur';

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email,
        phone: data.phone,
        passwordHash,
        role: ROLES.TECHNICIAN,
        preferredCity: primaryCity,
        technicianProfile: {
          create: {
            specialization: data.specialization,
            experienceYears: data.experienceYears,
            bio: data.bio,
            startingPrice: data.startingPrice,
            serviceLocations: JSON.stringify(data.serviceLocations),
            approvalStatus: 'PENDING',
            isAvailable: true,
            isDemo: false,
            categories: {
              create: validCategories.map((c) => ({ categoryId: c.id })),
            },
            availability: {
              create: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
                dayOfWeek,
                startTime: '08:00',
                endTime: '20:00',
                isActive: dayOfWeek !== 0,
              })),
            },
          },
        },
        notifications: {
          create: {
            title: 'Application Submitted',
            message:
              'Your technician profile is pending admin approval. You will be notified once approved.',
            type: 'APPROVAL',
            link: '/technician/dashboard',
          },
        },
      },
      include: { technicianProfile: true },
    });

    // Notify all admins about the new technician application
    const admins = await prisma.user.findMany({
      where: { role: ROLES.ADMIN },
      select: { id: true },
    });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          title: 'New Technician Pending Approval',
          message: `${user.name} applied for ${data.specialization} in ${data.serviceLocations.join(', ')}.`,
          type: 'APPROVAL',
          link: '/admin',
        })),
      });
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.status(201).json({
      message: 'Registration submitted. Your account is pending admin approval.',
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        technicianProfile: {
          select: {
            id: true,
            approvalStatus: true,
            rejectionReason: true,
            isAvailable: true,
            specialization: true,
            isDemo: true,
          },
        },
      },
    });

    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Contact support.');
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.json({
      message: 'Signed in successfully.',
      token,
      user: formatUserResponse(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out successfully.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        technicianProfile: {
          select: {
            id: true,
            approvalStatus: true,
            rejectionReason: true,
            isAvailable: true,
            specialization: true,
            isDemo: true,
          },
        },
      },
    });
    if (!user) throw new ApiError(404, 'User not found.');
    res.json({ user: formatUserResponse(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password (Demo-friendly recovery flow)
router.post('/forgot-password', async (req, res, next) => {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const email = data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Avoid account enumeration in production
      res.json({
        message: 'If an account matches that email, a password reset link has been generated.',
      });
      return;
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiresAt },
    });

    res.json({
      message:
        'Reset link generated! Because email SMTP is not configured in local demo mode, use the reset token below.',
      demoMode: true,
      demoResetToken: resetToken,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const user = await prisma.user.findFirst({
      where: {
        resetToken: data.token,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      throw new ApiError(400, 'Reset token is invalid or has expired.');
    }

    const passwordHash = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    res.json({ message: 'Password updated successfully. Please sign in.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = changePasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) throw new ApiError(404, 'User not found.');

    const valid = await verifyPassword(data.currentPassword, user.passwordHash);
    if (!valid) {
      throw new ApiError(400, 'Current password is incorrect.');
    }

    const passwordHash = await hashPassword(data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;

