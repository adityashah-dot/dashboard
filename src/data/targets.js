// Exact targets from Excel Sheet 1: "Counselor wise Target Dec"
// Totals: 25 counsellors | 174 admissions | ₹1,43,50,000 | W1=28 W2=34 W3=40 W4=37 W5=35
export const COUNSELLOR_TARGETS = [
    { name: 'Sanjay Verma', supervisor: 'Vartika', admTarget: 10, revTarget: 1000000, weekly: [2, 2, 2, 2, 2] },
    { name: 'Saurabh Ladhar', supervisor: 'Vartika', admTarget: 8, revTarget: 700000, weekly: [1, 2, 2, 2, 1] },
    { name: 'Prateek Chauhan', supervisor: 'Vartika', admTarget: 7, revTarget: 500000, weekly: [1, 1, 2, 2, 1] },
    { name: 'Prashant', supervisor: 'Vartika', admTarget: 8, revTarget: 600000, weekly: [1, 2, 2, 2, 1] },
    { name: 'Abhishek Kamat', supervisor: 'Vartika', admTarget: 6, revTarget: 500000, weekly: [1, 1, 2, 1, 1] },
    { name: 'Rohit kumar Jha', supervisor: 'Vartika', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
    { name: 'Shivam Dhawan', supervisor: 'Vartika', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
    { name: 'Varsha', supervisor: 'Vartika', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
    { name: 'Sakshi', supervisor: 'Vartika', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
    { name: 'Om Sharma', supervisor: 'Varun', admTarget: 9, revTarget: 700000, weekly: [2, 2, 1, 2, 2] },
    { name: 'Prerna', supervisor: 'Varun', admTarget: 9, revTarget: 700000, weekly: [2, 2, 1, 2, 2] },
    { name: 'Tanya Singh', supervisor: 'Varun', admTarget: 8, revTarget: 650000, weekly: [2, 1, 2, 1, 2] },
    { name: 'Divya Goyal', supervisor: 'Varun', admTarget: 8, revTarget: 600000, weekly: [2, 1, 2, 1, 2] },
    { name: 'Abhishek Sikarwar', supervisor: 'Varun', admTarget: 8, revTarget: 600000, weekly: [2, 1, 2, 1, 2] },
    { name: 'Jaikee Pal', supervisor: 'Varun', admTarget: 7, revTarget: 500000, weekly: [1, 1, 2, 2, 1] },
    { name: 'Karishma', supervisor: 'Varun', admTarget: 7, revTarget: 500000, weekly: [1, 1, 2, 2, 1] },
    { name: 'Saloni Chandel', supervisor: 'Varun', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
    { name: 'Abhishek Swami', supervisor: 'Sunil', admTarget: 10, revTarget: 800000, weekly: [2, 2, 2, 2, 2] },
    { name: 'Swati Kumari', supervisor: 'Sunil', admTarget: 10, revTarget: 800000, weekly: [2, 2, 2, 2, 2] },
    { name: 'Akshay Saxena', supervisor: 'Sunil', admTarget: 10, revTarget: 800000, weekly: [2, 2, 2, 2, 2] },
    { name: 'Vikas', supervisor: 'Sunil', admTarget: 9, revTarget: 720000, weekly: [1, 2, 2, 2, 2] },
    { name: 'Deepanshi', supervisor: 'Sunil', admTarget: 6, revTarget: 480000, weekly: [1, 1, 2, 1, 1] },
    { name: 'Amanpreet kaur', supervisor: 'Sunil', admTarget: 5, revTarget: 400000, weekly: [1, 1, 1, 1, 1] },
    { name: 'Ashish Sharma', supervisor: 'Sunil', admTarget: 5, revTarget: 400000, weekly: [1, 1, 1, 1, 1] },
    { name: 'Pooja bajpai', supervisor: 'Sunil', admTarget: 4, revTarget: 400000, weekly: [0, 1, 1, 1, 1] },
];
// Exact targets from Excel Sheet 2: "Collegewise"
// Totals: 1,300 Jan Drive | Till Nov 34 | Dec 230 | Jan 391 | Feb 385 | Mar 260
export const COLLEGE_TARGETS = [
    {
        name: 'Amity Online',
        aliases: ['amity university online', 'amity online', 'amity'],
        janDrive: 350, tillNov: 14, dec: 62, jan: 102, feb: 102, mar: 70, total: 350,
    },
    {
        name: 'Chandigarh University Online',
        aliases: ['chandigarh university online', 'chandigarh university', 'cu online'],
        janDrive: 250, tillNov: 3, dec: 44, jan: 77, feb: 76, mar: 50, total: 250,
    },
    {
        name: 'Shoolini Online',
        aliases: ['shoolini university online', 'shoolini online', 'shoolini'],
        janDrive: 150, tillNov: 1, dec: 27, jan: 46, feb: 46, mar: 30, total: 150,
    },
    {
        name: 'Bharti Vidhya Peeth Online',
        aliases: ['bharti vidhya peeth online', 'bharati vidyapeeth online', 'bharati vidyapeeth'],
        janDrive: 75, tillNov: 0, dec: 13, jan: 24, feb: 23, mar: 15, total: 75,
    },
    {
        name: 'Dy Patil Online',
        aliases: ['dy patil online', 'd y patil online', 'dr. d.y. patil'],
        janDrive: 75, tillNov: 0, dec: 13, jan: 24, feb: 23, mar: 15, total: 75,
    },
    {
        name: 'Uttaranchal Online',
        aliases: ['uttaranchal university online', 'uttaranchal online', 'uttaranchal'],
        janDrive: 150, tillNov: 9, dec: 27, jan: 42, feb: 42, mar: 30, total: 150,
    },
    {
        name: 'Manipal University Jaipur',
        aliases: ['manipal university jaipur', 'manipal university online', 'muj online'],
        janDrive: 50, tillNov: 2, dec: 9, jan: 15, feb: 14, mar: 10, total: 50,
    },
    {
        name: 'Sikkim Manipal',
        aliases: ['sikkim manipal university online', 'sikkim manipal', 'smu online'],
        janDrive: 25, tillNov: 4, dec: 4, jan: 6, feb: 6, mar: 5, total: 25,
    },
    {
        name: 'GLA University Online',
        aliases: ['gla university online', 'gla online', 'gla'],
        janDrive: 50, tillNov: 1, dec: 9, jan: 15, feb: 15, mar: 10, total: 50,
    },
    {
        name: 'VGU Online',
        aliases: ['vivekanand global university online', 'vgu online', 'vivekananda global'],
        janDrive: 75, tillNov: 0, dec: 13, jan: 24, feb: 23, mar: 15, total: 75,
    },
    {
        name: 'LPU Online',
        aliases: ['lpu online', 'lovely professional university online', 'lpu'],
        janDrive: 50, tillNov: 0, dec: 9, jan: 16, feb: 15, mar: 10, total: 50,
    },
];
// Explicit reassignment & team overrides from prototype index.html
export const REASSIGNMENTS = {
    'STD-E495AA7B': 'Abhishek Kamat',
};
export const TEAM_OVERRIDES = {
    'rahul kumar': 'Sunil',
};
// Live PostgreSQL query for online_lms (ready for backend API endpoint)
export const LIVE_LMS_SQL_QUERY = `WITH adm AS (
  SELECT
    student_id,
    course_id,
    MIN(created_at) AS adm_at,
    MAX(deposit_amount) AS fee
  FROM course_status_journeys
  WHERE course_status IN ('Admission', 'Enrolled')
    AND (course_status = 'Enrolled' OR COALESCE(fee_type, '') NOT IN ('partial paid', 'Partially Paid', 'Partial Done'))
  GROUP BY student_id, course_id
),
m AS (
  SELECT
    a.*,
    ROW_NUMBER() OVER (PARTITION BY a.student_id ORDER BY a.adm_at) AS rn
  FROM adm a
  WHERE a.adm_at >= date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata') - interval '5 hours 30 minutes'
)
SELECT
  m.student_id AS id,
  trim(c.counsellor_name) AS c,
  uc.university_name AS u,
  m.fee::float AS f,
  to_char(m.adm_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD"T"HH24:MI:SS') AS t,
  CASE
    WHEN s.source ILIKE '%dsa%' OR s.source ILIKE '%organic%' OR s.source ILIKE '%whatsapp%'
      OR s.source ILIKE '%facebook%' OR s.source ILIKE '%insta%' OR s.source ILIKE '%meta%' THEN 'Meta'
    WHEN s.source ILIKE '%google%' OR s.source ILIKE '%landing%' OR s.source ILIKE '%ivr%'
      OR s.source ILIKE '%ref%' THEN 'Google'
    ELSE 'Meta'
  END AS b
FROM m
JOIN students s ON s.student_id = m.student_id
LEFT JOIN counsellors c ON c.counsellor_id = s.assigned_counsellor_id
LEFT JOIN university_courses uc ON uc.course_id = m.course_id
WHERE m.rn = 1
ORDER BY m.adm_at DESC;`;
