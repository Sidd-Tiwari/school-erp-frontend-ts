import { apiClient } from '../lib/api-client';
import type { FeeDefaulterDto, FeePaymentDto, FeePaymentRequest, FeeStructureDto } from '../types/fee';

export const feeApi = {
  upsertStructure(payload: FeeStructureDto) {
    return apiClient.post<FeeStructureDto>('/api/fees/structures', payload);
  },
  getStructures() {
    return apiClient.get<FeeStructureDto[]>('/api/fees/structures');
  },
  recordPayment(payload: FeePaymentRequest) {
    return apiClient.post<FeePaymentDto>('/api/fees/payments', payload);
  },
  getPaymentsByStudent(studentId: number) {
    return apiClient.get<FeePaymentDto[]>(`/api/fees/payments/student/${studentId}`);
  },
  getDefaulters(params: { feeMonth: string; className: string; academicYear: string }) {
    const search = new URLSearchParams(params).toString();
    return apiClient.get<FeeDefaulterDto[]>(`/api/fees/defaulters?${search}`);
  }
};
