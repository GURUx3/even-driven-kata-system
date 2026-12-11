import type { PrismaClient } from '@prisma/client';
import type { Booking, BookingWithEvent } from '../../domain/entities/Booking';
import type { IBookingRepository } from '../../domain/ports/IBookingRepository';

function toDomainBooking(booking: {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: 'confirmed' | 'cancelled';
}): Booking {
  return {
    id: booking.id,
    userId: booking.userId,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPrice: booking.totalPrice,
    bookedAt: booking.bookedAt,
    status: booking.status,
  };
}

function toBookingWithEvent(booking: {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: 'confirmed' | 'cancelled';
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: number;
    seatsAvailable: number;
    createdAt: Date;
    updatedAt: Date;
  };
}): BookingWithEvent {
  return {
    ...toDomainBooking(booking),
    event: booking.event,
  };
}

/**
 * Reads a user's bookings and their associated event data from Prisma.
 */
export class PrismaBookingRepository implements IBookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<BookingWithEvent | null> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { event: true },
    });
    return booking ? toBookingWithEvent(booking) : null;
  }

  async findByUserId(userId: string): Promise<BookingWithEvent[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
    return bookings.map(toBookingWithEvent);
  }
}
