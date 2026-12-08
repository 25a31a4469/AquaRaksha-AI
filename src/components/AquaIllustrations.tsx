'use client';

import React from 'react';

export function AquaLogoMark({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="aqLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#aqLogoGrad)" />
      <path
        d="M32 11 C21 24, 15 34, 15 43 C15 51.5, 22.6 57, 32 57 C41.4 57, 49 51.5, 49 43 C49 34, 43 24, 32 11 Z"
        fill="#e0f2fe"
      />
      <path
        d="M22 42 C27 36, 36 36, 42 42 C37 47, 27 47, 22 42 Z"
        fill="#0f3d6e"
      />
      <circle cx="37.5" cy="41.5" r="1.8" fill="#ffffff" />
      <path
        d="M19 50 Q32 55 45 50"
        stroke="#16a34a"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PondSpeciesIllustration({
  isShrimp,
  className = 'w-14 h-14',
}: {
  isShrimp: boolean;
  className?: string;
}) {
  if (isShrimp) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2" />
        <path
          d="M18 39 C18 27, 28 20, 40 22 C45 23, 49 27, 47 31 C44 33, 39 30, 34 31 C29 32, 26 37, 29 42 L24 46 Z"
          fill="#fb7185"
        />
        <path d="M47 26 Q54 20 56 16 M47 28 Q54 27 57 24" stroke="#be123c" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="43" cy="26" r="1.8" fill="#0f172a" />
        <path d="M14 48 Q32 54 50 48" stroke="#0284c7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#dcfce7" stroke="#86efac" strokeWidth="2" />
      <path
        d="M18 32 C25 22, 39 22, 47 32 C39 42, 25 42, 18 32 Z"
        fill="#0284c7"
      />
      <path d="M18 32 L11 25 L13 32 L11 39 Z" fill="#0369a1" />
      <circle cx="39" cy="30" r="2" fill="#ffffff" />
      <path d="M14 48 Q32 53 50 48" stroke="#16a34a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function CircularGauge({
  value,
  max,
  label,
  unit,
  color = '#0284c7',
}: {
  value: number;
  max: number;
  label: string;
  unit: string;
  color?: string;
}) {
  const pct = Math.min(100, Math.max(6, Math.round((value / max) * 100)));
  const r = 24;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 60 60" className="w-14 h-14 shrink-0 -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div>
        <div className="text-xs font-bold text-slate-500">{label}</div>
        <div className="text-lg font-extrabold text-[#0F3D6E]">
          {value} <span className="text-xs font-semibold text-slate-500">{unit}</span>
        </div>
      </div>
    </div>
  );
}

export function VoiceWaveGraphic({ active }: { active: boolean }) {
  const bars = [14, 24, 34, 20, 38, 28, 18, 30, 16];
  return (
    <div className="flex items-center justify-center gap-1.5 h-10" aria-hidden="true">
      {bars.map((h, i) => (
        <span
          key={i}
          className={`w-1.5 rounded-full transition-all duration-300 ${
            active ? 'bg-emerald-400 animate-pulse' : 'bg-sky-300/70'
          }`}
          style={{
            height: active ? `${h}px` : `${Math.max(8, Math.round(h * 0.45))}px`,
            animationDelay: `${i * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}
