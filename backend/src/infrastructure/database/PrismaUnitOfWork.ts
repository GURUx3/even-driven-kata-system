import { type Prisma, type PrismaClient } from '@prisma/client';
import type { Booking, CreateBookingData } from '../../domain/entities/Booking';
import type { Event } from '../../domain/entities/Event';
import type { IBookingTransaction, IUnitOfWork } from '../../domain/ports/IUnitOfWork';

function toDomainEvent(event: {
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
}): Event {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime,
    ticketPrice: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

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

class PrismaBookingTransaction implements IBookingTransaction {
  constructor(private readonly transaction: Prisma.TransactionClient) {}

  async reserveSeats(eventId: string, tickets: number, now: Date): Promise<Event | null> {
    const result = await this.transaction.event.updateMany({
      where: {
        id: eventId,
        dateTime: { gt: now },
        seatsAvailable: { gte: tickets },
      },
      data: { seatsAvailable: { decrement: tickets } },
    });
    if (result.count !== 1) {
      return null;
    }

    const event = await this.transaction.event.findUniqueOrThrow({ where: { id: eventId } });
    return toDomainEvent(event);
  }

  async createBooking(data: CreateBookingData): Promise<Booking> {
    const booking = await this.transaction.booking.create({ data });
    return toDomainBooking(booking);
  }

  async cancelAndRestoreSeats(
    bookingId: string,
    userId: string,
    now: Date,
  ): Promise<Booking | null> {
    const result = await this.transaction.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: 'confirmed',
        event: { is: { dateTime: { gt: now } } },
      },
      data: { status: 'cancelled' },
    });
    if (result.count !== 1) {
      return null;
    }

    const booking = await this.transaction.booking.findUniqueOrThrow({
      where: { id: bookingId },
    });
    await this.transaction.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });
    return toDomainBooking(booking);
  }
}

/**
 * Executes multi-record booking and cancellation changes in database transactions.
 */
export class PrismaUnitOfWork implements IUnitOfWork {
  constructor(private readonly prisma: PrismaClient) {}

  execute<T>(operation: (transaction: IBookingTransaction) => Promise<T>): Promise<T> {
    return this.prisma.$transaction((transaction) =>
      operation(new PrismaBookingTransaction(transaction)),
    );
  }
}
