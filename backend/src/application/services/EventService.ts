import { ConflictError, NotFoundError } from '../../domain/errors';
import type { Event, EventSearchCriteria, UpdateEventData } from '../../domain/entities/Event';
import type { IEventRepository } from '../../domain/ports/IEventRepository';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from '../dto/eventDtos';

function normalizeEventCode(eventCode: string): string {
  return eventCode.trim();
}

function toCreateData(input: CreateEventInput) {
  return {
    eventCode: normalizeEventCode(input.eventCode),
    name: input.name.trim(),
    venue: input.venue.trim(),
    category: input.category.trim().toLowerCase(),
    dateTime: new Date(input.dateTime),
    ticketPrice: input.ticketPrice,
    seatsAvailable: input.seatsAvailable,
  };
}

function toSearchCriteria(input: SearchEventsInput): EventSearchCriteria {
  return {
    ...input,
    category: input.category?.trim().toLowerCase(),
    startDate: input.startDate === undefined ? undefined : new Date(input.startDate),
    endDate: input.endDate === undefined ? undefined : new Date(input.endDate),
  };
}

/**
 * Coordinates event CRUD and search use cases using the event repository port.
 */
export class EventService {
  constructor(
    private readonly eventRepository: IEventRepository,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async create(input: CreateEventInput): Promise<Event> {
    const data = toCreateData(input);
    if (await this.eventRepository.findByEventCode(data.eventCode)) {
      throw new ConflictError('An event with this event code already exists', 'EVENT_CODE_ALREADY_EXISTS');
    }

    return this.eventRepository.create(data);
  }

  async listUpcoming(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(this.clock());
  }

  async search(input: SearchEventsInput): Promise<Event[]> {
    return this.eventRepository.search(toSearchCriteria(input), this.clock());
  }

  async update(id: string, input: UpdateEventInput): Promise<Event> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Event ${id} was not found`, 'EVENT_NOT_FOUND');
    }

    const data: UpdateEventData = {};
    if (input.eventCode !== undefined) {
      data.eventCode = normalizeEventCode(input.eventCode);
    }
    if (input.name !== undefined) {
      data.name = input.name.trim();
    }
    if (input.venue !== undefined) {
      data.venue = input.venue.trim();
    }
    if (input.category !== undefined) {
      data.category = input.category.trim().toLowerCase();
    }
    if (input.dateTime !== undefined) {
      data.dateTime = new Date(input.dateTime);
    }
    if (input.ticketPrice !== undefined) {
      data.ticketPrice = input.ticketPrice;
    }
    if (input.seatsAvailable !== undefined) {
      data.seatsAvailable = input.seatsAvailable;
    }

    if (data.eventCode !== undefined) {
      const owner = await this.eventRepository.findByEventCode(data.eventCode);
      if (owner && owner.id !== id) {
        throw new ConflictError(
          'An event with this event code already exists',
          'EVENT_CODE_ALREADY_EXISTS',
        );
      }
    }

    return this.eventRepository.update(id, data);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    if (!(await this.eventRepository.findById(id))) {
      throw new NotFoundError(`Event ${id} was not found`, 'EVENT_NOT_FOUND');
    }

    return this.eventRepository.addSeats(id, seats);
  }

  async delete(id: string): Promise<void> {
    if (!(await this.eventRepository.findById(id))) {
      throw new NotFoundError(`Event ${id} was not found`, 'EVENT_NOT_FOUND');
    }

    await this.eventRepository.delete(id);
  }
}
