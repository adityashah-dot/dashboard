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
  Link2,
  Clock,
  ArrowRight,
  Users,
  GraduationCap,
} from 'lucide-react';
import { REASSIGNMENTS, TEAM_OVERRIDES } from '../data/targets';
import { downloadTargetTemplate, parseTargetWorkbook } from '../data/sheetParser';
import { formatShortINR } from '../data/incentive';
import { Dropdown } from './Dropdown';

const INTERVAL_OPTIONS = [
  { value: 30000, label: 'Every 30 seconds', sub: 'Fastest live updates' },
  { value: 60000, label: 'Every 1 minute', sub: 'Frequent updates' },
  { value: 300000, label: 'Every 5 minutes', sub: 'Recommended for office TV' },
  { value: 600000, label: 'Every 10 minutes', sub: 'Balanced refresh rate' },
  { value: 0, label: 'Manual only', sub: 'Update only when you click Sync' },
];

export function SyncPage({
  dataSourceUrl,
  syncIntervalMs,
  onUpdateSyncConfig,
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
  const [apiUrlDraft, setApiUrlDraft] = useState(dataSourceUrl);
  const [intervalDraft, setIntervalDraft] = useState(syncIntervalMs);
  const [savedNotice, setSavedNotice] = useState(false);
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
      setPreview({
        fileName: file.name,
        ...parsed,
      });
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

  const handleSaveSync = (e) => {
    e.preventDefault();
    onUpdateSyncConfig({ apiUrl: apiUrlDraft, intervalMs: intervalDraft });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">Data &amp; Sync</h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Upload your monthly or weekly target sheet and manage automatic CRM updates
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="h-[38px] px-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#00A6A6] text-[#0F172A] text-[12.5px] font-semibold shadow-sm inline-flex items-center gap-2 self-start sm:self-auto transition-colors"
        >
          <RefreshCw className={`w-4 h-4 text-[#00A6A6] ${refreshing ? 'animate-spin' : ''}`} />
          Sync Now
        </button>
      </div>

      {/* 3 Status KPI Cards (matches Overview design system) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#00A6A6] text-white flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Live Admissions Feed</div>
            <div className="text-[20px] font-bold text-[#0F172A] tabular-nums leading-tight mt-0.5">
              {rowCount} Records
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5 truncate">
              Updated {new Date(updated).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#2B80D9] text-white flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Auto-Sync Schedule</div>
            <div className="text-[20px] font-bold text-[#0F172A] leading-tight mt-0.5">
              {intervalText}
            </div>
            <div className="text-[11px] text-[#10B981] font-semibold mt-0.5 tabular-nums">
              {syncIntervalMs > 0 ? `Next refresh in ${nextRefreshSec}s` : 'Click Sync Now anytime'}
            </div>
          </div>
        </div>

        <div className="nexora-card nexora-card-hover px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#0B2D52] text-white flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-medium text-[#64748B]">Active Target Sheet</div>
            <div className="text-[16px] font-bold text-[#0F172A] leading-tight mt-0.5 truncate">
              {customTargetsMeta ? customTargetsMeta.fileName : 'Default December Sheet'}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {activeCounsellorTargets.length} counsellors · {activeCollegeTargets.length} colleges
            </div>
          </div>
        </div>
      </div>

      {/* Main Upload Card */}
      <div className="nexora-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-bold text-[#0F172A]">Upload Target Sheet</h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Update everyone&apos;s monthly or weekly targets in seconds — no coding needed.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadTargetTemplate(activeCounsellorTargets, activeCollegeTargets)}
              className="h-[36px] px-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#00A6A6] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#00A6A6]" /> Download Template
            </button>
            {customTargetsMeta && (
              <button
                type="button"
                onClick={() => {
                  onResetTargets();
                  setPreview(null);
                  setUploadState({ type: 'ok', msg: 'Switched back to the default December target sheet.' });
                }}
                className="h-[36px] px-3.5 rounded-xl bg-[#FEECEB] text-[#B42318] hover:bg-[#FBD8D6] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Default
              </button>
            )}
          </div>
        </div>

        {/* 3 Easy Steps Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { num: '1', title: 'Download Template', desc: 'Get the ready Excel format with current data' },
            { num: '2', title: 'Update Targets', desc: 'Edit monthly or W1–W5 counsellor & college numbers' },
            { num: '3', title: 'Upload & Apply', desc: 'Drop the file below to refresh the whole dashboard' },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-xl bg-[#F8FAFC] border border-[#E6EBF1] px-4 py-3 flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-full bg-[#0A2239] text-white text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                {step.num}
              </span>
              <div>
                <div className="text-[12.5px] font-semibold text-[#0F172A]">{step.title}</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Drag & Drop Zone */}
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
              ? 'border-[#00A6A6] bg-[#E6F7F7]/70 scale-[1.005]'
              : 'border-[#CBD5E1] hover:border-[#00A6A6] bg-[#F8FAFC] hover:bg-[#F1FBF9]'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFilePick}
            className="hidden"
          />
          <div className="w-14 h-14 rounded-2xl bg-[#E6F7F7] text-[#00A6A6] flex items-center justify-center mb-3 shadow-sm">
            <Upload className="w-6 h-6" />
          </div>
          <div className="text-[15px] font-bold text-[#0F172A]">
            {dragging ? 'Drop your Excel sheet here' : 'Drag & drop your target sheet, or click to browse'}
          </div>
          <div className="text-[12px] text-[#64748B] mt-1">
            Supports Excel (<b>.xlsx</b>, <b>.xls</b>) and <b>.csv</b> files
          </div>
        </div>

        {/* Preview Summary Card before Applying */}
        {preview && (
          <div className="rounded-2xl border border-[#99E6E2] bg-[#F1FBF9] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#00A6A6]">
                  Preview Ready
                </div>
                <div className="text-[15px] font-bold text-[#0F172A] mt-0.5">{preview.fileName}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="h-[36px] px-4 rounded-xl bg-white border border-[#E2E8F0] text-[12px] font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyUpload}
                  className="h-[36px] px-4 rounded-xl bg-[#00A6A6] hover:bg-[#028B9B] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-sm"
                >
                  Apply Targets Live <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-white border border-[#DCEFED] px-3.5 py-2.5">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#00A6A6]" /> Counsellors
                </div>
                <div className="text-[18px] font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {preview.counsellorTargets ? preview.counsellorTargets.length : 0}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#DCEFED] px-3.5 py-2.5">
                <div className="text-[11px] text-[#64748B]">Adm Target</div>
                <div className="text-[18px] font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {previewAdmSum}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#DCEFED] px-3.5 py-2.5">
                <div className="text-[11px] text-[#64748B]">Fee Target</div>
                <div className="text-[18px] font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {previewFeeSum ? formatShortINR(previewFeeSum) : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-[#DCEFED] px-3.5 py-2.5">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#2B80D9]" /> Colleges
                </div>
                <div className="text-[18px] font-bold text-[#0F172A] tabular-nums mt-0.5">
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
                ? 'bg-[#E6F7F7] text-[#0B5A56] border border-[#CCF0EC]'
                : 'bg-[#FEECEB] text-[#B42318] border border-[#FBBFB9]'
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

      {/* Bottom 2-Column Clean Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Auto-Sync Settings */}
        <form onSubmit={handleSaveSync} className="lg:col-span-7 nexora-card p-6 space-y-4">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#0F172A] flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#2B80D9]" /> CRM Auto-Sync Settings
            </h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Choose your live CRM link and how often the dashboard refreshes automatically.
            </p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#334155] mb-1.5">
                Live Data Source Link
              </label>
              <input
                type="text"
                value={apiUrlDraft}
                onChange={(e) => setApiUrlDraft(e.target.value)}
                placeholder="/data.json or https://your-crm-api/leaderboard"
                className="w-full h-[40px] px-3.5 rounded-xl border border-[#CBD5E1] text-[13px] font-mono text-[#0F172A] focus:outline-none focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-[12px] font-semibold text-[#334155] mb-1.5">
                  Refresh Frequency
                </label>
                <Dropdown
                  value={intervalDraft}
                  onChange={setIntervalDraft}
                  options={INTERVAL_OPTIONS}
                  className="w-full"
                  buttonClassName="w-full h-[40px]"
                />
              </div>

              <button
                type="submit"
                className="h-[40px] px-5 rounded-xl bg-[#0A2239] hover:bg-[#0D4F63] text-white text-[13px] font-semibold transition-colors shadow-sm"
              >
                Save &amp; Sync Now
              </button>
            </div>

            {savedNotice && (
              <div className="text-[12px] font-semibold text-[#10B981] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Sync settings saved and refreshed!
              </div>
            )}
          </div>
        </form>

        {/* Active Adjustments */}
        <div className="lg:col-span-5 nexora-card p-6 space-y-4">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#0F172A]">Active Adjustments</h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Automatic overrides currently applied to incoming records.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EBF1] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Reassigned Admissions
              </div>
              {Object.entries(REASSIGNMENTS).map(([id, target]) => (
                <div key={id} className="flex items-center justify-between text-[12.5px] py-0.5">
                  <span className="font-mono text-[#475569]">{id}</span>
                  <span className="font-semibold text-[#00A6A6]">→ {target}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EBF1] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                Team Mappings
              </div>
              {Object.entries(TEAM_OVERRIDES).map(([name, team]) => (
                <div
                  key={name}
                  className="flex items-center justify-between text-[12.5px] py-0.5 capitalize"
                >
                  <span className="text-[#475569]">{name}</span>
                  <span className="font-semibold text-[#0B2D52]">→ Team {team}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
