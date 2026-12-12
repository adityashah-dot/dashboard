import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Users,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

const DEMO_ACCOUNTS = {
  admin: {
    role: 'admin',
    name: 'Admissions Ops',
    subtitle: 'Floor Manager · Admin',
    email: 'admin@degreefyd.com',
    pass: 'admin123',
    initials: 'AD',
  },
  counsellor: {
    role: 'counsellor',
    name: 'Counsellor Portal',
    subtitle: 'DegreeFyd Counsellor',
    email: 'counsellor@degreefyd.com',
    pass: 'team123',
    initials: 'CN',
  },
};

export function LoginPage({ onLogin }) {
  // false = Counsellor Login (form left, curved overlay right)
  // true  = Admin Login (curved overlay left, form right)
  const [isAdminMode, setIsAdminMode] = useState(false);

  const [cEmail, setCEmail] = useState(DEMO_ACCOUNTS.counsellor.email);
  const [cPass, setCPass] = useState(DEMO_ACCOUNTS.counsellor.pass);
  const [aEmail, setAEmail] = useState(DEMO_ACCOUNTS.admin.email);
  const [aPass, setAPass] = useState(DEMO_ACCOUNTS.admin.pass);

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (admin) => {
    setIsAdminMode(admin);
    setError('');
    setShowPass(false);
  };

  const handleSubmit = (e, role) => {
    e.preventDefault();
    const email = (role === 'admin' ? aEmail : cEmail).trim().toLowerCase();
    const pass = role === 'admin' ? aPass : cPass;

    if (email === DEMO_ACCOUNTS.admin.email && pass === DEMO_ACCOUNTS.admin.pass) {
      onLogin(DEMO_ACCOUNTS.admin);
      return;
    }
    if (email === DEMO_ACCOUNTS.counsellor.email && pass === DEMO_ACCOUNTS.counsellor.pass) {
      onLogin(DEMO_ACCOUNTS.counsellor);
      return;
    }
    setError('Invalid email or password.');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #F5F7FA 0%, #E7F1F5 100%)',
      }}
    >
      {/* Desktop / Tablet: Sliding 50/50 Curved Card (matches Pinterest pin, our colors, NO signup) */}
      <div className="relative w-full max-w-[780px] min-h-[470px] rounded-[28px] bg-white shadow-[0_20px_55px_rgba(10,34,57,0.14)] border border-[#E6EBF1] overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* COUNSELLOR FORM (Left 50%) */}
        <div
          className={`p-8 sm:p-10 flex flex-col items-center justify-center transition-all duration-500 ${
            isAdminMode ? 'hidden md:flex md:opacity-0 md:pointer-events-none' : 'flex opacity-100'
          }`}
        >
          <div className="w-11 h-11 rounded-2xl bg-[#E6F7F7] text-[#00A6A6] flex items-center justify-center mb-3 shadow-sm">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-[24px] font-bold text-[#0F172A] tracking-tight">Counsellor Login</h1>
          <p className="text-[12px] text-[#64748B] mt-1 mb-6">DegreeFyd Online · Leaderboard</p>

          <form onSubmit={(e) => handleSubmit(e, 'counsellor')} className="w-full max-w-[290px] space-y-3">
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-[42px] pl-10 pr-3.5 rounded-lg bg-[#F1F5F9] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00A6A6]/30 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPass ? 'text' : 'password'}
                value={cPass}
                onChange={(e) => setCPass(e.target.value)}
                placeholder="Password"
                className="w-full h-[42px] pl-10 pr-10 rounded-lg bg-[#F1F5F9] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00A6A6]/30 focus:bg-white transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]"
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && !isAdminMode && (
              <div className="flex items-center gap-1.5 text-[11.5px] text-[#C8322B] justify-center pt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-[40px] !mt-5 rounded-lg bg-[#00A6A6] hover:bg-[#028B9B] text-white text-[12px] font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              Sign In
            </button>

            <p className="text-center text-[10.5px] text-[#94A3B8] pt-2 font-mono">
              counsellor@degreefyd.com · team123
            </p>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => switchMode(true)}
              className="md:hidden w-full text-center text-[12px] font-semibold text-[#0A2239] pt-2 hover:underline"
            >
              Switch to Admin Login →
            </button>
          </form>
        </div>

        {/* ADMIN FORM (Right 50%) */}
        <div
          className={`p-8 sm:p-10 flex flex-col items-center justify-center transition-all duration-500 ${
            !isAdminMode ? 'hidden md:flex md:opacity-0 md:pointer-events-none' : 'flex opacity-100'
          }`}
        >
          <div className="w-11 h-11 rounded-2xl bg-[#E8EEF5] text-[#0A2239] flex items-center justify-center mb-3 shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-[24px] font-bold text-[#0F172A] tracking-tight">Admin Login</h1>
          <p className="text-[12px] text-[#64748B] mt-1 mb-6">DegreeFyd Online · Management</p>

          <form onSubmit={(e) => handleSubmit(e, 'admin')} className="w-full max-w-[290px] space-y-3">
            <div className="relative">
              <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={aEmail}
                onChange={(e) => setAEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-[42px] pl-10 pr-3.5 rounded-lg bg-[#F1F5F9] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0A2239]/25 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPass ? 'text' : 'password'}
                value={aPass}
                onChange={(e) => setAPass(e.target.value)}
                placeholder="Password"
                className="w-full h-[42px] pl-10 pr-10 rounded-lg bg-[#F1F5F9] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0A2239]/25 focus:bg-white transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]"
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && isAdminMode && (
              <div className="flex items-center gap-1.5 text-[11.5px] text-[#C8322B] justify-center pt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-[40px] !mt-5 rounded-lg bg-[#0A2239] hover:bg-[#0D4F63] text-white text-[12px] font-bold uppercase tracking-wider transition-colors shadow-sm"
            >
              Sign In
            </button>

            <p className="text-center text-[10.5px] text-[#94A3B8] pt-2 font-mono">
              admin@degreefyd.com · admin123
            </p>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => switchMode(false)}
              className="md:hidden w-full text-center text-[12px] font-semibold text-[#00A6A6] pt-2 hover:underline"
            >
              ← Switch to Counsellor Login
            </button>
          </form>
        </div>

        {/* SLIDING CURVED OVERLAY PANEL (Desktop only, signature Pinterest curve in our Navy-Teal gradient) */}
        <div
          className="hidden md:flex absolute top-0 bottom-0 left-1/2 w-1/2 flex-col items-center justify-center text-center px-10 text-white transition-all duration-500 ease-in-out z-20"
          style={{
            transform: isAdminMode ? 'translateX(-100%)' : 'translateX(0%)',
            borderRadius: isAdminMode ? '28px 130px 130px 28px' : '130px 28px 28px 130px',
            background: 'linear-gradient(145deg, #0A2239 0%, #0D4F63 55%, #00A6A6 100%)',
          }}
        >
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mb-4 backdrop-blur-sm">
            {isAdminMode ? (
              <Users className="w-6 h-6 text-white" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-white" />
            )}
          </div>

          <h2 className="text-[26px] font-bold leading-tight">
            {isAdminMode ? 'Counsellor?' : 'Admin Panel'}
          </h2>
          <p className="text-[12.5px] text-white/85 mt-2.5 mb-7 max-w-[230px] leading-relaxed">
            {isAdminMode
              ? 'View your leaderboard, team battle, slab chase, and incentive calculator.'
              : 'Sign in with admin credentials to manage targets, colleges, and live sync.'}
          </p>

          <button
            type="button"
            onClick={() => switchMode(!isAdminMode)}
            className="h-[38px] px-7 rounded-lg border border-white/80 hover:bg-white hover:text-[#0A2239] text-white text-[11.5px] font-bold uppercase tracking-wider transition-all"
          >
            {isAdminMode ? 'Counsellor Login' : 'Admin Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
