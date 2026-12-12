// Exact rules from Dec_Counsellor_Incentive_Calculator.html
export const MIN_ADMISSIONS_FOR_INCENTIVE = 4;
export const INCENTIVE_SLABS = [
    {
        index: 0,
        min: 0,
        label: 'No slab',
        range: 'Below ₹1,00,000',
        googleRate: 0,
        metaRate: 0,
    },
    {
        index: 1,
        min: 100000,
        label: 'Slab 1',
        range: '₹1,00,000 – ₹6,99,999',
        googleRate: 0.0075,
        metaRate: 0.01,
    },
    {
        index: 2,
        min: 700000,
        label: 'Slab 2',
        range: '₹7,00,000 – ₹9,99,999',
        googleRate: 0.01,
        metaRate: 0.015,
    },
    {
        index: 3,
        min: 1000000,
        label: 'Slab 3',
        range: '₹10,00,000 and above',
        googleRate: 0.015,
        metaRate: 0.02,
    },
];
export const LEVEL_META = [
    { name: 'Rookie', rule: '0 adm', color: '#94A3B8', bg: '#F1F5F9' },
    { name: 'Bronze', rule: '1–3 adm', color: '#B45309', bg: '#FEF3C7' },
    { name: 'Silver', rule: '4–6 adm', color: '#2B80D9', bg: '#EBF3FC' },
    { name: 'Gold', rule: '7+ adm', color: '#0B2D52', bg: '#E8EEF5' },
    { name: 'Diamond', rule: 'Target hit', color: '#00A6A6', bg: '#E6F7F7' },
];
export function getSlabForFee(totalFee) {
    let active = INCENTIVE_SLABS[0];
    for (const slab of INCENTIVE_SLABS) {
        if (totalFee >= slab.min)
            active = slab;
    }
    return active;
}
export function calculateIncentive(admissions, googleFee, metaFee) {
    const totalFee = googleFee + metaFee;
    const slab = getSlabForFee(totalFee);
    const eligible = admissions >= MIN_ADMISSIONS_FOR_INCENTIVE;
    const googleIncentive = Math.round(googleFee * slab.googleRate);
    const metaIncentive = Math.round(metaFee * slab.metaRate);
    const totalIncentive = eligible ? googleIncentive + metaIncentive : 0;
    const nextSlab = slab.index < INCENTIVE_SLABS.length - 1 ? INCENTIVE_SLABS[slab.index + 1] : null;
    return {
        totalFee,
        slab,
        nextSlab,
        eligible,
        googleIncentive,
        metaIncentive,
        totalIncentive,
        neededAdm: Math.max(0, MIN_ADMISSIONS_FOR_INCENTIVE - admissions),
        neededFeeForNext: nextSlab ? Math.max(0, nextSlab.min - totalFee) : 0,
    };
}
export function formatINR(value) {
    return '₹' + Math.round(value).toLocaleString('en-IN');
}
export function formatShortINR(value) {
    if (value >= 1e7)
        return '₹' + (value / 1e7).toFixed(2) + ' Cr';
    if (value >= 1e5)
        return '₹' + (value / 1e5).toFixed(value >= 1e6 ? 2 : 1) + 'L';
    return formatINR(value);
}
export function formatPct(rate) {
    return (rate * 100).toFixed(2) + '%';
}
export function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .map((p) => p[0] || '')
        .slice(0, 2)
        .join('')
        .toUpperCase();
}
export function normText(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
}
