import { getCurrentISTMonth, readOnlyQuery } from './_db.js';
import { COLLEGE_TARGETS, COUNSELLOR_TARGETS } from '../src/data/targets.js';
import { normText } from '../src/data/incentive.js';

const COUNSELLOR_TARGETS_SQL = `
  SELECT
    trim(counsellor_name) AS name,
    trim(team_leader) AS supervisor,
    week_number,
    COALESCE(adm_target, 0)::float AS adm_target,
    COALESCE(fee_amount_target, 0)::float AS fee_target
  FROM public.targets
  WHERE month = $1
    AND counsellor_name IS NOT NULL
    AND team_leader IS NOT NULL
  ORDER BY team_leader, counsellor_name, week_number
`;

const COLLEGE_TARGETS_SQL = `
  SELECT
    trim(college_name) AS name,
    week_number,
    COALESCE(adm_target, 0)::float AS adm_target
  FROM public.college_targets
  WHERE month = $1
    AND college_name IS NOT NULL
  ORDER BY college_name, week_number
`;

function buildCounsellorList(rows) {
  const byKey = new Map();
  const revFallback = new Map(COUNSELLOR_TARGETS.map((c) => [normText(c.name), c.revTarget]));

  for (const r of rows) {
    const key = normText(r.name);
    if (!byKey.has(key)) {
      byKey.set(key, {
        name: r.name,
        supervisor: r.supervisor,
        admTarget: 0,
        revTarget: 0,
        weekly: [0, 0, 0, 0, 0],
      });
    }
    const entry = byKey.get(key);
    const adm = Math.round(r.adm_target || 0);
    entry.admTarget += adm;
    entry.revTarget += Math.round(r.fee_target || 0);
    if (r.week_number >= 1 && r.week_number <= 5) {
      entry.weekly[r.week_number - 1] += adm;
    }
  }

  return Array.from(byKey.values())
    .filter((c) => c.admTarget > 0)
    .map((c) => ({
      ...c,
      revTarget: c.revTarget > 0 ? c.revTarget : revFallback.get(normText(c.name)) || 0,
    }));
}

function buildCollegeList(rows) {
  const byKey = new Map();
  const baseByAlias = new Map();
  for (const c of COLLEGE_TARGETS) {
    baseByAlias.set(normText(c.name), c);
    for (const a of c.aliases) baseByAlias.set(normText(a), c);
  }

  for (const r of rows) {
    const key = normText(r.name);
    if (!byKey.has(key)) {
      const base = baseByAlias.get(key);
      byKey.set(key, {
        name: base ? base.name : r.name,
        aliases: base ? base.aliases : [key],
        janDrive: base ? base.janDrive : 0,
        tillNov: base ? base.tillNov : 0,
        dec: 0,
        jan: base ? base.jan : 0,
        feb: base ? base.feb : 0,
        mar: base ? base.mar : 0,
        total: base ? base.total : 0,
      });
    }
    byKey.get(key).dec += Math.round(r.adm_target || 0);
  }

  return Array.from(byKey.values()).filter((c) => c.dec > 0 || c.total > 0);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const month = typeof req.query?.month === 'string' && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : getCurrentISTMonth();

    const [cRows, colRows] = await Promise.all([
      readOnlyQuery(COUNSELLOR_TARGETS_SQL, [month]),
      readOnlyQuery(COLLEGE_TARGETS_SQL, [month]),
    ]);

    const counsellorTargets = buildCounsellorList(cRows);
    const collegeTargets = buildCollegeList(colRows);

    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    return res.status(200).json({
      month,
      counsellorTargets: counsellorTargets.length ? counsellorTargets : COUNSELLOR_TARGETS,
      collegeTargets: collegeTargets.length ? collegeTargets : COLLEGE_TARGETS,
    });
  } catch (err) {
    console.error('[api/targets]', err.message);
    return res.status(500).json({ error: 'Failed to fetch live targets' });
  }
}
