import { Wrench } from 'lucide-react';

interface ComingSoonPageProps {
  phase: string;
  title: string;
  description: string;
  endpoints: string[];
}

/**
 * Trang giữ chỗ gọn gàng cho các phân hệ thuộc Phần 3–6 để thanh điều hướng hoạt động trơn tru.
 */
export function ComingSoonPage({ phase, title, description, endpoints }: ComingSoonPageProps) {
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
          <Wrench className="h-5 w-5" />
        </div>
        <div>
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
            {phase}
          </span>
          <h1 className="mt-1 text-lg font-semibold text-white">{title}</h1>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-400">{description}</p>

      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Backend API Endpoints sẽ kết nối qua ApiGateway
        </p>
        <ul className="mt-2 space-y-1.5 font-mono text-xs text-emerald-300">
          {endpoints.map((ep) => (
            <li key={ep}>• {ep}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
