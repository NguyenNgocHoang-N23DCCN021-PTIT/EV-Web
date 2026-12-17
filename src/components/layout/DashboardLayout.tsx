import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Cpu,
  ExternalLink,
  Gauge,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Shield,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { env } from '../../config/env';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/stations', label: 'Bản đồ trạm sạc', icon: MapPin },
  { to: '/charging', label: 'Phiên sạc Real-time', icon: Activity },
  { to: '/billing', label: 'Ví & Hóa đơn', icon: Wallet },
  { to: '/notifications', label: 'Thông báo', icon: Bell },
  { to: '/admin/smart-charging', label: 'Cân bằng tải', icon: Gauge, adminOnly: true },
  { to: '/admin/ocpp', label: 'Phần cứng OCPP', icon: Cpu, adminOnly: true },
  { to: '/admin/users', label: 'Quản lý người dùng', icon: Users, adminOnly: true },
];

/**
 * Khung giao diện chính (Dashboard Shell) hỗ trợ Responsive Mobile/Desktop
 * và tự động hiển thị phân khu chức năng theo vai trò RBAC (Driver / Admin).
 */
export function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const mainNav = NAV_ITEMS.filter((item) => !item.adminOnly);
  const adminNav = NAV_ITEMS.filter((item) => item.adminOnly);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
            isActive
              ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
              : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
          }`
        }
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Lớp phủ mờ khi mở menu trên màn hình nhỏ */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Thanh điều hướng bên trái (Sidebar) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-slate-800/80 bg-slate-900/95 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{env.appName}</p>
              <p className="text-[11px] text-slate-400">
                {isAdmin ? 'Admin Portal' : 'Driver Portal'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Đóng thanh điều hướng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Vận hành & Tài xế
            </p>
            <div className="space-y-1">{mainNav.map(renderNavLink)}</div>
          </div>

          {isAdmin && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-amber-400/90">
                <Shield className="h-3.5 w-3.5" />
                Quản trị hệ thống (Admin)
              </p>
              <div className="space-y-1">{adminNav.map(renderNavLink)}</div>
            </div>
          )}
        </nav>

        {/* Thông tin phiên người dùng ở đáy Sidebar */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-white">{user?.username}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  isAdmin
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                }`}
              >
                {user?.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-400">{user?.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* Vùng nội dung chính */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/80 bg-slate-900/75 px-4 py-3.5 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label="Mở thanh điều hướng"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-slate-400">
                API Gateway: <span className="font-mono text-emerald-300">{env.apiGatewayUrl}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`${env.apiGatewayUrl}/swagger`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
            >
              Swagger API
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
