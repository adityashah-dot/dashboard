import React from 'react';
import {
  Users,
  Award,
  IndianRupee,
  Target,
  Mail,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  Calendar,
  Filter,
  Flame,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { formatINR, formatShortINR } from '../data/incentive';
import {
  Avatar,
  DonutChart,
  ForecastAreaChart,
  MiniProgressRing,
  SemiGauge,
  WeeklyBarsChart,
} from './Charts';
import { Dropdown } from './Dropdown';

const STAGE_STYLES = [
  { key: 0, label: 'Rookie', sub: '0 adm', color: '#475569', text: '#CBD5E1', softBg: 'rgba(148,163,184,0.14)' },
  { key: 1, label: 'Bronze', sub: '1–3 adm', color: '#2563EB', text: '#60A5FA', softBg: 'rgba(59,130,246,0.15)' },
  { key: 2, label: 'Silver', sub: '4–6 adm', color: '#4F46E5', text: '#A5B4FC', softBg: 'rgba(99,102,241,0.18)' },
  { key: 3, label: 'Gold', sub: '7+ adm', color: '#E11D48', text: '#FDA4AF', softBg: 'rgba(244,63,94,0.16)' },
  { key: 4, label: 'Diamond', sub: 'Hit', color: '#0891B2', text: '#22D3EE', softBg: 'rgba(34,211,238,0.16)' },
];

const AVATAR_PALETTES = [
  { bg: 'rgba(34,211,238,0.15)', color: '#22D3EE' },
  { bg: 'rgba(99,102,241,0.18)', color: '#A5B4FC' },
  { bg: 'rgba(52,211,153,0.16)', color: '#34D399' },
  { bg: 'rgba(244,63,94,0.16)', color: '#FB7185' },
  { bg: 'rgba(250,204,21,0.16)', color: '#FACC15' },
];

const TIMELINE_COLORS = ['#22D3EE', '#6366F1', '#F43F9E', '#34D399', '#FACC15'];

function titleCase(s) {
  return s
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ');
}

function shortUni(u) {
  const n = u.toLowerCase();
  if (n.includes('vivekanand')) return 'VGU';
  if (n.includes('chandigarh')) return 'CU';
  if (n.includes('uttaranchal')) return 'Uttaranchal';
  if (n.includes('sikkim manipal')) return 'SMU';
  if (n.includes('manipal')) return 'MUJ';
  if (n.includes('shoolini')) return 'Shoolini';
  if (n.includes('amity')) return 'Amity';
  if (n.includes('gla')) return 'GLA';
  return u.replace(/ University Online| online| Online/gi, '');
}

export function OverviewPage({ data, teamFilter, onTeamFilterChange, onNavigate, search }) {
  const q = search.trim().toLowerCase();
  const filteredRanked = data.rankedCounsellors.filter((c) => {
    const teamOk = teamFilter === 'All' || c.supervisor === teamFilter;
    const searchOk = !q || c.name.toLowerCase().includes(q) || c.supervisor.toLowerCase().includes(q);
    return teamOk && searchOk;
  });

  const totalAdmPct = data.totalAdmTarget ? Math.round((data.totalAdmissions / data.totalAdmTarget) * 100) : 0;
  const totalFeePct = data.totalRevTarget ? Math.round((data.totalFee / data.totalRevTarget) * 100) : 0;
  const remainingFee = Math.max(0, data.totalRevTarget - data.totalFee);
  const projectedFee = Math.round((data.totalFee / Math.max(1, data.currentDay)) * data.daysInMonth);
  const avgFeePerAdm = data.totalAdmissions ? Math.round(data.totalFee / data.totalAdmissions) : 0;
  const bestCaseFee = Math.round(projectedFee * 1.18);

  const monthLabel = data.referenceDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  const dateRangeLabel = `Dec 1 – Dec ${data.currentDay}, ${data.referenceDate.getFullYear()}`;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">DegreeFyd Admissions Hub</h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            Live leaderboard for {monthLabel} · Leader:{' '}
            <span className="font-semibold text-[#22D3EE]">{data.leader?.name}</span> (
            {data.leader?.admPct}% of target)
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="h-[36px] px-3 rounded-xl bg-[#0F172A]/90 border border-slate-700/70 flex items-center gap-2 text-[12.5px] font-medium text-slate-200">
            <Calendar className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>{dateRangeLabel}</span>
          </div>

          <Dropdown
            value={teamFilter}
            onChange={onTeamFilterChange}
            icon={Filter}
            options={[
              { value: 'All', label: 'All Teams', sub: '25 counsellors' },
              { value: 'Vartika', label: 'Team Vartika', sub: '9 counsellors' },
              { value: 'Varun', label: 'Team Varun', sub: '8 counsellors' },
              { value: 'Sunil', label: 'Team Sunil', sub: '8 counsellors' },
            ]}
            buttonClassName="h-[36px] min-w-[140px]"
          />
        </div>
      </div>

      {/* Row 1: 4 Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-[#22D3EE] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.22)]">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Total Admissions</div>
            <div className="text-[26px] font-bold text-white leading-tight tabular-nums mt-0.5">
              {data.totalAdmissions}
              <span className="text-[13px] font-medium text-slate-500"> / {data.totalAdmTarget}</span>
            </div>
            <div className="text-[11.5px] font-semibold text-emerald-400 mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> {totalAdmPct}% of Dec target
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#6366F1]/20 border border-[#6366F1]/45 text-[#A5B4FC] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(99,102,241,0.25)]">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Eligible for Incentive</div>
            <div className="text-[26px] font-bold text-white leading-tight tabular-nums mt-0.5">
              {data.eligibleCount}
              <span className="text-[13px] font-medium text-slate-500"> / 25</span>
            </div>
            <div className="text-[11.5px] font-medium text-slate-400 mt-0.5">
              Min 4 adm · Est. <span className="text-[#FACC15]">{formatINR(data.totalIncentive)}</span>
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#F43F9E]/18 border border-[#F43F9E]/40 text-[#FB7185] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(244,63,94,0.22)]">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Fee Submitted (MTD)</div>
            <div className="text-[26px] font-bold text-white leading-tight tabular-nums mt-0.5">
              {formatShortINR(data.totalFee)}
            </div>
            <div className="text-[11.5px] font-semibold text-emerald-400 mt-0.5">
              Avg {formatShortINR(avgFeePerAdm)} / admission
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-4 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-[#22D3EE] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(34,211,238,0.22)]">
              <Target className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-400 whitespace-nowrap">
                Revenue Target
              </div>
              <div className="text-[26px] font-bold text-white leading-tight tabular-nums mt-0.5">
                {totalFeePct}%
              </div>
              <div className="text-[11px] font-medium text-slate-400 mt-0.5 tabular-nums whitespace-nowrap">
                {formatShortINR(data.totalFee)} / {formatShortINR(data.totalRevTarget)}
              </div>
            </div>
          </div>
          <MiniProgressRing pct={totalFeePct} size={46} stroke={5} color="#22D3EE" />
        </div>
      </div>

      {/* Rows 2–4: Asymmetric 2-Column Body */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* 1. Counsellor Stage Pipeline */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[15px] font-bold text-white">Counsellor Stage Pipeline</h2>
                <p className="text-[11.5px] text-slate-400 mt-0.5">
                  December progress grouped by level &amp; incentive eligibility
                </p>
              </div>
              <button
                onClick={() => onNavigate('leaderboard')}
                className="text-[12.5px] font-semibold text-[#22D3EE] hover:text-cyan-300 flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="grid grid-cols-5 gap-1 min-w-[540px]">
                {STAGE_STYLES.map((st, idx) => {
                  const members = data.rankedCounsellors
                    .filter((c) => c.levelIndex === st.key)
                    .sort((a, b) => b.totalFee - a.totalFee);
                  const stageFee = members.reduce((s, c) => s + c.totalFee, 0);
                  const shown = members.slice(0, 3);
                  const extra = Math.max(0, members.length - 3);

                  return (
                    <div key={st.key} className="flex flex-col min-w-0">
                      <div
                        className={`pl-3 pr-3 py-2 text-white ${
                          idx === 0 ? 'chevron-stage-first' : 'chevron-stage pl-4'
                        }`}
                        style={{ backgroundColor: st.color }}
                      >
                        <div className="text-[11.5px] font-bold leading-tight truncate">{st.label}</div>
                        <div className="text-[10px] text-white/90 tabular-nums truncate">
                          {members.length} · {st.sub}
                        </div>
                      </div>

                      <div className="px-2 pt-2.5 pb-2 border-b border-slate-800 text-[12.5px] font-bold text-white tabular-nums">
                        {formatShortINR(stageFee)}
                      </div>

                      <div className="pt-2 space-y-2 flex-1">
                        {shown.length > 0 ? (
                          shown.map((m) => (
                            <div
                              key={m.name}
                              className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-slate-800/60 transition-colors"
                            >
                              <Avatar initials={m.initials} size={24} bg={st.softBg} color={st.text} />
                              <div className="min-w-0 leading-tight">
                                <div className="text-[11.5px] font-semibold text-slate-100 truncate">
                                  {m.name}
                                </div>
                                <div className="text-[10.5px] text-slate-400 tabular-nums">
                                  {m.admissions} adm · {formatShortINR(m.totalFee)}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="px-2 py-3 text-[11px] text-slate-500 italic">None yet</div>
                        )}
                      </div>

                      <div className="px-2 pt-2 text-[11px] font-medium text-slate-400">
                        {extra > 0 ? `+${extra} more` : '\u00A0'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Source Overview + Top Performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="nexora-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold text-white">Source Overview</h2>
                <button
                  onClick={() => onNavigate('feed')}
                  className="text-[12px] font-semibold text-[#22D3EE] hover:text-cyan-300"
                >
                  View All
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 my-auto">
                <DonutChart
                  size={128}
                  centerValue={String(data.totalAdmissions)}
                  centerLabel="Admissions"
                  segments={[
                    { label: 'Meta', value: data.totalMetaAdm, color: '#22D3EE' },
                    { label: 'Google', value: data.totalGoogleAdm, color: '#6366F1' },
                  ]}
                />

                <div className="flex-1 w-full space-y-3 min-w-0">
                  {[
                    {
                      label: 'Meta',
                      adm: data.totalMetaAdm,
                      fee: data.totalMetaFee,
                      color: '#22D3EE',
                      rate: '1.0%–2.0%',
                    },
                    {
                      label: 'Google',
                      adm: data.totalGoogleAdm,
                      fee: data.totalGoogleFee,
                      color: '#6366F1',
                      rate: '0.75%–1.5%',
                    },
                  ].map((src) => {
                    const share = data.totalAdmissions
                      ? ((src.adm / data.totalAdmissions) * 100).toFixed(1)
                      : '0.0';
                    return (
                      <div key={src.label} className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[12px] whitespace-nowrap">
                          <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: src.color, boxShadow: `0 0 8px ${src.color}` }}
                            />
                            {src.label}
                          </span>
                          <span className="font-bold text-white tabular-nums">
                            {src.adm} ({share}%)
                          </span>
                        </div>
                        <div className="pl-4 text-[10.5px] text-slate-400 flex items-center justify-between gap-2 tabular-nums whitespace-nowrap">
                          <span>{formatShortINR(src.fee)}</span>
                          <span>{src.rate}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400">Meta Fee Share</div>
                  <div className="text-[18px] font-bold text-[#22D3EE] tabular-nums">
                    {data.totalFee ? Math.round((data.totalMetaFee / data.totalFee) * 100) : 0}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-slate-400">Google Fee Share</div>
                  <div className="text-[18px] font-bold text-[#A5B4FC] tabular-nums">
                    {data.totalFee ? Math.round((data.totalGoogleFee / data.totalFee) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>

            <div className="nexora-card p-5 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold text-white">Top Performers</h2>
                <button
                  onClick={() => onNavigate('leaderboard')}
                  className="text-[12px] font-semibold text-[#22D3EE] hover:text-cyan-300"
                >
                  View All
                </button>
              </div>

              <div className="space-y-3.5 flex-1">
                {filteredRanked.slice(0, 5).map((c, idx) => {
                  const pal = AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
                  return (
                    <div key={c.name} className="flex items-center gap-3">
                      <Avatar initials={c.initials} size={32} bg={pal.bg} color={pal.color} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[12.5px] font-semibold text-slate-100 truncate flex items-center gap-1.5">
                            {c.name}
                            {c.streak >= 2 && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 rounded-full">
                                <Flame className="w-2.5 h-2.5" />
                                {c.streak}
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums">
                            <span className="text-[11.5px] font-semibold text-slate-300">
                              {formatShortINR(c.totalFee)}
                            </span>
                            <span className="text-[11px] font-bold text-[#22D3EE] w-[36px] text-right">
                              {c.admPct}%
                            </span>
                          </div>
                        </div>
                        <div className="h-[6px] rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.min(100, c.admPct)}%`,
                              background:
                                c.admPct >= 100
                                  ? 'linear-gradient(90deg, #34D399, #10B981)'
                                  : 'linear-gradient(90deg, #22D3EE, #6366F1)',
                              boxShadow: '0 0 10px rgba(34,211,238,0.4)',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => onNavigate('leaderboard')}
                className="mt-4 pt-3 border-t border-slate-800 text-center text-[12.5px] font-semibold text-[#22D3EE] hover:text-cyan-300"
              >
                View Full Leaderboard →
              </button>
            </div>
          </div>

          {/* 3. Latest Admissions Timeline */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-[15px] font-bold text-white">Latest Admissions Timeline</h2>
                <p className="text-[11.5px] text-slate-400 mt-0.5">
                  Most recent confirmed admissions from live feed
                </p>
              </div>
              <button
                onClick={() => onNavigate('feed')}
                className="text-[12.5px] font-semibold text-[#22D3EE] hover:text-cyan-300"
              >
                View All
              </button>
            </div>

            <div className="relative">
              <div className="hidden sm:block absolute top-5 left-10 right-10 h-[2px] bg-slate-800" />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 relative z-10">
                {data.rawRows.slice(0, 5).map((r, idx) => {
                  const dt = new Date(r.t);
                  const timeStr = dt.toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  });
                  const Icon =
                    idx === 0 ? CheckCircle2 : idx === 1 ? GraduationCap : idx === 2 ? Mail : ShieldCheck;
                  const col = TIMELINE_COLORS[idx % TIMELINE_COLORS.length];
                  return (
                    <div key={r.id} className="flex flex-col items-center text-center">
                      <div
                        className="w-10 h-10 rounded-full text-slate-950 flex items-center justify-center ring-4 ring-[#0F172A]"
                        style={{ backgroundColor: col, boxShadow: `0 0 16px ${col}66` }}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <div className="text-[12px] font-semibold text-white mt-2.5 truncate max-w-full">
                        {titleCase(r.c)}
                      </div>
                      <div className="text-[10.5px] text-slate-400 truncate max-w-full mt-0.5">
                        {shortUni(r.u)} ·{' '}
                        <span className={r.b === 'Google' ? 'text-[#A5B4FC] font-semibold' : 'text-[#22D3EE] font-semibold'}>
                          {r.b}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-slate-200 tabular-nums mt-0.5">
                        {formatINR(r.f)}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{timeStr}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="xl:col-span-4 space-y-5 min-w-0">
          {/* Monthly Target Progress */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-white">Monthly Target Progress</h2>
              <button
                onClick={() => onNavigate('universities')}
                className="text-[12px] font-semibold text-[#22D3EE] hover:text-cyan-300"
              >
                Colleges
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div className="space-y-2.5">
                <div>
                  <div className="text-[11px] text-slate-400">Dec Target</div>
                  <div className="text-[19px] font-bold text-white tabular-nums">
                    {formatShortINR(data.totalRevTarget)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Achieved</div>
                  <div className="text-[15px] font-bold text-[#22D3EE] tabular-nums">
                    {formatShortINR(data.totalFee)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Remaining</div>
                  <div className="text-[15px] font-bold text-[#FB7185] tabular-nums">
                    {formatShortINR(remainingFee)}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <SemiGauge pct={totalFeePct} label="of Dec target" />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>Weekly Admissions (W1–W5)</span>
                <span className="font-semibold text-white tabular-nums">
                  {data.totalAdmissions} / {data.totalAdmTarget}
                </span>
              </div>
              <WeeklyBarsChart items={data.weeklyTotals} />
            </div>
          </div>

          {/* Team Battle (% ONLY) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[15px] font-bold text-white">Team Battle</h2>
                <p className="text-[11px] text-slate-400">% of admission target achieved</p>
              </div>
              <button
                onClick={() => onNavigate('teams')}
                className="text-[12px] font-semibold text-[#22D3EE] hover:text-cyan-300"
              >
                View All
              </button>
            </div>

            <div className="divide-y divide-slate-800">
              {data.teamBattle.map((tm, idx) => {
                const barColor = idx === 0 ? '#22D3EE' : idx === 1 ? '#6366F1' : '#F43F9E';
                return (
                  <div key={tm.team} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-7 h-7 rounded-lg text-slate-950 text-[12px] font-bold flex items-center justify-center"
                          style={{ backgroundColor: barColor, boxShadow: `0 0 12px ${barColor}55` }}
                        >
                          #{idx + 1}
                        </span>
                        <span className="text-[13.5px] font-semibold text-slate-100">
                          Team {tm.team}
                        </span>
                      </div>
                      <span className="text-[18px] font-bold tabular-nums" style={{ color: barColor }}>
                        {tm.admPct}%
                      </span>
                    </div>
                    <div className="h-[8px] rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.min(100, tm.admPct)}%`,
                          backgroundColor: barColor,
                          boxShadow: `0 0 10px ${barColor}66`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Revenue Forecast */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-white">Revenue Forecast</h2>
              <button
                onClick={() => onNavigate('slabs')}
                className="text-[12px] font-semibold text-[#22D3EE] hover:text-cyan-300"
              >
                Slab Chase
              </button>
            </div>

            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-5 space-y-2.5">
                <div>
                  <div className="text-[10.5px] text-slate-400">Projected MTD</div>
                  <div className="text-[17px] font-bold text-white tabular-nums">
                    {formatShortINR(projectedFee)}
                  </div>
                  <div className="text-[10.5px] font-semibold text-emerald-400">
                    Day {data.currentDay} of {data.daysInMonth} pace
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-slate-400">Best Case (+18%)</div>
                  <div className="text-[14px] font-bold text-[#22D3EE] tabular-nums">
                    {formatShortINR(bestCaseFee)}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-slate-400">Dec Target</div>
                  <div className="text-[13.5px] font-bold text-slate-300 tabular-nums">
                    {formatShortINR(data.totalRevTarget)}
                  </div>
                </div>
              </div>

              <div className="col-span-7">
                <ForecastAreaChart
                  dailyTotals={data.dailyTotals}
                  projectedTotal={projectedFee}
                  badgeText={formatShortINR(projectedFee)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
