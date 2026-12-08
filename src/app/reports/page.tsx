'use client';

import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SimpleTrendChart } from '@/components/SimpleTrendChart';
import { DataSourceTag, RiskBadge } from '@/components/StatusBadge';
import { PageHero } from '@/components/PageHero';

export default function ReportsPage() {
  const { lang, state } = useAqua();
  const [selectedPondId, setSelectedPondId] = useState('');

  const activePond =
    state?.ponds.find((p) => p.id === selectedPondId) || state?.ponds[0];

  const readings = (state?.readings || [])
    .filter((r) => r.pondId === activePond?.id)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const doData = readings.map((r) => ({
    label: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: r.do,
  }));
  const phData = readings.map((r) => ({
    label: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: r.ph,
  }));
  const nh3Data = readings.map((r) => ({
    label: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    value: r.nh3,
  }));

  const downloadCsv = () => {
    if (!readings.length || !activePond) return;
    const headers = [
      'Timestamp',
      'Pond',
      'DO_mg_L',
      'pH',
      'Temp_C',
      'Salinity_ppt',
      'TAN_mg_L',
      'NH3_N_mg_L',
      'Transparency_cm',
      'Source',
    ];
    const rows = readings.map((r) => [
      r.timestamp,
      activePond.name,
      r.do,
      r.ph,
      r.temperature,
      r.salinity,
      r.tan,
      r.nh3,
      r.transparencyCm ?? '',
      r.sourceLabel,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aquaraksha_${activePond.id}_30day_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/reports-analytics.jpg"
          imageAlt="Aerial view of coastal Andhra Pradesh aquaculture ponds at sunset"
          badge={lang === 'te' ? '30 రోజుల డేటా విశ్లేషణ' : 'Analytics & Traceability'}
          title={lang === 'te' ? 'చరిత్ర నివేదికలు & గ్రాఫ్‌లు' : '30-Day Historical Reports'}
          subtitle={
            lang === 'te'
              ? 'ప్రతి రీడింగ్ సమయం, డేటా మూలంతో సహా 30 రోజుల నీటి మార్పులు మరియు CSV డౌన్‌లోడ్.'
              : 'Compare pond water-quality trends over 30 days with full reading provenance and CSV export.'
          }
          theme="ocean"
          compact
          rightSlot={
            <div className="flex flex-wrap gap-2">
              {activePond && (
                <select
                  value={activePond.id}
                  onChange={(e) => setSelectedPondId(e.target.value)}
                  className="px-4 py-2.5 rounded-2xl border border-white/40 bg-white/95 font-bold text-[#0F3D6E] shadow-lg"
                >
                  {(state?.ponds || []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === 'te' ? p.nameTe : p.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={downloadCsv}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>CSV Export</span>
              </button>
            </div>
          }
        />

        {/* Pond Comparison Strip */}
        <section className="grid sm:grid-cols-3 gap-3.5">
          {(state?.ponds || []).map((p) => {
            const assess = state?.assessments.find((a) => a.pondId === p.id);
            const latest = state?.latestReadings[p.id];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPondId(p.id)}
                className={`text-left ag-card rounded-2xl p-4 border-2 transition cursor-pointer ${
                  activePond?.id === p.id ? 'border-[#0F3D6E] ring-2 ring-sky-200' : 'border-sky-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#0F3D6E] text-sm">
                    {lang === 'te' ? p.nameTe : p.name}
                  </span>
                  {assess && <RiskBadge level={assess.riskLevel} />}
                </div>
                <div className="text-xs font-semibold text-slate-600 mt-2">
                  {latest
                    ? `DO: ${latest.do} mg/L • pH: ${latest.ph} • NH₃-N: ${latest.nh3}`
                    : 'No readings'}
                </div>
              </button>
            );
          })}
        </section>

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="ag-card rounded-3xl p-5 space-y-2">
            <h2 className="font-extrabold text-[#0F3D6E]">Dissolved Oxygen (mg/L) — 30 Days</h2>
            <SimpleTrendChart data={doData} unit="mg/L" color="#0284c7" />
          </div>
          <div className="ag-card rounded-3xl p-5 space-y-2">
            <h2 className="font-extrabold text-[#0F3D6E]">pH (unitless) — 30 Days</h2>
            <SimpleTrendChart data={phData} unit="pH" color="#16a34a" />
          </div>
          <div className="ag-card rounded-3xl p-5 space-y-2 lg:col-span-2">
            <h2 className="font-extrabold text-[#0F3D6E]">Un-ionized Ammonia NH₃-N (mg/L) — 30 Days</h2>
            <SimpleTrendChart data={nh3Data} unit="mg/L" color="#dc2626" />
          </div>
        </div>

        {/* Traceable Table */}
        <div className="ag-card rounded-3xl p-5 overflow-x-auto">
          <h2 className="font-extrabold text-[#0F3D6E] mb-3">
            {lang === 'te' ? 'నమోదు చేసిన రీడింగ్‌ల పట్టిక' : 'Traceable Reading Log'}
          </h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-2 pr-3">Timestamp</th>
                <th className="py-2 pr-3">DO (mg/L)</th>
                <th className="py-2 pr-3">pH</th>
                <th className="py-2 pr-3">Temp (°C)</th>
                <th className="py-2 pr-3">Sal (ppt)</th>
                <th className="py-2 pr-3">TAN / NH₃-N</th>
                <th className="py-2">Source</th>
              </tr>
            </thead>
            <tbody>
              {[...readings]
                .reverse()
                .slice(0, 15)
                .map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-slate-600">
                      {new Date(r.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-bold">{r.do}</td>
                    <td className="py-2.5 pr-3">{r.ph}</td>
                    <td className="py-2.5 pr-3">{r.temperature}</td>
                    <td className="py-2.5 pr-3">{r.salinity}</td>
                    <td className="py-2.5 pr-3">
                      {r.tan} / {r.nh3}
                    </td>
                    <td className="py-2.5">
                      <DataSourceTag isDemo={r.isDemo} label={r.sourceLabel} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
