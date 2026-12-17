import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../config/env';
import type { ApiError } from '../types/api';
import { authStorage } from './storage';

// Tên sự kiện toàn cục khi phiên JWT hết hạn (HTTP 401) để AuthContext ở Phần 2 tự động đăng xuất
export const AUTH_EXPIRED_EVENT = 'ev:auth-expired';

// Sinh mã tương quan X-Correlation-Id phía Client giúp truy vết xuyên suốt lên Aspire Dashboard
function generateCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

/**
 * Axios HTTP Client tập trung: mọi giao tiếp REST của Frontend đều đi qua cổng duy nhất ApiGateway.
 * Tự động đính kèm JWT Bearer Token, mã truy vết X-Correlation-Id và chuẩn hóa lỗi RFC 7807.
 */
export const httpClient = axios.create({
  baseURL: env.apiGatewayUrl,
  timeout: env.requestTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: gắn JWT Token & X-Correlation-Id trước khi gửi đi
httpClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (!config.headers['X-Correlation-Id']) {
    config.headers['X-Correlation-Id'] = generateCorrelationId();
  }

  return config;
});

// Response Interceptor: chuẩn hóa lỗi HTTP (401, 403, 429, RFC 7807 ProblemDetails) thành đối tượng ApiError thống nhất
httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; title?: string; detail?: string }>) => {
    const status = error.response?.status ?? 0;
    const correlationId = error.response?.headers?.['x-correlation-id'] as string | undefined;
    const data = error.response?.data;

    let message = data?.message || data?.detail || data?.title || 'Không thể kết nối tới API Gateway.';

    if (status === 401) {
      message = 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.';
      authStorage.clear();
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
    } else if (status === 403) {
      message = 'Tài khoản của bạn không có quyền thực hiện thao tác này (RBAC Forbidden).';
    } else if (status === 429) {
      message = 'Bạn gửi quá nhiều yêu cầu trong thời gian ngắn (Rate Limit). Vui lòng thử lại sau ít giây.';
    } else if (status === 0) {
      message = `Không thể kết nối tới API Gateway tại ${env.apiGatewayUrl}. Hãy kiểm tra Backend Aspire đã khởi chạy chưa.`;
    }

    const normalizedError: ApiError = {
      status,
      message,
      correlationId,
      detail: data?.detail,
    };

    return Promise.reject(normalizedError);
  }
);
