import React from 'react';
import { TrendingUp, CheckCircle2, Lock } from 'lucide-react';
import { formatINR, formatPct, formatShortINR, INCENTIVE_SLABS } from '../data/incentive';
import { Avatar } from './Charts';

export function SlabChasePage({ data, onPrefillCalc }) {
  const unlockCandidates = data.counsellors
    .filter((c) => c.admTarget > 0 && c.admissions > 0 && !c.eligible)
    .sort((a, b) => b.admissions - a.admissions || b.totalFee - a.totalFee);

  const upgradeCandidates = data.counsellors
    .filter((c) => c.admTarget > 0 && c.eligible && c.nextSlab)
    .sort((a, b) => a.nudgePriority - b.nudgePriority);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-white tracking-tight">Slab Chase</h1>
        <p className="text-[13px] text-slate-400 mt-0.5">
          Counsellors closest to unlocking minimum eligibility (4 admissions) or jumping to the next incentive slab
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-white">Closest to Next Slab</h2>
                <p className="text-[11px] text-slate-400">Already eligible (4+ admissions)</p>
              </div>
            </div>
            <span className="text-[11.5px] font-semibold bg-[#22D3EE]/15 text-[#22D3EE] px-2.5 py-0.5 rounded-full">
              {upgradeCandidates.length}
            </span>
          </div>

          <div className="divide-y divide-slate-800">
            {upgradeCandidates.length > 0 ? (
              upgradeCandidates.map((c) => {
                const need = c.nextSlab ? c.nextSlab.min - c.totalFee : 0;
                const pct = c.nextSlab
                  ? Math.min(100, Math.round((c.totalFee / c.nextSlab.min) * 100))
                  : 100;
                return (
                  <div key={c.name} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          initials={c.initials}
                          size={34}
                          bg="rgba(34,211,238,0.14)"
                          color="#22D3EE"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-white truncate">{c.name}</div>
                          <div className="text-[11.5px] text-slate-400">
                            {c.admissions} adm · {formatShortINR(c.totalFee)} · {c.slab.label}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => onPrefillCalc(c)} className="text-right shrink-0 group">
                        <div className="text-[12.5px] font-bold text-[#22D3EE] group-hover:underline tabular-nums">
                          {formatShortINR(need)} more
                        </div>
                        <div className="text-[10.5px] text-slate-400">to {c.nextSlab?.label}</div>
                      </button>
                    </div>
                    <div className="h-[6px] rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#22D3EE]"
                        style={{ width: `${pct}%`, boxShadow: '0 0 8px rgba(34,211,238,0.45)' }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-6 text-center text-[13px] text-slate-400">
                No eligible counsellors chasing a higher slab yet.
              </div>
            )}
          </div>
        </div>

        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#F43F9E]/15 border border-[#F43F9E]/35 text-[#FB7185] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-white">Closest to Unlock (4 Adm)</h2>
                <p className="text-[11px] text-slate-400">Minimum 4 admissions required</p>
              </div>
            </div>
            <span className="text-[11.5px] font-semibold bg-[#F43F9E]/15 text-[#FB7185] px-2.5 py-0.5 rounded-full">
              {unlockCandidates.length}
            </span>
          </div>

          <div className="divide-y divide-slate-800">
            {unlockCandidates.map((c) => {
              const need = 4 - c.admissions;
              return (
                <div key={c.name} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      initials={c.initials}
                      size={32}
                      bg="rgba(99,102,241,0.18)"
                      color="#A5B4FC"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-white truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-400">
                        Team {c.supervisor} · {c.admissions}/4 adm · {formatShortINR(c.totalFee)}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-bold shrink-0">
                    {need} more adm
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="nexora-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-4 h-4 text-[#22D3EE]" />
          <h2 className="text-[15px] font-bold text-white">December Incentive Slab Chart</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0B1222] border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-4">Slab</th>
                <th className="py-2.5 px-4">Total Fee (Google + Meta)</th>
                <th className="py-2.5 px-4 text-right">Google Rate</th>
                <th className="py-2.5 px-4 text-right">Meta Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-[13px]">
              {INCENTIVE_SLABS.slice(1).map((s) => (
                <tr key={s.index} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-white">{s.label}</td>
                  <td className="py-3 px-4 text-slate-300 tabular-nums">{s.range}</td>
                  <td className="py-3 px-4 text-right font-semibold text-[#A5B4FC] tabular-nums">
                    {formatPct(s.googleRate)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-[#22D3EE] tabular-nums">
                    {formatPct(s.metaRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11.5px] text-slate-400 mt-3">
          Example: {formatINR(400000)} Google + {formatINR(600000)} Meta = {formatINR(1000000)} → Slab 3 →{' '}
          {formatINR(400000 * 0.015)} + {formatINR(600000 * 0.02)} = <b className="text-[#FACC15]">{formatINR(18000)}</b>.
        </p>
      </div>
    </div>
  );
}
