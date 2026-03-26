export interface ExamScheduleDto {
  id?: number | null;
  subjectName: string;
  examDate: string;
  startTime: string;
  endTime: string;
  maxMarks: number;
}

export interface ExamDto {
  id?: number | null;
  examName: string;
  className: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  schedules: ExamScheduleDto[];
}

export interface ExamResultDto {
  id?: number | null;
  studentId: number;
  studentName?: string;
  subjectName: string;
  maxMarks: number;
  obtainedMarks: number;
  percentage?: number;
}

export interface MarksheetDto {
  studentId: number;
  studentName: string;
  examName: string;
  results: ExamResultDto[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
}
