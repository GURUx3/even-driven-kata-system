import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '../../domain/errors';
import type { ITokenService } from '../../domain/ports/ITokenService';

/**
 * Verifies the Bearer JWT and attaches the decoded user payload to req.user.
 */
export function authenticate(tokenService: ITokenService): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
      return;
    }

    try {
      req.user = tokenService.verify(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Ensures the authenticated user has the ADMIN role.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
    return;
  }

  if (req.user.role !== 'ADMIN') {
    next(new ForbiddenError('Administrator privileges are required', 'FORBIDDEN'));
    return;
  }

  next();
}
