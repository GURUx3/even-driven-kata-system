import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { BookingService } from '../../application/services/BookingService';
import { UnauthorizedError } from '../../domain/errors';
import { bookTicketsSchema } from '../validators/bookingSchemas';

/**
 * Parses booking HTTP requests and delegates business rules to BookingService.
 */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  readonly book: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    const input = bookTicketsSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }
    if (!req.user) {
      next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
      return;
    }

    void this.bookingService
      .book(req.user.userId, req.params.id, input.data.tickets)
      .then((booking) => res.status(201).json({ booking }))
      .catch(next);
  };

  readonly listMine: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
      return;
    }

    void this.bookingService
      .listForUser(req.user.userId)
      .then((bookings) => res.status(200).json({ bookings }))
      .catch(next);
  };

  readonly cancel: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication token is required', 'UNAUTHORIZED'));
      return;
    }

    void this.bookingService
      .cancel(req.params.id, req.user.userId)
      .then((booking) => res.status(200).json(booking))
      .catch(next);
  };
}
