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
import { ThreeBackdrop } from './ThreeBackdrop';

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
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#070B14] overflow-hidden">
      {/* Three.js 3D Animated Neon Wave Backdrop */}
      <ThreeBackdrop className="absolute inset-0 w-full h-full" opacity={0.7} />

      {/* Sliding 50/50 Dark Neon-Glass Card */}
      <div className="relative z-10 w-full max-w-[790px] min-h-[475px] rounded-[28px] bg-[#0F172A]/85 backdrop-blur-xl border border-slate-700/60 shadow-[0_24px_70px_rgba(2,6,23,0.85),0_0_40px_rgba(34,211,238,0.12)] overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* COUNSELLOR FORM (Left 50%) */}
        <div
          className={`p-8 sm:p-10 flex flex-col items-center justify-center transition-all duration-500 ${
            isAdminMode ? 'hidden md:flex md:opacity-0 md:pointer-events-none' : 'flex opacity-100'
          }`}
        >
          <div className="w-11 h-11 rounded-2xl bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-[#22D3EE] flex items-center justify-center mb-3 shadow-[0_0_18px_rgba(34,211,238,0.25)]">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-[24px] font-bold text-white tracking-tight">Counsellor Login</h1>
          <p className="text-[12px] text-slate-400 mt-1 mb-6">DegreeFyd Online · Leaderboard</p>

          <form onSubmit={(e) => handleSubmit(e, 'counsellor')} className="w-full max-w-[290px] space-y-3">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-[42px] pl-10 pr-3.5 rounded-lg bg-[#080E1E] border border-slate-700/70 text-[13px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE] focus:ring-2 focus:ring-[#22D3EE]/20 transition-all"
                required
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPass ? 'text' : 'password'}
                value={cPass}
                onChange={(e) => setCPass(e.target.value)}
                placeholder="Password"
                className="w-full h-[42px] pl-10 pr-10 rounded-lg bg-[#080E1E] border border-slate-700/70 text-[13px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE] focus:ring-2 focus:ring-[#22D3EE]/20 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && !isAdminMode && (
              <div className="flex items-center gap-1.5 text-[11.5px] text-rose-400 justify-center pt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-[40px] !mt-5 rounded-lg bg-[#22D3EE] hover:bg-[#38E2FB] text-slate-950 text-[12px] font-bold uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.35)]"
            >
              Sign In
            </button>

            <p className="text-center text-[10.5px] text-slate-500 pt-2 font-mono">
              counsellor@degreefyd.com · team123
            </p>

            <button
              type="button"
              onClick={() => switchMode(true)}
              className="md:hidden w-full text-center text-[12px] font-semibold text-[#22D3EE] pt-2 hover:underline"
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
          <div className="w-11 h-11 rounded-2xl bg-[#6366F1]/15 border border-[#6366F1]/40 text-[#A5B4FC] flex items-center justify-center mb-3 shadow-[0_0_18px_rgba(99,102,241,0.28)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-[24px] font-bold text-white tracking-tight">Admin Login</h1>
          <p className="text-[12px] text-slate-400 mt-1 mb-6">DegreeFyd Online · Management</p>

          <form onSubmit={(e) => handleSubmit(e, 'admin')} className="w-full max-w-[290px] space-y-3">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={aEmail}
                onChange={(e) => setAEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-[42px] pl-10 pr-3.5 rounded-lg bg-[#080E1E] border border-slate-700/70 text-[13px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 transition-all"
                required
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPass ? 'text' : 'password'}
                value={aPass}
                onChange={(e) => setAPass(e.target.value)}
                placeholder="Password"
                className="w-full h-[42px] pl-10 pr-10 rounded-lg bg-[#080E1E] border border-slate-700/70 text-[13px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#6366F1] focus:ring-2 focus:ring-[#6366F1]/25 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && isAdminMode && (
              <div className="flex items-center gap-1.5 text-[11.5px] text-rose-400 justify-center pt-0.5">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-[40px] !mt-5 rounded-lg bg-[#6366F1] hover:bg-[#818CF8] text-white text-[12px] font-bold uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]"
            >
              Sign In
            </button>

            <p className="text-center text-[10.5px] text-slate-500 pt-2 font-mono">
              admin@degreefyd.com · admin123
            </p>

            <button
              type="button"
              onClick={() => switchMode(false)}
              className="md:hidden w-full text-center text-[12px] font-semibold text-[#22D3EE] pt-2 hover:underline"
            >
              ← Switch to Counsellor Login
            </button>
          </form>
        </div>

        {/* SLIDING CURVED OVERLAY PANEL */}
        <div
          className="hidden md:flex absolute top-0 bottom-0 left-1/2 w-1/2 flex-col items-center justify-center text-center px-10 text-white transition-all duration-500 ease-in-out z-20 border border-[#22D3EE]/25"
          style={{
            transform: isAdminMode ? 'translateX(-100%)' : 'translateX(0%)',
            borderRadius: isAdminMode ? '28px 130px 130px 28px' : '130px 28px 28px 130px',
            background: 'linear-gradient(145deg, #0B1936 0%, #103A5C 55%, #0E7490 100%)',
            boxShadow: '0 0 40px rgba(34, 211, 238, 0.18)',
          }}
        >
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-[#22D3EE]/40 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
            {isAdminMode ? (
              <Users className="w-6 h-6 text-[#22D3EE]" />
            ) : (
              <ShieldCheck className="w-6 h-6 text-[#22D3EE]" />
            )}
          </div>

          <h2 className="text-[26px] font-bold leading-tight">
            {isAdminMode ? 'Counsellor?' : 'Admin Panel'}
          </h2>
          <p className="text-[12.5px] text-slate-200/85 mt-2.5 mb-7 max-w-[230px] leading-relaxed">
            {isAdminMode
              ? 'View your leaderboard, team battle, slab chase, and incentive calculator.'
              : 'Sign in with admin credentials to manage targets, colleges, and live sync.'}
          </p>

          <button
            type="button"
            onClick={() => switchMode(!isAdminMode)}
            className="h-[38px] px-7 rounded-lg border border-[#22D3EE]/70 hover:bg-[#22D3EE] hover:text-slate-950 text-[#22D3EE] text-[11.5px] font-bold uppercase tracking-wider transition-all shadow-[0_0_16px_rgba(34,211,238,0.2)]"
          >
            {isAdminMode ? 'Counsellor Login' : 'Admin Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
