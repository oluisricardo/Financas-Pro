import { useMemo } from 'react';
import { monthShort } from '../lib/utils';

/* ---------- Line chart ---------- */
interface LineChartProps {
  data: { label: string; value: number }[];
  color?: string;
}

export function LineChart({ data, color = '#10b981' }: LineChartProps) {
  const width = 640;
  const height = 240;
  const pad = { top: 16, right: 16, bottom: 32, left: 56 };

  const { points, path, areaPath, min, max } = useMemo(() => {
    const values = data.map((d) => d.value);
    let min = Math.min(...values, 0);
    let max = Math.max(...values, 0);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const range = max - min;
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const points = data.map((d, i) => ({
      x: pad.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW),
      y: pad.top + innerH - ((d.value - min) / range) * innerH,
      value: d.value,
    }));
    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const areaPath = `${path} L${points[points.length - 1]?.x ?? pad.left},${height - pad.bottom} L${points[0]?.x ?? pad.left},${height - pad.bottom} Z`;
    return { points, path, areaPath, min, max };
  }, [data]);

  if (data.length === 0) return <EmptyChart />;

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => min + (max - min) * f);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-60 w-full" role="img">
      {gridValues.map((v, i) => {
        const y = pad.top + (height - pad.top - pad.bottom) * (1 - (v - min) / (max - min));
        return (
          <g key={i}>
            <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="currentColor" strokeDasharray="4 4" className="text-gray-200 dark:text-gray-800" />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-gray-500 text-[11px]">
              {formatAxis(v)}
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill={color} opacity="0.12" />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill={color} />
          <title>{`${data[i].label}: ${formatAxis(p.value)}`}</title>
        </g>
      ))}
      {points.map((p, i) => (
        <text key={i} x={p.x} y={height - 10} textAnchor="middle" className="fill-gray-500 text-[11px]">
          {data[i].label}
        </text>
      ))}
    </svg>
  );
}

/* ---------- Bar chart ---------- */
interface BarChartProps {
  data: { label: string; income: number; expense: number }[];
}

export function BarChart({ data }: BarChartProps) {
  if (data.length === 0) return <EmptyChart />;

  const width = 640;
  const height = 260;
  const pad = { top: 16, right: 16, bottom: 32, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);
  const groupW = innerW / data.length;
  const barW = Math.min(groupW * 0.32, 28);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-64 w-full" role="img">
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
        const y = pad.top + innerH * (1 - f);
        return (
          <g key={i}>
            <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="currentColor" strokeDasharray="4 4" className="text-gray-200 dark:text-gray-800" />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-gray-500 text-[11px]">
              {formatAxis(max * f)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const cx = pad.left + groupW * i + groupW / 2;
        const hIn = (d.income / max) * innerH;
        const hOut = (d.expense / max) * innerH;
        return (
          <g key={i}>
            <rect x={cx - barW - 2} y={pad.top + innerH - hIn} width={barW} height={hIn} rx="4" fill="#10b981">
              <title>{`Receitas ${d.label}: ${formatAxis(d.income)}`}</title>
            </rect>
            <rect x={cx + 2} y={pad.top + innerH - hOut} width={barW} height={hOut} rx="4" fill="#ef4444">
              <title>{`Despesas ${d.label}: ${formatAxis(d.expense)}`}</title>
            </rect>
            <text x={cx} y={height - 10} textAnchor="middle" className="fill-gray-500 text-[11px]">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Donut chart ---------- */
export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({ data }: { data: DonutSlice[] }) {
  const total = data.reduce((acc, d) => acc + d.value, 0);

  if (data.length === 0 || total === 0) return <EmptyChart />;

  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 80;
  const strokeW = 32;
  const circumference = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-48 w-48 shrink-0 -rotate-90" role="img">
        {data.map((d, i) => {
          const frac = d.value / total;
          const dash = frac * circumference;
          const el = (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={strokeW}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              className="transition-all"
            >
              <title>{`${d.label}: ${formatAxis(d.value)} (${Math.round(frac * 100)}%)`}</title>
            </circle>
          );
          offset += dash;
          return el;
        })}
      </svg>
      <ul className="space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-gray-700 dark:text-gray-300">{d.label}</span>
            <span className="ml-auto font-semibold text-gray-900 dark:text-gray-100">
              {Math.round((d.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-48 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
      Sem dados para exibir no período.
    </div>
  );
}

function formatAxis(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `R$${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `R$${(v / 1_000).toFixed(1)}k`;
  return `R$${v.toFixed(0)}`;
}

export { monthShort };
