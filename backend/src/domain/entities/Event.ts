export interface Event {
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
}

export type CreateEventData = Omit<Event, 'id' | 'createdAt' | 'updatedAt'>;

export type UpdateEventData = Partial<CreateEventData>;

export interface EventSearchCriteria {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}
