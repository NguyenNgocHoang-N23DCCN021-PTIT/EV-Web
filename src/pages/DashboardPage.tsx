import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  RefreshCw,
  Server,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { gatewayService } from '../services/gatewayService';
import type { GatewayHealthResult } from '../types/api';

/**
 * Trang Tổng quan sau khi đăng nhập thành công:
 * - Hiển thị hồ sơ người dùng xác thực từ GET /api/identity/me và phạm vi quyền RBAC
 * - Hiển thị trạng thái sức khỏe kết nối sống tới ApiGateway (/health)
 * - Bảng tiến độ 6 phần phát triển Frontend Web
 */
export function DashboardPage() {
  const { user, isAdmin, refreshProfile } = useAuth();
  const [health, setHealth] = useState<GatewayHealthResult | null>(null);
  const [checking, setChecking] = useState(true);
  const [syncingProfile, setSyncingProfile] = useState(false);

  const checkGateway = useCallback(async () => {
    setChecking(true);
    const result = await gatewayService.checkHealth();
    setHealth(result);
    setChecking(false);
  }, []);

  useEffect(() => {
    void checkGateway();
  }, [checkGateway]);

  const handleSyncProfile = async () => {
    setSyncingProfile(true);
    await refreshProfile();
    setSyncingProfile(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Thẻ chào mừng & Hồ sơ JWT */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">
                Xin chào, <span className="text-emerald-400">{user?.username}</span>
              </h1>
              <p className="text-xs text-slate-400">
                UserId: <span className="font-mono text-slate-300">{user?.id}</span> · Email:{' '}
                <span className="text-slate-300">{user?.email}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSyncProfile()}
            disabled={syncingProfile}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncingProfile ? 'animate-spin' : ''}`} />
            Đồng bộ /api/identity/me
          </button>
        </div>

        {/* Phạm vi quyền RBAC */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Vai trò xác thực (JWT Claim Role)</p>
            <p className={`mt-1 text-base font-semibold ${isAdmin ? 'text-amber-300' : 'text-emerald-300'}`}>
              {isAdmin ? 'Admin — Quản trị viên vận hành toàn quốc' : 'Driver — Tài xế xe điện'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Phạm vi chính sách API Gateway</p>
            <p className="mt-1 text-sm text-slate-200">
              {isAdmin
                ? 'Toàn quyền: DriverOrAdmin + AdminOnly (CRUD Trạm, SmartCharging, OCPP, Users)'
                : 'DriverOrAdmin: Bản đồ trạm, Phiên sạc Real-time, Ví điện tử & Thông báo'}
            </p>
          </div>
        </div>
      </section>

      {/* Thẻ sức khỏe Gateway */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">Giám sát kết nối Backend API Gateway</h2>
          </div>

          <button
            type="button"
            onClick={() => void checkGateway()}
            disabled={checking}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            Kiểm tra /health
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Trạng thái</span>
              <Activity className="h-4 w-4 text-slate-500" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              {health?.healthy ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <span className="text-base font-semibold text-emerald-400">{health.statusText}</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-400" />
                  <span className="text-sm font-medium text-rose-300">
                    {checking ? 'Đang kết nối...' : 'Offline'}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Độ trễ (Latency)</span>
              <Clock className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-base font-semibold text-white">
              {health ? `${health.latencyMs} ms` : '—'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Lúc {health?.checkedAt ?? '—'}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>X-Correlation-Id</span>
              <ShieldCheck className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 truncate font-mono text-xs text-sky-300">
              {health?.correlationId || 'Chưa nhận header'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
