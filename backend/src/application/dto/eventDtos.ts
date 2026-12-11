import type { EventSearchCriteria } from '../../domain/entities/Event';

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface SearchEventsInput extends Omit<EventSearchCriteria, 'startDate' | 'endDate'> {
  startDate?: string;
  endDate?: string;
}
