import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Car, Loader2, Shield, UserPlus, Zap } from 'lucide-react';
import { env } from '../config/env';
import { useAuth } from '../context/AuthContext';
import type { ApiError, UserRole } from '../types/api';

/**
 * Trang Đăng ký tài khoản mới (POST /api/identity/register).
 * Hỗ trợ chọn vai trò RBAC (Driver hoặc Admin); sau khi tạo tài khoản, Backend tự động
 * phát sự kiện UserRegisteredEvent để Billing.API tạo Ví điện tử khuyến mãi và cấp ngay JWT Token.
 */
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Driver');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !email.trim() || !password) {
      setError({ status: 400, message: 'Vui lòng điền đầy đủ Username, Email và Mật khẩu.' });
      return;
    }

    if (password.length < 6) {
      setError({ status: 400, message: 'Mật khẩu phải có tối thiểu 6 ký tự.' });
      return;
    }

    if (password !== confirmPassword) {
      setError({ status: 400, message: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      setError({
        status: apiErr.status ?? 0,
        message: apiErr.message || 'Đăng ký thất bại.',
        correlationId: apiErr.correlationId,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-white">Tạo tài khoản {env.appName}</h1>
          <p className="mt-1 text-xs text-slate-400">
            Tự động cấp JWT Token & khởi tạo Ví điện tử qua RabbitMQ Event Bus
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <div>
                <p>{error.message}</p>
                {error.correlationId && (
                  <p className="mt-1 font-mono text-[11px] text-rose-300/80">
                    CorrelationId: {error.correlationId}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          {/* Chọn vai trò RBAC */}
          <div>
            <span className="block text-xs font-medium text-slate-300">Loại tài khoản (RBAC Role)</span>
            <div className="mt-1.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('Driver')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  role === 'Driver'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Car className="h-4 w-4" />
                Driver (Tài xế)
              </button>
              <button
                type="button"
                onClick={() => setRole('Admin')}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  role === 'Admin'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin (Quản trị)
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reg-username" className="block text-xs font-medium text-slate-300">
              Tên đăng nhập
            </label>
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="taixe_vf8"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="taixe@vinfast.vn"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300">
                Mật khẩu (tối thiểu 6 ký tự)
              </label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-300">
                Xác nhận mật khẩu
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {submitting ? 'Đang khởi tạo tài khoản...' : 'Đăng ký & Đăng nhập ngay'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-medium text-emerald-400 hover:text-emerald-300">
            Quay lại Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
