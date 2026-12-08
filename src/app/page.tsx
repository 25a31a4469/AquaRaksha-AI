'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mic, ShieldCheck, ArrowRight, UserPlus, Volume2, Sparkles } from 'lucide-react';
import { useAqua } from '@/context/AquaContext';
import { LanguageCode } from '@/types/aquaraksha';
import { AquaLogoMark } from '@/components/AquaIllustrations';

export default function WelcomePage() {
  const router = useRouter();
  const { lang, setLang, speak, setVoiceModalOpen } = useAqua();
  const [heroImgError, setHeroImgError] = useState(false);

  const chooseLanguage = (code: LanguageCode) => {
    setLang(code);
    if (code === 'te') {
      speak('ఆక్వారక్ష AI కి స్వాగతం. మీ చెరువు పరిస్థితిని ఇక్కడ సులభంగా తెలుసుకోండి.', 'welcome');
    } else if (code === 'hi') {
      speak('एक्वारक्षा AI में आपका स्वागत है। अपने तालाब की स्थिति यहाँ जानें।', 'welcome', 'hi');
    } else {
      speak('Welcome to AquaRaksha AI. Your smart guardian for fish and shrimp ponds.', 'welcome', 'en');
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-hidden">
      {/* Panoramic Coastal Andhra Pradesh Sunrise Hero Background */}
      <div className="absolute inset-0 z-0">
        {!heroImgError ? (
          <Image
            src="/images/welcome-hero.jpg"
            alt="Andhra Pradesh coastal aquaculture ponds at sunrise"
            fill
            priority
            sizes="100vw"
            onError={() => setHeroImgError(true)}
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#092748] via-[#0369a1] to-[#16a34a]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071f38]/85 via-[#0F3D6E]/72 to-[#063327]/88" />
      </div>

      <div className="relative z-10 max-w-4xl w-full mx-auto space-y-6 p-4 sm:p-8 pt-6 sm:pt-12">
        {/* Glassmorphic Brand Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/60 p-6 sm:p-9 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-sky-50 to-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold shadow-xs">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Andhra Pradesh Aquaculture Guardian • ఆంధ్రప్రదేశ్ రైతు మిత్రుడు</span>
          </div>

          <div className="flex justify-center">
            <AquaLogoMark className="w-20 h-20 shadow-lg rounded-3xl" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0F3D6E] tracking-tight">
              {lang === 'te'
                ? 'ఆక్వారక్ష AI'
                : lang === 'hi'
                  ? 'एक्वारक्षा AI'
                  : 'AquaRaksha AI'}
            </h1>
            <p className="text-base sm:text-xl font-bold text-emerald-800">
              {lang === 'te'
                ? 'మీ చెరువు... మా బాధ్యత! చేపలు & రొయ్యల పెంపకానికి స్మార్ట్ రక్షణ.'
                : lang === 'hi'
                  ? 'आपके मछली और झींगा तालाब का स्मार्ट रक्षक'
                  : "Your Fish & Shrimp Farm's Smart Guardian"}
            </p>
          </div>

          {/* Language Selection Buttons */}
          <div className="pt-2">
            <p className="text-xs sm:text-sm font-bold text-slate-500 mb-3">
              భాషను ఎంచుకోండి / Choose Language / भाषा चुनें
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { code: 'te' as LanguageCode, title: 'తెలుగు', sub: 'Telugu (Default)' },
                { code: 'en' as LanguageCode, title: 'English', sub: 'ఇంగ్లీష్' },
                { code: 'hi' as LanguageCode, title: 'हिन्दी', sub: 'Hindi' },
              ].map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => chooseLanguage(item.code)}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer text-center ${
                      active
                        ? 'bg-gradient-to-br from-[#0F3D6E] to-[#0369a1] text-white border-[#0F3D6E] shadow-lg scale-[1.02]'
                        : 'bg-sky-50/80 text-[#0F3D6E] border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <div className="text-lg sm:text-xl font-extrabold">{item.title}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        active ? 'text-sky-200' : 'text-slate-500'
                      }`}
                    >
                      {item.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-lg shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className="w-6 h-6" />
              <span>
                {lang === 'te'
                  ? 'డెమో ఫామ్ చూడండి'
                  : lang === 'hi'
                    ? 'डेमो फार्म देखें'
                    : 'Open Farm Dashboard'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <Link
              href="/auth"
              className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-[#0F3D6E] to-[#0369a1] hover:opacity-95 text-white font-extrabold text-lg shadow-lg flex items-center justify-center gap-2 transition"
            >
              <UserPlus className="w-6 h-6" />
              <span>
                {lang === 'te'
                  ? 'రైతు లాగిన్ / రిజిస్టర్'
                  : lang === 'hi'
                    ? 'किसान लॉगिन / पंजीकरण'
                    : 'Farmer Login / Register'}
              </span>
            </Link>
          </div>

          {/* Instant Voice Preview */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setVoiceModalOpen(true);
                router.push('/assistant');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-[#0F3D6E] font-bold text-base transition cursor-pointer"
            >
              <Mic className="w-5 h-5 text-emerald-600" />
              <span>
                {lang === 'te'
                  ? '🎙️ తెలుగులో మాట్లాడి అడగండి'
                  : '🎙️ Try Telugu Voice Assistant'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                speak(
                  lang === 'te'
                    ? 'నమస్కారం రైతు సోదరా! ఆక్వారక్ష AI తో మీ చెరువులో ఆక్సిజన్, వాతావరణం మరియు ప్రమాదాలను ముందే తెలుసుకోవచ్చు.'
                    : 'Namaskaram! AquaRaksha AI helps monitor pond water quality and warns you early in Telugu.',
                  'intro'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>{lang === 'te' ? 'పరిచయం వినండి' : 'Listen Intro'}</span>
            </button>
          </div>
        </div>

        {/* Visual Photo Feature Cards */}
        <div className="grid sm:grid-cols-3 gap-3.5">
          {[
            {
              img: '/images/water-testing.jpg',
              te: 'నీటి పరీక్ష',
              en: 'Water Monitoring',
              descTe: 'ఆక్సిజన్, pH, అమోనియా స్థితిని సులభంగా చూడండి.',
              descEn: 'Monitor DO, pH, Temp, Salinity & Ammonia.',
            },
            {
              img: '/images/ai-risk-hero.jpg',
              te: 'AI ముందస్తు హెచ్చరిక',
              en: 'AI Early Warning',
              descTe: 'ప్రమాదం రాకముందే ఎరుపు/పసుపు సిగ్నల్ & పరిష్కారం.',
              descEn: 'Explainable risk alerts before farm losses occur.',
            },
            {
              img: '/images/voice-farmer.jpg',
              te: 'తెలుగు వాయిస్ సహాయం',
              en: 'Telugu Voice AI',
              descTe: 'చదవలేకపోయినా మైక్ నొక్కి అడిగి వినవచ్చు.',
              descEn: 'Ask by voice and listen to clear Telugu guidance.',
            },
          ].map((card, i) => (
            <div
              key={i}
              className="group bg-white/95 backdrop-blur-md rounded-2xl overflow-hidden border border-white/60 shadow-xl transition hover:-translate-y-1"
            >
              <div className="h-28 overflow-hidden relative">
                <Image
                  src={card.img}
                  alt={card.en}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                <div className="absolute bottom-2 left-3 font-extrabold text-white text-base">
                  {lang === 'te' ? card.te : card.en}
                </div>
              </div>
              <p className="p-3.5 text-sm font-medium text-slate-700">
                {lang === 'te' ? card.descTe : card.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center text-xs text-sky-100/90 py-5 px-4">
        AquaRaksha AI • Built for Andhra Pradesh Fish & Shrimp Farmers • Clearly labeled Demo & Manual Data
      </footer>
    </div>
  );
}
