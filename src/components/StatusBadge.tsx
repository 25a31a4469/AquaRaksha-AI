'use client';

import React from 'react';
import { useAqua } from '@/context/AquaContext';
import { ParameterStatus, RiskLevel } from '@/types/aquaraksha';
import { UI_STRINGS, t } from '@/lib/i18n';

export function RiskBadge({ level }: { level: RiskLevel }) {
  const { lang } = useAqua();
  if (level === 'HIGH') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
        <span aria-hidden="true">🔴</span>
        {t(UI_STRINGS.highRisk, lang)}
      </span>
    );
  }
  if (level === 'MODERATE') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-amber-100 text-amber-900 border border-amber-300">
        <span aria-hidden="true">🟡</span>
        {t(UI_STRINGS.moderateRisk, lang)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
      <span aria-hidden="true">🟢</span>
      {t(UI_STRINGS.lowRisk, lang)}
    </span>
  );
}

export function ParamStatusBadge({ status }: { status: ParameterStatus }) {
  const { lang } = useAqua();
  if (status === 'critical') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300">
        🔴 {t(UI_STRINGS.criticalLabel, lang)}
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
        🟡 {t(UI_STRINGS.warningLabel, lang)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
      🟢 {t(UI_STRINGS.safeLabel, lang)}
    </span>
  );
}

export function DataSourceTag({
  isDemo,
  label,
}: {
  isDemo: boolean;
  label?: string;
}) {
  const { lang } = useAqua();
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
        isDemo
          ? 'bg-blue-50 text-blue-800 border border-blue-200'
          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
      }`}
    >
      {isDemo ? `🧪 ${label || t(UI_STRINGS.demoBadge, lang)}` : `✍️ ${label || t(UI_STRINGS.manualBadge, lang)}`}
    </span>
  );
}
