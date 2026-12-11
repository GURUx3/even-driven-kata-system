import { Prisma, type PrismaClient } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../domain/errors';
import type {
  CreateEventData,
  Event,
  EventSearchCriteria,
  UpdateEventData,
} from '../../domain/entities/Event';
import type { IEventRepository } from '../../domain/ports/IEventRepository';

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

function mapPersistenceError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new ConflictError(
        'An event with this event code already exists',
        'EVENT_CODE_ALREADY_EXISTS',
      );
    }
    if (error.code === 'P2025') {
      throw new NotFoundError('The event was not found', 'EVENT_NOT_FOUND');
    }
  }

  throw error;
}

/**
 * Persists event queries and mutations with the configured Prisma database.
 */
export class PrismaEventRepository implements IEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Event | null> {
    const event = await this.prisma.event.findUnique({ where: { id } });
    return event ? toDomainEvent(event) : null;
  }

  async findByEventCode(eventCode: string): Promise<Event | null> {
    const event = await this.prisma.event.findUnique({ where: { eventCode } });
    return event ? toDomainEvent(event) : null;
  }

  async create(data: CreateEventData): Promise<Event> {
    try {
      return toDomainEvent(await this.prisma.event.create({ data }));
    } catch (error) {
      return mapPersistenceError(error);
    }
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    const events = await this.prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
    return events.map(toDomainEvent);
  }

  async search(criteria: EventSearchCriteria, now: Date): Promise<Event[]> {
    const events = await this.prisma.event.findMany({
      where: {
        dateTime: {
          gt: now,
          ...(criteria.startDate === undefined ? {} : { gte: criteria.startDate }),
          ...(criteria.endDate === undefined ? {} : { lte: criteria.endDate }),
        },
        ...(criteria.name === undefined
          ? {}
          : { name: { contains: criteria.name.trim() } }),
        ...(criteria.venue === undefined
          ? {}
          : { venue: { contains: criteria.venue.trim() } }),
        ...(criteria.category === undefined
          ? {}
          : { category: criteria.category.trim().toLowerCase() }),
        ...(criteria.minPrice === undefined && criteria.maxPrice === undefined
          ? {}
          : {
              ticketPrice: {
                ...(criteria.minPrice === undefined ? {} : { gte: criteria.minPrice }),
                ...(criteria.maxPrice === undefined ? {} : { lte: criteria.maxPrice }),
              },
            }),
      },
      orderBy: { dateTime: 'asc' },
    });

    return events.map(toDomainEvent);
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    try {
      return toDomainEvent(await this.prisma.event.update({ where: { id }, data }));
    } catch (error) {
      return mapPersistenceError(error);
    }
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    try {
      return toDomainEvent(
        await this.prisma.event.update({
          where: { id },
          data: { seatsAvailable: { increment: seats } },
        }),
      );
    } catch (error) {
      return mapPersistenceError(error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.event.delete({ where: { id } });
    } catch (error) {
      mapPersistenceError(error);
    }
  }
}
