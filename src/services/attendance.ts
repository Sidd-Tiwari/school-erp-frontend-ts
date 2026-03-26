import { apiClient } from '../lib/api-client';
import type { AttendanceMarkRequest, AttendanceRecord, AttendanceSummaryDto } from '../types/attendance';

export const attendanceApi = {
  mark(payload: AttendanceMarkRequest) {
    return apiClient.post<AttendanceRecord[]>('/api/attendance/mark', payload);
  },
  getByDate(date: string) {
    return apiClient.get<AttendanceRecord[]>(`/api/attendance?date=${date}`);
  },
  getSummary(studentId: number, from: string, to: string) {
    return apiClient.get<AttendanceSummaryDto>(`/api/attendance/summary/${studentId}?from=${from}&to=${to}`);
  }
};
