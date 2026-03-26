import type { ApiEnvelope, ValidationErrorData } from '../types/api';

export class ApiError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string>;
  raw?: unknown;

  constructor(message: string, status: number, data?: ValidationErrorData | unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.raw = data;
    if (data && typeof data === 'object' && 'code' in (data as Record<string, unknown>)) {
      const validation = data as ValidationErrorData;
      this.code = validation.code;
      this.fields = validation.fields;
    }
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const fallback = new ApiError(`HTTP ${response.status}`, response.status);
    try {
      const json = (await response.json()) as ApiEnvelope<ValidationErrorData>;
      return new ApiError(json.message || fallback.message, response.status, json.data);
    } catch {
      return fallback;
    }
  }
}
