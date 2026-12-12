import React, { useRef, useState } from 'react';
import {
  Database,
  Copy,
  Check,
  Shield,
  RefreshCw,
  Upload,
  FileSpreadsheet,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Link2,
} from 'lucide-react';
import { LIVE_LMS_SQL_QUERY, REASSIGNMENTS, TEAM_OVERRIDES } from '../data/targets';
import { downloadTargetTemplate, parseTargetWorkbook } from '../data/sheetParser';
import { Dropdown } from './Dropdown';

const INTERVAL_OPTIONS = [
  { value: 30000, label: 'Every 30 sec', sub: 'Near real-time CRM polling' },
  { value: 60000, label: 'Every 1 min', sub: 'High frequency updates' },
  { value: 300000, label: 'Every 5 min', sub: 'Recommended for TV displays' },
  { value: 600000, label: 'Every 10 min', sub: 'Low load polling' },
  { value: 0, label: 'Manual only', sub: 'Refresh via Sync Now button' },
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
  const [copied, setCopied] = useState(false);
  const [copiedApi, setCopiedApi] = useState(false);
  const [apiUrlDraft, setApiUrlDraft] = useState(dataSourceUrl);
  const [intervalDraft, setIntervalDraft] = useState(syncIntervalMs);
  const [uploadState, setUploadState] = useState(null); // { type: 'ok' | 'err', msg }
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);

  const handleCopySql = () => {
    navigator.clipboard.writeText(LIVE_LMS_SQL_QUERY);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const backendSnippet = `// Node/Express endpoint example: GET /api/leaderboard
app.get('/api/leaderboard', async (req, res) => {
  const { rows } = await pgPool.query(LIVE_LMS_SQL_QUERY);
  res.json({ updated: new Date().toISOString(), rows });
});

// Optional: POST /api/targets to save uploaded monthly/weekly Excel targets
app.post('/api/targets', async (req, res) => {
  // req.body = { counsellorTargets: [...], collegeTargets: [...] }
  await saveTargetsToDB(req.body);
  res.json({ ok: true });
});`;

  const handleCopyApi = () => {
    navigator.clipboard.writeText(backendSnippet);
    setCopiedApi(true);
    setTimeout(() => setCopiedApi(false), 2000);
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadState(null);
    setPreview(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseTargetWorkbook(buffer);
      if (!parsed.counsellorTargets && !parsed.collegeTargets) {
        setUploadState({
          type: 'err',
          msg: 'Could not detect Counselor or College columns. Download the template to match the exact headers.',
        });
        return;
      }
      setPreview({
        fileName: file.name,
        ...parsed,
      });
    } catch (err) {
      setUploadState({
        type: 'err',
        msg: 'Failed to read file. Upload a valid .xlsx, .xls, or .csv sheet.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleApplyUpload = () => {
    if (!preview) return;
    onUpdateTargets({
      counsellorTargets: preview.counsellorTargets,
      collegeTargets: preview.collegeTargets,
      fileName: preview.fileName,
    });
    setUploadState({
      type: 'ok',
      msg: `Applied ${preview.counsellorTargets ? preview.counsellorTargets.length + ' counsellors' : ''}${
        preview.counsellorTargets && preview.collegeTargets ? ' and ' : ''
      }${preview.collegeTargets ? preview.collegeTargets.length + ' colleges' : ''} from ${preview.fileName}.`,
    });
    setPreview(null);
  };

  const handleSaveSync = (e) => {
    e.preventDefault();
    onUpdateSyncConfig({ apiUrl: apiUrlDraft, intervalMs: intervalDraft });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
          Data Upload &amp; Live CRM Sync
        </h1>
        <p className="text-[13px] text-[#64748B] mt-0.5">
          Upload monthly/weekly target Excel sheets directly or connect real-time CRM API auto-sync
        </p>
      </div>

      {/* Top status cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="nexora-card p-4">
          <div className="flex items-center gap-2 text-[#00A6A6] text-[12px] font-semibold">
            <Database className="w-4 h-4" /> CRM Feed Source
          </div>
          <div className="text-[15px] font-bold text-[#0F172A] mt-1 font-mono truncate">
            {dataSourceUrl}
          </div>
          <div className="text-[11.5px] text-[#64748B] mt-1">
            {rowCount} admissions · last updated {new Date(updated).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="nexora-card p-4">
          <div className="flex items-center gap-2 text-[#2B80D9] text-[12px] font-semibold">
            <RefreshCw className="w-4 h-4" /> Real-Time Auto-Sync
          </div>
          <div className="text-[15px] font-bold text-[#0F172A] mt-1">
            {syncIntervalMs > 0
              ? `Every ${syncIntervalMs >= 60000 ? `${syncIntervalMs / 60000} min` : `${syncIntervalMs / 1000} sec`}`
              : 'Manual Only'}
          </div>
          <div className="text-[11.5px] text-[#64748B] mt-1 tabular-nums">
            {syncIntervalMs > 0 ? `Next sync in ${nextRefreshSec}s` : 'Click Sync Now to fetch'}
          </div>
        </div>

        <div className="nexora-card p-4">
          <div className="flex items-center gap-2 text-[#0B2D52] text-[12px] font-semibold">
            <Shield className="w-4 h-4" /> Active Target Sheet
          </div>
          <div className="text-[15px] font-bold text-[#0F172A] mt-1 truncate">
            {customTargetsMeta ? customTargetsMeta.fileName : 'Default Dec Sheet'}
          </div>
          <div className="text-[11.5px] text-[#64748B] mt-1">
            {activeCounsellorTargets.length} counsellors · {activeCollegeTargets.length} colleges
          </div>
        </div>
      </div>

      {/* SECTION 1: Target Sheet Upload (.xlsx / .xls / .csv) */}
      <div className="nexora-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A] flex items-center gap-2">
              <FileSpreadsheet className="w-4.5 h-4.5 w-[18px] h-[18px] text-[#00A6A6]" />
              Upload Monthly / Weekly Target Sheet
            </h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Upload your Excel (<code className="font-mono">.xlsx</code> /{' '}
              <code className="font-mono">.csv</code>) with{' '}
              <b>Counselor wise Target</b> and/or <b>Collegewise</b> sheets — targets update across
              the whole dashboard instantly.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadTargetTemplate(activeCounsellorTargets, activeCollegeTargets)}
              className="h-[36px] px-3 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Template
            </button>
            {customTargetsMeta && (
              <button
                type="button"
                onClick={() => {
                  onResetTargets();
                  setUploadState({ type: 'ok', msg: 'Restored default December target sheet.' });
                }}
                className="h-[36px] px-3 rounded-lg bg-[#FEECEB] text-[#B42318] hover:bg-[#FBD8D6] text-[12px] font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Default
              </button>
            )}
          </div>
        </div>

        {/* Upload Dropzone */}
        <div
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer rounded-xl border-2 border-dashed border-[#CBD5E1] hover:border-[#00A6A6] bg-[#F8FAFC] hover:bg-[#F1FBF9] transition-colors p-6 flex flex-col items-center justify-center text-center"
        >
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFilePick}
            className="hidden"
          />
          <div className="w-11 h-11 rounded-full bg-[#E6F7F7] text-[#00A6A6] flex items-center justify-center mb-2.5">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-[13.5px] font-semibold text-[#0F172A]">
            Click to upload target sheet (.xlsx, .xls, .csv)
          </div>
          <div className="text-[11.5px] text-[#64748B] mt-1">
            Auto-detects <code className="font-mono">Counselor Name / Supervisor / Admn Target / Rev Target / W1–W5</code> and <code className="font-mono">College / Dec / Jan–Mar</code>
          </div>
        </div>

        {/* Preview before apply */}
        {preview && (
          <div className="rounded-xl border border-[#CCF0EC] bg-[#F1FBF9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[12.5px] text-[#0B5A56]">
              <div className="font-bold">Ready to apply: {preview.fileName}</div>
              <div className="mt-0.5 text-[#334155]">
                Sheets found: <b>{preview.sheetNames.join(', ')}</b> ·{' '}
                {preview.counsellorTargets ? `${preview.counsellorTargets.length} counsellors` : '0 counsellors'} ·{' '}
                {preview.collegeTargets ? `${preview.collegeTargets.length} colleges` : '0 colleges'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[12px] font-semibold text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyUpload}
                className="px-4 py-1.5 rounded-lg bg-[#00A6A6] hover:bg-[#028B9B] text-white text-[12px] font-semibold"
              >
                Apply Targets Live
              </button>
            </div>
          </div>
        )}

        {uploadState && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-[12.5px] flex items-center gap-2 ${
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

      {/* SECTION 2: Live CRM API Auto-Sync Configuration */}
      <form onSubmit={handleSaveSync} className="nexora-card p-5 space-y-4">
        <div>
          <h2 className="text-[15px] font-bold text-[#0F172A] flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#2B80D9]" /> Real-Time CRM API Auto-Sync
          </h2>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Point this dashboard directly at your backend CRM endpoint for live admission counts (default uses <code className="font-mono">/data.json</code>).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
              API Endpoint URL
            </label>
            <input
              type="text"
              value={apiUrlDraft}
              onChange={(e) => setApiUrlDraft(e.target.value)}
              placeholder="/data.json or https://api.degreefyd.com/leaderboard"
              className="w-full h-[38px] px-3 rounded-xl border border-[#CBD5E1] text-[12.5px] font-mono text-[#0F172A] focus:outline-none focus:border-[#00A6A6] focus:ring-2 focus:ring-[#00A6A6]/15"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11.5px] font-semibold text-[#475569] mb-1">
              Auto-Sync Interval
            </label>
            <Dropdown
              value={intervalDraft}
              onChange={setIntervalDraft}
              options={INTERVAL_OPTIONS}
              className="w-full"
              buttonClassName="w-full"
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            <button
              type="submit"
              className="flex-1 h-[38px] rounded-xl bg-[#0A2239] hover:bg-[#0D4F63] text-white text-[12.5px] font-semibold transition-colors"
            >
              Save &amp; Sync
            </button>
            <button
              type="button"
              onClick={onRefresh}
              title="Sync Now"
              className="h-[38px] px-3 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] flex items-center justify-center"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#00A6A6]' : ''}`} />
            </button>
          </div>
        </div>
      </form>

      {/* Overrides */}
      <div className="nexora-card p-5">
        <h2 className="text-[15px] font-bold text-[#0F172A] mb-3">Active Data Overrides</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EBF1] p-4">
            <div className="font-semibold text-[#0F172A] mb-2">Student Reassignments</div>
            {Object.entries(REASSIGNMENTS).map(([id, target]) => (
              <div key={id} className="flex justify-between py-1">
                <code className="font-mono text-[12px] text-[#64748B]">{id}</code>
                <span className="font-semibold text-[#00A6A6]">→ {target}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EBF1] p-4">
            <div className="font-semibold text-[#0F172A] mb-2">Team Mappings (No Target)</div>
            {Object.entries(TEAM_OVERRIDES).map(([name, team]) => (
              <div key={name} className="flex justify-between py-1 capitalize">
                <span className="text-[#475569]">{name}</span>
                <span className="font-semibold text-[#0B2D52]">→ Team {team}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SQL + Backend API snippets */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                PostgreSQL Query (<code className="font-mono text-[12.5px]">online_lms</code>)
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Returns JSON shape (`id`, `c`, `u`, `f`, `t`, `b`)
              </p>
            </div>
            <button
              onClick={handleCopySql}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2239] text-white text-[11.5px] font-semibold hover:bg-[#0D4F63]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy SQL'}
            </button>
          </div>
          <pre className="rounded-xl bg-[#0A2239] text-[#E2E8F0] p-4 text-[11.5px] leading-relaxed overflow-x-auto font-mono max-h-[280px]">
            {LIVE_LMS_SQL_QUERY}
          </pre>
        </div>

        <div className="nexora-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F172A]">Backend Auto-Sync Snippet</h2>
              <p className="text-[11px] text-[#64748B]">
                Plug into Express/Node to serve live CRM &amp; sheet targets
              </p>
            </div>
            <button
              onClick={handleCopyApi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2239] text-white text-[11.5px] font-semibold hover:bg-[#0D4F63]"
            >
              {copiedApi ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedApi ? 'Copied' : 'Copy JS'}
            </button>
          </div>
          <pre className="rounded-xl bg-[#0A2239] text-[#E2E8F0] p-4 text-[11.5px] leading-relaxed overflow-x-auto font-mono max-h-[280px]">
            {backendSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
