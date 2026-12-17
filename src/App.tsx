import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Server,
  ShieldCheck,
  XCircle,
  Zap,
} from 'lucide-react';
import { env } from './config/env';
import { gatewayService } from './services/gatewayService';
import type { GatewayHealthResult } from './types/api';

interface RoadmapPhase {
  phase: string;
  title: string;
  services: string;
  status: 'done' | 'next' | 'planned';
}

const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phần 1',
    title: 'Khởi tạo dự án & Tầng kết nối Core (Axios, JWT Interceptor, Correlation ID, Types)',
    services: 'ApiGateway (/health)',
    status: 'done',
  },
  {
    phase: 'Phần 2',
    title: 'Xác thực, Phân quyền RBAC (Driver / Admin) & Khung giao diện Dashboard',
    services: 'Identity.API (/register, /login, /me)',
    status: 'next',
  },
  {
    phase: 'Phần 3',
    title: 'Bản đồ trạm sạc tương tác (Leaflet) & Tìm kiếm GPS Haversine + CRUD Admin',
    services: 'DeviceManagement.API (/api/devices, /nearby)',
    status: 'planned',
  },
  {
    phase: 'Phần 4',
    title: 'Điều khiển Phiên sạc & Biểu đồ Telemetry thời gian thực (SignalR WebSocket)',
    services: 'SessionManagement.API (/api/sessions/*, /hubs/charging)',
    status: 'planned',
  },
  {
    phase: 'Phần 5',
    title: 'Ví điện tử, Nạp tiền, Lịch sử Hóa đơn & Trung tâm Thông báo',
    services: 'Billing.API & Notification.API',
    status: 'planned',
  },
  {
    phase: 'Phần 6',
    title: 'Trung tâm Điều hành Admin (Cân bằng tải SmartCharging, OCPP 1.6-J, Users)',
    services: 'SmartCharging.API, Ocpp.Gateway, Identity Users',
    status: 'planned',
  },
];

export default function App() {
  const [health, setHealth] = useState<GatewayHealthResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Kiểm tra sức khỏe kết nối trực tiếp tới ApiGateway (/health)
  const runHealthCheck = useCallback(async () => {
    setLoading(true);
    const result = await gatewayService.checkHealth();
    setHealth(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Thanh tiêu đề trên cùng */}
      <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white">{env.appName}</h1>
              <p className="text-xs text-slate-400">SOA Web Client — Phase 1: Core Infrastructure</p>
            </div>
          </div>

          <a
            href={`${env.apiGatewayUrl}/swagger`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            Unified Swagger Portal
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        {/* Khu vực trạng thái kết nối API Gateway */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Server className="h-5 w-5 text-emerald-400" />
              <div>
                <h2 className="text-base font-semibold text-white">Trạng thái kết nối Backend API Gateway</h2>
                <p className="text-xs text-slate-400">
                  Cổng duy nhất cấu hình từ <code className="text-emerald-300">VITE_API_GATEWAY_URL</code>:{' '}
                  <span className="font-mono text-slate-200">{env.apiGatewayUrl}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void runHealthCheck()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Đang kiểm tra...' : 'Kiểm tra lại /health'}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Trạng thái sức khỏe */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Trạng thái Gateway</span>
                <Activity className="h-4 w-4 text-slate-500" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                {health?.healthy ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-lg font-semibold text-emerald-400">{health.statusText}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-400" />
                    <span className="text-sm font-medium text-rose-300">
                      {loading ? 'Đang kết nối...' : 'Chưa kết nối được Gateway'}
                    </span>
                  </>
                )}
              </div>
              {health && !health.healthy && (
                <p className="mt-2 text-xs text-slate-400">{health.statusText}</p>
              )}
            </div>

            {/* Độ trễ mạng */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Độ trễ phản hồi (Latency)</span>
                <Clock className="h-4 w-4 text-slate-500" />
              </div>
              <div className="mt-2 text-lg font-semibold text-white">
                {health ? `${health.latencyMs} ms` : '—'}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Kiểm tra lúc: {health?.checkedAt ?? '—'}
              </p>
            </div>

            {/* Mã truy vết SOA */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>X-Correlation-Id (SOA Tracing)</span>
                <ShieldCheck className="h-4 w-4 text-slate-500" />
              </div>
              <div className="mt-2 truncate font-mono text-sm font-medium text-sky-300">
                {health?.correlationId || 'Chưa nhận header từ Gateway'}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Tự động đồng bộ trên Aspire Dashboard
              </p>
            </div>
          </div>
        </section>

        {/* Lộ trình triển khai 6 phần */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-base font-semibold text-white">Lộ trình phát triển Frontend Web (6 Phần)</h2>
          <p className="mt-1 text-xs text-slate-400">
            Kết nối toàn bộ 7 Microservices Backend thông qua ApiGateway (RESTful + SignalR WebSockets).
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {ROADMAP_PHASES.map((item) => (
              <div
                key={item.phase}
                className={`rounded-xl border p-4 transition ${
                  item.status === 'done'
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : item.status === 'next'
                      ? 'border-sky-500/30 bg-sky-500/5'
                      : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {item.phase}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      item.status === 'done'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : item.status === 'next'
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.status === 'done'
                      ? 'Hoàn thành'
                      : item.status === 'next'
                        ? 'Tiếp theo'
                        : 'Kế hoạch'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-white">{item.title}</p>
                <p className="mt-1 font-mono text-xs text-slate-400">{item.services}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
