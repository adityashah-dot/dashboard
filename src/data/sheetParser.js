import * as XLSX from 'xlsx';
import { normText } from './incentive';

function toNumber(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val || '').replace(/[₹,\s]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Parses an uploaded Excel (.xlsx / .xls) or CSV workbook matching the
 * monthly/weekly DegreeFyd target sheets:
 *  - Sheet 1 ("Counselor wise Target..." / contains Counselor Name + Supervisor)
 *  - Sheet 2 ("Collegewise" / contains College + Dec)
 */
export function parseTargetWorkbook(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  let counsellorTargets = null;
  let collegeTargets = null;
  const sheetNames = wb.SheetNames || [];

  for (const name of sheetNames) {
    const ws = wb.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    if (!rows.length) continue;

    // Find header row in first 5 lines
    let headerIdx = -1;
    let header = [];
    for (let i = 0; i < Math.min(5, rows.length); i++) {
      const lower = rows[i].map((c) => normText(c));
      if (lower.some((c) => c.includes('counselor') || c.includes('counsellor'))) {
        headerIdx = i;
        header = lower;
        break;
      }
      if (lower.some((c) => c === 'college' || c.includes('university'))) {
        headerIdx = i;
        header = lower;
        break;
      }
    }
    if (headerIdx < 0) continue;

    const findCol = (...keywords) =>
      header.findIndex((h) => keywords.some((k) => h.includes(k)));

    // Counsellor sheet
    const cNameCol = findCol('counselor', 'counsellor');
    const supCol = findCol('supervisor', 'team', 'manager');
    if (cNameCol >= 0 && supCol >= 0) {
      const admCol = findCol('admn target', 'adm target', 'admission');
      const revCol = findCol('rev target', 'fee target', 'revenue');
      const wCols = ['w1', 'w2', 'w3', 'w4', 'w5'].map((wk) =>
        header.findIndex((h) => h === wk || h.startsWith(wk + ' '))
      );

      const parsed = [];
      for (let r = headerIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        const rawName = String(row[cNameCol] || '').trim();
        if (!rawName || normText(rawName) === 'total' || normText(rawName) === '-') continue;
        const sup = String(row[supCol] || '').trim();
        if (!sup || sup === '-') continue;

        const admTarget = admCol >= 0 ? Math.round(toNumber(row[admCol])) : 0;
        const revTarget = revCol >= 0 ? Math.round(toNumber(row[revCol])) : 0;
        const weekly = wCols.map((idx) => (idx >= 0 ? Math.round(toNumber(row[idx])) : 0));

        parsed.push({
          name: rawName,
          supervisor: sup,
          admTarget,
          revTarget,
          weekly: [weekly[0] || 0, weekly[1] || 0, weekly[2] || 0, weekly[3] || 0, weekly[4] || 0],
        });
      }
      if (parsed.length > 0) counsellorTargets = parsed;
      continue;
    }

    // Collegewise sheet
    const colCol = findCol('college', 'university');
    if (colCol >= 0) {
      const janDriveCol = findCol('admission jan drive', 'jan drive', 'drive');
      const tillNovCol = findCol('till nov', 'nov');
      const decCol = findCol('dec');
      const janCol = header.findIndex((h) => h === 'jan');
      const febCol = findCol('feb');
      const marCol = findCol('mar');
      const totCol = findCol('total');

      const parsed = [];
      for (let r = headerIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        const rawName = String(row[colCol] || '').trim();
        if (!rawName || normText(rawName) === 'total') continue;
        const decVal = decCol >= 0 ? Math.round(toNumber(row[decCol])) : 0;
        const totalVal = totCol >= 0 ? Math.round(toNumber(row[totCol])) : 0;
        const shortAlias = rawName.toLowerCase().replace(/\s+online\s*$/i, '').trim();

        parsed.push({
          name: rawName,
          aliases: [rawName.toLowerCase(), shortAlias].filter(Boolean),
          janDrive: janDriveCol >= 0 ? Math.round(toNumber(row[janDriveCol])) : totalVal,
          tillNov: tillNovCol >= 0 ? Math.round(toNumber(row[tillNovCol])) : 0,
          dec: decVal,
          jan: janCol >= 0 ? Math.round(toNumber(row[janCol])) : 0,
          feb: febCol >= 0 ? Math.round(toNumber(row[febCol])) : 0,
          mar: marCol >= 0 ? Math.round(toNumber(row[marCol])) : 0,
          total: totalVal || (janDriveCol >= 0 ? Math.round(toNumber(row[janDriveCol])) : decVal),
        });
      }
      if (parsed.length > 0) collegeTargets = parsed;
    }
  }

  return {
    sheetNames,
    counsellorTargets,
    collegeTargets,
  };
}

export function downloadTargetTemplate(counsellorTargets, collegeTargets) {
  const wb = XLSX.utils.book_new();

  const cSheetRows = [
    ['Counselor Name', 'Supervisor', 'Admn Target MTD', 'Rev Target MTD', 'W1', 'W2', 'W3', 'W4', 'W5'],
    ...counsellorTargets.map((c) => [
      c.name,
      c.supervisor,
      c.admTarget,
      c.revTarget,
      c.weekly[0] || 0,
      c.weekly[1] || 0,
      c.weekly[2] || 0,
      c.weekly[3] || 0,
      c.weekly[4] || 0,
    ]),
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(cSheetRows);
  XLSX.utils.book_append_sheet(wb, ws1, 'Counselor wise Target Dec');

  const colRows = [
    ['College', 'Admission Jan Drive', 'Till Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Total'],
    ...collegeTargets.map((col) => [
      col.name,
      col.janDrive,
      col.tillNov,
      col.dec,
      col.jan,
      col.feb,
      col.mar,
      col.total,
    ]),
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(colRows);
  XLSX.utils.book_append_sheet(wb, ws2, 'Collegewise');

  XLSX.writeFile(wb, 'DegreeFyd_Target_Template.xlsx');
}
