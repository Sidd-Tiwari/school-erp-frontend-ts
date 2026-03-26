export interface FacultySubjectDto {
  subjectName: string;
  className: string;
}

export interface FacultyDto {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  employeeCode: string;
  department: string;
  designation?: string | null;
  qualification?: string | null;
  joiningDate?: string | null;
  subjects: FacultySubjectDto[];
}

export interface FacultyCreateRequest {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  employeeCode: string;
  department: string;
  designation?: string;
  qualification?: string;
  joiningDate?: string;
  subjects: FacultySubjectDto[];
}
