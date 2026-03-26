import { apiClient } from '../lib/api-client';
import type { DayOfWeek, TimetableEntryDto } from '../types/timetable';

export const timetableApi = {
  save(payload: TimetableEntryDto) {
    return apiClient.post<TimetableEntryDto>('/api/timetable', payload);
  },
  list(className: string, section: string, dayOfWeek?: DayOfWeek) {
    const search = new URLSearchParams({ className, section });
    if (dayOfWeek) search.set('dayOfWeek', dayOfWeek);
    return apiClient.get<TimetableEntryDto[]>(`/api/timetable?${search.toString()}`);
  },
  remove(id: number) {
    return apiClient.delete<void>(`/api/timetable/${id}`);
  }
};
