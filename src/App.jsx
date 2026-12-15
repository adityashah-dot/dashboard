import React, { useState } from 'react';
import { X, RefreshCw, AlertCircle, GraduationCap, LogOut } from 'lucide-react';
import { useLeaderboardData } from './data/useLeaderboardData';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { OverviewPage } from './components/OverviewPage';
import { LeaderboardPage } from './components/LeaderboardPage';
import { TeamBattlePage } from './components/TeamBattlePage';
import { SlabChasePage } from './components/SlabChasePage';
import { UniversitiesPage } from './components/UniversitiesPage';
import { FeedPage } from './components/FeedPage';
import { CalculatorPage } from './components/CalculatorPage';
import { SyncPage } from './components/SyncPage';

const AUTH_STORAGE_KEY = 'degreefyd_leaderboard_user';

const ROLE_PAGES = {
  admin: ['overview', 'leaderboard', 'teams', 'slabs', 'universities', 'feed', 'calculator', 'sync'],
  counsellor: ['leaderboard', 'teams', 'slabs', 'calculator'],
};

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.role === 'admin' || parsed.role === 'counsellor')) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function App() {
  const {
    data,
    loading,
    error,
    refreshing,
    nextRefreshSec,
    refresh,
    dataSourceUrl,
    syncIntervalMs,
    updateSyncConfig,
    customTargetsMeta,
    activeCounsellorTargets,
    activeCollegeTargets,
    updateTargets,
    resetTargets,
  } = useLeaderboardData();
  const [user, setUser] = useState(readStoredUser);
  const [page, setPage] = useState(() => {
    const stored = readStoredUser();
    return stored?.role === 'admin' ? 'overview' : 'leaderboard';
  });
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const [tvMode, setTvMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calcPrefill, setCalcPrefill] = useState(null);

  const handleLogin = (account) => {
    setUser(account);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(account));
    } catch {
      // ignore storage errors
    }
    setPage(account.role === 'admin' ? 'overview' : 'leaderboard');
    setTvMode(true);
    setTeamFilter('All');
    setSearch('');
  };

  const handleLogout = () => {
    setUser(null);
    setTvMode(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleTV = () => {
    setTvMode((prev) => !prev);
  };

  const handleNavigate = (nextPage) => {
    const allowed = user ? ROLE_PAGES[user.role] : [];
    if (!allowed.includes(nextPage)) {
      setPage(user?.role === 'admin' ? 'overview' : 'leaderboard');
    } else {
      setPage(nextPage);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrefillCalc = (c) => {
    setCalcPrefill(c);
    handleNavigate('calculator');
  };

  // Show login screen if not authenticated
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Enforce allowed page guard
  const allowedPages = ROLE_PAGES[user.role];
  const safePage = allowedPages.includes(page)
    ? page
    : user.role === 'admin'
    ? 'overview'
    : 'leaderboard';

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center">
        <div className="nexora-card p-8 flex items-center gap-3 text-white">
          <RefreshCw className="w-5 h-5 animate-spin text-[#22D3EE]" />
          <span className="text-[14px] font-semibold">Loading DegreeFyd Leaderboard…</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4">
        <div className="nexora-card p-8 max-w-md text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <div className="text-[16px] font-bold text-white">Could not load leaderboard data</div>
          <p className="text-[13px] text-slate-400">{error || 'Unknown error'}</p>
          <button
            onClick={refresh}
            className="px-4 py-2 rounded-lg bg-[#22D3EE] text-slate-950 text-[13px] font-bold hover:bg-[#38E2FB]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const updatedLabel = `Updated ${new Date(data.updated).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })}`;

  const PAGE_LABELS = {
    overview: 'Dashboard',
    leaderboard: 'Leaderboard',
    teams: 'Team Battle',
    slabs: 'Slab Chase',
    universities: 'Universities',
    feed: 'Live Feed',
    calculator: 'Incentive Calc',
    sync: 'Data & Sync',
  };

  const renderPageContent = () => (
    <>
      {safePage === 'overview' && (
        <OverviewPage
          data={data}
          teamFilter={teamFilter}
          onTeamFilterChange={setTeamFilter}
          onNavigate={handleNavigate}
          search={search}
        />
      )}
      {safePage === 'leaderboard' && (
        <LeaderboardPage
          data={data}
          user={user}
          search={search}
          teamFilter={teamFilter}
          onTeamFilterChange={setTeamFilter}
          onPrefillCalc={handlePrefillCalc}
        />
      )}
      {safePage === 'teams' && <TeamBattlePage data={data} />}
      {safePage === 'slabs' && (
        <SlabChasePage data={data} onPrefillCalc={handlePrefillCalc} />
      )}
      {safePage === 'universities' && (
        <UniversitiesPage data={data} search={search} />
      )}
      {safePage === 'feed' && <FeedPage data={data} search={search} />}
      {safePage === 'calculator' && (
        <CalculatorPage data={data} prefill={calcPrefill} />
      )}
      {safePage === 'sync' && (
        <SyncPage
          dataSourceUrl={dataSourceUrl}
          syncIntervalMs={syncIntervalMs}
          onUpdateSyncConfig={updateSyncConfig}
          onRefresh={refresh}
          refreshing={refreshing}
          nextRefreshSec={nextRefreshSec}
          updated={data.updated}
          rowCount={data.rawRows.length}
          customTargetsMeta={customTargetsMeta}
          activeCounsellorTargets={activeCounsellorTargets}
          activeCollegeTargets={activeCollegeTargets}
          onUpdateTargets={updateTargets}
          onResetTargets={resetTargets}
        />
      )}
    </>
  );

  // Monitor / Fullscreen View: hides sidebar & search for ANY page
  if (tvMode) {
    return (
      <div className="min-h-screen bg-[#070B14] p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22D3EE] to-[#6366F1] flex items-center justify-center text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.35)]">
              <GraduationCap className="w-[18px] h-[18px]" />
            </div>
            <div>
              <span className="text-[15px] font-bold text-white">DegreeFyd Online</span>
              <span className="ml-2 text-[12px] font-medium text-slate-400">
                Monitor View · {PAGE_LABELS[safePage]} · {updatedLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Compact page pills so user can switch pages while sidebar is tucked away */}
            <div className="hidden md:flex items-center gap-1 bg-[#0F172A] border border-slate-700/70 rounded-xl p-1">
              {allowedPages.map((p) => (
                <button
                  key={p}
                  onClick={() => handleNavigate(p)}
                  className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                    safePage === p
                      ? 'bg-[#22D3EE] text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {PAGE_LABELS[p]}
                </button>
              ))}
            </div>

            <button
              onClick={refresh}
              title="Refresh data now"
              className="p-2 rounded-xl bg-[#0F172A] border border-slate-700 text-slate-300 hover:border-[#22D3EE] hover:text-[#22D3EE] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#22D3EE]' : ''}`} />
            </button>

            <button
              onClick={() => setTvMode(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A] border border-slate-700 text-[12px] font-semibold text-slate-200 hover:border-[#22D3EE]"
            >
              <X className="w-3.5 h-3.5" /> Show Sidebar
            </button>

            <button
              onClick={handleLogout}
              title="Sign Out / Switch Role"
              className="p-2 rounded-xl bg-[#0F172A] border border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="max-w-[1600px] mx-auto">{renderPageContent()}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#070B14]">
      <Sidebar
        active={safePage}
        role={user.role}
        onNavigate={handleNavigate}
        onRefresh={refresh}
        refreshing={refreshing}
        onToggleTV={handleToggleTV}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          search={search}
          onSearchChange={setSearch}
          teamFilter={teamFilter}
          onTeamFilterChange={setTeamFilter}
          updatedLabel={updatedLabel}
          nextRefreshSec={nextRefreshSec}
          refreshing={refreshing}
          onRefresh={refresh}
          onQuickCalc={() => handleNavigate('calculator')}
          onToggleTV={handleToggleTV}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          recentCount={data.rawRows.length}
          recentRows={data.rawRows.slice(0, 8)}
          onNavigate={handleNavigate}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {renderPageContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
