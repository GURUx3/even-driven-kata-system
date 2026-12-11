import type { Booking, CreateBookingData } from '../entities/Booking';
import type { Event } from '../entities/Event';

export interface IBookingTransaction {
  reserveSeats(eventId: string, tickets: number, now: Date): Promise<Event | null>;
  createBooking(data: CreateBookingData): Promise<Booking>;
  cancelAndRestoreSeats(bookingId: string, userId: string, now: Date): Promise<Booking | null>;
}

export interface IUnitOfWork {
  execute<T>(operation: (transaction: IBookingTransaction) => Promise<T>): Promise<T>;
}
