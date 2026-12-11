import type { BookingWithEvent } from '../entities/Booking';

export interface IBookingRepository {
  findById(id: string): Promise<BookingWithEvent | null>;
  findByUserId(userId: string): Promise<BookingWithEvent[]>;
}
