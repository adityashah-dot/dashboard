import React from 'react';
import { ShieldCheck, Trophy } from 'lucide-react';
import { MiniProgressRing } from './Charts';
// STRICT PRIVACY RULE (from audio briefing):
// Do NOT show raw admission counts or revenue numbers in Team Battle.
// Display ONLY percentage progress (%) per team.
export function TeamBattlePage({ data }) {
    const accents = ['#00A6A6', '#2B80D9', '#0B2D52'];
    return (<div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">Team Battle</h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Percentage achievement against December team targets (raw counts &amp; revenue intentionally hidden)
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E6F7F7] text-[#0B5A56] text-[12px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5"/>
          Percentage-Only View
        </div>
      </div>

      {/* 3 Big Team Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.teamBattle.map((tm, idx) => {
            const color = accents[idx % accents.length];
            return (<div key={tm.team} className={`nexora-card nexora-card-hover p-6 flex flex-col items-center text-center ${idx === 0 ? 'ring-1 ring-[#00A6A6]/40 bg-gradient-to-b from-white to-[#F2FBFB]' : ''}`}>
              <div className="w-full flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: color }}>
                  <Trophy className="w-3.5 h-3.5"/> Rank #{idx + 1}
                </span>
                <span className="text-[11.5px] font-medium text-[#64748B]">
                  {tm.memberCount} counsellors
                </span>
              </div>

              <div className="relative my-2">
                <MiniProgressRing pct={tm.admPct} size={138} stroke={12} color={color}/>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[32px] font-bold text-[#0F172A] tabular-nums leading-none">
                    {tm.admPct}%
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] mt-1">
                    Admission Target
                  </span>
                </div>
              </div>

              <h2 className="text-[20px] font-bold text-[#0F172A] mt-3">Team {tm.team}</h2>

              <div className="w-full mt-5 space-y-3 text-left">
                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#475569]">Admissions Progress</span>
                    <span className="font-bold tabular-nums" style={{ color }}>
                      {tm.admPct}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EDF2F7] overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, tm.admPct)}%`, backgroundColor: color }}/>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#475569]">Fee Target Progress</span>
                    <span className="font-bold tabular-nums text-[#0F172A]">{tm.revPct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EDF2F7] overflow-hidden">
                    <div className="h-full rounded-full bg-[#F25C4D] transition-all duration-700" style={{ width: `${Math.min(100, tm.revPct)}%` }}/>
                  </div>
                </div>
              </div>
            </div>);
        })}
      </div>

      {/* Head-to-Head Comparison Bars */}
      <div className="nexora-card p-6">
        <h3 className="text-[15px] font-bold text-[#0F172A] mb-4">
          Head-to-Head Attainment Race (%)
        </h3>
        <div className="space-y-5">
          {data.teamBattle.map((tm, idx) => {
            const color = accents[idx % accents.length];
            return (<div key={tm.team}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[14px] font-semibold text-[#0F172A]">
                    #{idx + 1} · Team {tm.team}
                  </span>
                  <div className="flex items-center gap-4 text-[12.5px] tabular-nums">
                    <span className="text-[#64748B]">
                      Fee Attainment: <b className="text-[#0F172A]">{tm.revPct}%</b>
                    </span>
                    <span className="font-bold text-[16px]" style={{ color }}>
                      {tm.admPct}%
                    </span>
                  </div>
                </div>
                <div className="h-4 rounded-full bg-[#EDF2F7] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, tm.admPct)}%`, backgroundColor: color }}/>
                </div>
              </div>);
        })}
        </div>
      </div>
    </div>);
}
