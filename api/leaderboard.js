import { readOnlyQuery } from './_db.js';

const CRM_DB = process.env.CRM_DB_NAME || 'degreefyd_crm';

const CRM_ADMISSIONS_SQL = `
  SELECT
    s.id AS id,
    COALESCE(NULLIF(trim(s.name), ''), s.id) AS "studentName",
    trim(s.assigned_sales_team_counsellor) AS c,
    COALESCE(NULLIF(trim(s.university), ''), 'Unknown University') AS u,
    COALESCE(sf.total_variable, 0)::float AS f,
    COALESCE(s.deposit_amount, 0)::float AS deposit,
    COALESCE(sf.fee_type, s.fee_type, '—') AS "feeType",
    COALESCE(sf.payment_mode, s.payment_mode, '—') AS "paymentMode",
    COALESCE(sf.subvention_deducted, 0)::float AS "subventionDeducted",
    COALESCE(sf.tds_deducted, 0)::float AS "tdsDeducted",
    COALESCE(sf.current_status, '—') AS "financeStatus",
    COALESCE(s.is_clashed, false) AS "isClashed",
    COALESCE(s.lms_credentials_shared, false) AS "lmsShared",
    COALESCE(s.classes_started, false) AS "classesStarted",
    to_char(
      COALESCE(s.admission_taken_date, s.created_at) AT TIME ZONE 'Asia/Kolkata',
      'YYYY-MM-DD"T"HH24:MI:SS'
    ) AS t,
    CASE
      WHEN s.source ILIKE '%dsa%' OR s.source ILIKE '%organic%' OR s.source ILIKE '%whatsapp%'
        OR s.source ILIKE '%facebook%' OR s.source ILIKE '%insta%' OR s.source ILIKE '%meta%' THEN 'Meta'
      WHEN s.source ILIKE '%google%' OR s.source ILIKE '%landing%' OR s.source ILIKE '%ivr%'
        OR s.source ILIKE '%ref%' THEN 'Google'
      ELSE 'Meta'
    END AS b
  FROM public.students s
  JOIN public.student_finances sf
    ON sf.student_id = s.id
  WHERE s.admission_mode = 'Online'
    AND s.assigned_sales_team_counsellor IS NOT NULL
    AND trim(s.assigned_sales_team_counsellor) <> ''
    AND COALESCE(s.admission_taken_date, s.created_at) >= (
      date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata'
    )
  ORDER BY COALESCE(s.admission_taken_date, s.created_at) DESC
`;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rows = await readOnlyQuery(CRM_ADMISSIONS_SQL, [], CRM_DB);
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      updated: new Date().toISOString(),
      source: CRM_DB,
      rows,
    });
  } catch (err) {
    console.error('[api/leaderboard]', err.message);
    return res.status(500).json({ error: 'Failed to fetch live CRM admissions' });
  }
}
