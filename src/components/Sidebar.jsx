import React from 'react';
import {
  LayoutDashboard,
  Trophy,
  Users,
  TrendingUp,
  GraduationCap,
  Activity,
  Calculator,
  Database,
  ArrowRight,
  X,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, roles: ['admin', 'counsellor'] },
  { id: 'teams', label: 'Team Battle', icon: Users, roles: ['admin', 'counsellor'] },
  { id: 'slabs', label: 'Slab Chase', icon: TrendingUp, roles: ['admin', 'counsellor'] },
  { id: 'universities', label: 'Universities', icon: GraduationCap, roles: ['admin'] },
  { id: 'feed', label: 'Live Feed', icon: Activity, roles: ['admin'] },
  { id: 'calculator', label: 'Incentive Calc', icon: Calculator, roles: ['admin', 'counsellor'] },
  { id: 'sync', label: 'Data & Sync', icon: Database, roles: ['admin'] },
];

export function Sidebar({
  active,
  role,
  onNavigate,
  onToggleTV,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const isAdmin = role === 'admin';
  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const handleSelect = (page) => {
    onNavigate(page);
    onCloseMobile();
  };

  const content = (
    <aside className="w-[232px] shrink-0 bg-[#060A15] border-r border-slate-800/80 text-slate-300 flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="h-[64px] px-5 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22D3EE] to-[#6366F1] flex items-center justify-center shadow-[0_0_16px_rgba(34,211,238,0.35)] text-slate-950">
            <GraduationCap className="w-[18px] h-[18px]" />
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold text-white tracking-tight">DegreeFyd</div>
            <div className="text-[10px] font-medium text-[#22D3EE]">Online Admissions</div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all relative ${
                isActive
                  ? 'bg-[#22D3EE]/12 text-white border border-[#22D3EE]/30 shadow-[0_0_18px_rgba(34,211,238,0.12)]'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]" />
              )}
              <Icon
                className={`w-[17px] h-[17px] shrink-0 ${
                  isActive ? 'text-[#22D3EE]' : 'text-slate-500'
                }`}
              />
              <span>{item.id === 'leaderboard' && !isAdmin ? 'Leaderboard (Home)' : item.label}</span>
            </button>
          );
        })}

        {/* Clean Sign Out */}
        <div className="!mt-4 pt-3 border-t border-slate-800/80">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Bottom Glowing Neon Card */}
      <div className="p-3">
        <div
          className="rounded-xl p-4 text-white border border-[#22D3EE]/30"
          style={{
            background: 'linear-gradient(135deg, rgba(34,211,238,0.18) 0%, rgba(99,102,241,0.22) 100%)',
            boxShadow: '0 0 24px rgba(34,211,238,0.12)',
          }}
        >
          <div className="text-[13.5px] font-bold leading-snug">
            {isAdmin ? 'TV Wallboard Mode' : 'Slab Target Tips'}
          </div>
          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
            {isAdmin
              ? 'Full-screen live floor view with automatic CRM sync.'
              : 'Hit minimum 4 admissions to unlock your December incentive slab.'}
          </p>
          <button
            onClick={isAdmin ? onToggleTV : () => handleSelect('slabs')}
            className="mt-3 w-full bg-[#22D3EE] hover:bg-[#38E2FB] text-slate-950 font-bold text-[12px] py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-[0_0_16px_rgba(34,211,238,0.35)]"
          >
            {isAdmin ? 'Launch TV View' : 'View Slab Chase'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">{content}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
