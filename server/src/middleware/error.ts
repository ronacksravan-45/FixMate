import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import multer from 'multer';

export class ApiError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const first = err.errors[0];
    res.status(400).json({
      error: first?.message || 'Validation failed',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({
      error:
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File too large. Maximum allowed size is 5 MB.'
          : err.message,
    });
    return;
  }

  const errorObj = err as { code?: string; message?: string };
  if (errorObj?.code === 'P2002') {
    res.status(409).json({
      error: 'A record with that unique value already exists.',
    });
    return;
  }

  if (errorObj?.code === 'P2025') {
    res.status(404).json({
      error: 'Requested record was not found.',
    });
    return;
  }

  console.error('[FixMate Error]', err);
  res.status(500).json({
    error: 'Internal server error. Please try again later.',
  });
}

