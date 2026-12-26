import { NextFunction, Request, Response } from 'express';
import { AUTH_COOKIE_NAME, TokenPayload, verifyToken } from '../utils/jwt.js';
import { prisma } from '../db.js';
import { ApiError } from './error.js';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    preferredCity: string;
    avatarUrl: string | null;
    isActive: boolean;
    technicianProfileId?: string | null;
    approvalStatus?: string | null;
  };
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken && typeof cookieToken === 'string') return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function loadUserFromToken(token: string) {
  const decoded: TokenPayload = verifyToken(token);
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      preferredCity: true,
      avatarUrl: true,
      isActive: true,
      technicianProfile: {
        select: {
          id: true,
          approvalStatus: true,
        },
      },
    },
  });

  if (!user || !user.isActive) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    preferredCity: user.preferredCity,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    technicianProfileId: user.technicianProfile?.id ?? null,
    approvalStatus: user.technicianProfile?.approvalStatus ?? null,
  };
}

export async function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required. Please sign in.');
    }
    const user = await loadUserFromToken(token);
    if (!user) {
      throw new ApiError(401, 'Session invalid or account deactivated.');
    }
    req.user = user;
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
    } else {
      next(new ApiError(401, 'Invalid or expired session. Please sign in again.'));
    }
  }
}

export async function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = extractToken(req);
    if (token) {
      const user = await loadUserFromToken(token);
      if (user) req.user = user;
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to access this resource.'));
      return;
    }
    next();
  };
}

