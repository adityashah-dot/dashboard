import React, { useMemo, useState } from 'react';
import { Flame, Star, Calculator, UserCheck, Target, TrendingUp, Lock, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { formatINR, formatShortINR, LEVEL_META, normText } from '../data/incentive';
import { Avatar, MiniProgressRing, Sparkline } from './Charts';
import { Dropdown } from './Dropdown';
import { ThreeBackdrop } from './ThreeBackdrop';
import { ThreePodium } from './ThreePodium';

const LEVEL_ICONS = ['🌱', '🥉', '🥈', '🥇', '💎'];
const MY_COUNSELLOR_KEY = 'degreefyd_my_counsellor_v1';

const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'eligible', label: 'Eligible (4+)' },
  { id: 'one_away', label: '1 Adm to Unlock' },
  { id: 'target_hit', label: 'Target Hit (100%+)' },
];

export function LeaderboardPage({ data, user, search, teamFilter, onTeamFilterChange, onPrefillCalc }) {
  const isAdmin = user?.role === 'admin';
  const [sort, setSort] = useState('adm');
  const [levelFilter, setLevelFilter] = useState(null);
  const [quickFilter, setQuickFilter] = useState('all');
  const [showMyStatus, setShowMyStatus] = useState(false);
  const [myName, setMyName] = useState(() => {
    try {
      return localStorage.getItem(MY_COUNSELLOR_KEY) || '';
    } catch {
      return '';
    }
  });

  const handleSelectMe = (name) => {
    setMyName(name);
    try {
      localStorage.setItem(MY_COUNSELLOR_KEY, name);
    } catch {
      // ignore storage errors
    }
  };

  const counsellorOptions = useMemo(
    () =>
      data.counsellors.map((c) => ({
        value: c.name,
        label: c.name,
        sub: `Team ${c.supervisor} · ${c.admissions} adm`,
      })),
    [data.counsellors]
  );

  const selectedMe = useMemo(() => {
    if (!data.counsellors.length) return null;
    return (
      data.counsellors.find((c) => c.name === myName) ||
      data.rankedCounsellors[0] ||
      data.counsellors[0]
    );
  }, [data.counsellors, data.rankedCounsellors, myName]);

  const myRank = useMemo(() => {
    if (!selectedMe) return 0;
    const idx = data.rankedCounsellors.findIndex((c) => c.name === selectedMe.name);
    return idx >= 0 ? idx + 1 : 0;
  }, [data.rankedCounsellors, selectedMe]);

  const remainingDays = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, daysInMonth - now.getDate() + 1);
  }, []);

  const myRows = useMemo(() => {
    if (!selectedMe || !data.rawRows?.length) return [];
    const meKey = normText(selectedMe.name);
    return data.rawRows.filter((r) => {
      const rk = normText(r.c);
      return rk === meKey || rk.startsWith(meKey + ' ') || meKey.startsWith(rk + ' ');
    });
  }, [data.rawRows, selectedMe]);

  const myClashedCount = useMemo(() => myRows.filter((r) => r.isClashed).length, [myRows]);
  const myLmsCount = useMemo(() => myRows.filter((r) => r.lmsShared).length, [myRows]);
  const myClassesCount = useMemo(() => myRows.filter((r) => r.classesStarted).length, [myRows]);

  const teams = useMemo(() => {
    const set = new Set(data.counsellors.map((c) => c.supervisor));
    return ['All', ...Array.from(set)];
  }, [data.counsellors]);

  const levelCounts = useMemo(() => {
    return LEVEL_META.map((lv, idx) => ({
      idx,
      name: lv.name,
      count: data.counsellors.filter((c) => c.levelIndex === idx).length,
    }));
  }, [data.counsellors]);

  const quickCounts = useMemo(
    () => ({
      all: data.counsellors.length,
      eligible: data.counsellors.filter((c) => c.eligible).length,
      one_away: data.counsellors.filter((c) => c.admissions === 3).length,
      target_hit: data.counsellors.filter((c) => c.admTarget > 0 && c.admissions >= c.admTarget).length,
    }),
    [data.counsellors]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const keyFn = (p) => {
      if (sort === 'rev') return [p.admTarget ? p.revPct : -1, p.admissions];
      if (sort === 'inc') return [p.incentive, p.totalFee];
      if (sort === 'wk') return [p.weekTarget ? p.weekPct : p.weekAdm, p.weekAdm];
      return [p.admTarget ? p.admPct : -1, p.totalFee];
    };
    return data.counsellors
      .filter((c) => {
        const teamOk = teamFilter === 'All' || c.supervisor === teamFilter;
        const levelOk = levelFilter === null || c.levelIndex === levelFilter;
        const quickOk =
          quickFilter === 'all' ||
          (quickFilter === 'eligible' && c.eligible) ||
          (quickFilter === 'one_away' && c.admissions === 3) ||
          (quickFilter === 'target_hit' && c.admTarget > 0 && c.admissions >= c.admTarget);
        const searchOk =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.supervisor.toLowerCase().includes(q);
        return teamOk && levelOk && quickOk && searchOk;
      })
      .sort((a, b) => {
        const [a1, a2] = keyFn(a);
        const [b1, b2] = keyFn(b);
        return b1 - a1 || b2 - a2;
      });
  }, [data.counsellors, search, teamFilter, levelFilter, quickFilter, sort]);

  const leader = data.leader;
  const top3 = data.rankedCounsellors.slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Header + Sort */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">
            Race to Target · Full Leaderboard
          </h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            {filtered.length} counsellors shown · Dec target: {data.totalAdmTarget} admissions /{' '}
            {formatShortINR(data.totalRevTarget)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/70 rounded-xl p-1 flex-wrap">
          {[
            { id: 'adm', label: 'Admissions %' },
            { id: 'rev', label: 'Fee %' },
            ...(isAdmin ? [{ id: 'inc', label: 'Incentive' }] : []),
            { id: 'wk', label: 'This Week' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setSort(btn.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${
                sort === btn.id
                  ? 'bg-[#22D3EE] text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pinned My Snapshot Strip for Counsellor View */}
      {selectedMe && (
        <div className="rounded-2xl bg-[#0B1222]/90 border border-[#22D3EE]/30 px-4 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shadow-[0_0_24px_rgba(34,211,238,0.08)]">
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#22D3EE] shrink-0">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Me</span>
            </div>
            <Dropdown
              value={selectedMe.name}
              onChange={handleSelectMe}
              options={counsellorOptions}
              buttonClassName="h-[34px] min-w-[165px]"
            />
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#6366F1]/20 text-[#A5B4FC] border border-[#6366F1]/35 tabular-nums whitespace-nowrap">
              {myRank > 0 ? `#${myRank}/${data.rankedCounsellors.length}` : 'Unranked'}
            </span>
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-3 xl:gap-3.5">
            <div className="tabular-nums whitespace-nowrap">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Admissions</div>
              <div className="text-[13px] font-bold text-white">
                {selectedMe.admissions}
                {selectedMe.admTarget > 0 ? `/${selectedMe.admTarget}` : ''}{' '}
                <span className="text-[#22D3EE] text-[11.5px]">
                  {selectedMe.admTarget > 0 ? `(${selectedMe.admPct}%)` : ''}
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-800 hidden sm:block" />

            <div className="tabular-nums whitespace-nowrap">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Net Fee</div>
              <div className="text-[13px] font-bold text-white">
                {formatShortINR(selectedMe.netFee)}{' '}
                <span className="text-[11px] font-semibold text-slate-400">· {selectedMe.slab.label}</span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-800 hidden sm:block" />

            <div className="tabular-nums whitespace-nowrap">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Incentive</div>
              <div className="text-[13px] font-bold text-[#FACC15]">
                {formatINR(selectedMe.incentive)}{' '}
                <span className="text-[11px] font-medium text-slate-400">· {selectedMe.nudge}</span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-800 hidden sm:block" />

            <div className="tabular-nums whitespace-nowrap">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3 h-3 text-emerald-400" /> Pace
              </div>
              <div className="text-[12.5px] font-semibold text-emerald-300">
                {selectedMe.admTarget > selectedMe.admissions
                  ? `${((selectedMe.admTarget - selectedMe.admissions) / remainingDays).toFixed(1)}/day`
                  : selectedMe.admTarget > 0
                  ? 'Hit!'
                  : '—'}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowMyStatus((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11.5px] font-semibold transition-colors whitespace-nowrap"
              >
                <span>Status ({myRows.length})</span>
                {myClashedCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                    {myClashedCount} Clash
                  </span>
                )}
                {showMyStatus ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => onPrefillCalc(selectedMe)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#22D3EE] hover:bg-[#38E2FB] text-slate-950 text-[11.5px] font-bold shadow-[0_0_16px_rgba(34,211,238,0.35)] transition-colors whitespace-nowrap"
              >
                <TrendingUp className="w-3.5 h-3.5" /> +1 Adm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scoped My Admissions: Clashed & LMS Onboarding Status */}
      {selectedMe && showMyStatus && (
        <div className="nexora-card p-4 space-y-3 border border-[#22D3EE]/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-bold text-white">
                {selectedMe.name} · Admissions &amp; Onboarding Status
              </h3>
              <p className="text-[11.5px] text-slate-400">
                Live CRM check for lead clash, LMS credentials &amp; class start — no need to ping ops/tech.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span
                className={`px-2.5 py-1 rounded-full border ${
                  myClashedCount > 0
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {myClashedCount > 0 ? `${myClashedCount} Clashed` : '0 Clashed'}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/30">
                LMS Shared: {myLmsCount} / {myRows.length}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#6366F1]/15 text-[#A5B4FC] border border-[#6366F1]/30">
                Classes Started: {myClassesCount} / {myRows.length}
              </span>
            </div>
          </div>

          {myRows.length === 0 ? (
            <div className="text-[12.5px] text-slate-400 py-3">
              No admissions recorded for {selectedMe.name} this month yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px] text-[12px]">
                <thead>
                  <tr className="border-b border-slate-800 text-[10.5px] uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 px-3">University</th>
                    <th className="py-2 px-3">Mode</th>
                    <th className="py-2 px-3">Finance Status</th>
                    <th className="py-2 pl-3 text-right">Clash &amp; LMS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {myRows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/35">
                      <td className="py-2 pr-3">
                        <div className="font-semibold text-white">{r.studentName || r.id}</div>
                        <div className="font-mono text-[10.5px] text-slate-500">{r.id}</div>
                      </td>
                      <td className="py-2 px-3 text-slate-300 max-w-[200px] truncate">{r.u}</td>
                      <td className="py-2 px-3">
                        <span className="text-slate-200">{r.paymentMode || 'Self'}</span>
                        <span className="text-slate-500 text-[10.5px]"> · {r.b}</span>
                      </td>
                      <td className="py-2 px-3">
                        {(() => {
                          const raw = String(r.financeStatus || '');
                          const lower = raw.toLowerCase();
                          const simple = lower.includes('refund')
                            ? 'Refunded'
                            : lower.includes('ready')
                            ? 'Approved'
                            : lower.includes('to be')
                            ? 'Pending'
                            : raw || '—';
                          return (
                            <span
                              title={raw || undefined}
                              className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                                lower.includes('refund')
                                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                  : lower.includes('ready')
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              }`}
                            >
                              {simple}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-2 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                          {r.isClashed ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/35">
                              <AlertTriangle className="w-3 h-3" /> Clashed
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                              Clear
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                              r.lmsShared
                                ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            }`}
                          >
                            {r.lmsShared ? <CheckCircle2 className="w-3 h-3" /> : null}
                            {r.lmsShared ? 'LMS Shared' : 'LMS Pending'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Leader of the Month Hero Card with Three.js 3D Wave Backdrop */}
      {leader && (
        <div
          className="relative rounded-2xl p-6 sm:p-7 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#22D3EE]/30 overflow-hidden"
          style={{
            background:
              'radial-gradient(60% 80% at 88% 15%, rgba(99,102,241,0.28), transparent 65%), radial-gradient(45% 65% at 10% 85%, rgba(34,211,238,0.16), transparent 65%), linear-gradient(135deg, #091124 0%, #0F1B36 100%)',
            boxShadow: '0 0 38px rgba(34,211,238,0.12)',
          }}
        >
          <ThreeBackdrop className="absolute inset-0 w-full h-full" opacity={0.5} />

          <div className="relative z-10 space-y-3 min-w-0">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold text-[#FACC15] border border-[#FACC15]/55 bg-[#FACC15]/10"
              style={{ textShadow: '0 0 10px rgba(250,204,21,0.65)' }}
            >
              <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" /> Leader of the month
            </span>
            <div>
              <h2 className="text-[30px] sm:text-[40px] font-extrabold leading-tight tracking-tight text-white">
                {leader.name}
              </h2>
              <p className="text-[13px] text-slate-300 mt-1">
                Team {leader.supervisor} · {LEVEL_ICONS[leader.levelIndex]} {leader.levelName} ·{' '}
                {leader.slab.label}
                {leader.eligible && (isAdmin || leader.name === selectedMe?.name)
                  ? ` · incentive ≈ ${formatINR(leader.incentive)}`
                  : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <div className="rounded-xl bg-[#070E1F]/80 border border-[#22D3EE]/25 px-4 py-2.5 min-w-[100px] backdrop-blur-sm">
                <div
                  className="text-[24px] font-bold text-[#22D3EE] tabular-nums leading-none"
                  style={{ textShadow: '0 0 14px rgba(34,211,238,0.55)' }}
                >
                  {leader.admissions}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">admissions</div>
              </div>
              <div className="rounded-xl bg-[#070E1F]/80 border border-[#22D3EE]/25 px-4 py-2.5 min-w-[100px] backdrop-blur-sm">
                <div
                  className="text-[24px] font-bold text-[#22D3EE] tabular-nums leading-none"
                  style={{ textShadow: '0 0 14px rgba(34,211,238,0.55)' }}
                >
                  {leader.admPct}%
                </div>
                <div className="text-[11px] text-slate-400 mt-1">of target</div>
              </div>
              <div className="rounded-xl bg-[#070E1F]/80 border border-[#22D3EE]/25 px-4 py-2.5 min-w-[120px] backdrop-blur-sm">
                <div
                  className="text-[24px] font-bold text-[#22D3EE] tabular-nums leading-none"
                  style={{ textShadow: '0 0 14px rgba(34,211,238,0.55)' }}
                >
                  {formatShortINR(leader.totalFee)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">fee submitted</div>
              </div>
            </div>
          </div>

          <div
            className="relative z-10 self-center shrink-0 rounded-full"
            style={{ filter: 'drop-shadow(0 0 12px rgba(250,204,21,0.45))' }}
          >
            <MiniProgressRing
              pct={leader.admPct}
              size={142}
              stroke={9}
              color="#FACC15"
              track="rgba(255,255,255,0.1)"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[32px] font-extrabold text-white tabular-nums leading-none">
                {leader.admPct}%
              </span>
              <span className="text-[10.5px] font-medium text-slate-300 mt-1">of target</span>
            </div>
          </div>
        </div>
      )}

      {/* Level Summary Pills */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {levelCounts.map((lv) => {
          const active = levelFilter === lv.idx;
          return (
            <button
              key={lv.name}
              onClick={() => setLevelFilter(active ? null : lv.idx)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12.5px] font-semibold border transition-all"
              style={{
                background: active ? 'rgba(34,211,238,0.18)' : 'rgba(15,23,42,0.85)',
                color: active ? '#22D3EE' : '#E2E8F0',
                borderColor: active ? '#22D3EE' : 'rgba(148,163,184,0.18)',
                boxShadow: active ? '0 0 14px rgba(34,211,238,0.35)' : 'none',
              }}
            >
              <span>{LEVEL_ICONS[lv.idx]}</span>
              <span>{lv.name}</span>
              <span className="tabular-nums text-[11.5px] text-slate-400">· {lv.count}</span>
            </button>
          );
        })}
        {levelFilter !== null && (
          <button
            onClick={() => setLevelFilter(null)}
            className="text-[12px] font-semibold text-[#22D3EE] hover:underline px-2"
          >
            Clear level filter
          </button>
        )}
      </div>

      {/* Three.js 3D Interactive Podium */}
      <div>
        <h2 className="text-[16px] font-bold text-white mb-3">The Podium · 3D Spotlight</h2>
        <ThreePodium top3={top3} />
      </div>

      {/* Team filter + Quick motivation filter pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          {teams.map((t) => (
            <button
              key={t}
              onClick={() => onTeamFilterChange(t)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${
                teamFilter === t
                  ? 'bg-[#22D3EE] text-slate-950 border-[#22D3EE] shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                  : 'bg-[#0F172A] text-slate-300 border-slate-700/70 hover:border-slate-500'
              }`}
            >
              {t === 'All' ? 'All Teams' : t === 'No target' ? 'No Target' : `Team ${t}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {QUICK_FILTERS.map((qf) => {
            const active = quickFilter === qf.id;
            return (
              <button
                key={qf.id}
                onClick={() => setQuickFilter(qf.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-semibold border transition-all ${
                  active
                    ? 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/50 shadow-[0_0_12px_rgba(250,204,21,0.2)]'
                    : 'bg-[#0F172A] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                <span>{qf.label}</span>
                <span className="text-[10.5px] opacity-80 tabular-nums">· {quickCounts[qf.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Leaderboard Table */}
      <div className="nexora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#0B1222] border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Counsellor</th>
                <th className="py-3 px-3">Daily Trend</th>
                <th className="py-3 px-4">Admissions</th>
                <th className="py-3 px-4">{sort === 'wk' ? 'This Week' : 'Fee Submitted'}</th>
                <th className="py-3 px-4">Level / Slab</th>
                <th className="py-3 px-4 text-right">Est. Incentive</th>
                <th className="py-3 px-3 w-24 text-right">Simulate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((c, idx) => {
                const lv = LEVEL_META[c.levelIndex];
                const ringCol =
                  c.levelIndex === 4
                    ? '#34D399'
                    : idx === 0
                    ? '#FACC15'
                    : idx === 1
                    ? '#22D3EE'
                    : idx === 2
                    ? '#F43F9E'
                    : '#6366F1';
                return (
                  <tr
                    key={c.name}
                    className={`hover:bg-slate-800/45 transition-colors ${
                      c.levelIndex === 4 ? 'bg-emerald-500/5' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-center font-bold text-[13px] tabular-nums text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          initials={c.initials}
                          size={34}
                          bg="rgba(34,211,238,0.12)"
                          color={ringCol}
                        />
                        <div>
                          <div className="text-[13px] font-semibold text-white flex items-center gap-1.5">
                            {c.name}
                            {c.streak >= 2 && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded-full">
                                <Flame className="w-2.5 h-2.5" />
                                {c.streak}d
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-slate-400">Team {c.supervisor}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Sparkline
                        data={c.dailyCounts}
                        color={c.admissions > 0 ? '#22D3EE' : '#334155'}
                      />
                    </td>
                    <td className="py-3 px-4 min-w-[160px]">
                      <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                        <span className="font-semibold text-white">
                          {c.admissions}
                          {c.admTarget > 0 && (
                            <span className="text-slate-500 font-normal"> / {c.admTarget}</span>
                          )}
                        </span>
                        <span className="font-bold text-[#22D3EE]">
                          {c.admTarget > 0 ? `${c.admPct}%` : '—'}
                        </span>
                      </div>
                      <div className="h-[6px] rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, c.admPct)}%`,
                            backgroundColor: c.admPct >= 100 ? '#34D399' : '#22D3EE',
                            boxShadow: '0 0 8px rgba(34,211,238,0.4)',
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 min-w-[160px]">
                      {sort === 'wk' ? (
                        <>
                          <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                            <span className="font-semibold text-white">
                              {c.weekAdm}
                              {c.weekTarget > 0 && (
                                <span className="text-slate-500 font-normal"> / {c.weekTarget}</span>
                              )}
                            </span>
                            <span className="font-bold text-[#A5B4FC]">
                              {c.weekTarget > 0 ? `${c.weekPct}%` : '—'}
                            </span>
                          </div>
                          <div className="h-[6px] rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#6366F1]"
                              style={{ width: `${Math.min(100, c.weekPct)}%` }}
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                            <span className="font-semibold text-white">
                              {formatShortINR(c.totalFee)}
                              {c.revTarget > 0 && (
                                <span className="text-slate-500 font-normal">
                                  {' '}
                                  / {formatShortINR(c.revTarget)}
                                </span>
                              )}
                            </span>
                            <span className="font-bold text-[#A5B4FC]">
                              {c.revTarget > 0 ? `${c.revPct}%` : '—'}
                            </span>
                          </div>
                          <div className="h-[6px] rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#6366F1]"
                              style={{ width: `${Math.min(100, c.revPct)}%` }}
                            />
                          </div>
                        </>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                        {LEVEL_ICONS[c.levelIndex]} {lv.name}
                      </span>
                      <div className="text-[10.5px] text-slate-400 mt-0.5">{c.slab.label}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isAdmin || c.name === selectedMe?.name ? (
                        <>
                          <div className="text-[13.5px] font-bold text-[#FACC15] tabular-nums">
                            {formatINR(c.incentive)}
                          </div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              c.nudge === 'Top slab unlocked'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : c.admissions === 3
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                                : c.eligible
                                ? 'bg-[#22D3EE]/10 text-[#22D3EE] border-[#22D3EE]/25'
                                : 'bg-slate-800/80 text-slate-400 border-slate-700/60'
                            }`}
                          >
                            {c.nudge}
                          </span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-800/70 text-slate-500 border border-slate-700/60">
                          <Lock className="w-3 h-3" /> Private
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isAdmin || c.name === selectedMe?.name ? (
                        <button
                          onClick={() => onPrefillCalc(c)}
                          title="Simulate +1 admission in Incentive Calculator"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-[#22D3EE] bg-slate-800/60 hover:bg-[#22D3EE]/15 border border-slate-700/70 hover:border-[#22D3EE]/40 transition-colors"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          <span>+1</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11.5px] text-slate-500">
        Indicative incentive only (December card: min 4 admissions; total fee sets slab ₹1L / ₹7L /
        ₹10L). Final payout is confirmed by management after fee verification.
      </p>
    </div>
  );
}
