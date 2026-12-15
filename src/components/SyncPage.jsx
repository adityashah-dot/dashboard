import React, { useRef, useState } from 'react';
import {
  Database,
  RefreshCw,
  Upload,
  FileSpreadsheet,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Users,
  GraduationCap,
} from 'lucide-react';
import { REASSIGNMENTS, TEAM_OVERRIDES } from '../data/targets';
import { downloadTargetTemplate, parseTargetWorkbook } from '../data/sheetParser';
import { formatShortINR } from '../data/incentive';

export function SyncPage({
  syncIntervalMs,
  onRefresh,
  refreshing,
  nextRefreshSec,
  updated,
  rowCount,
  customTargetsMeta,
  activeCounsellorTargets,
  activeCollegeTargets,
  onUpdateTargets,
  onResetTargets,
}) {
  const [dragging, setDragging] = useState(false);
  const [uploadState, setUploadState] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    setUploadState(null);
    setPreview(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseTargetWorkbook(buffer);
      if (!parsed.counsellorTargets && !parsed.collegeTargets) {
        setUploadState({
          type: 'err',
          msg: 'We could not find valid Counselor or College columns. Please download the sample template and try again.',
        });
        return;
      }
      setPreview({ fileName: file.name, ...parsed });
    } catch {
      setUploadState({
        type: 'err',
        msg: 'Could not read this file. Please upload a valid .xlsx, .xls, or .csv spreadsheet.',
      });
    }
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    await processFile(file);
    e.target.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    await processFile(file);
  };

  const handleApplyUpload = () => {
    if (!preview) return;
    onUpdateTargets({
      counsellorTargets: preview.counsellorTargets,
      collegeTargets: preview.collegeTargets,
      fileName: preview.fileName,
    });
    const parts = [];
    if (preview.counsellorTargets) parts.push(`${preview.counsellorTargets.length} counsellors`);
    if (preview.collegeTargets) parts.push(`${preview.collegeTargets.length} colleges`);
    setUploadState({
      type: 'ok',
      msg: `Targets updated live! Loaded ${parts.join(' and ')} from "${preview.fileName}".`,
    });
    setPreview(null);
  };

  const intervalText =
    syncIntervalMs > 0
      ? `Every ${syncIntervalMs >= 60000 ? `${syncIntervalMs / 60000} min` : `${syncIntervalMs / 1000} sec`}`
      : 'Manual';

  const previewAdmSum = preview?.counsellorTargets
    ? preview.counsellorTargets.reduce((s, c) => s + (c.admTarget || 0), 0)
    : 0;
  const previewFeeSum = preview?.counsellorTargets
    ? preview.counsellorTargets.reduce((s, c) => s + (c.revTarget || 0), 0)
    : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white tracking-tight">Data &amp; Sync</h1>
          <p className="text-[13px] text-slate-400 mt-0.5">
            Upload your monthly or weekly target sheet and manage automatic CRM updates
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="h-[38px] px-4 rounded-xl bg-[#0F172A] border border-slate-700 hover:border-[#22D3EE] text-white text-[12.5px] font-semibold inline-flex items-center gap-2 self-start sm:self-auto transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-[#22D3EE] ${refreshing ? 'animate-spin' : ''}`} />
          Sync Now
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/40 text-[#22D3EE] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Live Admissions Feed</div>
            <div className="text-[20px] font-bold text-white tabular-nums leading-tight mt-0.5">
              {rowCount} Records
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">
              Updated {new Date(updated).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#6366F1]/20 border border-[#6366F1]/45 text-[#A5B4FC] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Auto-Sync Schedule</div>
            <div className="text-[20px] font-bold text-white leading-tight mt-0.5">{intervalText}</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5 tabular-nums">
              {syncIntervalMs > 0 ? `Next refresh in ${nextRefreshSec}s` : 'Click Sync Now anytime'}
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-amber-500/15 border border-amber-500/35 text-[#FACC15] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-slate-400">Active Target Sheet</div>
            <div className="text-[16px] font-bold text-white leading-tight mt-0.5 truncate">
              {customTargetsMeta ? customTargetsMeta.fileName : 'Live DB / December Sheet'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {activeCounsellorTargets.length} counsellors · {activeCollegeTargets.length} colleges
            </div>
          </div>
        </div>
      </div>

      {/* Upload Card */}
      <div className="nexora-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-bold text-white">Upload Target Sheet</h2>
            <p className="text-[12.5px] text-slate-400 mt-0.5">
              Update everyone&apos;s monthly or weekly targets in seconds — no coding needed.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadTargetTemplate(activeCounsellorTargets, activeCollegeTargets)}
              className="h-[36px] px-3.5 rounded-xl bg-[#0B1222] border border-slate-700 hover:border-[#22D3EE] text-slate-200 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#22D3EE]" /> Download Template
            </button>
            {customTargetsMeta && (
              <button
                type="button"
                onClick={() => {
                  onResetTargets();
                  setPreview(null);
                  setUploadState({ type: 'ok', msg: 'Switched back to the default target sheet.' });
                }}
                className="h-[36px] px-3.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Default
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { num: '1', title: 'Download Template', desc: 'Get the ready Excel format with current data' },
            { num: '2', title: 'Update Targets', desc: 'Edit monthly or W1–W5 counsellor & college numbers' },
            { num: '3', title: 'Upload & Apply', desc: 'Drop the file below to refresh the whole dashboard' },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-xl bg-[#0B1222] border border-slate-800 px-4 py-3 flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-full bg-[#22D3EE] text-slate-950 text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                {step.num}
              </span>
              <div>
                <div className="text-[12.5px] font-semibold text-white">{step.title}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-9 flex flex-col items-center justify-center text-center transition-all ${
            dragging
              ? 'border-[#22D3EE] bg-[#22D3EE]/10 scale-[1.005]'
              : 'border-slate-700 hover:border-[#22D3EE]/70 bg-[#0B1222]/70 hover:bg-[#0B1222]'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFilePick}
            className="hidden"
          />
          <div className="w-14 h-14 rounded-2xl bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE] flex items-center justify-center mb-3 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <Upload className="w-6 h-6" />
          </div>
          <div className="text-[15px] font-bold text-white">
            {dragging ? 'Drop your Excel sheet here' : 'Drag & drop your target sheet, or click to browse'}
          </div>
          <div className="text-[12px] text-slate-400 mt-1">
            Supports Excel (<b>.xlsx</b>, <b>.xls</b>) and <b>.csv</b> files
          </div>
        </div>

        {preview && (
          <div className="rounded-2xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#22D3EE]">
                  Preview Ready
                </div>
                <div className="text-[15px] font-bold text-white mt-0.5">{preview.fileName}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="h-[36px] px-4 rounded-xl bg-slate-800 border border-slate-700 text-[12px] font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyUpload}
                  className="h-[36px] px-4 rounded-xl bg-[#22D3EE] hover:bg-[#38E2FB] text-slate-950 text-[12px] font-bold inline-flex items-center gap-1.5 shadow-[0_0_16px_rgba(34,211,238,0.35)]"
                >
                  Apply Targets Live <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#0B1222] border border-slate-800 px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#22D3EE]" /> Counsellors
                </div>
                <div className="text-[18px] font-bold text-white tabular-nums mt-0.5">
                  {preview.counsellorTargets ? preview.counsellorTargets.length : 0}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B1222] border border-slate-800 px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Adm Target</div>
                <div className="text-[18px] font-bold text-white tabular-nums mt-0.5">
                  {previewAdmSum}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B1222] border border-slate-800 px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Fee Target</div>
                <div className="text-[18px] font-bold text-white tabular-nums mt-0.5">
                  {previewFeeSum ? formatShortINR(previewFeeSum) : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B1222] border border-slate-800 px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#A5B4FC]" /> Colleges
                </div>
                <div className="text-[18px] font-bold text-white tabular-nums mt-0.5">
                  {preview.collegeTargets ? preview.collegeTargets.length : 0}
                </div>
              </div>
            </div>
          </div>
        )}

        {uploadState && (
          <div
            className={`rounded-xl px-4 py-3 text-[12.5px] font-medium flex items-center gap-2.5 ${
              uploadState.type === 'ok'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
            }`}
          >
            {uploadState.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{uploadState.msg}</span>
          </div>
        )}
      </div>

      {/* Active Adjustments */}
      <div className="nexora-card p-6 space-y-4">
          <div>
            <h2 className="text-[15.5px] font-bold text-white">Active Adjustments</h2>
            <p className="text-[12px] text-slate-400 mt-0.5">
              Automatic overrides currently applied to incoming records.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-[#0B1222] border border-slate-800 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Reassigned Admissions
              </div>
              {Object.entries(REASSIGNMENTS).map(([id, target]) => (
                <div key={id} className="flex items-center justify-between text-[12.5px] py-0.5">
                  <span className="font-mono text-slate-400">{id}</span>
                  <span className="font-semibold text-[#22D3EE]">→ {target}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#0B1222] border border-slate-800 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Team Mappings
              </div>
              {Object.entries(TEAM_OVERRIDES).map(([name, team]) => (
                <div
                  key={name}
                  className="flex items-center justify-between text-[12.5px] py-0.5 capitalize"
                >
                  <span className="text-slate-300">{name}</span>
                  <span className="font-semibold text-[#A5B4FC]">→ Team {team}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
    </div>
  );
}
