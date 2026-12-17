import { httpClient } from '../lib/httpClient';
import type { AuthResponse, LoginRequest, RegisterRequest, UserProfile } from '../types/api';

/**
 * Dịch vụ giao tiếp với Identity.API thông qua cổng duy nhất ApiGateway.
 * Bao gồm: Đăng nhập, Đăng ký (Driver/Admin) và Xác thực lại hồ sơ cá nhân từ JWT Claims.
 */
export const authService = {
  // POST /api/identity/login (Công khai - không cần JWT)
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>('/api/identity/login', payload);
    return response.data;
  },

  // POST /api/identity/register (Công khai - tự động cấp JWT và phát UserRegisteredEvent)
  async register(payload: RegisterRequest): Promise<AuthResponse> {
    const response = await httpClient.post<AuthResponse>('/api/identity/register', payload);
    return response.data;
  },

  // GET /api/identity/me (Yêu cầu JWT Bearer hợp lệ - đồng bộ hồ sơ mới nhất từ PostgreSQL)
  async getProfile(): Promise<UserProfile> {
    const response = await httpClient.get<UserProfile>('/api/identity/me');
    return response.data;
  },
};
