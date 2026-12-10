import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../domain/errors';

interface ErrorPayload {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

type DomainErrorConstructor = abstract new (
  message: string,
  code: string,
  details?: unknown,
) => DomainError;

const DOMAIN_STATUS_MAP: ReadonlyArray<[DomainErrorConstructor, number]> = [
  [ValidationError, 400],
  [UnauthorizedError, 401],
  [ForbiddenError, 403],
  [NotFoundError, 404],
  [ConflictError, 409],
];

function resolveDomainStatusCode(error: DomainError): number {
  const match = DOMAIN_STATUS_MAP.find(([ErrorClass]) => error instanceof ErrorClass);
  return match ? match[1] : 400;
}

/**
 * Handles requests to unmatched API routes with a structured 404 payload.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`, 'ROUTE_NOT_FOUND'));
}

/**
 * Central Express error handler mapping domain and validation errors to
 * consistent JSON responses without exposing internal error details.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof DomainError) {
    const payload: ErrorPayload = {
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    };
    res.status(resolveDomainStatusCode(err)).json(payload);
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details,
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
