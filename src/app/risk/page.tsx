'use client';

import React from 'react';
import { ShieldAlert, Cpu, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { ParamStatusBadge, RiskBadge } from '@/components/StatusBadge';
import { SpeakButton } from '@/components/SpeakButton';
import { PageHero } from '@/components/PageHero';
import { CircularGauge } from '@/components/AquaIllustrations';

export default function RiskPredictionPage() {
  const { lang, state } = useAqua();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/ai-risk-hero.jpg"
          imageAlt="Smart AI aquaculture pond telemetry analytics visualization"
          badge="EXPLAINABLE_RULE_ENGINE_V1"
          title={
            lang === 'te'
              ? 'AI ముందస్తు ప్రమాద అంచనా'
              : 'AI Early Warning & Risk Prediction'
          }
          subtitle={
            lang === 'te'
              ? 'నీటి విలువలు, ఆకస్మిక మార్పులు, వాతావరణం, పెంపకం దశ మరియు మరణాల నివేదికలను విశ్లేషించి స్పష్టమైన కారణాలతో హెచ్చరిస్తుంది.'
              : 'Transparent rule-based risk scoring across water quality, sudden 24h shifts, weather rainfall, stage vulnerability, and health reports.'
          }
          theme="navy"
          compact
        />

        <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs sm:text-sm font-semibold text-amber-900 shadow-xs">
          {state?.assessments[0]?.validationNotice[lang] ||
            'Explainable rule-based MVP engine. Future trained ML models can plug into this architecture once validated with field outcomes.'}
        </div>

        {/* Per-Pond Explainable Assessments */}
        <div className="space-y-5">
          {(state?.assessments || []).map((a) => {
            const scoreColor =
              a.riskLevel === 'HIGH'
                ? '#dc2626'
                : a.riskLevel === 'MODERATE'
                  ? '#d97706'
                  : '#16a34a';

            return (
              <div
                key={a.pondId}
                className={`ag-card rounded-3xl p-5 sm:p-6 border-2 space-y-4 ${
                  a.riskLevel === 'HIGH'
                    ? 'border-red-300'
                    : a.riskLevel === 'MODERATE'
                      ? 'border-amber-300'
                      : 'border-emerald-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
                      <CircularGauge
                        value={a.riskScore}
                        max={100}
                        label="Risk Score"
                        unit="/100"
                        color={scoreColor}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold text-[#0F3D6E]">
                          {lang === 'te' ? a.pondNameTe : a.pondName}
                        </h2>
                        <RiskBadge level={a.riskLevel} />
                      </div>
                      <p className="text-base font-bold text-slate-800">{a.summary[lang]}</p>
                      <p className="text-base font-extrabold text-emerald-800">
                        👉 {a.primaryAction[lang]}
                      </p>
                    </div>
                  </div>
                  <SpeakButton
                    text={`${a.headline[lang]}. ${a.summary[lang]} ${a.primaryAction[lang]}`}
                    id={`risk_page_${a.pondId}`}
                    size="md"
                  />
                </div>

                {a.factors.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      {lang === 'te'
                        ? 'ప్రస్తుతం ప్రమాద కారణాలు ఏవీ గుర్తించబడలేదు. చెరువు ఆరోగ్యంగా ఉంది.'
                        : 'No risk factors triggered. All parameters and conditions look safe.'}
                    </span>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-3.5">
                    {a.factors.map((f) => (
                      <div
                        key={f.id}
                        className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-sky-50/40 border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0F3D6E] text-sm flex items-center gap-1.5">
                            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                            {f.title[lang]}
                          </span>
                          <ParamStatusBadge status={f.severity} />
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700">
                          <strong>{lang === 'te' ? 'ఏమి మారింది: ' : 'What changed: '}</strong>
                          {f.whatChanged[lang]}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700">
                          <strong>{lang === 'te' ? 'ఎందుకు ప్రమాదం: ' : 'Why dangerous: '}</strong>
                          {f.whyDangerous[lang]}
                        </p>
                        <p className="text-xs sm:text-sm font-bold text-emerald-800">
                          <strong>{lang === 'te' ? 'ఏం చేయాలి: ' : 'Next step: '}</strong>
                          {f.action[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Future ML Architecture Card */}
        <div className="bg-gradient-to-r from-[#091834] to-[#0F3D6E] text-slate-100 rounded-3xl p-5 shadow-md space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-300">
            <Cpu className="w-5 h-5" />
            <span>Future ML Model Pipeline Architecture</span>
          </div>
          <p className="text-sm text-slate-300">
            Today, AquaRaksha AI uses an explainable weighted rule engine so every warning is transparent to farmers. As verified farm outcomes (harvest survival, lab disease confirmations, and time-series sensor logs) are collected, gradient-boosted or sequence anomaly models can plug into the same `assessPondRisk` contract.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
