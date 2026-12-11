import type { Booking, BookingWithEvent } from '../../domain/entities/Booking';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../domain/errors';
import type { IBookingRepository } from '../../domain/ports/IBookingRepository';
import type { IEventRepository } from '../../domain/ports/IEventRepository';
import type { IUnitOfWork } from '../../domain/ports/IUnitOfWork';

/**
 * Coordinates booking rules while delegating atomic persistence to the unit of work.
 */
export class BookingService {
  constructor(
    private readonly unitOfWork: IUnitOfWork,
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('Tickets must be a positive whole number', 'INVALID_TICKET_COUNT');
    }

    const now = this.clock();
    const booking = await this.unitOfWork.execute(async (transaction) => {
      const event = await transaction.reserveSeats(eventId, tickets, now);
      if (!event) {
        return null;
      }

      return transaction.createBooking({
        userId,
        eventId,
        tickets,
        totalPrice: event.ticketPrice * tickets,
        bookedAt: now,
        status: 'confirmed',
      });
    });

    if (booking) {
      return booking;
    }

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError(`Event ${eventId} was not found`, 'EVENT_NOT_FOUND');
    }
    if (event.dateTime.getTime() <= now.getTime()) {
      throw new ValidationError('Events that have started cannot be booked', 'EVENT_ALREADY_STARTED');
    }

    throw new ConflictError('There are not enough seats available', 'INSUFFICIENT_SEATS');
  }

  async listForUser(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findByUserId(userId);
  }

  async cancel(bookingId: string, userId: string): Promise<Booking> {
    const now = this.clock();
    const booking = await this.unitOfWork.execute((transaction) =>
      transaction.cancelAndRestoreSeats(bookingId, userId, now),
    );
    if (booking) {
      return booking;
    }

    const existing = await this.bookingRepository.findById(bookingId);
    if (!existing) {
      throw new NotFoundError(`Booking ${bookingId} was not found`, 'BOOKING_NOT_FOUND');
    }
    if (existing.userId !== userId) {
      throw new ForbiddenError('Only the booking owner can cancel this booking', 'FORBIDDEN');
    }
    if (existing.event.dateTime.getTime() <= now.getTime()) {
      throw new ValidationError('Bookings cannot be cancelled after the event starts', 'EVENT_ALREADY_STARTED');
    }

    throw new ValidationError('This booking has already been cancelled', 'BOOKING_ALREADY_CANCELLED');
  }
}
