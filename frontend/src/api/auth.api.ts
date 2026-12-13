import api from './axios';
import { parseApiError, type ParsedApiError } from './api-error';
import type {
  ApiSuccessResponse,
  AuthData,
  LoginRequest,
  RegisterRequest,
} from '../types';

export type { ParsedApiError };

export const parseAuthApiError = parseApiError;

export const loginUser = async (payload: LoginRequest): Promise<AuthData> => {
  const response = await api.post<ApiSuccessResponse<AuthData>>(
    '/auth/login',
    payload
  );
  return response.data.data;
};

export const registerUser = async (
  payload: RegisterRequest
): Promise<AuthData> => {
  const response = await api.post<ApiSuccessResponse<AuthData>>(
    '/auth/register',
    payload
  );
  return response.data.data;
};
