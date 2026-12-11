import { Router } from 'express';
import { BookingService } from '../../application/services/BookingService';
import type { ITokenService } from '../../domain/ports/ITokenService';
import { BookingController } from '../controllers/BookingController';
import { authenticate } from '../middleware/authMiddleware';

export function createBookingRouter(
  bookingService: BookingService,
  tokenService: ITokenService,
): Router {
  const router = Router();
  const controller = new BookingController(bookingService);

  router.use(authenticate(tokenService));
  router.get('/me', controller.listMine);
  router.post('/:id/cancel', controller.cancel);

  return router;
}
