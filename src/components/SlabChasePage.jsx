import React from 'react';
import { TrendingUp, CheckCircle2, Lock } from 'lucide-react';
import { formatINR, formatPct, formatShortINR, INCENTIVE_SLABS } from '../data/incentive';
import { Avatar } from './Charts';
export function SlabChasePage({ data, onPrefillCalc, }) {
    const unlockCandidates = data.counsellors
        .filter((c) => c.admTarget > 0 && c.admissions > 0 && !c.eligible)
        .sort((a, b) => b.admissions - a.admissions || b.totalFee - a.totalFee);
    const upgradeCandidates = data.counsellors
        .filter((c) => c.admTarget > 0 && c.eligible && c.nextSlab)
        .sort((a, b) => a.nudgePriority - b.nudgePriority);
    return (<div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">Slab Chase</h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          Counsellors closest to unlocking minimum eligibility (4 admissions) or jumping to the next incentive slab
        </p>
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Closest to Next Slab */}
        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E6F7F7] text-[#00A6A6] flex items-center justify-center">
                <TrendingUp className="w-4 h-4"/>
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">Closest to Next Slab</h2>
                <p className="text-[11px] text-[#64748B]">Already eligible (4+ admissions)</p>
              </div>
            </div>
            <span className="text-[11.5px] font-semibold bg-[#E6F7F7] text-[#0B5A56] px-2.5 py-0.5 rounded-full">
              {upgradeCandidates.length}
            </span>
          </div>

          <div className="divide-y divide-[#EEF2F6]">
            {upgradeCandidates.length > 0 ? (upgradeCandidates.map((c) => {
            const need = c.nextSlab ? c.nextSlab.min - c.totalFee : 0;
            const pct = c.nextSlab ? Math.min(100, Math.round((c.totalFee / c.nextSlab.min) * 100)) : 100;
            return (<div key={c.name} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar initials={c.initials} size={34} bg="#E6F7F7" color="#0B5A56"/>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#0F172A] truncate">
                            {c.name}
                          </div>
                          <div className="text-[11.5px] text-[#64748B]">
                            {c.admissions} adm · {formatShortINR(c.totalFee)} · {c.slab.label}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => onPrefillCalc(c)} className="text-right shrink-0 group">
                        <div className="text-[12.5px] font-bold text-[#00A6A6] group-hover:underline tabular-nums">
                          {formatShortINR(need)} more
                        </div>
                        <div className="text-[10.5px] text-[#64748B]">
                          to {c.nextSlab?.label}
                        </div>
                      </button>
                    </div>
                    <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                      <div className="h-full rounded-full bg-[#00A6A6]" style={{ width: `${pct}%` }}/>
                    </div>
                  </div>);
        })) : (<div className="py-6 text-center text-[13px] text-[#64748B]">
                No eligible counsellors chasing a higher slab yet.
              </div>)}
          </div>
        </div>

        {/* Closest to Unlocking Eligibility */}
        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FEECEB] text-[#F25C4D] flex items-center justify-center">
                <Lock className="w-4 h-4"/>
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-[#0F172A]">Closest to Unlock (4 Adm)</h2>
                <p className="text-[11px] text-[#64748B]">Minimum 4 admissions required</p>
              </div>
            </div>
            <span className="text-[11.5px] font-semibold bg-[#FEECEB] text-[#B42318] px-2.5 py-0.5 rounded-full">
              {unlockCandidates.length}
            </span>
          </div>

          <div className="divide-y divide-[#EEF2F6]">
            {unlockCandidates.map((c) => {
            const need = 4 - c.admissions;
            return (<div key={c.name} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar initials={c.initials} size={32} bg="#EBF3FC" color="#1D4ED8"/>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#0F172A] truncate">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        Team {c.supervisor} · {c.admissions}/4 adm · {formatShortINR(c.totalFee)}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-bold shrink-0">
                    {need} more adm
                  </span>
                </div>);
        })}
          </div>
        </div>
      </div>

      {/* Slab Rate Card */}
      <div className="nexora-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-4 h-4 text-[#00A6A6]"/>
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            December Incentive Slab Chart
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E6EBF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-2.5 px-4">Slab</th>
                <th className="py-2.5 px-4">Total Fee (Google + Meta)</th>
                <th className="py-2.5 px-4 text-right">Google Rate</th>
                <th className="py-2.5 px-4 text-right">Meta Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-[13px]">
              {INCENTIVE_SLABS.slice(1).map((s) => (<tr key={s.index} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 px-4 font-bold text-[#0B2D52]">{s.label}</td>
                  <td className="py-3 px-4 text-[#334155] tabular-nums">{s.range}</td>
                  <td className="py-3 px-4 text-right font-semibold text-[#2B80D9] tabular-nums">
                    {formatPct(s.googleRate)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-[#00A6A6] tabular-nums">
                    {formatPct(s.metaRate)}
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
        <p className="text-[11.5px] text-[#64748B] mt-3">
          Example: {formatINR(400000)} Google + {formatINR(600000)} Meta = {formatINR(1000000)} → Slab 3 →{' '}
          {formatINR(400000 * 0.015)} + {formatINR(600000 * 0.02)} = <b>{formatINR(18000)}</b>.
        </p>
      </div>
    </div>);
}
