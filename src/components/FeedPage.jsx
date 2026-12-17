import React, { useMemo, useState } from 'react';
import { formatINR } from '../data/incentive';

export function FeedPage({ data, search }) {
  const [source, setSource] = useState('All');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.rawRows.filter((r) => {
      const srcOk = source === 'All' || r.b === source;
      const searchOk =
        !q ||
        r.c.toLowerCase().includes(q) ||
        r.u.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      return srcOk && searchOk;
    });
  }, [data.rawRows, source, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">
            Live Admissions
          </h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            {rows.length} of {data.rawRows.length} Online admissions · Deposit vs Net Fee
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0F172A] border border-slate-700/70 rounded-xl p-1">
          {['All', 'Meta', 'Google'].map((s) => (
            <button
              key={s}
              onClick={() => setSource(s)}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all ${
                source === s
                  ? 'bg-[#22D3EE] text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.35)]'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="nexora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#0B1222] border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Counsellor</th>
                <th className="py-3 px-4">University</th>
                <th className="py-3 px-3">Source</th>
                <th className="py-3 px-3">Mode</th>
                <th className="py-3 px-4 text-right">
                  <div>Deposit</div>
                  <div className="text-[9px] font-medium normal-case tracking-normal text-slate-500">For Target</div>
                </th>
                <th className="py-3 px-4 text-right">
                  <div>Deductions</div>
                  <div className="text-[9px] font-medium normal-case tracking-normal text-slate-500">Subv + TDS</div>
                </th>
                <th className="py-3 px-4 text-right">
                  <div>Net Fee</div>
                  <div className="text-[9px] font-medium normal-case tracking-normal text-[#FACC15]/80">For Incentive</div>
                </th>
                <th className="py-3 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-[12.5px]">
              {rows.map((r) => {
                const dt = new Date(r.t);
                const label = dt.toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: 'numeric',
                  minute: '2-digit',
                });
                const deposit = r.deposit !== undefined ? Number(r.deposit) || 0 : Number(r.f) || 0;
                const finalAmt = Number(r.f) || 0;
                const subvention = Number(r.subventionDeducted) || 0;
                const tds = Number(r.tdsDeducted) || 0;
                const isEmi = String(r.paymentMode || '').toLowerCase() === 'emi';
                const isFlagged = r.studentStatus === 'Refunded' || r.studentStatus === 'Cancelled';

                return (
                  <tr
                    key={r.id}
                    className={`hover:bg-slate-800/45 transition-colors ${
                      isFlagged ? 'bg-rose-500/5' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono text-[11.5px] text-slate-300">{r.id}</div>
                      {r.studentStatus && r.studentStatus !== '—' && (
                        <span
                          className={`inline-block mt-1 px-2 py-0.2 rounded-full text-[9.5px] font-semibold border ${
                            r.studentStatus === 'Refunded' || r.studentStatus === 'Cancelled'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                              : r.studentStatus === 'DIP'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          }`}
                        >
                          {r.studentStatus}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">{r.c}</td>
                    <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate">{r.u}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          r.b === 'Google'
                            ? 'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/35'
                            : 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/35'
                        }`}
                      >
                        {r.b}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-slate-200 font-medium">{r.feeType || '—'}</div>
                      <span
                        className={`inline-block text-[10px] font-bold px-1.5 py-0.2 rounded mt-0.5 ${
                          isEmi
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {r.paymentMode || 'Self'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-200 tabular-nums">
                      {formatINR(deposit)}
                    </td>
                    <td className="py-3 px-4 text-right text-[11px] text-slate-400 tabular-nums">
                      {subvention > 0 && <div className="text-rose-300">Subv: -{formatINR(subvention)}</div>}
                      {tds > 0 && <div>TDS: -{formatINR(tds)}</div>}
                      {subvention === 0 && tds === 0 && '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#FACC15] tabular-nums">
                      {formatINR(finalAmt)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 text-[11.5px] tabular-nums">
                      {label}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
