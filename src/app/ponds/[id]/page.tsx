'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Droplets, ShieldAlert, Stethoscope } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SpeakButton } from '@/components/SpeakButton';
import { DataSourceTag, ParamStatusBadge, RiskBadge } from '@/components/StatusBadge';
import { SimpleTrendChart } from '@/components/SimpleTrendChart';
import { SPECIES_META, STAGE_META } from '@/lib/ap-districts';
import { findThresholdProfile } from '@/lib/thresholds';
import { PageHero } from '@/components/PageHero';
import { CircularGauge } from '@/components/AquaIllustrations';

export default function PondDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { lang, state } = useAqua();

  const pond =
    state?.ponds.find((p) => p.id === id) ||
    state?.allPonds.find((p) => p.id === id);

  if (!state || !pond) {
    return (
      <AppShell>
        <div className="ag-card rounded-3xl p-8 text-center space-y-3">
          <p className="font-bold text-slate-700">
            {lang === 'te' ? 'చెరువు వివరాలు కనుగొనబడలేదు.' : 'Pond not found in active farm.'}
          </p>
          <Link
            href="/ponds"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white font-bold"
          >
            {lang === 'te' ? 'చెరువులకు వెళ్ళండి' : 'Back to Ponds'}
          </Link>
        </div>
      </AppShell>
    );
  }

  const isShrimp = pond.species === 'vannamei' || pond.species === 'tiger_shrimp';
  const assessment = state.assessments.find((a) => a.pondId === pond.id);
  const pondReadings = state.readings
    .filter((r) => r.pondId === pond.id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  const latest = pondReadings[pondReadings.length - 1];
  const threshold = findThresholdProfile(state.thresholds, pond.species, pond.stage);

  const doChart = pondReadings.slice(-14).map((r) => ({
    label: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: r.do,
  }));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/ponds"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/90 border border-sky-200 text-[#0F3D6E] font-bold text-sm shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'te' ? 'అన్ని చెరువులు' : 'All Ponds'}</span>
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/water-quality?pondId=${pond.id}`}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-1.5 shadow"
            >
              <Droplets className="w-4 h-4" />
              <span>{lang === 'te' ? 'కొత్త రీడింగ్ వేయండి' : 'Add Water Reading'}</span>
            </Link>
            <Link
              href={`/disease?pondId=${pond.id}`}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center gap-1.5 shadow"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{lang === 'te' ? 'వ్యాధి నివేదిక' : 'Report Health'}</span>
            </Link>
          </div>
        </div>

        <PageHero
          imageSrc={isShrimp ? '/images/pond-shrimp.jpg' : '/images/pond-fish.jpg'}
          imageAlt={pond.name}
          badge={`${SPECIES_META[pond.species]?.label[lang]} • ${pond.sizeAcres} ${lang === 'te' ? 'ఎకరాలు' : 'Acres'}`}
          title={lang === 'te' ? pond.nameTe : pond.name}
          subtitle={STAGE_META[pond.stage]?.label[lang] || pond.stage}
          theme={isShrimp ? 'ocean' : 'emerald'}
          compact
          rightSlot={
            assessment && (
              <SpeakButton
                text={`${assessment.headline[lang]}. ${assessment.summary[lang]} ${assessment.primaryAction[lang]}`}
                id={`pond_detail_${pond.id}`}
                size="lg"
              />
            )
          }
          bottomSlot={
            <div className="flex flex-wrap items-center gap-2">
              {assessment && <RiskBadge level={assessment.riskLevel} />}
              {latest && <DataSourceTag isDemo={latest.isDemo} label={latest.sourceLabel} />}
            </div>
          }
        />

        {assessment && (
          <div className="ag-card rounded-3xl p-5 border-2 border-sky-200 space-y-1.5">
            <p className="font-bold text-slate-900 text-base sm:text-lg">{assessment.summary[lang]}</p>
            <p className="font-extrabold text-emerald-800 text-base">
              👉 {assessment.primaryAction[lang]}
            </p>
          </div>
        )}

        {/* Latest Water Parameters with Circular Gauges */}
        {latest && (
          <section className="ag-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#0F3D6E]">
                {lang === 'te' ? 'తాజా నీటి పరీక్ష విలువలు' : 'Latest Water Quality Readings'}
              </h2>
              <span className="text-xs text-slate-500 font-semibold">
                {new Date(latest.timestamp).toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {[
                {
                  label: lang === 'te' ? 'ఆక్సిజన్ (DO)' : 'Dissolved Oxygen',
                  num: latest.do,
                  max: 10,
                  unit: 'mg/L',
                  color: '#0284c7',
                  safe: `${threshold.do.safeMin}+ mg/L`,
                  status: assessment?.parameterStatuses.do || 'safe',
                },
                {
                  label: 'pH',
                  num: latest.ph,
                  max: 10,
                  unit: 'pH',
                  color: '#16a34a',
                  safe: `${threshold.ph.safeMin}–${threshold.ph.safeMax}`,
                  status: assessment?.parameterStatuses.ph || 'safe',
                },
                {
                  label: lang === 'te' ? 'ఉష్ణోగ్రత' : 'Temperature',
                  num: latest.temperature,
                  max: 40,
                  unit: '°C',
                  color: '#f59e0b',
                  safe: `${threshold.temperature.safeMin}–${threshold.temperature.safeMax} °C`,
                  status: assessment?.parameterStatuses.temperature || 'safe',
                },
                {
                  label: lang === 'te' ? 'లవణీయత (Salinity)' : 'Salinity',
                  num: latest.salinity,
                  max: 35,
                  unit: 'ppt',
                  color: '#0d9488',
                  safe: `${threshold.salinity.safeMin}–${threshold.salinity.safeMax} ppt`,
                  status: assessment?.parameterStatuses.salinity || 'safe',
                },
                {
                  label: lang === 'te' ? 'అమోనియా (NH₃-N)' : 'NH₃-N (TAN ' + latest.tan + ')',
                  num: latest.nh3,
                  max: 0.3,
                  unit: 'mg/L',
                  color: '#e11d48',
                  safe: `NH₃-N ≤ ${threshold.nh3.safeMax} mg/L`,
                  status: assessment?.parameterStatuses.nh3 || 'safe',
                },
                {
                  label: lang === 'te' ? 'నీటి స్వచ్ఛత (Secchi)' : 'Transparency',
                  num: latest.transparencyCm ?? 35,
                  max: 70,
                  unit: 'cm',
                  color: '#6366f1',
                  safe: `${threshold.transparency.safeMin}–${threshold.transparency.safeMax} cm`,
                  status: assessment?.parameterStatuses.transparency || 'safe',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-gradient-to-br from-sky-50/80 to-white border border-sky-100 space-y-2"
                >
                  <CircularGauge
                    value={item.num}
                    max={item.max}
                    label={item.label}
                    unit={item.unit}
                    color={item.color}
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <ParamStatusBadge status={item.status} />
                    <span className="text-[11px] font-semibold text-slate-500">
                      {lang === 'te' ? 'సురక్షితం:' : 'Target:'} {item.safe}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* DO 14-Day Trend */}
        <section className="ag-card rounded-3xl p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F3D6E]">
            {lang === 'te'
              ? 'ఆక్సిజన్ (DO) మార్పుల గ్రాఫ్ (గత 14 రోజులు)'
              : 'Dissolved Oxygen Trend (Last 14 Readings)'}
          </h2>
          <SimpleTrendChart
            data={doChart}
            unit="mg/L"
            color="#0284c7"
            safeMin={threshold.do.safeMin}
          />
        </section>

        {/* Risk Factors Breakdown */}
        {assessment && assessment.factors.length > 0 && (
          <section className="ag-card rounded-3xl p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <span>{lang === 'te' ? 'AI ప్రమాద కారణాల వివరణ' : 'Explainable Risk Factors'}</span>
            </h2>
            <div className="space-y-3">
              {assessment.factors.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-[#0F3D6E]">{f.title[lang]}</div>
                    <ParamStatusBadge status={f.severity} />
                  </div>
                  <p className="text-sm text-slate-700">
                    <strong>{lang === 'te' ? 'ఏమి మారింది: ' : 'What changed: '}</strong>
                    {f.whatChanged[lang]}
                  </p>
                  <p className="text-sm text-slate-700">
                    <strong>{lang === 'te' ? 'ఎందుకు ప్రమాదం: ' : 'Why dangerous: '}</strong>
                    {f.whyDangerous[lang]}
                  </p>
                  <p className="text-sm font-bold text-emerald-800">
                    <strong>{lang === 'te' ? 'ఏం చేయాలి: ' : 'Action: '}</strong>
                    {f.action[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
