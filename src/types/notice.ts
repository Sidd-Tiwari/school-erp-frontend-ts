export interface NoticeDto {
  id?: number | null;
  noticeTitle: string;
  noticeBody: string;
  targetRole?: string | null;
  publishedDate: string;
  active: boolean;
}
