import React from 'react';
import { ShieldCheck, Trophy } from 'lucide-react';
import { MiniProgressRing } from './Charts';

// STRICT PRIVACY RULE: Display ONLY percentage progress (%) per team.
export function TeamBattlePage({ data }) {
  const accents = ['#22D3EE', '#6366F1', '#F43F9E'];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">Team Battle</h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            Percentage achievement against December team targets (raw counts &amp; revenue intentionally hidden)
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#22D3EE]/12 border border-[#22D3EE]/35 text-[#22D3EE] text-[12px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          Percentage-Only View
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.teamBattle.map((tm, idx) => {
          const color = accents[idx % accents.length];
          return (
            <div
              key={tm.team}
              className="nexora-card nexora-card-hover p-6 flex flex-col items-center text-center"
              style={
                idx === 0
                  ? {
                      borderColor: 'rgba(34,211,238,0.45)',
                      boxShadow: '0 0 32px rgba(34,211,238,0.14)',
                    }
                  : undefined
              }
            >
              <div className="w-full flex items-center justify-between mb-4">
                <span
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-bold px-2.5 py-1 rounded-full text-slate-950"
                  style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}66` }}
                >
                  <Trophy className="w-3.5 h-3.5" /> Rank #{idx + 1}
                </span>
                <span className="text-[11.5px] font-medium text-slate-400">
                  {tm.memberCount} counsellors
                </span>
              </div>

              <div className="relative my-2">
                <MiniProgressRing pct={tm.admPct} size={138} stroke={12} color={color} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[32px] font-bold text-white tabular-nums leading-none">
                    {tm.admPct}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 mt-1">
                    Admission Target
                  </span>
                </div>
              </div>

              <h2 className="text-[20px] font-bold text-white mt-3">Team {tm.team}</h2>

              <div className="w-full mt-5 space-y-3 text-left">
                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-slate-300">Admissions Progress</span>
                    <span className="font-bold tabular-nums" style={{ color }}>
                      {tm.admPct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, tm.admPct)}%`,
                        backgroundColor: color,
                        boxShadow: `0 0 10px ${color}66`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-slate-300">Fee Target Progress</span>
                    <span className="font-bold tabular-nums text-white">{tm.revPct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F43F9E] transition-all duration-700"
                      style={{
                        width: `${Math.min(100, tm.revPct)}%`,
                        boxShadow: '0 0 10px rgba(244,63,158,0.5)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="nexora-card p-6">
        <h3 className="text-[15px] font-bold text-white mb-4">Head-to-Head Attainment Race (%)</h3>
        <div className="space-y-5">
          {data.teamBattle.map((tm, idx) => {
            const color = accents[idx % accents.length];
            return (
              <div key={tm.team}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[14px] font-semibold text-white">
                    #{idx + 1} · Team {tm.team}
                  </span>
                  <div className="flex items-center gap-4 text-[12.5px] tabular-nums">
                    <span className="text-slate-400">
                      Fee Attainment: <b className="text-white">{tm.revPct}%</b>
                    </span>
                    <span className="font-bold text-[16px]" style={{ color }}>
                      {tm.admPct}%
                    </span>
                  </div>
                </div>
                <div className="h-4 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, tm.admPct)}%`,
                      backgroundColor: color,
                      boxShadow: `0 0 12px ${color}66`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
