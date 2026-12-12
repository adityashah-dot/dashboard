import React from 'react';
import { Search, Plus, RefreshCw, Bell, Monitor, Menu, LogOut, Filter } from 'lucide-react';
import { Dropdown } from './Dropdown';

function formatCountdown(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

const TEAM_OPTIONS = [
    { value: 'All', label: 'All Teams', sub: '25 counsellors' },
    { value: 'Vartika', label: 'Team Vartika', sub: '9 counsellors' },
    { value: 'Varun', label: 'Team Varun', sub: '8 counsellors' },
    { value: 'Sunil', label: 'Team Sunil', sub: '8 counsellors' },
];

export function Topbar({ search, onSearchChange, teamFilter, onTeamFilterChange, updatedLabel, nextRefreshSec, refreshing, onRefresh, onQuickCalc, onToggleTV, onOpenMobileMenu, recentCount, user, onLogout, }) {
    const isAdmin = user?.role === 'admin';
    return (<header className="h-[64px] bg-white border-b border-[#E6EBF1] px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button onClick={onOpenMobileMenu} className="lg:hidden p-2 rounded-lg text-[#475569] hover:bg-[#F1F5F9]" aria-label="Open menu">
          <Menu className="w-5 h-5"/>
        </button>

        {/* Global Search Bar */}
        <div className="relative max-w-[380px] w-full">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
          <input type="text" value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Search counsellors, teams, universities..." className="w-full h-[38px] pl-9 pr-14 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/15 transition-all"/>
          <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10.5px] font-medium text-[#64748B] bg-white border border-[#E2E8F0] rounded absolute right-2.5 top-1/2 -translate-y-1/2">
            ⌘ K
          </span>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Global Team Filter Dropdown (available on ALL pages) */}
        <Dropdown
          value={teamFilter}
          onChange={onTeamFilterChange}
          options={TEAM_OPTIONS}
          icon={Filter}
          buttonClassName="h-[36px] min-w-[138px]"
        />

        {/* Live status pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F1FBF9] border border-[#CCF0EC] text-[11.5px] font-medium text-[#0B5A56]">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"/>
          <span>{updatedLabel}</span>
          <span className="text-[#64748B] tabular-nums">· {formatCountdown(nextRefreshSec)}</span>
        </div>

        {/* Teal circular quick action button (Nexora signature) */}
        <button onClick={onQuickCalc} title="Open Incentive Calculator" className="w-8 h-8 rounded-full bg-[#00A6A6] hover:bg-[#028B9B] text-white flex items-center justify-center shadow-sm transition-colors">
          <Plus className="w-4 h-4"/>
        </button>

        <button onClick={onRefresh} title="Refresh data now" className="w-8 h-8 rounded-lg hover:bg-[#F1F5F9] text-[#475569] flex items-center justify-center transition-colors">
          <RefreshCw className={`w-[17px] h-[17px] ${refreshing ? 'animate-spin text-[#00A6A6]' : ''}`}/>
        </button>

        <button onClick={onToggleTV} title="Monitor View (Hide Sidebar)" className="hidden sm:flex w-8 h-8 rounded-lg hover:bg-[#F1F5F9] text-[#475569] items-center justify-center transition-colors">
          <Monitor className="w-[17px] h-[17px]"/>
        </button>

        <div className="relative hidden sm:flex w-8 h-8 rounded-lg hover:bg-[#F1F5F9] text-[#475569] items-center justify-center">
          <Bell className="w-[17px] h-[17px]"/>
          {recentCount > 0 && (<span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F25C4D] text-white text-[9.5px] font-bold flex items-center justify-center">
              {Math.min(recentCount, 9)}
            </span>)}
        </div>

        <div className="h-6 w-px bg-[#E2E8F0] hidden sm:block mx-0.5"/>

        {/* Profile pill + Sign out */}
        <div className="flex items-center gap-2.5 pl-1">
          <div className={`w-8 h-8 rounded-full text-white text-[11.5px] font-semibold flex items-center justify-center ${isAdmin ? 'bg-[#0A2239]' : 'bg-[#00A6A6]'}`}>
            {user?.initials || 'DF'}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[12.5px] font-semibold text-[#0F172A]">{user?.name || 'DegreeFyd'}</div>
            <div className="text-[10.5px] text-[#64748B] capitalize">{user?.role || 'User'}</div>
          </div>
          <button
            onClick={onLogout}
            title="Sign Out / Switch Role"
            className="w-8 h-8 rounded-lg hover:bg-[#FEECEB] text-[#64748B] hover:text-[#F25C4D] flex items-center justify-center transition-colors"
          >
            <LogOut className="w-4 h-4"/>
          </button>
        </div>
      </div>
    </header>);
}
