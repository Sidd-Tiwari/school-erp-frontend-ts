export interface StudentStrengthReport {
  totalStudents: number;
  classStrength: Array<{ classSection: string; count: number }>;
}

export interface DailyAttendanceReport {
  totalRecords: number;
  date: string;
  byStatus: Record<string, number>;
}

export interface MonthlyCollectionReport {
  feeMonth: string;
  totalCollection: number;
  transactionCount: number;
}

export interface ExamPerformanceReport {
  examId: number;
  averagePercentage: number;
  topPerformer?: string;
  totalResults: number;
}
