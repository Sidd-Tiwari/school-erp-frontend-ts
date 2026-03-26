export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  sort: string;
}

export interface ApiProblem {
  title?: string;
  detail?: string;
  status?: number;
}

export interface ValidationErrorData {
  code: string;
  fields?: Record<string, string>;
}
