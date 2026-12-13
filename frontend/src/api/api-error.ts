import { isAxiosError } from 'axios';
import type { ApiErrorResponse } from '../types';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
  statusCode?: number;
}

export const parseApiError = (error: unknown): ParsedApiError => {
  if (!isAxiosError<ApiErrorResponse>(error)) {
    return {
      message: 'Something went wrong. Please try again.',
      fieldErrors: {},
    };
  }

  if (!error.response) {
    return {
      message:
        'Unable to reach the server. Please check your connection and try again.',
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(data?.errors)) {
    for (const issue of data.errors) {
      const firstKey = issue.path?.[0];
      if (
        (typeof firstKey === 'string' || typeof firstKey === 'number') &&
        issue.message
      ) {
        const key = String(firstKey);
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
    }
  }

  const firstFieldError = Object.values(fieldErrors)[0];
  let message =
    typeof data?.message === 'string' && data.message.trim().length > 0
      ? data.message
      : 'Request failed. Please try again.';

  if (status === 400 && firstFieldError) {
    message = firstFieldError;
  } else if (status >= 500) {
    message =
      'A server error occurred while processing your request. Please try again shortly.';
  }

  return {
    message,
    fieldErrors,
    statusCode: status,
  };
};
