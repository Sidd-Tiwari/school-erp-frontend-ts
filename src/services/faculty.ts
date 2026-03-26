import { apiClient } from '../lib/api-client';
import type { FacultyCreateRequest, FacultyDto } from '../types/faculty';

export const facultyApi = {
  list() {
    return apiClient.get<FacultyDto[]>('/api/faculty');
  },
  get(id: number) {
    return apiClient.get<FacultyDto>(`/api/faculty/${id}`);
  },
  create(payload: FacultyCreateRequest) {
    return apiClient.post<FacultyDto>('/api/faculty', payload);
  },
  remove(id: number) {
    return apiClient.delete<void>(`/api/faculty/${id}`);
  }
};
