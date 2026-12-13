export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiMessageResponse {
  success: true;
  message: string;
}

export interface ValidationIssue {
  path?: Array<string | number>;
  message: string;
  code?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationIssue[];
}

export type HealthResponse = ApiMessageResponse;
