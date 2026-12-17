import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/api';

interface ProtectedRouteProps {
  // Danh sách vai trò được phép truy cập (bỏ trống = chỉ cần đăng nhập hợp lệ)
  allowedRoles?: UserRole[];
}

/**
 * Bộ bảo vệ Route theo chuẩn RBAC khớp 1-1 với các chính sách phân quyền trên ApiGateway:
 * - Chưa đăng nhập -> chuyển hướng về /login (giữ lại URL đích để quay lại sau khi đăng nhập)
 * - Sai vai trò (ví dụ Driver truy cập khu vực Admin) -> hiển thị màn hình từ chối 403
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, user } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-5 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
          <span className="text-sm">Đang xác thực phiên JWT với Identity.API...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="max-w-md rounded-2xl border border-amber-500/30 bg-slate-900/80 p-8 text-center shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">403 — Không đủ quyền truy cập</h2>
          <p className="mt-2 text-sm text-slate-400">
            Tài khoản <span className="font-semibold text-slate-200">{user.username}</span> đang có vai trò{' '}
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-emerald-300">{user.role}</span>.
            Khu vực này yêu cầu quyền{' '}
            <span className="font-mono text-xs text-amber-300">{allowedRoles.join(' / ')}</span>.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
          >
            Quay về Trang tổng quan
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
