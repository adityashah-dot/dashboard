import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, AlertCircle, Lightbulb, User } from 'lucide-react';
import {
  calculateIncentive,
  formatINR,
  formatPct,
  INCENTIVE_SLABS,
  MIN_ADMISSIONS_FOR_INCENTIVE,
} from '../data/incentive';
import { Dropdown } from './Dropdown';

export function CalculatorPage({ data, prefill }) {
  const [gAdm, setGAdm] = useState('2');
  const [mAdm, setMAdm] = useState('8');
  const [gFee, setGFee] = useState('400000');
  const [mFee, setMFee] = useState('600000');
  const [selectedName, setSelectedName] = useState('');

  useEffect(() => {
    if (prefill) {
      setSelectedName(prefill.name);
      setGAdm(String(prefill.googleAdm));
      setMAdm(String(prefill.metaAdm));
      setGFee(String(Math.round(prefill.googleFee)));
      setMFee(String(Math.round(prefill.metaFee)));
    }
  }, [prefill]);

  const handleLoadCounsellor = (name) => {
    setSelectedName(name);
    const found = data.counsellors.find((c) => c.name === name);
    if (!found) return;
    setGAdm(String(found.googleAdm));
    setMAdm(String(found.metaAdm));
    setGFee(String(Math.round(found.googleFee)));
    setMFee(String(Math.round(found.metaFee)));
  };

  const gA = Math.max(0, Math.floor(Number(gAdm) || 0));
  const mA = Math.max(0, Math.floor(Number(mAdm) || 0));
  const gF = Math.max(0, Number(gFee) || 0);
  const mF = Math.max(0, Number(mFee) || 0);
  const totalAdm = gA + mA;

  const res = calculateIncentive(totalAdm, gF, mF);
  const googleShare = res.totalFee > 0 ? Math.round((gF / res.totalFee) * 100) : 0;
  const metaShare = res.totalFee > 0 ? 100 - googleShare : 0;

  const nextTip = (() => {
    if (!res.eligible || res.totalFee <= 0 || !res.nextSlab) return null;
    const gs = gF / res.totalFee;
    const ms = mF / res.totalFee;
    const projectedNextInc = Math.round(
      res.nextSlab.min * (gs * res.nextSlab.googleRate + ms * res.nextSlab.metaRate)
    );
    return { need: res.neededFeeForNext, nextLabel: res.nextSlab.label, projectedNextInc };
  })();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">Dec Incentive Calculator</h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            Minimum 4 admissions required · Total fee sets slab, paid by source rate
          </p>
        </div>

        <Dropdown
          value={selectedName}
          onChange={handleLoadCounsellor}
          icon={User}
          placeholder="Load counsellor live data…"
          options={data.rankedCounsellors.map((c) => ({
            value: c.name,
            label: c.name,
            sub: `Team ${c.supervisor} · ${c.admissions} adm`,
          }))}
          buttonClassName="min-w-[230px]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Inputs */}
        <div className="lg:col-span-7 space-y-5">
          <div className="nexora-card p-5">
            <h2 className="text-[15px] font-bold text-white mb-4 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#22D3EE]" /> Enter Source Breakdown
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#6366F1]/35 bg-[#6366F1]/10 p-4 space-y-3">
                <div className="text-[13px] font-bold text-[#A5B4FC]">Google</div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-300 mb-1">
                    Admissions (Google)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={gAdm}
                    onChange={(e) => setGAdm(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-[#080E1E] text-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-300 mb-1">
                    Fee Submitted – Google (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={gFee}
                    onChange={(e) => setGFee(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-[#080E1E] text-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 p-4 space-y-3">
                <div className="text-[13px] font-bold text-[#22D3EE]">Meta</div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-300 mb-1">
                    Admissions (Meta)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={mAdm}
                    onChange={(e) => setMAdm(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-[#080E1E] text-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#22D3EE]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-300 mb-1">
                    Fee Submitted – Meta (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={mFee}
                    onChange={(e) => setMFee(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-700 bg-[#080E1E] text-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#22D3EE]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="nexora-card p-5">
            <h3 className="text-[14px] font-bold text-white mb-3">Slab Rate Chart</h3>
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#0B1222] border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">Slab</th>
                  <th className="py-2.5 px-3">Total Fee</th>
                  <th className="py-2.5 px-3 text-right">Google</th>
                  <th className="py-2.5 px-3 text-right">Meta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {INCENTIVE_SLABS.slice(1).map((s) => {
                  const isActive = res.eligible && res.slab.index === s.index;
                  return (
                    <tr
                      key={s.index}
                      className={isActive ? 'bg-[#22D3EE]/12 font-bold text-[#22D3EE]' : 'text-slate-300'}
                    >
                      <td className="py-2.5 px-3">{s.label}</td>
                      <td className="py-2.5 px-3 tabular-nums">{s.range}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{formatPct(s.googleRate)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{formatPct(s.metaRate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Result */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className="rounded-[16px] p-6 text-center text-white border border-[#22D3EE]/40"
            style={{
              background:
                'radial-gradient(80% 90% at 85% 15%, rgba(99,102,241,0.3), transparent 65%), linear-gradient(135deg, #091326 0%, #0D2D49 100%)',
              boxShadow: '0 0 32px rgba(34,211,238,0.16)',
            }}
          >
            <div className="text-[12px] font-semibold text-[#22D3EE] uppercase tracking-wider">
              Estimated Incentive
            </div>
            <div
              className="text-[44px] font-extrabold tabular-nums mt-1 leading-none text-[#FACC15]"
              style={{ textShadow: '0 0 22px rgba(250,204,21,0.45)' }}
            >
              {formatINR(res.totalIncentive)}
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-white/10 border border-white/15">
              {res.eligible ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" /> Eligible · {res.slab.label}
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" /> Need {res.neededAdm} more adm
                  (min {MIN_ADMISSIONS_FOR_INCENTIVE})
                </>
              )}
            </div>
          </div>

          <div className="nexora-card p-5 space-y-2.5 text-[13px]">
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Total Admissions</span>
              <span className="font-bold text-white tabular-nums">{totalAdm}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Total Fee Submitted</span>
              <span className="font-bold text-white tabular-nums">{formatINR(res.totalFee)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Google / Meta Fee Share</span>
              <span className="font-semibold text-slate-200 tabular-nums">
                {googleShare}% / {metaShare}%
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Google ({formatPct(res.slab.googleRate)})</span>
              <span className="font-semibold text-[#A5B4FC] tabular-nums">
                {formatINR(res.googleIncentive)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Meta ({formatPct(res.slab.metaRate)})</span>
              <span className="font-semibold text-[#22D3EE] tabular-nums">
                {formatINR(res.metaIncentive)}
              </span>
            </div>

            {nextTip && (
              <div className="mt-3 p-3 rounded-xl bg-[#22D3EE]/12 border border-[#22D3EE]/30 text-slate-200 text-[12px] flex gap-2.5">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#FACC15]" />
                <div>
                  <b className="text-[#22D3EE]">{formatINR(nextTip.need)} more fee</b> unlocks{' '}
                  <b>{nextTip.nextLabel}</b> — at the same ratio your incentive becomes{' '}
                  <b className="text-[#FACC15]">{formatINR(nextTip.projectedNextInc)}</b>.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
