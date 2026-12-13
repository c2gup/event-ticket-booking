import type { EventCategory } from './event.types';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface PopulatedBookingEvent {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: string;
  ticketPrice: number;
}

export interface Booking<TEvent = string | PopulatedBookingEvent> {
  _id: string;
  user: string;
  event: TEvent;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export type PopulatedBooking = Booking<PopulatedBookingEvent | null>;

export interface BookEventRequest {
  tickets: number;
}
