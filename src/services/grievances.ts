import { apiClient } from '../lib/api-client';
import type { GrievanceDto } from '../types/grievance';

export const grievanceApi = {
  create(payload: GrievanceDto) {
    return apiClient.post<GrievanceDto>('/api/grievances', payload);
  },
  listAll() {
    return apiClient.get<GrievanceDto[]>('/api/grievances');
  },
  listMine() {
    return apiClient.get<GrievanceDto[]>('/api/grievances/mine');
  },
  updateStatus(id: number, status: string) {
    return apiClient.patch<GrievanceDto>(`/api/grievances/${id}/status?status=${encodeURIComponent(status)}`);
  }
};
