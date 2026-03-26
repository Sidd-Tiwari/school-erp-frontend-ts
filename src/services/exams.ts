import { apiClient } from '../lib/api-client';
import type { ExamDto, ExamResultDto, MarksheetDto } from '../types/exam';

export const examApi = {
  create(payload: ExamDto) {
    return apiClient.post<ExamDto>('/api/exams', payload);
  },
  list(className: string, academicYear: string) {
    const search = new URLSearchParams({ className, academicYear }).toString();
    return apiClient.get<ExamDto[]>(`/api/exams?${search}`);
  },
  recordResult(examId: number, studentId: number, payload: ExamResultDto) {
    return apiClient.post<ExamResultDto>(`/api/exams/${examId}/results/${studentId}`, payload);
  },
  getMarksheet(examId: number, studentId: number) {
    return apiClient.get<MarksheetDto>(`/api/exams/${examId}/marksheet/${studentId}`);
  }
};
