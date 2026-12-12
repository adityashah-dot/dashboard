import React from 'react';
import { GraduationCap } from 'lucide-react';
import { formatShortINR } from '../data/incentive';
export function UniversitiesPage({ data, search, }) {
    const q = search.trim().toLowerCase();
    const list = data.collegeProgress.filter((c) => !q || c.name.toLowerCase().includes(q));
    const totalDecTarget = data.collegeProgress.reduce((s, c) => s + c.decTarget, 0);
    const totalDecAchieved = data.collegeProgress.reduce((s, c) => s + c.decAchieved, 0);
    const totalJanDrive = data.collegeProgress.reduce((s, c) => s + c.janDrive, 0);
    const totalTillNov = data.collegeProgress.reduce((s, c) => s + c.tillNov, 0);
    const decPct = totalDecTarget ? Math.round((totalDecAchieved / totalDecTarget) * 100) : 0;
    return (<div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
          University Targets · Jan Drive
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          Data mapped from Excel Sheet 2 (<code className="font-mono text-[12px]">Collegewise</code>) across 11 partner universities
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="nexora-card p-4">
          <div className="text-[11.5px] font-medium text-[#64748B]">Jan Drive Total Target</div>
          <div className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
            {totalJanDrive.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#64748B]">Nov – Mar cycle</div>
        </div>
        <div className="nexora-card p-4">
          <div className="text-[11.5px] font-medium text-[#64748B]">Till Nov Actual</div>
          <div className="text-[24px] font-bold text-[#0B2D52] tabular-nums mt-1">
            {totalTillNov}
          </div>
          <div className="text-[11px] text-[#64748B]">Baseline before Dec</div>
        </div>
        <div className="nexora-card p-4">
          <div className="text-[11.5px] font-medium text-[#64748B]">Dec Achieved / Target</div>
          <div className="text-[24px] font-bold text-[#00A6A6] tabular-nums mt-1">
            {totalDecAchieved}
            <span className="text-[14px] text-[#94A3B8] font-medium"> / {totalDecTarget}</span>
          </div>
          <div className="text-[11px] font-semibold text-[#10B981]">{decPct}% of Dec target</div>
        </div>
        <div className="nexora-card p-4">
          <div className="text-[11.5px] font-medium text-[#64748B]">Mapped Universities</div>
          <div className="text-[24px] font-bold text-[#0F172A] tabular-nums mt-1">
            {data.collegeProgress.length}
          </div>
          <div className="text-[11px] text-[#64748B]">Auto-aliased from feed</div>
        </div>
      </div>

      {/* Table */}
      <div className="nexora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E6EBF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">University</th>
                <th className="py-3 px-3 text-right">Till Nov</th>
                <th className="py-3 px-4 min-w-[180px]">Dec Progress</th>
                <th className="py-3 px-3 text-right">Dec Fee</th>
                <th className="py-3 px-3 text-right">Jan</th>
                <th className="py-3 px-3 text-right">Feb</th>
                <th className="py-3 px-3 text-right">Mar</th>
                <th className="py-3 px-4 text-right">Total Drive</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-[13px]">
              {list.map((col) => (<tr key={col.name} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#EBF3FC] text-[#2B80D9] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4"/>
                      </div>
                      <span className="font-semibold text-[#0F172A]">{col.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right text-[#64748B] tabular-nums">{col.tillNov}</td>
                  <td className="py-3 px-4">
                    <div className="flex justify-between text-[11.5px] mb-1 tabular-nums">
                      <span className="font-semibold text-[#0F172A]">
                        {col.decAchieved} / {col.decTarget}
                      </span>
                      <span className="font-bold" style={{ color: col.decPct >= 100 ? '#10B981' : '#00A6A6' }}>
                        {col.decPct}%
                      </span>
                    </div>
                    <div className="h-[6px] rounded-full bg-[#EDF2F7] overflow-hidden">
                      <div className="h-full rounded-full" style={{
                width: `${Math.min(100, col.decPct)}%`,
                backgroundColor: col.decPct >= 100 ? '#10B981' : '#00A6A6',
            }}/>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-[#0F172A] tabular-nums">
                    {col.decFee > 0 ? formatShortINR(col.decFee) : '—'}
                  </td>
                  <td className="py-3 px-3 text-right text-[#64748B] tabular-nums">{col.jan}</td>
                  <td className="py-3 px-3 text-right text-[#64748B] tabular-nums">{col.feb}</td>
                  <td className="py-3 px-3 text-right text-[#64748B] tabular-nums">{col.mar}</td>
                  <td className="py-3 px-4 text-right font-bold text-[#0B2D52] tabular-nums">
                    {col.totalTarget}
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </div>
    </div>);
}
