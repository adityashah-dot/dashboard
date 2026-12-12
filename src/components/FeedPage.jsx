import React, { useMemo, useState } from 'react';
import { formatINR } from '../data/incentive';
export function FeedPage({ data, search, }) {
    const [source, setSource] = useState('All');
    const rows = useMemo(() => {
        const q = search.trim().toLowerCase();
        return data.rawRows.filter((r) => {
            const srcOk = source === 'All' || r.b === source;
            const searchOk = !q ||
                r.c.toLowerCase().includes(q) ||
                r.u.toLowerCase().includes(q) ||
                r.id.toLowerCase().includes(q);
            return srcOk && searchOk;
        });
    }, [data.rawRows, source, search]);
    return (<div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
            Live Admissions Feed
          </h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Showing {rows.length} of {data.rawRows.length} confirmed December admissions
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-lg p-1 shadow-sm">
          {['All', 'Meta', 'Google'].map((s) => (<button key={s} onClick={() => setSource(s)} className={`px-3.5 py-1.5 rounded-md text-[12px] font-semibold transition-colors ${source === s ? 'bg-[#0A2239] text-white' : 'text-[#475569] hover:bg-[#F1F5F9]'}`}>
              {s}
            </button>))}
        </div>
      </div>

      <div className="nexora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E6EBF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Counsellor</th>
                <th className="py-3 px-4">University</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4 text-right">Fee Submitted</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-[13px]">
              {rows.map((r) => {
            const dt = new Date(r.t);
            const label = dt.toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
            });
            return (<tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono text-[11.5px] text-[#64748B]">{r.id}</td>
                    <td className="py-3 px-4 font-semibold text-[#0F172A]">{r.c}</td>
                    <td className="py-3 px-4 text-[#334155]">{r.u}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${r.b === 'Google'
                    ? 'bg-[#EBF3FC] text-[#2B80D9]'
                    : 'bg-[#E6F7F7] text-[#00A6A6]'}`}>
                        {r.b}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#0F172A] tabular-nums">
                      {formatINR(r.f)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#64748B] text-[12px] tabular-nums">
                      {label}
                    </td>
                  </tr>);
        })}
            </tbody>
          </table>
        </div>
      </div>
    </div>);
}
