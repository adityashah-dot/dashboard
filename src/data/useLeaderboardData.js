import { useCallback, useEffect, useMemo, useState } from 'react';
import { COLLEGE_TARGETS, COUNSELLOR_TARGETS, REASSIGNMENTS, TEAM_OVERRIDES } from './targets';
import { calculateIncentive, formatShortINR, getInitials, LEVEL_META, MIN_ADMISSIONS_FOR_INCENTIVE, normText } from './incentive';

const DEFAULT_REFRESH_MS = 60 * 1000; // 1 minute real-time polling
const DEFAULT_DATA_URL = import.meta.env.VITE_LEADERBOARD_API_URL || '/api/leaderboard';
const FALLBACK_DATA_URL = '/data.json';
const TARGETS_API_URL = '/api/targets';

const TARGETS_KEY = 'degreefyd_custom_targets_v1';
const SYNC_CFG_KEY = 'degreefyd_sync_cfg_v1';

function readStoredTargets() {
  try {
    const raw = localStorage.getItem(TARGETS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && (Array.isArray(parsed.counsellorTargets) || Array.isArray(parsed.collegeTargets))
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function readStoredSyncCfg() {
  try {
    const raw = localStorage.getItem(SYNC_CFG_KEY);
    if (!raw) return { apiUrl: DEFAULT_DATA_URL, intervalMs: DEFAULT_REFRESH_MS };
    const parsed = JSON.parse(raw);
    return {
      apiUrl: parsed.apiUrl || DEFAULT_DATA_URL,
      intervalMs: typeof parsed.intervalMs === 'number' ? parsed.intervalMs : DEFAULT_REFRESH_MS,
    };
  } catch {
    return { apiUrl: DEFAULT_DATA_URL, intervalMs: DEFAULT_REFRESH_MS };
  }
}

function dayKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function matchCounsellorIndex(name, targetList) {
  const n = normText(name);
  if (!n) return -1;
  const exact = targetList.findIndex((t) => normText(t.name) === n);
  if (exact >= 0) return exact;
  return targetList.findIndex(
    (t) => n.startsWith(normText(t.name) + ' ') || normText(t.name).startsWith(n + ' ')
  );
}

function matchCollegeIndex(uniName, collegeList) {
  const n = normText(uniName);
  if (!n) return -1;
  return collegeList.findIndex(
    (c) =>
      normText(c.name) === n ||
      (c.aliases || []).some((alias) => n.includes(alias) || alias.includes(n))
  );
}

function computeStreak(days, referenceDate) {
  let streak = 0;
  const d = new Date(referenceDate);
  d.setHours(0, 0, 0, 0);
  if (!days.has(dayKey(d))) {
    d.setDate(d.getDate() - 1);
  }
  while (days.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function computeDashboard(payload, activeCounsellorTargets, activeCollegeTargets) {
  const rows = [...(payload.rows || [])]
    .map((r) => (REASSIGNMENTS[r.id] ? { ...r, c: REASSIGNMENTS[r.id] } : r))
    .sort((a, b) => (a.t < b.t ? 1 : -1));

  const refDate = payload.updated ? new Date(payload.updated) : new Date();
  const currentDay = refDate.getDate();
  const daysInMonth = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0).getDate();
  const currentWeekIndex = Math.min(4, Math.floor((currentDay - 1) / 7));

  const working = activeCounsellorTargets.map((t) => ({
    name: t.name,
    supervisor: t.supervisor,
    admTarget: t.admTarget,
    revTarget: t.revTarget,
    weeklyTargets: t.weekly,
    weekTarget: t.weekly[currentWeekIndex] || 0,
    admissions: 0,
    googleAdm: 0,
    metaAdm: 0,
    googleDeposit: 0,
    metaDeposit: 0,
    googleNetFee: 0,
    metaNetFee: 0,
    weekAdm: 0,
    days: new Set(),
    dailyCounts: Array(currentDay).fill(0),
  }));

  const dailyTotals = Array.from({ length: currentDay }, (_, i) => ({
    day: i + 1,
    label: `${i + 1}`,
    count: 0,
    fee: 0,
  }));

  const weeklyAchieved = [0, 0, 0, 0, 0];
  const weeklyTargetsSum = [0, 0, 0, 0, 0];
  for (const t of activeCounsellorTargets) {
    (t.weekly || []).forEach((v, idx) => {
      if (idx < 5) weeklyTargetsSum[idx] += v;
    });
  }

  const collegeAgg = activeCollegeTargets.map((c) => ({
    name: c.name,
    janDrive: c.janDrive,
    tillNov: c.tillNov,
    decTarget: c.dec,
    decAchieved: 0,
    decFee: 0,
    jan: c.jan,
    feb: c.feb,
    mar: c.mar,
    totalTarget: c.total,
  }));

  let totalGoogleAdm = 0;
  let totalMetaAdm = 0;
  let totalGoogleFee = 0;
  let totalMetaFee = 0;

  for (const r of rows) {
    let idx = matchCounsellorIndex(r.c, activeCounsellorTargets);
    if (idx < 0) {
      const cleanName = String(r.c || 'Unassigned').trim();
      idx = working.findIndex((p) => normText(p.name) === normText(cleanName));
      if (idx < 0) {
        working.push({
          name: cleanName,
          supervisor: TEAM_OVERRIDES[normText(cleanName)] || 'No target',
          admTarget: 0,
          revTarget: 0,
          weeklyTargets: [0, 0, 0, 0, 0],
          weekTarget: 0,
          admissions: 0,
          googleAdm: 0,
          metaAdm: 0,
          googleDeposit: 0,
          metaDeposit: 0,
          googleNetFee: 0,
          metaNetFee: 0,
          weekAdm: 0,
          days: new Set(),
          dailyCounts: Array(currentDay).fill(0),
        });
        idx = working.length - 1;
      }
    }

    const p = working[idx];
    const netFee = Number(r.f) || 0; // student_finances.total_variable (final amount after all deductions)
    const deposit = r.deposit !== undefined ? Number(r.deposit) || 0 : netFee; // students.deposit_amount
    const d = new Date(r.t);
    const isGoogle = r.b === 'Google';

    p.admissions++;
    if (isGoogle) {
      p.googleAdm++;
      p.googleDeposit += deposit;
      p.googleNetFee += netFee;
      totalGoogleAdm++;
      totalGoogleFee += deposit;
    } else {
      p.metaAdm++;
      p.metaDeposit += deposit;
      p.metaNetFee += netFee;
      totalMetaAdm++;
      totalMetaFee += deposit;
    }

    p.days.add(dayKey(d));
    if (d.getMonth() === refDate.getMonth() && d.getFullYear() === refDate.getFullYear()) {
      const dNum = d.getDate();
      if (dNum >= 1 && dNum <= currentDay) {
        p.dailyCounts[dNum - 1]++;
        dailyTotals[dNum - 1].count++;
        dailyTotals[dNum - 1].fee += deposit;
      }
      const wk = Math.min(4, Math.floor((dNum - 1) / 7));
      weeklyAchieved[wk]++;
      if (wk === currentWeekIndex) {
        p.weekAdm++;
      }
    }

    const colIdx = matchCollegeIndex(r.u, activeCollegeTargets);
    if (colIdx >= 0) {
      collegeAgg[colIdx].decAchieved++;
      collegeAgg[colIdx].decFee += deposit;
    }
  }

  const counsellors = working.map((p) => {
    const calc = calculateIncentive(p.admissions, p.googleNetFee, p.metaNetFee);
    const totalDeposit = p.googleDeposit + p.metaDeposit;
    const admPct = p.admTarget ? Math.round((p.admissions / p.admTarget) * 100) : 0;
    const revPct = p.revTarget ? Math.round((totalDeposit / p.revTarget) * 100) : 0;
    const weekPct = p.weekTarget ? Math.round((p.weekAdm / p.weekTarget) * 100) : 0;
    const levelIndex =
      p.admTarget && p.admissions >= p.admTarget
        ? 4
        : p.admissions >= 7
        ? 3
        : p.admissions >= 4
        ? 2
        : p.admissions >= 1
        ? 1
        : 0;

    let nudge = 'No target set';
    let nudgePriority = Infinity;
    let gapValue = Infinity;

    if (p.admTarget > 0) {
      if (p.admissions < MIN_ADMISSIONS_FOR_INCENTIVE) {
        const need = MIN_ADMISSIONS_FOR_INCENTIVE - p.admissions;
        nudge = `${need} adm to unlock`;
        nudgePriority = need * 1000000;
        gapValue = need;
      } else if (calc.nextSlab) {
        nudge = `${formatShortINR(calc.neededFeeForNext)} to ${calc.nextSlab.label}`;
        nudgePriority = calc.neededFeeForNext;
        gapValue = calc.neededFeeForNext;
      } else {
        nudge = 'Top slab unlocked';
        nudgePriority = Infinity;
      }
    }

    return {
      name: p.name,
      initials: getInitials(p.name),
      supervisor: p.supervisor,
      admTarget: p.admTarget,
      revTarget: p.revTarget,
      weekTarget: p.weekTarget,
      weeklyTargets: p.weeklyTargets,
      admissions: p.admissions,
      googleAdm: p.googleAdm,
      metaAdm: p.metaAdm,
      googleFee: p.googleNetFee,
      metaFee: p.metaNetFee,
      totalFee: totalDeposit,
      netFee: calc.totalFee,
      weekAdm: p.weekAdm,
      admPct,
      revPct,
      weekPct,
      slab: calc.slab,
      nextSlab: calc.nextSlab,
      eligible: calc.eligible,
      incentive: calc.totalIncentive,
      levelIndex,
      levelName: LEVEL_META[levelIndex].name,
      streak: computeStreak(p.days, refDate),
      dailyCounts: p.dailyCounts,
      nudge,
      nudgePriority,
      gapValue,
    };
  });

  const rankedCounsellors = [...counsellors]
    .filter((c) => c.admTarget > 0)
    .sort((a, b) => b.admPct - a.admPct || b.totalFee - a.totalFee || b.admissions - a.admissions);

  const totalAdmTarget = activeCounsellorTargets.reduce((s, c) => s + c.admTarget, 0);
  const totalRevTarget = activeCounsellorTargets.reduce((s, c) => s + c.revTarget, 0);
  const totalAdmissions = rows.length;
  const totalFee = totalGoogleFee + totalMetaFee;
  const totalIncentive = counsellors.reduce((s, c) => s + c.incentive, 0);
  const eligibleCount = counsellors.filter((c) => c.eligible && c.admTarget > 0).length;

  // Dynamic team list from active targets (percentage ONLY exposed for UI display)
  const teamNames = Array.from(new Set(activeCounsellorTargets.map((t) => t.supervisor))).filter(
    Boolean
  );
  const teamBattle = teamNames
    .map((team) => {
      const members = counsellors.filter((c) => c.supervisor === team);
      const adm = members.reduce((s, c) => s + c.admissions, 0);
      const tAdm = members.reduce((s, c) => s + c.admTarget, 0);
      const rev = members.reduce((s, c) => s + c.totalFee, 0);
      const tRev = members.reduce((s, c) => s + c.revTarget, 0);
      return {
        team,
        admPct: tAdm ? Math.round((adm / tAdm) * 100) : 0,
        revPct: tRev ? Math.round((rev / tRev) * 100) : 0,
        memberCount: members.filter((m) => m.admTarget > 0).length,
        eligibleCount: members.filter((m) => m.eligible && m.admTarget > 0).length,
      };
    })
    .sort((a, b) => b.admPct - a.admPct || b.revPct - a.revPct);

  const slabChase = [...counsellors]
    .filter((c) => c.admTarget > 0 && c.admissions > 0 && c.nudgePriority < Infinity)
    .sort((a, b) => a.nudgePriority - b.nudgePriority)
    .slice(0, 7);

  const collegeProgress = collegeAgg
    .map((c) => ({
      ...c,
      decPct: c.decTarget ? Math.round((c.decAchieved / c.decTarget) * 100) : 0,
    }))
    .sort((a, b) => b.decPct - a.decPct || b.decAchieved - a.decAchieved);

  const weeklyTotals = weeklyTargetsSum.map((target, idx) => ({
    week: `W${idx + 1}`,
    achieved: weeklyAchieved[idx],
    target,
  }));

  return {
    updated: payload.updated,
    referenceDate: refDate,
    currentDay,
    daysInMonth,
    currentWeekIndex,
    totalAdmTarget,
    totalRevTarget,
    totalAdmissions,
    totalFee,
    totalGoogleAdm,
    totalMetaAdm,
    totalGoogleFee,
    totalMetaFee,
    totalIncentive,
    eligibleCount,
    counsellors,
    rankedCounsellors,
    leader: rankedCounsellors[0] || counsellors[0],
    teamBattle,
    slabChase,
    collegeProgress,
    dailyTotals,
    weeklyTotals,
    rawRows: rows,
  };
}

export function useLeaderboardData() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [customTargets, setCustomTargets] = useState(readStoredTargets);
  const [liveTargets, setLiveTargets] = useState(null);
  const [syncCfg, setSyncCfg] = useState(readStoredSyncCfg);
  const [nextRefreshSec, setNextRefreshSec] = useState(
    Math.round((syncCfg.intervalMs || DEFAULT_REFRESH_MS) / 1000)
  );

  const activeCounsellorTargets =
    customTargets?.counsellorTargets || liveTargets?.counsellorTargets || COUNSELLOR_TARGETS;
  const activeCollegeTargets =
    customTargets?.collegeTargets || liveTargets?.collegeTargets || COLLEGE_TARGETS;

  const fetchJsonWithFallback = async (url, fallbackUrl) => {
    const sep = url.includes('?') ? '&' : '?';
    try {
      const res = await fetch(`${url}${sep}_t=${Date.now()}`, { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`HTTP ${res.status}`);
      }
      return { json: await res.json(), usedUrl: url };
    } catch (err) {
      if (!fallbackUrl || fallbackUrl === url) throw err;
      const fSep = fallbackUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${fallbackUrl}${fSep}_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { json: await res.json(), usedUrl: fallbackUrl };
    }
  };

  const fetchData = useCallback(
    async (isManual = false, overrideUrl = null) => {
      const targetUrl = overrideUrl || syncCfg.apiUrl || DEFAULT_DATA_URL;
      if (isManual) setRefreshing(true);
      try {
        const [{ json }] = await Promise.all([
          fetchJsonWithFallback(targetUrl, FALLBACK_DATA_URL),
          fetch(TARGETS_API_URL, { cache: 'no-store' })
            .then(async (r) => {
              const ct = r.headers.get('content-type') || '';
              if (r.ok && ct.includes('application/json')) {
                const tJson = await r.json();
                if (Array.isArray(tJson.counsellorTargets)) setLiveTargets(tJson);
              }
            })
            .catch(() => {}),
        ]);
        setPayload(json);
        setError(null);
        setNextRefreshSec(syncCfg.intervalMs > 0 ? Math.round(syncCfg.intervalMs / 1000) : 0);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load leaderboard data');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [syncCfg.apiUrl, syncCfg.intervalMs]
  );

  useEffect(() => {
    fetchData(false);
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchData(false);
    };
    document.addEventListener('visibilitychange', onVisible);

    if (!syncCfg.intervalMs || syncCfg.intervalMs <= 0) {
      setNextRefreshSec(0);
      return () => document.removeEventListener('visibilitychange', onVisible);
    }
    const poll = setInterval(() => fetchData(false), syncCfg.intervalMs);
    const tick = setInterval(
      () =>
        setNextRefreshSec((s) =>
          s > 0 ? s - 1 : Math.round(syncCfg.intervalMs / 1000)
        ),
      1000
    );
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(poll);
      clearInterval(tick);
    };
  }, [fetchData, syncCfg.intervalMs]);

  const updateTargets = useCallback(({ counsellorTargets, collegeTargets, fileName }) => {
    setCustomTargets((prev) => {
      const next = {
        counsellorTargets: counsellorTargets || prev?.counsellorTargets || COUNSELLOR_TARGETS,
        collegeTargets: collegeTargets || prev?.collegeTargets || COLLEGE_TARGETS,
        fileName: fileName || 'Uploaded Sheet',
        uploadedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(TARGETS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const resetTargets = useCallback(() => {
    setCustomTargets(null);
    try {
      localStorage.removeItem(TARGETS_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateSyncConfig = useCallback(
    (nextCfg) => {
      const merged = {
        apiUrl: (nextCfg.apiUrl || DEFAULT_DATA_URL).trim(),
        intervalMs: typeof nextCfg.intervalMs === 'number' ? nextCfg.intervalMs : DEFAULT_REFRESH_MS,
      };
      setSyncCfg(merged);
      try {
        localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(merged));
      } catch {
        // ignore storage errors
      }
      fetchData(true, merged.apiUrl);
    },
    [fetchData]
  );

  const data = useMemo(
    () =>
      payload
        ? computeDashboard(payload, activeCounsellorTargets, activeCollegeTargets)
        : null,
    [payload, activeCounsellorTargets, activeCollegeTargets]
  );

  return {
    data,
    loading,
    error,
    refreshing,
    nextRefreshSec,
    refresh: () => fetchData(true),
    dataSourceUrl: syncCfg.apiUrl,
    syncIntervalMs: syncCfg.intervalMs,
    updateSyncConfig,
    customTargetsMeta: customTargets
      ? {
          fileName: customTargets.fileName,
          uploadedAt: customTargets.uploadedAt,
          counsellorCount: activeCounsellorTargets.length,
          collegeCount: activeCollegeTargets.length,
        }
      : null,
    activeCounsellorTargets,
    activeCollegeTargets,
    updateTargets,
    resetTargets,
  };
}
