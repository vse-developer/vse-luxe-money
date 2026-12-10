import React, {useState} from 'react';
import type {CurrencyCode} from '../types/finance';
import {formatCurrency} from '../utils/format';

export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  color: string;
}

export const DonutBreakdownChart: React.FC<{
  slices: DonutSlice[];
  currency: CurrencyCode;
  emptyLabel: string;
  centerLabel: string;
}> = ({slices, currency, emptyLabel, centerLabel}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  if (total <= 0 || slices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
        {emptyLabel}
      </div>
    );
  }

  const radius = 64;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const activeSlice = slices.find((s) => s.id === hoveredId) ?? null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-neutral-200 dark:text-white/[0.06]"
            strokeWidth={strokeWidth}
          />
          {slices.map((slice) => {
            const fraction = slice.value / total;
            const dash = Math.max(0, fraction * circumference - 3);
            const offset = -(accumulated * circumference);
            accumulated += fraction;
            const isActive = hoveredId === slice.id;

            return (
              <circle
                key={slice.id}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                strokeLinecap="round"
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setHoveredId((prev) => (prev === slice.id ? null : slice.id))}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-[100px]">
            {activeSlice ? activeSlice.label : centerLabel}
          </span>
          <span className="text-sm font-semibold font-mono-num text-neutral-900 dark:text-[#F4F1EA] mt-0.5">
            {formatCurrency(activeSlice ? activeSlice.value : total, currency, true)}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5 min-w-0">
        {slices.slice(0, 5).map((slice) => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <button
              key={slice.id}
              type="button"
              onMouseEnter={() => setHoveredId(slice.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setHoveredId((prev) => (prev === slice.id ? null : slice.id))}
              className={`w-full flex items-center justify-between gap-3 text-left py-1 rounded-lg transition-opacity ${
                hoveredId && hoveredId !== slice.id ? 'opacity-50' : 'opacity-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{backgroundColor: slice.color}}
                />
                <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {slice.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs font-mono-num">
                <span className="text-neutral-500 dark:text-neutral-400">{pct}%</span>
                <span className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                  {formatCurrency(slice.value, currency, true)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export interface CashflowPoint {
  label: string;
  income: number;
  expense: number;
}

export const CashflowChart: React.FC<{
  data: CashflowPoint[];
  currency: CurrencyCode;
  incomeLabel: string;
  expenseLabel: string;
}> = ({data, currency, incomeLabel, expenseLabel}) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return null;
  }

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.income, d.expense)),
  );

  const width = 520;
  const height = 190;
  const padX = 24;
  const padTop = 18;
  const padBottom = 30;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const getX = (i: number) =>
    data.length === 1 ? width / 2 : padX + (i / (data.length - 1)) * chartW;
  const getY = (val: number) => padTop + chartH - (val / maxVal) * chartH;

  const buildPath = (key: 'income' | 'expense') =>
    data
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt[key]).toFixed(1)}`)
      .join(' ');

  const incomePath = buildPath('income');
  const expensePath = buildPath('expense');
  const incomeArea = `${incomePath} L ${getX(data.length - 1).toFixed(1)} ${padTop + chartH} L ${getX(0).toFixed(1)} ${padTop + chartH} Z`;

  const selected = activeIdx !== null ? data[activeIdx] : data[data.length - 1];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <span className="w-2.5 h-0.5 bg-[#D4AF37] inline-block" />
            {incomeLabel}
          </span>
          <span className="flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300">
            <span className="w-2.5 h-0.5 bg-[#FB7185] inline-block" />
            {expenseLabel}
          </span>
        </div>
        {selected && (
          <div className="flex items-center gap-2 font-mono-num text-[11px] text-neutral-600 dark:text-neutral-300">
            <span className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">{selected.label}:</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(selected.income, currency, true)}
            </span>
            <span aria-hidden="true">/</span>
            <span className="text-rose-600 dark:text-rose-400">
              -{formatCurrency(selected.expense, currency, true)}
            </span>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((step) => {
            const y = padTop + chartH - step * chartH;
            return (
              <line
                key={step}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                className="text-neutral-200 dark:text-white/[0.06]"
                strokeDasharray="3 4"
              />
            );
          })}

          <path d={incomeArea} fill="url(#goldAreaGrad)" />
          <path
            d={incomePath}
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={expensePath}
            fill="none"
            stroke="#FB7185"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.map((pt, i) => {
            const x = getX(i);
            const yInc = getY(pt.income);
            const yExp = getY(pt.expense);
            const isHovered = activeIdx === i;
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => setActiveIdx(i)}
              >
                <rect x={x - 18} y={padTop} width={36} height={chartH + padBottom} fill="transparent" />
                {isHovered && (
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={padTop + chartH}
                    stroke="#D4AF37"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={x}
                  cy={yInc}
                  r={isHovered ? 5 : 3.2}
                  fill="#D4AF37"
                  stroke="#0A0A0D"
                  strokeWidth="1.5"
                />
                <circle
                  cx={x}
                  cy={yExp}
                  r={isHovered ? 4.5 : 2.8}
                  fill="#FB7185"
                  stroke="#0A0A0D"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-neutral-500 dark:fill-neutral-400 text-[10px]"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
