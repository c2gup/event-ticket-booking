import api from './axios';
import type {
  ApiSuccessResponse,
  EventItem,
  SearchEventsQuery,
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
