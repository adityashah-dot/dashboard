import React from 'react';

export function MiniProgressRing({
  pct,
  size = 56,
  stroke = 5,
  color = '#22D3EE',
  track = '#1E293B',
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{
          transition: 'stroke-dashoffset 700ms ease',
          filter: `drop-shadow(0 0 4px ${color}80)`,
        }}
      />
    </svg>
  );
}

export function SemiGauge({ pct, label = 'of monthly target' }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const r = 68;
  const cx = 92;
  const cy = 84;
  const x1 = cx - r;
  const y1 = cy;
  const x2 = cx + r;
  const y2 = cy;
  const halfCirc = Math.PI * r;
  const dashOffset = halfCirc * (1 - clamped / 100);

  return (
    <svg viewBox="0 0 184 106" className="w-full max-w-[210px] h-auto">
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
        fill="none"
        stroke="#1E293B"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
        fill="none"
        stroke="#22D3EE"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={halfCirc}
        strokeDashoffset={dashOffset}
        style={{
          transition: 'stroke-dashoffset 800ms cubic-bezier(.2,.8,.2,1)',
          filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.5))',
        }}
      />
      <text
        x={cx}
        y={69}
        textAnchor="middle"
        className="fill-white font-bold tabular-nums"
        style={{ fontSize: 28 }}
      >
        {Math.round(pct)}%
      </text>
      <text
        x={cx}
        y={89}
        textAnchor="middle"
        className="fill-slate-400 font-medium"
        style={{ fontSize: 11.5 }}
      >
        {label}
      </text>
    </svg>
  );
}

export function DonutChart({ segments, centerValue, centerLabel, size = 152 }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const stroke = 20;
  const r = (size - stroke) / 2 - 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1E293B" strokeWidth={stroke} />
      {segments.map((seg) => {
        const frac = seg.value / total;
        const len = Math.max(0, frac * circ - 4);
        const offset = -acc * circ;
        acc += frac;
        if (seg.value <= 0) return null;
        return (
          <circle
            key={seg.label}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeDasharray={`${len} ${circ}`}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{
              transition: 'stroke-dasharray 600ms ease',
              filter: `drop-shadow(0 0 4px ${seg.color}66)`,
            }}
          />
        );
      })}
      <text
        x="50%"
        y="46%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-white font-bold tabular-nums"
        style={{ fontSize: 22 }}
      >
        {centerValue}
      </text>
      <text
        x="50%"
        y="61%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-slate-400 font-medium"
        style={{ fontSize: 10.5 }}
      >
        {centerLabel}
      </text>
    </svg>
  );
}

