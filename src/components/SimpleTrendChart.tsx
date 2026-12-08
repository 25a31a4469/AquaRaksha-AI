'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';

interface TrendPoint {
  label: string;
  value: number;
}

interface SimpleTrendChartProps {
  data: TrendPoint[];
  unit: string;
  color?: string;
  safeMin?: number;
  safeMax?: number;
  height?: number;
}

export function SimpleTrendChart({
  data,
  unit,
  color = '#0284c7',
  safeMin,
  safeMax,
  height = 220,
}: SimpleTrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-300 text-slate-500 text-sm">
        No historical points available yet.
      </div>
    );
  }

  return (
    <div className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.28} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} minTickGap={16} />
          <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
          <Tooltip
            formatter={(val) => [`${val ?? ''} ${unit}`, '']}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
            }}
          />
          {typeof safeMin === 'number' && (
            <ReferenceLine
              y={safeMin}
              stroke="#16a34a"
              strokeDasharray="4 4"
              label={{ value: `Min ${safeMin}`, position: 'insideTopLeft', fontSize: 10, fill: '#15803d' }}
            />
          )}
          {typeof safeMax === 'number' && safeMax < 50 && (
            <ReferenceLine
              y={safeMax}
              stroke="#d97706"
              strokeDasharray="4 4"
              label={{ value: `Max ${safeMax}`, position: 'insideBottomLeft', fontSize: 10, fill: '#b45309' }}
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#grad-${color.replace('#', '')})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
