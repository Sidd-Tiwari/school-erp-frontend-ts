import { apiClient } from '../lib/api-client';
import type { PageResponse } from '../types/api';
import type { StudentCreateRequest, StudentDto, StudentSearchParams, StudentUpdateRequest } from '../types/student';

function toSearchQuery(params: StudentSearchParams) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  return search.toString();
}

export const studentApi = {
  list(params: StudentSearchParams) {
    const query = toSearchQuery(params);
    return apiClient.get<PageResponse<StudentDto>>(`/api/students${query ? `?${query}` : ''}`);
  },
  get(id: number) {
    return apiClient.get<StudentDto>(`/api/students/${id}`);
  },
  create(payload: StudentCreateRequest) {
    return apiClient.post<StudentDto>('/api/students', payload);
  },
  update(id: number, payload: StudentUpdateRequest) {
    return apiClient.put<StudentDto>(`/api/students/${id}`, payload);
  },
  remove(id: number) {
    return apiClient.delete<void>(`/api/students/${id}`);
  }
};
