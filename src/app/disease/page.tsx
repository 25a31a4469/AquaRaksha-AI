'use client';

import React, { useState } from 'react';
import { Stethoscope, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SpeakButton } from '@/components/SpeakButton';
import { DataSourceTag } from '@/components/StatusBadge';
import { PageHero } from '@/components/PageHero';

const SYMPTOMS = [
  {
    id: 'surface_gasping',
    te: 'పైకి వచ్చి గాలి పీల్చడం (Surface Gasping)',
    en: 'Swimming near surface / gasping',
  },
  {
    id: 'white_spots',
    te: 'పెంకుపై తెల్ల మచ్చలు (White Spots)',
    en: 'White spots on shell',
  },
  {
    id: 'red_gills',
    te: 'ఎర్రబడిన మొప్పలు / కాళ్ళు (Red Gills/Legs)',
    en: 'Reddish gills or appendages',
  },
  {
    id: 'shell_lesions',
    te: 'మెత్తని పెంకు / గాయాలు (Soft Shell/Lesions)',
    en: 'Soft shell or body lesions',
  },
];

export default function DiseasePage() {
  const { lang, state, refreshState } = useAqua();
  const [selectedPondId, setSelectedPondId] = useState<string>('');
  const [mortalityLevel, setMortalityLevel] = useState<'none' | 'few' | 'moderate' | 'high'>('few');
  const [reducedFeeding, setReducedFeeding] = useState(true);
  const [abnormalSwimming, setAbnormalSwimming] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const pondId = selectedPondId || state?.ponds[0]?.id || '';

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pondId) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/disease', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pondId,
          mortalityLevel,
          reducedFeeding,
          abnormalSwimming,
          visibleSymptoms: selectedSymptoms,
          notes,
        }),
      });
      if (res.ok) {
        setStatusMsg(
          lang === 'te'
            ? 'మీ ఆరోగ్య నివేదిక నమోదు చేయబడింది. నీటి చరిత్రతో కలిపి ముందస్తు హెచ్చరిక రూపొందించబడింది.'
            : 'Symptom report logged and cross-checked with water history.'
        );
        setNotes('');
        await refreshState();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/health-inspection.jpg"
          imageAlt="Healthy shrimp and aquaculture water sample inspection"
          badge={lang === 'te' ? 'ఆరోగ్య పర్యవేక్షణ (ఉదాహరణ చిత్రం మాత్రమే)' : 'Health Monitoring (Illustrative Only)'}
          title={lang === 'te' ? 'వ్యాధి & ఆరోగ్య ప్రమాద నివేదిక' : 'Disease & Health Risk Alerts'}
          subtitle={
            lang === 'te'
              ? 'అసాధారణ మరణాలు, మేత తగ్గుదల లేదా వింత కదలికలను నమోదు చేసి వెంటనే ముందస్తు జాగ్రత్తలు తెలుసుకోండి.'
              : 'Report mortality, feeding drops, or abnormal behaviour to cross-check water history and escalate to aquaculture specialists.'
          }
          theme="rose"
          compact
        />

        <div className="p-4 rounded-2xl bg-amber-50/95 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex items-start gap-2.5 shadow-xs">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" />
          <span>
            {lang === 'te'
              ? 'ముఖ్య గమనిక: నీటి రీడింగ్‌లు, లక్షణాలు లేదా పై ఉదాహరణ చిత్రం ఆధారంగా ఈ యాప్ వ్యాధిని ఖచ్చితంగా నిర్ధారించదు. ఇది కేవలం ముందస్తు హెచ్చరిక మాత్రమే — ఖచ్చితమైన పరీక్షకు ఆక్వా నిపుణుడిని సంప్రదించండి.'
              : 'Important: Photographs are illustrative only. AquaRaksha AI cannot confirm a disease diagnosis from water readings or symptoms alone. Consult a qualified aquaculture lab for definitive diagnosis.'}
          </span>
        </div>

        {/* Report Form */}
        <form
          onSubmit={handleSubmit}
          className="ag-card rounded-3xl p-5 sm:p-6 border-2 border-rose-200 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-rose-600" />
            <span>
              {lang === 'te' ? 'చెరువులో కనిపించిన లక్షణాలను ఎంచుకోండి' : 'Report Pond Symptoms'}
            </span>
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'చెరువును ఎంచుకోండి' : 'Select Pond'}
              </label>
              <select
                value={pondId}
                onChange={(e) => setSelectedPondId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base font-bold"
              >
                {(state?.ponds || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {lang === 'te' ? p.nameTe : p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'మరణాల స్థాయి (Deaths)' : 'Unusual Mortality Level'}
              </label>
              <select
                value={mortalityLevel}
                onChange={(e) =>
                  setMortalityLevel(e.target.value as 'none' | 'few' | 'moderate' | 'high')
                }
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              >
                <option value="none">
                  {lang === 'te' ? 'మరణాలు లేవు (None)' : 'None'}
                </option>
                <option value="few">
                  {lang === 'te' ? 'కొద్దిగా ఉన్నాయి (Few)' : 'Few observed'}
                </option>
                <option value="moderate">
                  {lang === 'te' ? 'మధ్యస్థంగా చనిపోతున్నాయి (Moderate)' : 'Moderate mortality'}
                </option>
                <option value="high">
                  {lang === 'te' ? 'ఎక్కువగా చనిపోతున్నాయి (High)' : 'High / Sudden mortality'}
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-sky-50 border border-sky-200 font-bold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={reducedFeeding}
                onChange={(e) => setReducedFeeding(e.target.checked)}
                className="w-5 h-5"
              />
              <span>{lang === 'te' ? 'మేత తగ్గింది (Reduced Feeding)' : 'Reduced Feeding'}</span>
            </label>
            <label className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-sky-50 border border-sky-200 font-bold text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={abnormalSwimming}
                onChange={(e) => setAbnormalSwimming(e.target.checked)}
                className="w-5 h-5"
              />
              <span>
                {lang === 'te'
                  ? 'అసాధారణంగా ఈదుతున్నాయి (Abnormal Swimming)'
                  : 'Abnormal Swimming'}
              </span>
            </label>
          </div>

          <div>
            <p className="text-sm font-bold text-slate-700 mb-2">
              {lang === 'te' ? 'కనిపించిన ఇతర లక్షణాలు:' : 'Visible Abnormalities:'}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {SYMPTOMS.map((sym) => {
                const checked = selectedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`text-left px-4 py-3 rounded-2xl border font-semibold text-sm cursor-pointer transition ${
                      checked
                        ? 'bg-rose-50 border-rose-400 text-rose-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {checked ? '☑️ ' : '⬜ '}
                    {lang === 'te' ? sym.te : sym.en}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'te' ? 'ఇతర వివరాలు రాయండి (ఐచ్ఛికం)' : 'Additional observations...'}
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
          />

          {statusMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm">
              {statusMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-extrabold text-base shadow-lg cursor-pointer"
          >
            {submitting
              ? 'Analyzing...'
              : lang === 'te'
                ? 'నివేదిక పంపి ప్రమాదం తనిఖీ చేయండి'
                : 'Submit Health Report & Check Risk'}
          </button>
        </form>

        {/* Recent Disease Risk Reports */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F3D6E]">
            {lang === 'te' ? 'ఇటీవలి ఆరోగ్య నివేదికలు' : 'Recent Health & Risk Reports'}
          </h2>
          {(state?.diseaseReports || []).length === 0 ? (
            <div className="ag-card rounded-2xl p-5 text-sm text-slate-500">
              {lang === 'te' ? 'ఇంకా ఆరోగ్య నివేదికలు లేవు.' : 'No health symptom reports logged.'}
            </div>
          ) : (
            (state?.diseaseReports || []).map((rep) => (
              <div
                key={rep.id}
                className="ag-card rounded-3xl p-5 border-2 border-rose-200 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DataSourceTag isDemo={rep.isDemo} />
                  <SpeakButton
                    text={`${rep.possibleRiskSummary[lang]} ${rep.recommendedAction[lang]}`}
                    id={`dis_${rep.id}`}
                    size="sm"
                  />
                </div>
                <p className="font-bold text-slate-900">{rep.possibleRiskSummary[lang]}</p>
                <p className="font-extrabold text-emerald-800 text-sm">
                  👉 {rep.recommendedAction[lang]}
                </p>
                <p className="text-xs text-amber-800 font-semibold">{rep.disclaimer[lang]}</p>
              </div>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}
