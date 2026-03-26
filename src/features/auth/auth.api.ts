import { apiClient } from '../../lib/api-client';
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  UserSummary
} from '../../types/auth';

export const authApi = {
  login(payload: LoginRequest) {
    return apiClient.post<LoginResponse>('/api/auth/login', payload, { skipAuth: true });
  },
  refresh(payload: RefreshTokenRequest) {
    return apiClient.post<LoginResponse>('/api/auth/refresh', payload, { skipAuth: true });
  },
  me() {
    return apiClient.get<UserSummary>('/api/auth/me');
  },
  changePassword(payload: ChangePasswordRequest) {
    return apiClient.post<void>('/api/auth/change-password', payload);
  },
  forgotPassword(payload: ForgotPasswordRequest) {
    return apiClient.post<unknown>('/api/auth/forgot-password', payload, { skipAuth: true });
  }
};
