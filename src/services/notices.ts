import { apiClient } from '../lib/api-client';
import type { NoticeDto } from '../types/notice';

export const noticeApi = {
  create(payload: NoticeDto) {
    return apiClient.post<NoticeDto>('/api/notices', payload);
  },
  list() {
    return apiClient.get<NoticeDto[]>('/api/notices');
  },
  listPublic() {
    return apiClient.get<NoticeDto[]>('/api/notices/public', { skipAuth: true });
  },
  remove(id: number) {
    return apiClient.delete<void>(`/api/notices/${id}`);
  }
};
