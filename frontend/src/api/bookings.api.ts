import api from './axios';
import type {
  ApiSuccessResponse,
  BookEventRequest,
  Booking,
  PopulatedBooking,
} from '../types';

export const bookEventTickets = async (
  eventId: string,
  payload: BookEventRequest
): Promise<Booking<string>> => {
  const response = await api.post<ApiSuccessResponse<Booking<string>>>(
    `/events/${eventId}/book`,
    payload
  );
  return response.data.data;
};

export const getMyBookings = async (): Promise<PopulatedBooking[]> => {
  const response = await api.get<ApiSuccessResponse<PopulatedBooking[]>>(
    '/bookings/me'
  );
  return response.data.data;
};

export const cancelBooking = async (
  bookingId: string
): Promise<Booking<string>> => {
  const response = await api.post<ApiSuccessResponse<Booking<string>>>(
    `/bookings/${bookingId}/cancel`
  );
  return response.data.data;
};
