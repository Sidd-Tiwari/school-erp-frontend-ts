export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';

export interface AttendanceItem {
  studentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceMarkRequest {
  attendanceDate: string;
  records: AttendanceItem[];
}

export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentName: string;
  admissionNo: string;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string | null;
}

export interface AttendanceSummaryDto {
  studentId: number;
  studentName: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  leaveCount: number;
  totalMarked: number;
}
