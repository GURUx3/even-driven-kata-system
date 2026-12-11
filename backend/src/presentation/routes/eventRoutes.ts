import { Router } from 'express';
import { BookingService } from '../../application/services/BookingService';
import { EventService } from '../../application/services/EventService';
import type { ITokenService } from '../../domain/ports/ITokenService';
import { BookingController } from '../controllers/BookingController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import { EventController } from '../controllers/EventController';

export function createEventRouter(
  eventService: EventService,
  bookingService: BookingService,
  tokenService: ITokenService,
): Router {
  const router = Router();
  const controller = new EventController(eventService);
  const bookingController = new BookingController(bookingService);
  const requireAuthentication = authenticate(tokenService);

  router.use(requireAuthentication);
  router.get('/search', controller.search);
  router.get('/', controller.listUpcoming);
  router.post('/:id/book', bookingController.book);
  router.post('/:id/add-seats', requireAdmin, controller.addSeats);
  router.post('/', requireAdmin, controller.create);
  router.put('/:id', requireAdmin, controller.update);
  router.delete('/:id', requireAdmin, controller.delete);

  return router;
}
