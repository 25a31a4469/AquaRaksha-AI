'use client';

import React, { useState } from 'react';
import { Bell, Check, MessageSquare } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SpeakButton } from '@/components/SpeakButton';
import { DataSourceTag, RiskBadge } from '@/components/StatusBadge';
import { AlertCategory } from '@/types/aquaraksha';
import { PageHero } from '@/components/PageHero';

const CATEGORY_LABELS: Record<AlertCategory, { te: string; en: string }> = {
  WATER_QUALITY: { te: 'నీటి నాణ్యత', en: 'Water Quality' },
  LOW_OXYGEN: { te: 'తక్కువ ఆక్సిజన్', en: 'Low Oxygen' },
  WEATHER: { te: 'వాతావరణం', en: 'Weather' },
  POSSIBLE_DISEASE: { te: 'వ్యాధి అనుమానం', en: 'Possible Disease' },
  UNUSUAL_MORTALITY: { te: 'అసాధారణ మరణాలు', en: 'Unusual Mortality' },
  MAINTENANCE: { te: 'చెరువు నిర్వహణ', en: 'Maintenance' },
};

export default function AlertsPage() {
  const { lang, state, refreshState } = useAqua();
  const [filterCat, setFilterCat] = useState<string>('ALL');

  const handleAck = async (alertId: string) => {
    await fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alertId }),
    });
    await refreshState();
  };

  const alerts = (state?.alerts || []).filter((a) =>
    filterCat === 'ALL' ? true : a.category === filterCat
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/alerts-shield.jpg"
          imageAlt="Twilight shrimp farm with protective lights and aerators"
          badge={lang === 'te' ? '24x7 చెరువు రక్షణ కేంద్రం' : 'Smart Protection Center'}
          title={lang === 'te' ? 'హెచ్చరికలు & నోటిఫికేషన్లు' : 'Alerts & Notifications'}
          subtitle={
            lang === 'te'
              ? 'ప్రతి హెచ్చరిక పక్కన ఉన్న స్పీకర్ నొక్కి తెలుగులో స్పష్టమైన సూచనలను వినవచ్చు.'
              : 'Prioritized water, weather, and health warnings with instant Telugu audio playback.'
          }
          theme="navy"
          compact
          rightSlot={
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="px-4 py-3 rounded-2xl border border-white/40 bg-white/95 font-bold text-sm text-[#0F3D6E] shadow-lg"
            >
              <option value="ALL">{lang === 'te' ? 'అన్ని హెచ్చరికలు' : 'All Categories'}</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {lang === 'te' ? v.te : v.en}
                </option>
              ))}
            </select>
          }
        />

        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="ag-card rounded-3xl p-8 text-center text-slate-500 font-semibold flex flex-col items-center gap-2">
              <Bell className="w-8 h-8 text-sky-400" />
              <span>{lang === 'te' ? 'ఈ విభాగంలో హెచ్చరికలు లేవు.' : 'No alerts in this category.'}</span>
            </div>
          ) : (
            alerts.map((al) => (
              <div
                key={al.id}
                className={`ag-card rounded-3xl p-5 border-2 space-y-3 ${
                  al.severity === 'HIGH'
                    ? 'border-red-300 bg-gradient-to-r from-white to-red-50/50'
                    : al.severity === 'MODERATE'
                      ? 'border-amber-300 bg-gradient-to-r from-white to-amber-50/50'
                      : 'border-emerald-200 bg-gradient-to-r from-white to-emerald-50/50'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <RiskBadge level={al.severity} />
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-[#0F3D6E] border border-sky-200">
                        {CATEGORY_LABELS[al.category]?.[lang === 'te' ? 'te' : 'en'] || al.category}
                      </span>
                      <DataSourceTag isDemo={al.isDemo} label={al.source} />
                    </div>
                    <h2 className="text-lg font-extrabold text-[#0F3D6E]">{al.title[lang]}</h2>
                  </div>

                  <SpeakButton
                    text={`${al.title[lang]}. ${al.explanation[lang]} ${al.instruction[lang]}`}
                    id={`al_${al.id}`}
                    size="md"
                  />
                </div>

                <p className="text-base font-semibold text-slate-800">{al.explanation[lang]}</p>
                <p className="text-base font-extrabold text-emerald-800 bg-emerald-50/90 p-3.5 rounded-2xl border border-emerald-200">
                  👉 {al.instruction[lang]}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                  <span>{new Date(al.timestamp).toLocaleString()}</span>
                  {al.acknowledged ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <Check className="w-4 h-4" />
                      {lang === 'te' ? 'చదివినట్లు గుర్తించబడింది' : 'Acknowledged'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAck(al.id)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer"
                    >
                      {lang === 'te' ? 'సరే, చూశాను (Acknowledge)' : 'Mark as Seen'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Honest Future SMS & WhatsApp Integration Architecture */}
        <section className="bg-gradient-to-r from-slate-900 to-[#0F3D6E] text-slate-100 rounded-3xl p-5 shadow-md space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-300">
            <MessageSquare className="w-5 h-5" />
            <span>Future SMS & WhatsApp Alert Delivery Architecture</span>
          </div>
          <p className="text-sm text-slate-300">
            <strong>Status: {state?.integrations.smsWhatsapp.configured ? 'Configured' : 'Not Configured in Demo Environment'}.</strong>{' '}
            {state?.integrations.smsWhatsapp.note} In production, critical Telugu alerts dispatch via Twilio SMS / WhatsApp Business Cloud API with interactive voice IVR fallback.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
