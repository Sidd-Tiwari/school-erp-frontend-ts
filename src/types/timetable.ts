export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface TimetableEntryDto {
  id?: number | null;
  className: string;
  section: string;
  dayOfWeek: DayOfWeek;
  subjectName: string;
  facultyName: string;
  startTime: string;
  endTime: string;
}
