import React from 'react';
import { Users, Award, IndianRupee, Target, Mail, CheckCircle2, TrendingUp, ArrowUpRight, Calendar, Filter, Flame, GraduationCap, ShieldCheck, } from 'lucide-react';
import { formatINR, formatShortINR } from '../data/incentive';
import { Avatar, DonutChart, ForecastAreaChart, MiniProgressRing, SemiGauge, WeeklyBarsChart, } from './Charts';
import { Dropdown } from './Dropdown';
const STAGE_STYLES = [
    { key: 0, label: 'Rookie', sub: '0 adm', color: '#64748B', softBg: '#F1F5F9', dot: '#94A3B8' },
    { key: 1, label: 'Bronze', sub: '1–3 adm', color: '#2B80D9', softBg: '#EBF3FC', dot: '#2B80D9' },
    { key: 2, label: 'Silver', sub: '4–6 adm', color: '#0B2D52', softBg: '#E8EEF5', dot: '#0B2D52' },
    { key: 3, label: 'Gold', sub: '7+ adm', color: '#F25C4D', softBg: '#FEECEB', dot: '#F25C4D' },
    { key: 4, label: 'Diamond', sub: 'Hit', color: '#00A6A6', softBg: '#E6F7F7', dot: '#00A6A6' },
];
function titleCase(s) {
    return s
        .trim()
        .split(/\s+/)
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : ''))
        .join(' ');
}
function shortUni(u) {
    const n = u.toLowerCase();
    if (n.includes('vivekanand'))
        return 'VGU';
    if (n.includes('chandigarh'))
        return 'CU';
    if (n.includes('uttaranchal'))
        return 'Uttaranchal';
    if (n.includes('sikkim manipal'))
        return 'SMU';
    if (n.includes('manipal'))
        return 'MUJ';
    if (n.includes('shoolini'))
        return 'Shoolini';
    if (n.includes('amity'))
        return 'Amity';
    if (n.includes('gla'))
        return 'GLA';
    return u.replace(/ University Online| online| Online/gi, '');
}
const AVATAR_PALETTES = [
    { bg: '#E6F7F7', color: '#0B5A56' },
    { bg: '#E8EEF5', color: '#0B2D52' },
    { bg: '#EBF3FC', color: '#1D4ED8' },
    { bg: '#FEECEB', color: '#B42318' },
    { bg: '#FEF3C7', color: '#92400E' },
];
const TIMELINE_COLORS = ['#00A6A6', '#0B2D52', '#F25C4D', '#2B80D9', '#0D9488'];
export function OverviewPage({ data, teamFilter, onTeamFilterChange, onNavigate, search, }) {
    const q = search.trim().toLowerCase();
    const filteredRanked = data.rankedCounsellors.filter((c) => {
        const teamOk = teamFilter === 'All' || c.supervisor === teamFilter;
        const searchOk = !q || c.name.toLowerCase().includes(q) || c.supervisor.toLowerCase().includes(q);
        return teamOk && searchOk;
    });
    const totalAdmPct = data.totalAdmTarget
        ? Math.round((data.totalAdmissions / data.totalAdmTarget) * 100)
        : 0;
    const totalFeePct = data.totalRevTarget
        ? Math.round((data.totalFee / data.totalRevTarget) * 100)
        : 0;
    const remainingFee = Math.max(0, data.totalRevTarget - data.totalFee);
    const projectedFee = Math.round((data.totalFee / Math.max(1, data.currentDay)) * data.daysInMonth);
    const avgFeePerAdm = data.totalAdmissions ? Math.round(data.totalFee / data.totalAdmissions) : 0;
    const bestCaseFee = Math.round(projectedFee * 1.18);
    const monthLabel = data.referenceDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
    const dateRangeLabel = `Dec 1 – Dec ${data.currentDay}, ${data.referenceDate.getFullYear()}`;
    return (<div className="space-y-5">
      {/* Greeting & Controls Row (Nexora layout) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
            DegreeFyd Admissions Hub
          </h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Live leaderboard for {monthLabel} · Leader:{' '}
            <span className="font-semibold text-[#0B2D52]">{data.leader?.name}</span> (
            {data.leader?.admPct}% of target)
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="h-[36px] px-3 rounded-lg bg-white border border-[#E2E8F0] shadow-sm flex items-center gap-2 text-[12.5px] font-medium text-[#334155]">
            <Calendar className="w-3.5 h-3.5 text-[#64748B]"/>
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

      {/* Row 1: 4 Equal KPI Cards (exact Nexora style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#00A6A6] text-white flex items-center justify-center shrink-0">
            <Users className="w-5 h-5"/>
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Total Admissions</div>
            <div className="text-[26px] font-bold text-[#0F172A] leading-tight tabular-nums mt-0.5">
              {data.totalAdmissions}
              <span className="text-[13px] font-medium text-[#94A3B8]"> / {data.totalAdmTarget}</span>
            </div>
            <div className="text-[11.5px] font-semibold text-[#10B981] mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3"/> {totalAdmPct}% of Dec target
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#0B2D52] text-white flex items-center justify-center shrink-0">
            <Award className="w-5 h-5"/>
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Eligible for Incentive</div>
            <div className="text-[26px] font-bold text-[#0F172A] leading-tight tabular-nums mt-0.5">
              {data.eligibleCount}
              <span className="text-[13px] font-medium text-[#94A3B8]"> / 25</span>
            </div>
            <div className="text-[11.5px] font-medium text-[#64748B] mt-0.5">
              Min 4 adm · Est. {formatINR(data.totalIncentive)}
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#F25C4D] text-white flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5"/>
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Fee Submitted (MTD)</div>
            <div className="text-[26px] font-bold text-[#0F172A] leading-tight tabular-nums mt-0.5">
              {formatShortINR(data.totalFee)}
            </div>
            <div className="text-[11.5px] font-semibold text-[#10B981] mt-0.5">
              Avg {formatShortINR(avgFeePerAdm)} / admission
            </div>
          </div>
        </div>

        {/* KPI 4 with mini circular progress ring */}
        <div className="nexora-card nexora-card-hover px-4 py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#00A6A6] text-white flex items-center justify-center shrink-0">
              <Target className="w-5 h-5"/>
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-[#64748B] whitespace-nowrap">
                Revenue Target
              </div>
              <div className="text-[26px] font-bold text-[#0F172A] leading-tight tabular-nums mt-0.5">
                {totalFeePct}%
              </div>
              <div className="text-[11px] font-medium text-[#64748B] mt-0.5 tabular-nums whitespace-nowrap">
                {formatShortINR(data.totalFee)} / {formatShortINR(data.totalRevTarget)}
              </div>
            </div>
          </div>
          <MiniProgressRing pct={totalFeePct} size={46} stroke={5} color="#00A6A6"/>
        </div>
      </div>

      {/* Rows 2–4: Asymmetric 2-Column Body (~62% Left / ~38% Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7/12 ≈ 60-62%) */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* 1. Counsellor Level Pipeline (Nexora 5-color chevron funnel!) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">Counsellor Stage Pipeline</h2>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  December progress grouped by level &amp; incentive eligibility
                </p>
              </div>
              <button onClick={() => onNavigate('leaderboard')} className="text-[12.5px] font-semibold text-[#00A6A6] hover:text-[#028B9B] flex items-center gap-1">
                View All <ArrowUpRight className="w-3.5 h-3.5"/>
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
            return (<div key={st.key} className="flex flex-col min-w-0">
                      {/* Chevron Banner */}
                      <div className={`pl-3 pr-3 py-2 text-white ${idx === 0 ? 'chevron-stage-first' : 'chevron-stage pl-4'}`} style={{ backgroundColor: st.color }}>
                        <div className="text-[11.5px] font-bold leading-tight truncate">
                          {st.label}
                        </div>
                        <div className="text-[10px] text-white/90 tabular-nums truncate">
                          {members.length} · {st.sub}
                        </div>
                      </div>

                      {/* Stage Fee */}
                      <div className="px-2 pt-2.5 pb-2 border-b border-[#EEF2F6] text-[12.5px] font-bold text-[#0F172A] tabular-nums">
                        {formatShortINR(stageFee)}
                      </div>

                      {/* Top 3 cards */}
                      <div className="pt-2 space-y-2 flex-1">
                        {shown.length > 0 ? (shown.map((m) => (<div key={m.name} className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-[#F8FAFC] transition-colors">
                              <Avatar initials={m.initials} size={24} bg={st.softBg} color={st.color}/>
                              <div className="min-w-0 leading-tight">
                                <div className="text-[11.5px] font-semibold text-[#0F172A] truncate">
                                  {m.name}
                                </div>
                                <div className="text-[10.5px] text-[#64748B] tabular-nums">
                                  {m.admissions} adm · {formatShortINR(m.totalFee)}
                                </div>
                              </div>
                            </div>))) : (<div className="px-2 py-3 text-[11px] text-[#94A3B8] italic">
                            None yet
                          </div>)}
                      </div>

                      <div className="px-2 pt-2 text-[11px] font-medium text-[#64748B]">
                        {extra > 0 ? `+${extra} more` : '\u00A0'}
                      </div>
                    </div>);
        })}
              </div>
            </div>
          </div>

          {/* 2. Middle Split: Source Overview Donut + Top Performers Leaderboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Source Overview Donut */}
            <div className="nexora-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">Source Overview</h2>
                <button onClick={() => onNavigate('feed')} className="text-[12px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                  View All
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 my-auto">
                <DonutChart size={128} centerValue={String(data.totalAdmissions)} centerLabel="Admissions" segments={[
            { label: 'Meta', value: data.totalMetaAdm, color: '#00A6A6' },
            { label: 'Google', value: data.totalGoogleAdm, color: '#2B80D9' },
        ]}/>

                <div className="flex-1 w-full space-y-3 min-w-0">
                  {[
            {
                label: 'Meta',
                adm: data.totalMetaAdm,
                fee: data.totalMetaFee,
                color: '#00A6A6',
                rate: '1.0%–2.0%',
            },
            {
                label: 'Google',
                adm: data.totalGoogleAdm,
                fee: data.totalGoogleFee,
                color: '#2B80D9',
                rate: '0.75%–1.5%',
            },
        ].map((src) => {
            const share = data.totalAdmissions
                ? ((src.adm / data.totalAdmissions) * 100).toFixed(1)
                : '0.0';
            return (<div key={src.label} className="space-y-0.5">
                        <div className="flex items-center justify-between gap-2 text-[12px] whitespace-nowrap">
                          <span className="flex items-center gap-1.5 font-semibold text-[#334155]">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: src.color }}/>
                            {src.label}
                          </span>
                          <span className="font-bold text-[#0F172A] tabular-nums">
                            {src.adm} ({share}%)
                          </span>
                        </div>
                        <div className="pl-4 text-[10.5px] text-[#64748B] flex items-center justify-between gap-2 tabular-nums whitespace-nowrap">
                          <span>{formatShortINR(src.fee)}</span>
                          <span>{src.rate}</span>
                        </div>
                      </div>);
        })}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EEF2F6] flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-[#64748B]">Meta Fee Share</div>
                  <div className="text-[18px] font-bold text-[#00A6A6] tabular-nums">
                    {data.totalFee ? Math.round((data.totalMetaFee / data.totalFee) * 100) : 0}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#64748B]">Google Fee Share</div>
                  <div className="text-[18px] font-bold text-[#2B80D9] tabular-nums">
                    {data.totalFee ? Math.round((data.totalGoogleFee / data.totalFee) * 100) : 0}%
                  </div>
                </div>
              </div>
            </div>

            {/* Team Performance (Top 5 Leaderboard — Nexora style) */}
            <div className="nexora-card p-5 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-bold text-[#0F172A]">Top Performers</h2>
                <button onClick={() => onNavigate('leaderboard')} className="text-[12px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                  View All
                </button>
              </div>

              <div className="space-y-3.5 flex-1">
                {filteredRanked.slice(0, 5).map((c, idx) => {
            const pal = AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
            return (<div key={c.name} className="flex items-center gap-3">
                      <Avatar initials={c.initials} size={32} bg={pal.bg} color={pal.color}/>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[12.5px] font-semibold text-[#0F172A] truncate flex items-center gap-1.5">
                            {c.name}
                            {c.streak >= 2 && (<span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#B45309] bg-[#FEF3C7] px-1.5 py-0.2 rounded-full">
                                <Flame className="w-2.5 h-2.5"/>
                                {c.streak}
                              </span>)}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 tabular-nums">
                            <span className="text-[11.5px] font-semibold text-[#0F172A]">
                              {formatShortINR(c.totalFee)}
                            </span>
                            <span className="text-[11px] font-bold text-[#00A6A6] w-[36px] text-right">
                              {c.admPct}%
                            </span>
                          </div>
                        </div>
                        <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700" style={{
                    width: `${Math.min(100, c.admPct)}%`,
                    backgroundColor: c.admPct >= 100 ? '#10B981' : '#00A6A6',
                }}/>
                        </div>
                      </div>
                    </div>);
        })}
              </div>

              <button onClick={() => onNavigate('leaderboard')} className="mt-4 pt-3 border-t border-[#EEF2F6] text-center text-[12.5px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                View Full Leaderboard →
              </button>
            </div>
          </div>

          {/* 3. Bottom: Recent Admissions Timeline (exact Nexora horizontal timeline!) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">Latest Admissions Timeline</h2>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Most recent confirmed admissions from live snapshot
                </p>
              </div>
              <button onClick={() => onNavigate('feed')} className="text-[12.5px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                View All
              </button>
            </div>

            <div className="relative">
              {/* Connecting line */}
              <div className="hidden sm:block absolute top-5 left-10 right-10 h-[2px] bg-[#E6EBF1]"/>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 relative z-10">
                {data.rawRows.slice(0, 5).map((r, idx) => {
            const dt = new Date(r.t);
            const timeStr = dt.toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
            });
            const Icon = idx === 0 ? CheckCircle2 : idx === 1 ? GraduationCap : idx === 2 ? Mail : ShieldCheck;
            return (<div key={r.id} className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm ring-4 ring-white" style={{ backgroundColor: TIMELINE_COLORS[idx % TIMELINE_COLORS.length] }}>
                        <Icon className="w-4.5 h-4.5 w-[18px] h-[18px]"/>
                      </div>
                      <div className="text-[12px] font-semibold text-[#0F172A] mt-2.5 truncate max-w-full">
                        {titleCase(r.c)}
                      </div>
                      <div className="text-[10.5px] text-[#64748B] truncate max-w-full mt-0.5">
                        {shortUni(r.u)} ·{' '}
                        <span className={r.b === 'Google' ? 'text-[#2B80D9] font-semibold' : 'text-[#00A6A6] font-semibold'}>
                          {r.b}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#0F172A] tabular-nums mt-0.5">
                        {formatINR(r.f)}
                      </div>
                      <div className="text-[10px] text-[#94A3B8] mt-0.5">{timeStr}</div>
                    </div>);
        })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4/12 ≈ 38%) */}
        <div className="xl:col-span-4 space-y-5 min-w-0">
          {/* 1. Monthly Target Progress (Gauge + Weekly W1–W5 Bar Chart) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-[#0F172A]">Monthly Target Progress</h2>
              <button onClick={() => onNavigate('universities')} className="text-[12px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                Colleges
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div className="space-y-2.5">
                <div>
                  <div className="text-[11px] text-[#64748B]">Dec Target</div>
                  <div className="text-[19px] font-bold text-[#0F172A] tabular-nums">
                    {formatShortINR(data.totalRevTarget)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">Achieved</div>
                  <div className="text-[15px] font-bold text-[#00A6A6] tabular-nums">
                    {formatShortINR(data.totalFee)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">Remaining</div>
                  <div className="text-[15px] font-bold text-[#F25C4D] tabular-nums">
                    {formatShortINR(remainingFee)}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <SemiGauge pct={totalFeePct} label="of Dec target"/>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#EEF2F6]">
              <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-1">
                <span>Weekly Admissions (W1–W5)</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  {data.totalAdmissions} / {data.totalAdmTarget}
                </span>
              </div>
              <WeeklyBarsChart items={data.weeklyTotals}/>
            </div>
          </div>

          {/* 2. Team Battle — STRICTLY % ONLY (no raw numbers per audio instruction!) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">Team Battle</h2>
                <p className="text-[11px] text-[#64748B]">% of admission target achieved</p>
              </div>
              <button onClick={() => onNavigate('teams')} className="text-[12px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                View All
              </button>
            </div>

            <div className="divide-y divide-[#EEF2F6]">
              {data.teamBattle.map((tm, idx) => {
            const barColor = idx === 0 ? '#00A6A6' : idx === 1 ? '#2B80D9' : '#0B2D52';
            return (<div key={tm.team} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg text-white text-[12px] font-bold flex items-center justify-center" style={{ backgroundColor: barColor }}>
                          #{idx + 1}
                        </span>
                        <span className="text-[13.5px] font-semibold text-[#0F172A]">
                          Team {tm.team}
                        </span>
                      </div>
                      <span className="text-[18px] font-bold tabular-nums" style={{ color: barColor }}>
                        {tm.admPct}%
                      </span>
                    </div>
                    <div className="h-[8px] rounded-full bg-[#EDF2F7] overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{
                    width: `${Math.min(100, tm.admPct)}%`,
                    backgroundColor: barColor,
                }}/>
                    </div>
                  </div>);
        })}
            </div>
          </div>

          {/* 3. Revenue Forecast Card (Nexora dashed teal area chart + floating pill) */}
          <div className="nexora-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-[#0F172A]">Revenue Forecast</h2>
              <button onClick={() => onNavigate('slabs')} className="text-[12px] font-semibold text-[#00A6A6] hover:text-[#028B9B]">
                Slab Chase
              </button>
            </div>

            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-5 space-y-2.5">
                <div>
                  <div className="text-[10.5px] text-[#64748B]">Projected MTD</div>
                  <div className="text-[17px] font-bold text-[#0F172A] tabular-nums">
                    {formatShortINR(projectedFee)}
                  </div>
                  <div className="text-[10.5px] font-semibold text-[#10B981]">
                    Day {data.currentDay} of {data.daysInMonth} pace
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-[#64748B]">Best Case (+18%)</div>
                  <div className="text-[14px] font-bold text-[#00A6A6] tabular-nums">
                    {formatShortINR(bestCaseFee)}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-[#64748B]">Dec Target</div>
                  <div className="text-[13.5px] font-bold text-[#334155] tabular-nums">
                    {formatShortINR(data.totalRevTarget)}
                  </div>
                </div>
              </div>

              <div className="col-span-7">
                <ForecastAreaChart dailyTotals={data.dailyTotals} projectedTotal={projectedFee} badgeText={formatShortINR(projectedFee)}/>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>);
}
