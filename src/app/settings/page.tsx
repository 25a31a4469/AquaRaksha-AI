'use client';

import React, { useState } from 'react';
import { Settings, Volume2, Wifi } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { AP_DISTRICTS } from '@/lib/ap-districts';
import { LanguageCode } from '@/types/aquaraksha';
import { PageHero } from '@/components/PageHero';

export default function SettingsPage() {
  const {
    lang,
    setLang,
    state,
    refreshState,
    lowBandwidth,
    setLowBandwidth,
    speechRate,
    setSpeechRate,
    speak,
  } = useAqua();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [villageDraft, setVillageDraft] = useState<string | null>(null);
  const [districtDraft, setDistrictDraft] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const name = nameDraft ?? state?.activeFarmer.name ?? '';
  const village = villageDraft ?? state?.activeFarmer.village ?? '';
  const districtId = districtDraft ?? state?.activeFarmer.districtId ?? 'konaseema';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state?.activeFarmer) return;
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmerId: state.activeFarmer.id,
        name,
        village,
        districtId,
        preferredLanguage: lang,
      }),
    });
    if (res.ok) {
      setSavedMsg(
        lang === 'te' ? 'మీ వివరాలు సేవ్ చేయబడ్డాయి!' : 'Profile settings saved!'
      );
      await refreshState();
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl">
        <PageHero
          imageSrc="/images/welcome-hero.jpg"
          imageAlt="Coastal Andhra Pradesh aquaculture landscape"
          badge={lang === 'te' ? 'రైతు ప్రొఫైల్' : 'Account & Preferences'}
          title={lang === 'te' ? 'రైతు ప్రొఫైల్ & సెట్టింగ్స్' : 'Farmer Profile & Settings'}
          subtitle={
            lang === 'te'
              ? 'మీ పేరు, గ్రామం, భాష మరియు వాయిస్ వేగాన్ని మీ సౌకర్యానికి అనుగుణంగా మార్చుకోండి.'
              : 'Customize your language, Andhra Pradesh location, audio speed, and low-bandwidth preferences.'
          }
          theme="emerald"
          compact
        />

        <div className="ag-card rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#0F3D6E]" />
            <span>{lang === 'te' ? 'రైతు వివరాలు' : 'Farmer Profile'}</span>
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'రైతు పేరు' : 'Farmer Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'జిల్లా' : 'AP District'}
                </label>
                <select
                  value={districtId}
                  onChange={(e) => setDistrictDraft(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
                >
                  {AP_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {lang === 'te' ? `${d.nameTe} (${d.nameEn})` : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'గ్రామం' : 'Village'}
                </label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillageDraft(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {lang === 'te' ? 'యాప్ భాష (Language)' : 'App Language'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { c: 'te', l: 'తెలుగు' },
                    { c: 'en', l: 'English' },
                    { c: 'hi', l: 'हिन्दी' },
                  ] as { c: LanguageCode; l: string }[]
                ).map((item) => (
                  <button
                    key={item.c}
                    type="button"
                    onClick={() => setLang(item.c)}
                    className={`py-3 rounded-xl font-bold border cursor-pointer transition ${
                      lang === item.c
                        ? 'bg-[#0F3D6E] text-white border-[#0F3D6E] shadow'
                        : 'bg-slate-50 text-slate-700 border-slate-300'
                    }`}
                  >
                    {item.l}
                  </button>
                ))}
              </div>
            </div>

            {savedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-sm">
                {savedMsg}
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold shadow cursor-pointer"
            >
              {lang === 'te' ? 'మార్పులు సేవ్ చేయండి' : 'Save Settings'}
            </button>
          </form>
        </div>

        {/* Voice & Low Bandwidth Settings */}
        <div className="ag-card rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F3D6E] flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-sky-600" />
            <span>{lang === 'te' ? 'వాయిస్ & ఇంటర్నెట్ సెట్టింగ్స్' : 'Voice & Bandwidth'}</span>
          </h2>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              {lang === 'te' ? `మాట్లాడే వేగం (${speechRate}x)` : `Voice Playback Speed (${speechRate}x)`}
            </label>
            <input
              type="range"
              min="0.7"
              max="1.2"
              step="0.05"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="w-full"
            />
            <button
              type="button"
              onClick={() =>
                speak(
                  lang === 'te'
                    ? 'ఇది ఆక్వారక్ష AI వాయిస్ పరీక్ష. మీ చెరువు సురక్షితంగా ఉంది.'
                    : 'This is an AquaRaksha voice playback test.',
                  'settings_test'
                )
              }
              className="mt-2 px-4 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-[#0F3D6E] font-bold text-sm cursor-pointer"
            >
              {lang === 'te' ? '🔊 వాయిస్ పరీక్షించండి' : '🔊 Test Voice Speed'}
            </button>
          </div>

          <label className="flex items-center justify-between p-4 rounded-2xl bg-sky-50/70 border border-sky-200 cursor-pointer">
            <span className="flex items-center gap-2 font-bold text-sm text-slate-800">
              <Wifi className="w-5 h-5 text-emerald-600" />
              <span>
                {lang === 'te'
                  ? 'తక్కువ ఇంటర్నెట్ మోడ్ (Low-Bandwidth Mode)'
                  : 'Low-Bandwidth Rural Network Mode'}
              </span>
            </span>
            <input
              type="checkbox"
              checked={lowBandwidth}
              onChange={(e) => setLowBandwidth(e.target.checked)}
              className="w-5 h-5"
            />
          </label>
        </div>
      </div>
    </AppShell>
  );
}
