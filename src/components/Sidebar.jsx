import React from 'react';
import { LayoutDashboard, Trophy, Users, TrendingUp, GraduationCap, Activity, Calculator, Database, Plus, RefreshCw, Monitor, ArrowRight, X, LogOut, } from 'lucide-react';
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
export function Sidebar({ active, role, onNavigate, onRefresh, refreshing, onToggleTV, onLogout, mobileOpen, onCloseMobile, }) {
    const isAdmin = role === 'admin';
    const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));
    const handleSelect = (page) => {
        onNavigate(page);
        onCloseMobile();
    };
    const content = (<aside className="w-[228px] shrink-0 bg-[#0A2239] text-[#CBD5E1] flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="h-[64px] px-5 flex items-center justify-between border-b border-[#14304C]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00B4AD] to-[#028B9B] flex items-center justify-center shadow-sm text-white">
            <GraduationCap className="w-[18px] h-[18px]"/>
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold text-white tracking-tight">DegreeFyd</div>
            <div className="text-[10px] font-medium text-[#7FA0BC]">Online Admissions</div>
          </div>
        </div>
        <button onClick={onCloseMobile} className="lg:hidden p-1 rounded-md text-[#94A3B8] hover:text-white" aria-label="Close sidebar">
          <X className="w-4 h-4"/>
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (<button key={item.id} onClick={() => handleSelect(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all relative ${isActive
                    ? 'bg-[#0D4F63] text-white shadow-sm'
                    : 'text-[#B9CADB] hover:bg-[#102E4A] hover:text-white'}`}>
              {isActive && (<span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#00C4BC]"/>)}
              <Icon className={`w-[17px] h-[17px] shrink-0 ${isActive ? 'text-[#2DD4BF]' : 'text-[#84A2BD]'}`}/>
              <span>{item.id === 'leaderboard' && !isAdmin ? 'Leaderboard (Home)' : item.label}</span>
            </button>);
        })}

        {/* Clean Sign Out button */}
        <div className="!mt-4 pt-3 border-t border-[#14304C]">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-[#FCA5A5] hover:bg-[#102E4A] hover:text-white transition-colors"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Bottom Promo Card */}
      <div className="p-3">
        {isAdmin ? (
          <div className="rounded-xl p-4 bg-gradient-to-br from-[#00B4AD] to-[#028B9B] text-white shadow-sm">
            <div className="text-[13.5px] font-bold leading-snug">TV Wallboard Mode</div>
            <p className="text-[11px] text-teal-50/95 mt-1 leading-relaxed">
              Auto-refreshes every 5 min with live team rankings for floor displays.
            </p>
            <button onClick={onToggleTV} className="mt-3 w-full bg-white text-[#0A2239] hover:bg-teal-50 font-semibold text-[12px] py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors">
              Launch TV View <ArrowRight className="w-3.5 h-3.5"/>
            </button>
          </div>
        ) : (
          <div className="rounded-xl p-4 bg-gradient-to-br from-[#00B4AD] to-[#028B9B] text-white shadow-sm">
            <div className="text-[13.5px] font-bold leading-snug">Slab Target Tips</div>
            <p className="text-[11px] text-teal-50/95 mt-1 leading-relaxed">
              Hit minimum 4 admissions to unlock your December incentive slab.
            </p>
            <button onClick={() => handleSelect('slabs')} className="mt-3 w-full bg-white text-[#0A2239] hover:bg-teal-50 font-semibold text-[12px] py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors">
              View Slab Chase <ArrowRight className="w-3.5 h-3.5"/>
            </button>
          </div>
        )}
      </div>
    </aside>);
    return (<>
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">{content}</div>

      {/* Mobile drawer */}
      {mobileOpen && (<div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0A2239]/50 backdrop-blur-[1px]" onClick={onCloseMobile}/>
          <div className="relative z-10 h-full">{content}</div>
        </div>)}
    </>);
}
