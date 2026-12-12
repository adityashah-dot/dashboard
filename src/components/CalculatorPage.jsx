import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, AlertCircle, Lightbulb, User } from 'lucide-react';
import { calculateIncentive, formatINR, formatPct, INCENTIVE_SLABS, MIN_ADMISSIONS_FOR_INCENTIVE, } from '../data/incentive';
import { Dropdown } from './Dropdown';
export function CalculatorPage({ data, prefill, }) {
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
        if (!found)
            return;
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
        if (!res.eligible || res.totalFee <= 0 || !res.nextSlab)
            return null;
        const gs = gF / res.totalFee;
        const ms = mF / res.totalFee;
        const projectedNextInc = Math.round(res.nextSlab.min * (gs * res.nextSlab.googleRate + ms * res.nextSlab.metaRate));
        return { need: res.neededFeeForNext, nextLabel: res.nextSlab.label, projectedNextInc };
    })();
    return (<div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
            Dec Incentive Calculator
          </h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Exact payout rules from <code className="font-mono text-[12px]">Dec_Counsellor_Incentive_Calculator.html</code>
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
            <h2 className="text-[15px] font-bold text-[#0F172A] mb-4 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#00A6A6]"/> Enter Source Breakdown
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#DCE8F8] bg-[#F6FAFF] p-4 space-y-3">
                <div className="text-[13px] font-bold text-[#2B80D9]">Google</div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Admissions (Google)
                  </label>
                  <input type="number" min={0} value={gAdm} onChange={(e) => setGAdm(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#2B80D9]"/>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Fee Submitted – Google (₹)
                  </label>
                  <input type="number" min={0} step={1000} value={gFee} onChange={(e) => setGFee(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#2B80D9]"/>
                </div>
              </div>

              <div className="rounded-xl border border-[#CCF0EC] bg-[#F2FBFB] p-4 space-y-3">
                <div className="text-[13px] font-bold text-[#00A6A6]">Meta</div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Admissions (Meta)
                  </label>
                  <input type="number" min={0} value={mAdm} onChange={(e) => setMAdm(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#00A6A6]"/>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
                    Fee Submitted – Meta (₹)
                  </label>
                  <input type="number" min={0} step={1000} value={mFee} onChange={(e) => setMFee(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-[14px] font-semibold tabular-nums focus:outline-none focus:border-[#00A6A6]"/>
                </div>
              </div>
            </div>
          </div>

          {/* Slab table */}
          <div className="nexora-card p-5">
            <h3 className="text-[14px] font-bold text-[#0F172A] mb-3">Slab Rate Chart</h3>
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E6EBF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 px-3">Slab</th>
                  <th className="py-2.5 px-3">Total Fee</th>
                  <th className="py-2.5 px-3 text-right">Google</th>
                  <th className="py-2.5 px-3 text-right">Meta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {INCENTIVE_SLABS.slice(1).map((s) => {
            const isActive = res.eligible && res.slab.index === s.index;
            return (<tr key={s.index} className={isActive ? 'bg-[#E6F7F7] font-bold text-[#0B5A56]' : ''}>
                      <td className="py-2.5 px-3">{s.label}</td>
                      <td className="py-2.5 px-3 tabular-nums">{s.range}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{formatPct(s.googleRate)}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{formatPct(s.metaRate)}</td>
                    </tr>);
        })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Result summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-[14px] p-6 text-center text-white shadow-md" style={{
            background: 'linear-gradient(135deg, #0A2239 0%, #0D4F63 100%)',
        }}>
            <div className="text-[12px] font-medium text-teal-100 uppercase tracking-wider">
              Estimated Incentive
            </div>
            <div className="text-[42px] font-bold tabular-nums mt-1 leading-none">
              {formatINR(res.totalIncentive)}
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-white/15">
              {res.eligible ? (<>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]"/> Eligible · {res.slab.label}
                </>) : (<>
                  <AlertCircle className="w-3.5 h-3.5 text-[#FCA5A5]"/> Need {res.neededAdm} more adm
                  (min {MIN_ADMISSIONS_FOR_INCENTIVE})
                </>)}
            </div>
          </div>

          <div className="nexora-card p-5 space-y-2.5 text-[13px]">
            <div className="flex justify-between py-1.5 border-b border-[#EEF2F6]">
              <span className="text-[#64748B]">Total Admissions</span>
              <span className="font-bold text-[#0F172A] tabular-nums">{totalAdm}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#EEF2F6]">
              <span className="text-[#64748B]">Total Fee Submitted</span>
              <span className="font-bold text-[#0F172A] tabular-nums">
                {formatINR(res.totalFee)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#EEF2F6]">
              <span className="text-[#64748B]">Google / Meta Fee Share</span>
              <span className="font-semibold text-[#334155] tabular-nums">
                {googleShare}% / {metaShare}%
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#EEF2F6]">
              <span className="text-[#64748B]">
                Google ({formatPct(res.slab.googleRate)})
              </span>
              <span className="font-semibold text-[#2B80D9] tabular-nums">
                {formatINR(res.googleIncentive)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-[#64748B]">
                Meta ({formatPct(res.slab.metaRate)})
              </span>
              <span className="font-semibold text-[#00A6A6] tabular-nums">
                {formatINR(res.metaIncentive)}
              </span>
            </div>

            {nextTip && (<div className="mt-3 p-3 rounded-xl bg-[#E6F7F7] text-[#0B5A56] text-[12px] flex gap-2.5">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#00A6A6]"/>
                <div>
                  <b>{formatINR(nextTip.need)} more fee</b> unlocks{' '}
                  <b>{nextTip.nextLabel}</b> — at the same Google/Meta ratio your incentive becomes{' '}
                  <b>{formatINR(nextTip.projectedNextInc)}</b>.
                </div>
              </div>)}
          </div>
        </div>
      </div>
    </div>);
}
