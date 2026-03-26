export interface GuardianDto {
  id: number;
  guardianName: string;
  relationship: string;
  phone?: string | null;
  email?: string | null;
}

export interface StudentDto {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  admissionNo: string;
  className: string;
  section: string;
  rollNumber: number;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: string | null;
  academicYear: string;
  guardian: GuardianDto;
}

export interface StudentCreateRequest {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  admissionNo: string;
  className: string;
  section: string;
  rollNumber: number;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  academicYear: string;
  guardianName: string;
  guardianRelationship: string;
  guardianPhone?: string;
  guardianEmail?: string;
}

export interface StudentUpdateRequest {
  fullName: string;
  email: string;
  phone?: string;
  className: string;
  section: string;
  rollNumber: number;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  academicYear: string;
  guardianName: string;
  guardianRelationship: string;
  guardianPhone?: string;
  guardianEmail?: string;
  active: boolean;
}

export interface StudentSearchParams {
  keyword?: string;
  className?: string;
  section?: string;
  academicYear?: string;
  active?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}
