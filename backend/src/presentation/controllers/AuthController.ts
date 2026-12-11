import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { AuthService } from '../../application/services/AuthService';
import { loginSchema, registerSchema } from '../validators/authSchemas';

/**
 * Parses HTTP input and delegates authentication use cases to AuthService.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  readonly register: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    const input = registerSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.authService
      .register(input.data)
      .then((result) => res.status(201).json(result))
      .catch(next);
  };

  readonly login: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    const input = loginSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.authService
      .login(input.data)
      .then((result) => res.status(200).json(result))
      .catch(next);
  };
}
