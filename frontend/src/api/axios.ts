import axios, { type InternalAxiosRequestConfig } from 'axios';

export const AUTH_TOKEN_KEY = 'token';
export const AUTH_USER_KEY = 'auth_user';
const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE_URL =
  rawBaseUrl && rawBaseUrl.length > 0
    ? rawBaseUrl.replace(/\/+$/, '')
    : DEFAULT_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const token =
      window.localStorage.getItem(AUTH_TOKEN_KEY) ??
      window.sessionStorage.getItem(AUTH_TOKEN_KEY);
    return token && token.trim().length > 0 ? token.trim() : null;
  } catch {
    return null;
  }
};

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
