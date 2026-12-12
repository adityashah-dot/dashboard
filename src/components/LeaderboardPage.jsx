import React, { useMemo, useState } from 'react';
import { Flame, Star, Calculator } from 'lucide-react';
import { formatINR, formatShortINR, LEVEL_META } from '../data/incentive';
import { Avatar, MiniProgressRing, Sparkline } from './Charts';

const LEVEL_ICONS = ['🌱', '🥉', '🥈', '🥇', '💎'];

export function LeaderboardPage({ data, search, teamFilter, onTeamFilterChange, onPrefillCalc }) {
    const [sort, setSort] = useState('adm');
    const [levelFilter, setLevelFilter] = useState(null);

    const teams = useMemo(() => {
        const set = new Set(data.counsellors.map((c) => c.supervisor));
        return ['All', ...Array.from(set)];
    }, [data.counsellors]);

    const levelCounts = useMemo(() => {
        return LEVEL_META.map((lv, idx) => ({
            idx,
            name: lv.name,
            rule: lv.rule,
            color: lv.color,
            bg: lv.bg,
            count: data.counsellors.filter((c) => c.levelIndex === idx).length,
        }));
    }, [data.counsellors]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const keyFn = (p) => {
            if (sort === 'rev')
                return [p.admTarget ? p.revPct : -1, p.admissions];
            if (sort === 'inc')
                return [p.incentive, p.totalFee];
            if (sort === 'wk')
                return [p.weekTarget ? p.weekPct : p.weekAdm, p.weekAdm];
            return [p.admTarget ? p.admPct : -1, p.totalFee];
        };
        return data.counsellors
            .filter((c) => {
                const teamOk = teamFilter === 'All' || c.supervisor === teamFilter;
                const levelOk = levelFilter === null || c.levelIndex === levelFilter;
                const searchOk =
                    !q ||
                    c.name.toLowerCase().includes(q) ||
                    c.supervisor.toLowerCase().includes(q);
                return teamOk && levelOk && searchOk;
            })
            .sort((a, b) => {
                const [a1, a2] = keyFn(a);
                const [b1, b2] = keyFn(b);
                return b1 - a1 || b2 - a2;
            });
    }, [data.counsellors, search, teamFilter, levelFilter, sort]);

    const leader = data.leader;
    const top3 = data.rankedCounsellors.slice(0, 3);
    // Visual order for elevated podium: #2 Left, #1 Center, #3 Right (clean B2B palette, no neon)
    const podiumSlots = [
        top3[1] ? { rank: 2, p: top3[1], color: '#00A6A6', border: '#99E6E2', heightClass: 'md:py-6', numClass: 'text-[44px]' } : null,
        top3[0] ? { rank: 1, p: top3[0], color: '#F59E0B', border: '#FCD34D', heightClass: 'md:py-9', numClass: 'text-[56px]' } : null,
        top3[2] ? { rank: 3, p: top3[2], color: '#F25C4D', border: '#FBBFB9', heightClass: 'md:py-5', numClass: 'text-[42px]' } : null,
    ].filter(Boolean);

    return (
      <div className="space-y-5">
        {/* Page Header + Sort */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
              Race to Target · Full Leaderboard
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              {filtered.length} counsellors shown · Dec target: {data.totalAdmTarget} admissions /{' '}
              {formatShortINR(data.totalRevTarget)}
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-lg p-1 shadow-sm flex-wrap">
            {[
              { id: 'adm', label: 'Admissions %' },
              { id: 'rev', label: 'Fee %' },
              { id: 'inc', label: 'Incentive' },
              { id: 'wk', label: 'This Week' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setSort(btn.id)}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors ${
                  sort === btn.id
                    ? 'bg-[#0A2239] text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Leader of the Month Hero Card (clean B2B navy-to-teal banner, no neon) */}
        {leader && (
          <div
            className="rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#1B4263]"
            style={{
              background: 'linear-gradient(125deg, #0A2239 0%, #0E3554 55%, #0D4F63 100%)',
            }}
          >
            <div className="space-y-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-bold text-[#FCD34D] border border-[#F59E0B]/60 bg-[#F59E0B]/10">
                <Star className="w-3.5 h-3.5 fill-[#FCD34D] text-[#FCD34D]" /> Leader of the month
              </span>
              <div>
                <h2 className="text-[30px] sm:text-[38px] font-extrabold leading-tight tracking-tight text-white">
                  {leader.name}
                </h2>
                <p className="text-[13px] text-[#B9CADB] mt-1">
                  Team {leader.supervisor} · {LEVEL_ICONS[leader.levelIndex]} {leader.levelName} ·{' '}
                  {leader.slab.label}
                  {leader.eligible ? ` · incentive ≈ ${formatINR(leader.incentive)}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="rounded-xl bg-[#07192B]/60 border border-white/10 px-4 py-2.5 min-w-[100px]">
                  <div className="text-[24px] font-bold text-[#2DD4BF] tabular-nums leading-none">
                    {leader.admissions}
                  </div>
                  <div className="text-[11px] text-[#94B0C8] mt-1">admissions</div>
                </div>
                <div className="rounded-xl bg-[#07192B]/60 border border-white/10 px-4 py-2.5 min-w-[100px]">
                  <div className="text-[24px] font-bold text-[#2DD4BF] tabular-nums leading-none">
                    {leader.admPct}%
                  </div>
                  <div className="text-[11px] text-[#94B0C8] mt-1">of target</div>
                </div>
                <div className="rounded-xl bg-[#07192B]/60 border border-white/10 px-4 py-2.5 min-w-[120px]">
                  <div className="text-[24px] font-bold text-[#2DD4BF] tabular-nums leading-none">
                    {formatShortINR(leader.totalFee)}
                  </div>
                  <div className="text-[11px] text-[#94B0C8] mt-1">fee submitted</div>
                </div>
              </div>
            </div>

            <div className="relative self-center shrink-0">
              <MiniProgressRing
                pct={leader.admPct}
                size={138}
                stroke={9}
                color="#F59E0B"
                track="rgba(255,255,255,0.12)"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[30px] font-extrabold text-white tabular-nums leading-none">
                  {leader.admPct}%
                </span>
                <span className="text-[10.5px] font-medium text-[#B9CADB] mt-1">of target</span>
              </div>
            </div>
          </div>
        )}

        {/* Level Summary Pills (clean light B2B pills, clickable filter) */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {levelCounts.map((lv) => {
            const active = levelFilter === lv.idx;
            return (
              <button
                key={lv.name}
                onClick={() => setLevelFilter(active ? null : lv.idx)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12.5px] font-semibold border transition-all ${
                  active
                    ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-sm'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#00A6A6]'
                }`}
              >
                <span>{LEVEL_ICONS[lv.idx]}</span>
                <span>{lv.name}</span>
                <span
                  className={`tabular-nums px-1.5 py-0.5 rounded-full text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F1F5F9] text-[#0F172A]'
                  }`}
                >
                  {lv.count}
                </span>
              </button>
            );
          })}
          {levelFilter !== null && (
            <button
              onClick={() => setLevelFilter(null)}
              className="text-[12px] font-semibold text-[#00A6A6] hover:underline px-2"
            >
              Clear level filter
            </button>
          )}
        </div>

        {/* Elevated Podium (#2 Left · #1 Center · #3 Right, clean white B2B cards) */}
        <div>
          <h2 className="text-[16px] font-bold text-[#0F172A] mb-3">The Podium</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {podiumSlots.map(({ rank, p, color, border, heightClass, numClass }) => (
              <div
                key={p.name}
                className={`nexora-card nexora-card-hover overflow-hidden text-center flex flex-col justify-between ${
                  rank === 1 ? 'shadow-md' : ''
                }`}
                style={{ borderColor: border }}
              >
                <div className="px-5 pt-6 pb-4 flex flex-col items-center">
                  <div className="relative mb-3">
                    <MiniProgressRing
                      pct={p.admPct}
                      size={rank === 1 ? 80 : 66}
                      stroke={6}
                      color={color}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[16px] font-extrabold text-[#0F172A]">
                      {p.initials}
                    </span>
                  </div>
                  <div className="text-[16px] font-bold text-[#0F172A]">{p.name}</div>
                  <div className="text-[12px] text-[#64748B] tabular-nums mt-0.5">
                    {p.admissions}/{p.admTarget} adm · {formatShortINR(p.totalFee)} ·{' '}
                    <span className="font-semibold text-[#0F172A]">{p.admPct}%</span>
                  </div>
                </div>
                <div
                  className={`border-t border-[#EEF2F6] bg-[#F8FAFC] flex items-center justify-center font-extrabold tabular-nums leading-none py-4 ${heightClass} ${numClass}`}
                  style={{ color }}
                >
                  {rank}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team filter pills */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {teams.map((t) => (
            <button
              key={t}
              onClick={() => onTeamFilterChange(t)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-colors ${
                teamFilter === t
                  ? 'bg-[#00A6A6] text-white border-[#00A6A6]'
                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              {t === 'All' ? 'All Teams' : t === 'No target' ? 'No Target' : `Team ${t}`}
            </button>
          ))}
        </div>

      {/* Full Leaderboard Table */}
      <div className="nexora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E6EBF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Counsellor</th>
                <th className="py-3 px-3">Daily Trend</th>
                <th className="py-3 px-4">Admissions</th>
                <th className="py-3 px-4">{sort === 'wk' ? 'This Week' : 'Fee Submitted'}</th>
                <th className="py-3 px-4">Level / Slab</th>
                <th className="py-3 px-4 text-right">Est. Incentive</th>
                <th className="py-3 px-3 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {filtered.map((c, idx) => {
            const lv = LEVEL_META[c.levelIndex];
            return (<tr key={c.name} className={`hover:bg-[#F8FAFC] transition-colors ${c.levelIndex === 4 ? 'bg-[#F1FBF9]/60' : ''}`}>
                    <td className="py-3 px-4 text-center font-bold text-[13px] tabular-nums text-[#64748B]">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar initials={c.initials} size={34} bg={lv.bg} color={lv.color}/>
                        <div>
                          <div className="text-[13px] font-semibold text-[#0F172A] flex items-center gap-1.5">
                            {c.name}
                            {c.streak >= 2 && (<span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#B45309] bg-[#FEF3C7] px-1.5 py-0.5 rounded-full">
                                <Flame className="w-2.5 h-2.5"/>
                                {c.streak}d
                              </span>)}
                          </div>
                          <div className="text-[11.5px] text-[#64748B]">Team {c.supervisor}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Sparkline data={c.dailyCounts} color={c.admissions > 0 ? '#00A6A6' : '#CBD5E1'}/>
                    </td>
                    <td className="py-3 px-4 min-w-[160px]">
                      <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                        <span className="font-semibold text-[#0F172A]">
                          {c.admissions}
                          {c.admTarget > 0 && (<span className="text-[#94A3B8] font-normal"> / {c.admTarget}</span>)}
                        </span>
                        <span className="font-bold text-[#00A6A6]">
                          {c.admTarget > 0 ? `${c.admPct}%` : '—'}
                        </span>
                      </div>
                      <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                        <div className="h-full rounded-full" style={{
                    width: `${Math.min(100, c.admPct)}%`,
                    backgroundColor: c.admPct >= 100 ? '#10B981' : '#00A6A6',
                }}/>
                      </div>
                    </td>
                    <td className="py-3 px-4 min-w-[160px]">
                      {sort === 'wk' ? (<>
                          <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                            <span className="font-semibold text-[#0F172A]">
                              {c.weekAdm}
                              {c.weekTarget > 0 && (<span className="text-[#94A3B8] font-normal"> / {c.weekTarget}</span>)}
                            </span>
                            <span className="font-bold text-[#2B80D9]">
                              {c.weekTarget > 0 ? `${c.weekPct}%` : '—'}
                            </span>
                          </div>
                          <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                            <div className="h-full rounded-full bg-[#2B80D9]" style={{ width: `${Math.min(100, c.weekPct)}%` }}/>
                          </div>
                        </>) : (<>
                          <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                            <span className="font-semibold text-[#0F172A]">
                              {formatShortINR(c.totalFee)}
                              {c.revTarget > 0 && (<span className="text-[#94A3B8] font-normal">
                                  {' '}
                                  / {formatShortINR(c.revTarget)}
                                </span>)}
                            </span>
                            <span className="font-bold text-[#0B2D52]">
                              {c.revTarget > 0 ? `${c.revPct}%` : '—'}
                            </span>
                          </div>
                          <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                            <div className="h-full rounded-full bg-[#0B2D52]" style={{ width: `${Math.min(100, c.revPct)}%` }}/>
                          </div>
                        </>)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: lv.bg, color: lv.color }}>
                        {lv.name}
                      </span>
                      <div className="text-[10.5px] text-[#64748B] mt-0.5">{c.slab.label}</div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="text-[13.5px] font-bold text-[#0F172A] tabular-nums">
                        {formatINR(c.incentive)}
                      </div>
                      <div className="text-[10.5px] text-[#64748B]">{c.nudge}</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button onClick={() => onPrefillCalc(c)} title="Simulate in Incentive Calculator" className="p-1.5 rounded-lg text-[#64748B] hover:text-[#00A6A6] hover:bg-[#E6F7F7] transition-colors">
                        <Calculator className="w-4 h-4"/>
                      </button>
                    </td>
                  </tr>);
        })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11.5px] text-[#64748B]">
        Indicative incentive only (December card: min 4 admissions; total fee sets slab ₹1L / ₹7L /
        ₹10L). Final payout is confirmed by management after fee verification.
      </p>
    </div>);
}
