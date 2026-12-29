import React, { useState } from 'react';
import { useBillboard } from '../../context/BillboardContext';
import {
  ShieldCheck,
  KeyRound,
  ShieldAlert,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Radio,
  Zap,
  Clock,
} from 'lucide-react';
import BrandMark from '../common/BrandMark';

export default function AdminLoginModal() {
  const { setIsAdminOpen, adminLogin } = useBillboard();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Enter both your username and password.');
      return;
    }
    setSubmitting(true);
    const result = adminLogin(username, password);
    setSubmitting(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    setUsername('');
    setPassword('');
    if (typeof window !== 'undefined' && window.location.pathname !== '/admin') {
      window.history.replaceState({ admin: true }, '', '/admin');
    }
  };

  const fillDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F5F6F3] text-[#0F1B15]">
      <div className="min-h-full grid lg:grid-cols-[1fr_1.1fr]">
        {/* Brand panel */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#10231A] text-white p-10 xl:p-14">
          <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#0E7A53]/50 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-0 left-0 w-[320px] h-[320px] rounded-full bg-[#C7F284]/10 blur-[90px]" />

          <div className="relative">
            <BrandMark variant="light" size="lg" />
          </div>

          <div className="relative max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C7F284]">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin access only
            </span>
            <h1 className="font-display font-extrabold text-4xl xl:text-5xl leading-[1.05] tracking-tight mt-5">
              Run the whole board from one place.
            </h1>
            <p className="text-white/65 text-base leading-relaxed mt-5">
              Publish and moderate offers, manage shops, categories and areas, and shape how the website looks.
            </p>

            <ul className="space-y-4 mt-9">
              {[
                { icon: Zap, title: 'Live offer control', text: 'Pin, verify, edit, pause or remove any offer.' },
                { icon: Radio, title: 'Website content', text: 'Change brand copy, sections, colors and contact details.' },
                { icon: Clock, title: 'Fast daily checks', text: 'See new offers and claims at a glance.' },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 text-[#C7F284] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="text-xs text-white/50 mt-0.5">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-white/35">© {new Date().getFullYear()} Billboard. Control panel.</p>
        </div>

        {/* Login panel */}
        <div className="relative flex flex-col justify-center px-4 sm:px-10 lg:px-16 py-10 sm:py-14">
          <div className="lg:hidden mb-8">
            <BrandMark size="md" />
          </div>

          <button
            type="button"
            onClick={() => setIsAdminOpen(false)}
            className="absolute top-5 right-5 sm:top-7 sm:right-7 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6B64] hover:text-[#10231A] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to website
          </button>

          <div className="w-full max-w-md mx-auto lg:mx-0">
            <div className="inline-flex lg:hidden items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] mb-4">
              <ShieldCheck className="w-3 h-3" /> Control panel login
            </div>

            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">Sign in to admin</h2>
            <p className="text-sm text-[#5F6B64] mt-2">
              This page is separate from the shop owner login. Use your admin account to continue.
            </p>

            {/* Demo credentials */}
            <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-[#DDE3DE] bg-white p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#0E7A53] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6B64]">Demo account</p>
                  <p className="text-xs font-mono text-[#10231A] truncate">admin / admin123</p>
                </div>
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="shrink-0 h-9 px-3 rounded-xl border border-[#DDE3DE] text-xs font-bold hover:border-[#0E7A53] hover:text-[#0E7A53] transition"
              >
                Fill in
              </button>
            </div>

            {error && (
              <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 p-3.5 text-xs font-medium">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="admin-username" className="block text-xs font-bold uppercase tracking-wider text-[#5F6B64] mb-1.5">
                  Username or email
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <input
                    id="admin-username"
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); if (error) setError(''); }}
                    placeholder="admin"
                    required
                    autoFocus
                    autoComplete="username"
                    className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-[#DDE3DE] text-sm text-[#10231A] placeholder-[#8A968F] focus:outline-none focus:border-[#0E7A53] focus:ring-4 focus:ring-[#0E7A53]/10 transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-[#5F6B64] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full h-12 pl-11 pr-12 rounded-2xl bg-white border border-[#DDE3DE] text-sm text-[#10231A] placeholder-[#8A968F] focus:outline-none focus:border-[#0E7A53] focus:ring-4 focus:ring-[#0E7A53]/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-[#5F6B64] hover:text-[#10231A]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-2xl bg-[#10231A] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#1b3929] active:scale-[0.99] transition disabled:opacity-60 mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Open control panel</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-xs text-[#5F6B64] mt-6 text-center lg:text-left">
              Are you a shop owner?{' '}
              <button
                type="button"
                onClick={() => setIsAdminOpen(false)}
                className="font-bold text-[#0E7A53] hover:underline"
              >
                Use the shop owner login on the website
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