export function Sparkline({ data, color = '#22D3EE', width = 96, height = 28 }) {
  const max = Math.max(1, ...data);
  const step = data.length > 1 ? width / (data.length - 1) : width;
  const pts = data
    .map((v, i) => {
      const x = (i * step).toFixed(1);
      const y = (height - 3 - (v / max) * (height - 6)).toFixed(1);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 3px ${color}88)` }}
      />
    </svg>
  );
}

export function Avatar({ initials, color = '#22D3EE', bg = 'rgba(34,211,238,0.14)', size = 34 }) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0 select-none border border-white/10"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {initials}
    </div>
  );
}

export function WeeklyBarsChart({ items }) {
  const maxVal = Math.max(1, ...items.flatMap((i) => [i.achieved, i.target]));
  const avgTarget = items.reduce((s, i) => s + i.target, 0) / (items.length || 1);
  const targetPct = Math.round((avgTarget / maxVal) * 100);

  return (
    <div className="relative pt-3 pb-1">
      <div
        className="absolute left-0 right-0 border-t border-dashed border-[#22D3EE]/50 pointer-events-none z-10 flex justify-end"
        style={{ bottom: `${24 + (targetPct / 100) * 74}px` }}
      >
        <span className="-mt-4 bg-[#0F172A] px-1.5 text-[10px] font-semibold text-[#22D3EE] rounded">
          Target
        </span>
      </div>

      <div className="grid grid-cols-5 gap-3 items-end h-[104px] relative z-0">
        {items.map((item) => {
          const achievedH = Math.max(6, Math.round((item.achieved / maxVal) * 74));
          const isActive = item.achieved > 0;
          return (
            <div key={item.week} className="flex flex-col items-center justify-end h-full">
              <span className="text-[10px] font-semibold text-white tabular-nums mb-1">
                {item.achieved}
                <span className="text-slate-500 font-normal">/{item.target}</span>
              </span>
              <div
                className="w-full max-w-[30px] rounded-t-[6px] transition-all duration-500"
                style={{
                  height: `${achievedH}px`,
                  background: isActive
                    ? 'linear-gradient(180deg, #22D3EE 0%, #6366F1 100%)'
                    : '#1E293B',
                  boxShadow: isActive ? '0 0 12px rgba(34,211,238,0.35)' : 'none',
                }}
                title={`${item.week}: ${item.achieved} of ${item.target} admissions`}
              />
              <span className="text-[11px] font-medium text-slate-400 mt-1.5">{item.week}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ForecastAreaChart({ dailyTotals, projectedTotal, badgeText }) {
  const w = 260;
  const h = 112;
  const padL = 6;
  const padR = 6;
  const padT = 18;
  const padB = 20;

  const cumPoints = [];
  let running = 0;
  for (const d of dailyTotals) {
    running += d.fee;
    cumPoints.push(running);
  }

  const series = [...cumPoints, projectedTotal];
  const maxY = Math.max(1, projectedTotal * 1.15, ...series);

  const coords = series.map((val, idx) => {
    const x = padL + (idx / Math.max(1, series.length - 1)) * (w - padL - padR);
    const y = h - padB - (val / maxY) * (h - padT - padB);
    return { x, y, val };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padB} L ${coords[0].x.toFixed(1)} ${h - padB} Z`;
  const last = coords[coords.length - 1];
  const actualEnd = coords[Math.max(0, coords.length - 2)];

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[126px] overflow-visible">
        <defs>
          <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = h - padB - t * (h - padT - padB);
          return (
            <line
              key={t}
              x1={padL}
              x2={w - padR}
              y1={y}
              y2={y}
              stroke="rgba(148,163,184,0.12)"
              strokeWidth="1"
            />
          );
        })}
        <path d={areaPath} fill="url(#forecastFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2.2"
          strokeDasharray="4 3"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.5))' }}
        />
        {coords.slice(0, -1).map((p, idx) => (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={idx === coords.length - 2 ? 4 : 2.3}
            fill={idx === coords.length - 2 ? '#FACC15' : '#22D3EE'}
            stroke="#0F172A"
            strokeWidth="1.2"
          />
        ))}
        <circle cx={last.x} cy={last.y} r="4.5" fill="#22D3EE" stroke="#0F172A" strokeWidth="1.5" />

        <text x={padL} y={h - 4} className="fill-slate-500 text-[9px] font-medium">
          1 Dec
        </text>
        <text
          x={last.x - actualEnd.x > 46 ? actualEnd.x : (padL + last.x) / 2}
          y={h - 4}
          textAnchor="middle"
          className="fill-slate-400 text-[9px] font-medium"
        >
          {dailyTotals.length} Dec
        </text>
        <text x={w - padR} y={h - 4} textAnchor="end" className="fill-[#22D3EE] text-[9px] font-semibold">
          31 Dec
        </text>
      </svg>

      <div className="absolute top-0 right-0 bg-[#0F172A] border border-[#22D3EE]/40 text-white rounded-lg px-2.5 py-1 shadow-[0_0_16px_rgba(34,211,238,0.2)] text-right leading-tight">
        <div className="text-[11px] font-bold text-[#22D3EE] tabular-nums">{badgeText}</div>
        <div className="text-[9px] text-slate-400">Projected MTD</div>
      </div>
    </div>
  );
}
