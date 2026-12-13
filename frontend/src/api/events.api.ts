import api from './axios';
import type {
  AddSeatsRequest,
  ApiMessageResponse,
  ApiSuccessResponse,
  CreateEventRequest,
  EventItem,
  SearchEventsQuery,
  UpdateEventRequest,
} from '../types';

export const getUpcomingEvents = async (): Promise<EventItem[]> => {
  const response = await api.get<ApiSuccessResponse<EventItem[]>>('/events');
  return response.data.data;
};

export const searchUpcomingEvents = async (
  filters: SearchEventsQuery
): Promise<EventItem[]> => {
  const params: Record<string, string | number> = {};

  if (filters.name?.trim()) params.name = filters.name.trim();
  if (filters.venue?.trim()) params.venue = filters.venue.trim();
  if (filters.category) params.category = filters.category;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    params.minPrice = filters.minPrice;
  }
  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    params.maxPrice = filters.maxPrice;
  }

  const response = await api.get<ApiSuccessResponse<EventItem[]>>(
    '/events/search',
    { params }
  );
  return response.data.data;
};

export const createEvent = async (
  payload: CreateEventRequest
): Promise<EventItem> => {
  const response = await api.post<ApiSuccessResponse<EventItem>>(
    '/events',
    payload
  );
  return response.data.data;
};

export const updateEvent = async (
  eventId: string,
  payload: UpdateEventRequest
): Promise<EventItem> => {
  const response = await api.put<ApiSuccessResponse<EventItem>>(
    `/events/${eventId}`,
    payload
  );
  return response.data.data;
};

export const deleteEvent = async (
  eventId: string
): Promise<ApiMessageResponse> => {
  const response = await api.delete<ApiMessageResponse>(`/events/${eventId}`);
  return response.data;
};

export const addEventSeats = async (
  eventId: string,
  payload: AddSeatsRequest
): Promise<EventItem> => {
  const response = await api.post<ApiSuccessResponse<EventItem>>(
    `/events/${eventId}/add-seats`,
    payload
  );
  return response.data.data;
};
