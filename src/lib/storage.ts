import type { UserProfile } from '../types/api';

const TOKEN_STORAGE_KEY = 'ev_charging_access_token';
const USER_STORAGE_KEY = 'ev_charging_user_profile';

/**
 * Tầng lưu trữ phiên đăng nhập cục bộ (JWT Token + Thông tin người dùng).
 * Tách biệt rõ khỏi HTTP Client và React Context để dễ bảo trì và kiểm thử.
 */
export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  },

  setToken(token: string): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  },

  getUser(): UserProfile | null {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  setUser(user: UserProfile): void {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  },

  clear(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },
};
