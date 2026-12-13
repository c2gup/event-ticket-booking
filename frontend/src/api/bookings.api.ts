import api from './axios';
import type {
  ApiSuccessResponse,
  BookEventRequest,
  Booking,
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
