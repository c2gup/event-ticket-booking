export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre';

export interface EventItem {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventRequest {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: string;
  ticketPrice: number;
  totalSeats: number;
}

export type UpdateEventRequest = Partial<Omit<CreateEventRequest, 'eventCode'>>;

export interface AddSeatsRequest {
  seats: number;
}

export interface SearchEventsQuery {
  name?: string;
  venue?: string;
  category?: EventCategory;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}
