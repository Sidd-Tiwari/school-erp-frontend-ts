import { apiClient } from '../lib/api-client';
import type { DailyAttendanceReport, ExamPerformanceReport, MonthlyCollectionReport, StudentStrengthReport } from '../types/report';

export const reportApi = {
  getStudentStrength() {
    return apiClient.get<StudentStrengthReport>('/api/reports/cbse/student-strength');
  },
  getDailyAttendance(date: string) {
    return apiClient.get<DailyAttendanceReport>(`/api/reports/attendance/daily-summary?date=${date}`);
  },
  getMonthlyCollection(feeMonth: string) {
    return apiClient.get<MonthlyCollectionReport>(`/api/reports/fees/monthly-collection?feeMonth=${encodeURIComponent(feeMonth)}`);
  },
  getExamPerformance(examId: number) {
    return apiClient.get<ExamPerformanceReport>(`/api/reports/exams/performance?examId=${examId}`);
  }
};
