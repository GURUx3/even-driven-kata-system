import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { EventService } from '../../application/services/EventService';
import { createEventSchema, searchEventsSchema, updateEventSchema } from '../validators/eventSchemas';
import { addSeatsSchema } from '../validators/bookingSchemas';

/**
 * Validates event request data and delegates use cases to EventService.
 */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  readonly create: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    const input = createEventSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.eventService
      .create(input.data)
      .then((event) => res.status(201).json(event))
      .catch(next);
  };

  readonly listUpcoming: RequestHandler = (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    void this.eventService
      .listUpcoming()
      .then((events) => res.status(200).json({ events }))
      .catch(next);
  };

  readonly search: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    const input = searchEventsSchema.safeParse(req.query);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.eventService
      .search(input.data)
      .then((events) => res.status(200).json({ events }))
      .catch(next);
  };

  readonly update: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    const input = updateEventSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.eventService
      .update(req.params.id, input.data)
      .then((event) => res.status(200).json(event))
      .catch(next);
  };

  readonly delete: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    void this.eventService
      .delete(req.params.id)
      .then(() => res.status(204).end())
      .catch(next);
  };

  readonly addSeats: RequestHandler = (req: Request, res: Response, next: NextFunction): void => {
    const input = addSeatsSchema.safeParse(req.body);
    if (!input.success) {
      next(input.error);
      return;
    }

    void this.eventService
      .addSeats(req.params.id, input.data.seats)
      .then((event) => res.status(200).json(event))
      .catch(next);
  };
}
