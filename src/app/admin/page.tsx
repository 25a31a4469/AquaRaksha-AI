'use client';

import React, { useState } from 'react';
import { RotateCcw, Sliders, Server, Users, Waves } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { DataSourceTag, RiskBadge } from '@/components/StatusBadge';
import { SPECIES_META, STAGE_META, getDistrictById } from '@/lib/ap-districts';
import { ThresholdProfile } from '@/types/aquaraksha';
import { PageHero } from '@/components/PageHero';

export default function AdminPage() {
  const { state, refreshState } = useAqua();
  const [selectedThresholdId, setSelectedThresholdId] = useState('vannamei__early_growout');
  const [editing, setEditing] = useState<ThresholdProfile | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  if (!state) {
    return (
      <AppShell>
        <div className="ag-card rounded-3xl p-8 text-center">Loading admin console...</div>
      </AppShell>
    );
  }

  const currentThreshold =
    state.thresholds.find((t) => t.id === selectedThresholdId) || state.thresholds[0];
  const activeEdit = editing && editing.id === currentThreshold.id ? editing : currentThreshold;

  const saveThreshold = async () => {
    const res = await fetch('/api/thresholds', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(activeEdit),
    });
    if (res.ok) {
      setMsg('Threshold profile updated & persisted.');
      setEditing(null);
      await refreshState();
    }
  };

  const resetDemo = async () => {
    const res = await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset_demo' }),
    });
    if (res.ok) {
      setMsg('Demo dataset reset to original seeded AP aquaculture state.');
      await refreshState();
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/ai-risk-hero.jpg"
          imageAlt="AquaRaksha technical control center"
          badge="Technical Administration"
          title="Admin & Data Management Console"
          subtitle="Manage farmers, farms, ponds, species/stage thresholds, alert logs, and live vs demo data source status."
          theme="navy"
          compact
          rightSlot={
            <button
              type="button"
              onClick={resetDemo}
              className="px-4 py-3 rounded-2xl bg-white/95 hover:bg-white text-[#0F3D6E] font-extrabold text-sm flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Dataset</span>
            </button>
          }
        />

        {/* Data Sources & Integration Honesty Status */}
        <section className="ag-card rounded-3xl p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Server className="w-5 h-5 text-sky-600" />
            <span>Data Sources & Live/Demo Integration Status</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200">
              <div className="font-bold text-[#0F3D6E]">IoT Water Sensors</div>
              <div className="text-xs font-bold text-amber-700 mt-0.5">
                {state.integrations.iotSensors.connected ? 'CONNECTED' : 'NOT CONNECTED (DEMO / MANUAL)'}
              </div>
              <p className="text-xs text-slate-600 mt-1">{state.integrations.iotSensors.note}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200">
              <div className="font-bold text-[#0F3D6E]">Weather API</div>
              <div className="text-xs font-bold text-sky-700 mt-0.5">
                {state.weather.isDemo ? 'DEMO_WEATHER FALLBACK' : state.weather.source}
              </div>
              <p className="text-xs text-slate-600 mt-1">{state.integrations.weatherApi.note}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200">
              <div className="font-bold text-[#0F3D6E]">SMS / WhatsApp Gateway</div>
              <div className="text-xs font-bold text-amber-700 mt-0.5">
                {state.integrations.smsWhatsapp.configured ? 'CONFIGURED' : 'NOT CONFIGURED'}
              </div>
              <p className="text-xs text-slate-600 mt-1">{state.integrations.smsWhatsapp.note}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200">
              <div className="font-bold text-[#0F3D6E]">AI Assistant Engine</div>
              <div className="text-xs font-bold text-emerald-700 mt-0.5">
                {state.integrations.aiAssistant.mode}
              </div>
              <p className="text-xs text-slate-600 mt-1">{state.integrations.aiAssistant.note}</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200">
              <div className="font-bold text-[#0F3D6E]">Persistence Database</div>
              <div className="text-xs font-bold text-emerald-700 mt-0.5">
                {state.integrations.database.mode}
              </div>
              <p className="text-xs text-slate-600 mt-1">{state.integrations.database.note}</p>
            </div>
          </div>
        </section>

        {/* Configurable Species & Stage Thresholds */}
        <section className="ag-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-emerald-600" />
              <span>Configurable Species & Stage Thresholds</span>
            </h2>
            <select
              value={selectedThresholdId}
              onChange={(e) => {
                setSelectedThresholdId(e.target.value);
                setEditing(null);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
            >
              {state.thresholds.map((th) => (
                <option key={th.id} value={th.id}>
                  {SPECIES_META[th.species]?.label.en} — {STAGE_META[th.stage]?.docRange}
                </option>
              ))}
            </select>
          </div>

          {msg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
              {msg}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-500">DO Safe Min (mg/L)</label>
              <input
                type="number"
                step="0.1"
                value={activeEdit.do.safeMin}
                onChange={(e) =>
                  setEditing({
                    ...activeEdit,
                    do: { ...activeEdit.do, safeMin: Number(e.target.value) },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500">DO Warn Min (mg/L)</label>
              <input
                type="number"
                step="0.1"
                value={activeEdit.do.warnMin}
                onChange={(e) =>
                  setEditing({
                    ...activeEdit,
                    do: { ...activeEdit.do, warnMin: Number(e.target.value) },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500">pH Safe Min</label>
              <input
                type="number"
                step="0.1"
                value={activeEdit.ph.safeMin}
                onChange={(e) =>
                  setEditing({
                    ...activeEdit,
                    ph: { ...activeEdit.ph, safeMin: Number(e.target.value) },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500">NH₃-N Safe Max (mg/L)</label>
              <input
                type="number"
                step="0.01"
                value={activeEdit.nh3.safeMax}
                onChange={(e) =>
                  setEditing({
                    ...activeEdit,
                    nh3: { ...activeEdit.nh3, safeMax: Number(e.target.value) },
                  })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={saveThreshold}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
          >
            Save Threshold Config
          </button>
        </section>

        {/* Farmers & Farms Table */}
        <section className="ag-card rounded-3xl p-5 overflow-x-auto space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600" />
            <span>Registered Farmers & Farms ({state.farmers.length} Farmers / {state.allPonds.length} Ponds)</span>
          </h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-2 pr-3">Farmer</th>
                <th className="py-2 pr-3">Mobile</th>
                <th className="py-2 pr-3">District / Village</th>
                <th className="py-2 pr-3">Ponds</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {state.farmers.map((fr) => {
                const farm = state.farms.find((fm) => fm.farmerId === fr.id);
                const pondCount = state.allPonds.filter((p) => p.farmId === farm?.id).length;
                const dist = getDistrictById(fr.districtId);
                return (
                  <tr key={fr.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-bold text-[#0F3D6E]">{fr.name}</td>
                    <td className="py-2.5 pr-3">{fr.mobile}</td>
                    <td className="py-2.5 pr-3">
                      {dist.nameEn} • {fr.village}
                    </td>
                    <td className="py-2.5 pr-3 font-bold">{pondCount}</td>
                    <td className="py-2.5">
                      <DataSourceTag isDemo={fr.isDemo} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* All Alerts Audit Log */}
        <section className="ag-card rounded-3xl p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Waves className="w-5 h-5 text-red-600" />
            <span>System Alert History ({state.allAlerts.length})</span>
          </h2>
          <div className="space-y-2">
            {state.allAlerts.slice(0, 10).map((al) => (
              <div
                key={al.id}
                className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <RiskBadge level={al.severity} />
                  <span className="font-bold text-[#0F3D6E]">{al.title.en}</span>
                </div>
                <span className="text-slate-500">{new Date(al.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
