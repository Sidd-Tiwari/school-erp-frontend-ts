export interface GrievanceDto {
  id?: number | null;
  subjectLine: string;
  descriptionText: string;
  status?: string | null;
  raisedByUserId?: number | null;
  raisedByName?: string | null;
}
