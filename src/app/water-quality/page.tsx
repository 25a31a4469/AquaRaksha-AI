'use client';

import React, { useState } from 'react';
import { Droplets, Cpu, PlusCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { DataSourceTag, ParamStatusBadge } from '@/components/StatusBadge';
import { SimpleTrendChart } from '@/components/SimpleTrendChart';
import { SpeakButton } from '@/components/SpeakButton';
import { evaluateParameter, findThresholdProfile } from '@/lib/thresholds';
import { SPECIES_META, STAGE_META } from '@/lib/ap-districts';
import { PageHero } from '@/components/PageHero';
import { CircularGauge } from '@/components/AquaIllustrations';

export default function WaterQualityPage() {
  const { lang, state, refreshState } = useAqua();
  const [selectedPondId, setSelectedPondId] = useState<string>('');
  const [selectedMetric, setSelectedMetric] = useState<'do' | 'ph' | 'temperature' | 'salinity' | 'nh3'>('do');

  // Manual Entry Form State
  const [doVal, setDoVal] = useState('5.2');
  const [phVal, setPhVal] = useState('8.0');
  const [tempVal, setTempVal] = useState('29.0');
  const [salVal, setSalVal] = useState('12.0');
  const [tanVal, setTanVal] = useState('0.35');
  const [transVal, setTransVal] = useState('35');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const activePond =
    state?.ponds.find((p) => p.id === selectedPondId) || state?.ponds[0];

  const pondReadings = (state?.readings || [])
    .filter((r) => r.pondId === activePond?.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const latest = pondReadings[0];
  const threshold =
    state && activePond
      ? findThresholdProfile(state.thresholds, activePond.species, activePond.stage)
      : null;

  const chartData = [...pondReadings]
    .slice(0, 15)
    .reverse()
    .map((r) => ({
      label: new Date(r.timestamp).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      }),
      value: r[selectedMetric],
    }));

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePond) return;
    setSubmitting(true);
    setMsg(null);
    try {
      const res = await fetch('/api/readings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pondId: activePond.id,
          do: Number(doVal),
          ph: Number(phVal),
          temperature: Number(tempVal),
          salinity: Number(salVal),
          tan: Number(tanVal),
          transparencyCm: transVal ? Number(transVal) : undefined,
          recordedBy: state?.activeFarmer.name || 'Farmer',
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: 'err', text: data.error || 'Error saving reading' });
        return;
      }
      setMsg({
        type: 'ok',
        text: data.generatedAlert
          ? lang === 'te'
            ? 'రీడింగ్ సేవ్ అయింది! ⚠️ ప్రమాద హెచ్చరిక రూపొందించబడింది.'
            : 'Reading saved & early-warning alert generated!'
          : lang === 'te'
            ? 'నీటి పరీక్ష విలువలు విజయవంతంగా నమోదు చేయబడ్డాయి!'
            : 'Water reading recorded successfully!',
      });
      setNotes('');
      await refreshState();
    } catch {
      setMsg({ type: 'err', text: 'Failed to save water reading.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/water-testing.jpg"
          imageAlt="Scientific digital dissolved oxygen and pH water testing in pond"
          badge={lang === 'te' ? 'శాస్త్రీయ నీటి పరీక్ష' : 'Water Quality Lab'}
          title={lang === 'te' ? 'నీటి నాణ్యత పర్యవేక్షణ' : 'Water Quality Monitoring'}
          subtitle={
            lang === 'te'
              ? 'ఆక్సిజన్, pH, ఉష్ణోగ్రత, లవణీయత, అమోనియా స్థాయిలను పరిశీలించి కొత్త పరీక్షలను నమోదు చేయండి.'
              : 'Track Dissolved Oxygen, pH, Temperature, Salinity, TAN / NH₃-N, and Transparency with species-stage bounds.'
          }
          theme="aqua"
          compact
          rightSlot={
            activePond && (
              <select
                value={activePond.id}
                onChange={(e) => setSelectedPondId(e.target.value)}
                className="px-4 py-3 rounded-2xl border border-white/40 bg-white/95 font-extrabold text-[#0F3D6E] text-sm sm:text-base shadow-lg"
              >
                {(state?.ponds || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === 'te' ? p.nameTe : p.name} ({SPECIES_META[p.species]?.label[lang]})
                  </option>
                ))}
              </select>
            )
          }
        />

        {/* Latest 6 Parameters Grid with Circular Gauges */}
        {latest && threshold && activePond && (
          <section className="ag-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-sky-600" />
                  <span>
                    {lang === 'te' ? activePond.nameTe : activePond.name} —{' '}
                    {STAGE_META[activePond.stage]?.label[lang]}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'te' ? 'చివరిగా నమోదు: ' : 'Last recorded: '}
                  {new Date(latest.timestamp).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <DataSourceTag isDemo={latest.isDemo} label={latest.sourceLabel} />
                <SpeakButton
                  text={
                    lang === 'te'
                      ? `${activePond.nameTe} లో ఆక్సిజన్ ${latest.do}, pH ${latest.ph}, ఉష్ణోగ్రత ${latest.temperature} డిగ్రీలు, లవణీయత ${latest.salinity}, NH3 అమోనియా ${latest.nh3} గా ఉంది.`
                      : `Latest readings: DO ${latest.do} mg/L, pH ${latest.ph}, Temp ${latest.temperature} C, Salinity ${latest.salinity} ppt, NH3-N ${latest.nh3} mg/L.`
                  }
                  id="wq_summary"
                  size="sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {[
                {
                  key: 'do',
                  name: lang === 'te' ? 'ఆక్సిజన్ (DO)' : 'Dissolved Oxygen (DO)',
                  num: latest.do,
                  max: 10,
                  unit: 'mg/L',
                  color: '#0284c7',
                  status: evaluateParameter(latest.do, threshold.do),
                  safe: `${threshold.do.safeMin}+ mg/L`,
                },
                {
                  key: 'ph',
                  name: 'pH (unitless)',
                  num: latest.ph,
                  max: 10,
                  unit: 'pH',
                  color: '#16a34a',
                  status: evaluateParameter(latest.ph, threshold.ph),
                  safe: `${threshold.ph.safeMin}–${threshold.ph.safeMax}`,
                },
                {
                  key: 'temperature',
                  name: lang === 'te' ? 'నీటి ఉష్ణోగ్రత' : 'Water Temperature',
                  num: latest.temperature,
                  max: 40,
                  unit: '°C',
                  color: '#f59e0b',
                  status: evaluateParameter(latest.temperature, threshold.temperature),
                  safe: `${threshold.temperature.safeMin}–${threshold.temperature.safeMax}°C`,
                },
                {
                  key: 'salinity',
                  name: lang === 'te' ? 'లవణీయత' : 'Salinity',
                  num: latest.salinity,
                  max: 35,
                  unit: 'ppt',
                  color: '#0d9488',
                  status: evaluateParameter(latest.salinity, threshold.salinity),
                  safe: `${threshold.salinity.safeMin}–${threshold.salinity.safeMax} ppt`,
                },
                {
                  key: 'nh3',
                  name: lang === 'te' ? `NH₃-N (TAN ${latest.tan})` : `NH₃-N (TAN ${latest.tan})`,
                  num: latest.nh3,
                  max: 0.3,
                  unit: 'mg/L',
                  color: '#e11d48',
                  status: evaluateParameter(latest.nh3, threshold.nh3),
                  safe: `NH₃-N ≤ ${threshold.nh3.safeMax} mg/L`,
                },
                {
                  key: 'transparency',
                  name: lang === 'te' ? 'నీటి స్వచ్ఛత (Secchi)' : 'Water Transparency',
                  num: latest.transparencyCm ?? 35,
                  max: 70,
                  unit: 'cm',
                  color: '#6366f1',
                  status:
                    typeof latest.transparencyCm === 'number'
                      ? evaluateParameter(latest.transparencyCm, threshold.transparency)
                      : ('safe' as const),
                  safe: `${threshold.transparency.safeMin}–${threshold.transparency.safeMax} cm`,
                },
              ].map((card) => (
                <div
                  key={card.key}
                  className="p-4 rounded-2xl bg-gradient-to-br from-sky-50/90 via-white to-teal-50/40 border border-sky-200/80 space-y-2.5"
                >
                  <CircularGauge
                    value={card.num}
                    max={card.max}
                    label={card.name}
                    unit={card.unit}
                    color={card.color}
                  />
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-sky-100">
                    <ParamStatusBadge status={card.status} />
                    <span className="text-[11px] font-semibold text-slate-500">
                      {lang === 'te' ? 'సురక్షితం: ' : 'Safe: '}
                      {card.safe}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trend Chart */}
        {threshold && (
          <section className="ag-card rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#0F3D6E]">
                {lang === 'te' ? 'నీటి మార్పుల గ్రాఫ్' : 'Parameter Trend Chart'}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { k: 'do', label: 'DO (mg/L)' },
                    { k: 'ph', label: 'pH' },
                    { k: 'temperature', label: 'Temp (°C)' },
                    { k: 'salinity', label: 'Salinity (ppt)' },
                    { k: 'nh3', label: 'NH₃-N (mg/L)' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.k}
                    type="button"
                    onClick={() => setSelectedMetric(m.k)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                      selectedMetric === m.k
                        ? 'bg-[#0F3D6E] text-white shadow'
                        : 'bg-sky-50 text-[#0F3D6E] hover:bg-sky-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <SimpleTrendChart
              data={chartData}
              unit={
                selectedMetric === 'do' || selectedMetric === 'nh3'
                  ? 'mg/L'
                  : selectedMetric === 'temperature'
                    ? '°C'
                    : selectedMetric === 'salinity'
                      ? 'ppt'
                      : ''
              }
              safeMin={threshold[selectedMetric]?.safeMin}
              safeMax={threshold[selectedMetric]?.safeMax}
            />
          </section>
        )}

        {/* Manual Reading Entry Form */}
        <section className="ag-card rounded-3xl p-5 sm:p-6 border-2 border-emerald-200 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            <span>
              {lang === 'te'
                ? 'కొత్త నీటి పరీక్ష విలువలు నమోదు చేయండి (Manual Entry)'
                : 'Enter Manual Water Quality Test'}
            </span>
          </h2>

          {msg && (
            <div
              className={`p-3.5 rounded-2xl text-sm font-bold ${
                msg.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {msg.text}
            </div>
          )}

          <form onSubmit={handleManualSubmit} className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'ఆక్సిజన్ DO (mg/L) *' : 'Dissolved Oxygen (mg/L) *'}
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={doVal}
                onChange={(e) => setDoVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                pH (unitless) *
              </label>
              <input
                type="number"
                step="0.05"
                required
                value={phVal}
                onChange={(e) => setPhVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'ఉష్ణోగ్రత (°C) *' : 'Temperature (°C) *'}
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={tempVal}
                onChange={(e) => setTempVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'లవణీయత (ppt) *' : 'Salinity (ppt) *'}
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={salVal}
                onChange={(e) => setSalVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'మొత్తం అమోనియా TAN (mg/L) *' : 'Total Ammonia TAN (mg/L) *'}
              </label>
              <input
                type="number"
                step="0.05"
                required
                value={tanVal}
                onChange={(e) => setTanVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
              <span className="text-[11px] text-slate-500">
                NH₃-N is automatically calculated from TAN, pH & Temp.
              </span>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'నీటి స్వచ్ఛత (Secchi cm)' : 'Transparency (Secchi cm)'}
              </label>
              <input
                type="number"
                step="1"
                value={transVal}
                onChange={(e) => setTransVal(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>
            <div className="sm:col-span-3 flex flex-wrap gap-3 items-center">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === 'te' ? 'అదనపు గమనిక (ఐచ్ఛికం)' : 'Optional notes (e.g. morning 6am kit test)'}
                className="flex-1 min-w-[220px] px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-base shadow-lg cursor-pointer"
              >
                {submitting
                  ? 'Saving...'
                  : lang === 'te'
                    ? 'రీడింగ్ సేవ్ చేసి AI పరీక్ష చేయండి'
                    : 'Save Reading & Run AI Check'}
              </button>
            </div>
          </form>
        </section>

        {/* Honest Future IoT Sensor Architecture */}
        <section className="bg-gradient-to-r from-slate-900 to-[#0F3D6E] text-slate-100 rounded-3xl p-5 shadow-md space-y-2">
          <div className="flex items-center gap-2 font-extrabold text-sky-300">
            <Cpu className="w-5 h-5" />
            <span>
              {lang === 'te'
                ? 'భవిష్యత్ IoT సెన్సార్ ఇంటిగ్రేషన్ ఆర్కిటెక్చర్ (Honest Status)'
                : 'Future IoT Sensor Integration Architecture'}
            </span>
          </div>
          <p className="text-sm text-slate-300">
            <strong>Status: Not Connected to Physical Hardware.</strong>{' '}
            {lang === 'te'
              ? 'ప్రస్తుతం ఏ భౌతిక IoT సెన్సార్లు కనెక్ట్ చేయబడలేదు. పైన చూపిన డేటా DEMO DATA లేదా రైతు నమోదు చేసిన మాన్యువల్ రీడింగ్స్ మాత్రమే.'
              : 'No physical IoT probes are connected. All values shown are clearly labeled DEMO DATA or Farmer Manual Entries. The API layer (/api/readings) accepts standardized JSON payloads ready for future LoRaWAN / MQTT / ESP32 gateways.'}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
