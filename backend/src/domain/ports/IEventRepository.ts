import type { CreateEventData, Event, EventSearchCriteria, UpdateEventData } from '../entities/Event';

export interface IEventRepository {
  findById(id: string): Promise<Event | null>;
  findByEventCode(eventCode: string): Promise<Event | null>;
  create(data: CreateEventData): Promise<Event>;
  findUpcoming(now: Date): Promise<Event[]>;
  search(criteria: EventSearchCriteria, now: Date): Promise<Event[]>;
  update(id: string, data: UpdateEventData): Promise<Event>;
  addSeats(id: string, seats: number): Promise<Event>;
  delete(id: string): Promise<void>;
}
