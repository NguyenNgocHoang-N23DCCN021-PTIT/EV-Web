import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AUTH_EXPIRED_EVENT } from '../lib/httpClient';
import { authStorage } from '../lib/storage';
import { authService } from '../services/authService';
import type { ApiError, LoginRequest, RegisterRequest, UserProfile } from '../types/api';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<UserProfile>;
  register: (payload: RegisterRequest) => Promise<UserProfile>;
  refreshProfile: () => Promise<UserProfile | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Provider quản lý trạng thái xác thực JWT và vai trò RBAC (Driver / Admin) toàn ứng dụng.
 * Tự động lắng nghe sự kiện hết hạn phiên (HTTP 401) từ Axios Interceptor để đăng xuất an toàn.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => authStorage.getToken());
  const [user, setUser] = useState<UserProfile | null>(() => authStorage.getUser());
  const [isInitializing, setIsInitializing] = useState<boolean>(() => Boolean(authStorage.getToken()));

  const logout = useCallback(() => {
    authStorage.clear();
    setToken(null);
    setUser(null);
  }, []);

  // Đồng bộ hồ sơ người dùng từ Backend (/api/identity/me) để xác minh JWT vẫn còn hiệu lực
  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    const currentToken = authStorage.getToken();
    if (!currentToken) {
      setIsInitializing(false);
      return null;
    }

    try {
      const profile = await authService.getProfile();
      authStorage.setUser(profile);
      setUser(profile);
      return profile;
    } catch (err) {
      const apiErr = err as ApiError;
      // Chỉ xóa phiên khi Backend từ chối xác thực (401); nếu Gateway tạm offline giữ nguyên phiên cục bộ
      if (apiErr.status === 401) {
        logout();
        return null;
      }
      return authStorage.getUser();
    } finally {
      setIsInitializing(false);
    }
  }, [logout]);

  // Kiểm tra phiên JWT ngay khi tải lại trang
  useEffect(() => {
    if (token) {
      void refreshProfile();
    } else {
      setIsInitializing(false);
    }
  }, [token, refreshProfile]);

  // Lắng nghe sự kiện 401 toàn cục từ httpClient
  useEffect(() => {
    const handleExpired = () => logout();
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [logout]);

  const login = useCallback(async (payload: LoginRequest): Promise<UserProfile> => {
    const result = await authService.login(payload);
    const profile: UserProfile = {
      id: result.userId,
      username: result.username,
      email: result.email,
      role: result.role,
    };

    authStorage.setToken(result.token);
    authStorage.setUser(profile);
    setToken(result.token);
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload: RegisterRequest): Promise<UserProfile> => {
    const result = await authService.register(payload);
    const profile: UserProfile = {
      id: result.userId,
      username: result.username,
      email: result.email,
      role: result.role,
    };

    authStorage.setToken(result.token);
    authStorage.setUser(profile);
    setToken(result.token);
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'Admin',
      isInitializing,
      login,
      register,
      refreshProfile,
      logout,
    }),
    [user, token, isInitializing, login, register, refreshProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider.');
  }
  return ctx;
}
