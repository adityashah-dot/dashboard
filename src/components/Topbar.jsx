import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Plus, RefreshCw, Bell, Monitor, Menu, LogOut, Filter, ArrowUpRight, X } from 'lucide-react';
import { Dropdown } from './Dropdown';
import { formatINR } from '../data/incentive';

const SEEN_ADM_KEY = 'degreefyd_seen_adm_id_v1';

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

export function Topbar({
  search,
  onSearchChange,
  teamFilter,
  onTeamFilterChange,
  updatedLabel,
  nextRefreshSec,
  refreshing,
  onRefresh,
  onQuickCalc,
  onToggleTV,
  onOpenMobileMenu,
  recentCount,
  recentRows = [],
  onNavigate,
  user,
  onLogout,
}) {
  const isAdmin = user?.role === 'admin';
  const [bellOpen, setBellOpen] = useState(false);
  const [seenId, setSeenId] = useState(() => {
    try {
      return localStorage.getItem(SEEN_ADM_KEY) || '';
    } catch {
      return '';
    }
  });
  const bellRef = useRef(null);
  const searchInputRef = useRef(null);

  // Count how many live admissions arrived since last time user opened the Bell
  const unseenCount = useMemo(() => {
    if (!recentRows.length) return 0;
    if (!seenId) return recentRows.length;
    const idx = recentRows.findIndex((r) => r.id === seenId);
    return idx === -1 ? recentRows.length : idx;
  }, [recentRows, seenId]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setBellOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleToggleBell = () => {
    setBellOpen((prev) => {
      const next = !prev;
      if (next && recentRows[0]?.id) {
        setSeenId(recentRows[0].id);
        try {
          localStorage.setItem(SEEN_ADM_KEY, recentRows[0].id);
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  };

  return (
    <header className="h-[64px] bg-[#0B1120]/85 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="relative max-w-[380px] w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search counsellors, teams, universities..."
            className="w-full h-[38px] pl-9 pr-14 rounded-xl bg-[#0F172A] border border-slate-700/70 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE] focus:ring-2 focus:ring-[#22D3EE]/20 transition-all"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              title="Clear search"
              className="inline-flex items-center justify-center w-5 h-5 text-slate-400 hover:text-white bg-slate-800 border border-slate-700 rounded absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => searchInputRef.current?.focus()}
              title="Focus search (Ctrl+K)"
              className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10.5px] font-medium text-slate-400 hover:text-white bg-slate-800 border border-slate-700 rounded absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              ⌘ K
            </button>
          )}
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Dropdown
          value={teamFilter}
          onChange={onTeamFilterChange}
          options={TEAM_OPTIONS}
          icon={Filter}
          buttonClassName="h-[36px] min-w-[138px]"
        />

        {/* Live status pill */}
        <button
          type="button"
          onClick={onRefresh}
          title="Live CRM auto-sync (click to refresh now)"
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[11.5px] font-medium text-emerald-300 transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34D399]" />
          <span>{updatedLabel}</span>
          {nextRefreshSec > 0 && (
            <span className="text-slate-400 tabular-nums">· {formatCountdown(nextRefreshSec)}</span>
          )}
        </button>

        {/* Neon quick calc button */}
        <button
          onClick={onQuickCalc}
          title="Open Incentive Calculator"
          className="w-8 h-8 rounded-full bg-[#22D3EE] hover:bg-[#38E2FB] text-slate-950 flex items-center justify-center shadow-[0_0_16px_rgba(34,211,238,0.45)] transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          onClick={onRefresh}
          title="Refresh data now"
          className="w-8 h-8 rounded-lg hover:bg-slate-800 text-slate-300 flex items-center justify-center transition-colors"
        >
          <RefreshCw className={`w-[17px] h-[17px] ${refreshing ? 'animate-spin text-[#22D3EE]' : ''}`} />
        </button>

        <button
          onClick={onToggleTV}
          title="Monitor View (Hide Sidebar)"
          className="hidden sm:flex w-8 h-8 rounded-lg hover:bg-slate-800 text-slate-300 flex items-center justify-center transition-colors"
        >
          <Monitor className="w-[17px] h-[17px]" />
        </button>

        <div ref={bellRef} className="relative hidden sm:block">
          <button
            type="button"
            onClick={handleToggleBell}
            title="Live Admissions Notifications"
            aria-label="Live Admissions Notifications"
            className={`relative flex w-8 h-8 rounded-lg items-center justify-center transition-colors ${
              bellOpen ? 'bg-slate-800 text-[#22D3EE]' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <Bell className="w-[17px] h-[17px]" />
            {unseenCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F43F9E] text-white text-[9.5px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(244,63,158,0.6)]">
                {unseenCount > 9 ? '9+' : unseenCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-[340px] rounded-2xl bg-[#0B1222] border border-slate-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[13px] font-bold text-white">Live Admissions</span>
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  {recentCount} this month
                </span>
              </div>

              <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-800/70">
                {recentRows.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[12px] text-slate-400">
                    No admissions recorded yet this month.
                  </div>
                ) : (
                  recentRows.map((r) => {
                    const dt = new Date(r.t);
                    const timeLabel = dt.toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: 'numeric',
                      minute: '2-digit',
                    });
                    const deposit = r.deposit !== undefined ? Number(r.deposit) || 0 : Number(r.f) || 0;
                    const netFee = Number(r.f) || 0;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setBellOpen(false);
                          if (onNavigate) onNavigate(isAdmin ? 'feed' : 'leaderboard');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12.5px] font-semibold text-white truncate">
                              {r.c}
                            </span>
                            <span
                              className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-full ${
                                r.b === 'Google'
                                  ? 'bg-[#6366F1]/20 text-[#A5B4FC]'
                                  : 'bg-[#22D3EE]/15 text-[#22D3EE]'
                              }`}
                            >
                              {r.b}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">{r.u}</div>
                          <div className="text-[10.5px] text-slate-500 mt-0.5">{timeLabel}</div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-[11.5px] font-semibold text-slate-200">
                            {formatINR(deposit)}
                          </div>
                          <div className="text-[10.5px] font-bold text-[#FACC15]">
                            Net {formatINR(netFee)}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  if (onNavigate) onNavigate(isAdmin ? 'feed' : 'leaderboard');
                }}
                className="w-full px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 border-t border-slate-800 text-[12px] font-semibold text-[#22D3EE] flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>{isAdmin ? 'View all in Live Admissions' : 'View Leaderboard'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-slate-800 hidden sm:block mx-0.5" />

        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-1">
          <div
            className={`w-8 h-8 rounded-full text-[11.5px] font-bold flex items-center justify-center border ${
              isAdmin
                ? 'bg-[#6366F1]/20 text-[#A5B4FC] border-[#6366F1]/40'
                : 'bg-[#22D3EE]/20 text-[#22D3EE] border-[#22D3EE]/40'
            }`}
          >
            {user?.initials || 'DF'}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[12.5px] font-semibold text-white">{user?.name || 'DegreeFyd'}</div>
            <div className="text-[10.5px] text-slate-400 capitalize">{user?.role || 'User'}</div>
          </div>
          <button
            onClick={onLogout}
            title="Sign Out / Switch Role"
            className="w-8 h-8 rounded-lg hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
