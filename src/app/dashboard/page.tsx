'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Mic,
  Droplets,
  CloudRain,
  Stethoscope,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SpeakButton } from '@/components/SpeakButton';
import { DataSourceTag, RiskBadge } from '@/components/StatusBadge';
import { SPECIES_META, STAGE_META, getDistrictById } from '@/lib/ap-districts';
import { UI_STRINGS, t } from '@/lib/i18n';
import { PageHero } from '@/components/PageHero';
import { PondSpeciesIllustration } from '@/components/AquaIllustrations';

export default function DashboardPage() {
  const { lang, state, loading, error, refreshState, setVoiceModalOpen } = useAqua();

  if (loading && !state) {
    return (
      <AppShell>
        <div className="ag-card rounded-3xl p-8 text-center text-slate-600 font-semibold">
          {lang === 'te' ? 'మీ ఫామ్ వివరాలు లోడ్ అవుతున్నాయి...' : 'Loading your farm dashboard...'}
        </div>
      </AppShell>
    );
  }

  if (error || !state) {
    return (
      <AppShell>
        <div className="bg-white rounded-3xl p-8 border border-red-200 text-center space-y-3">
          <p className="text-red-700 font-bold">{error || 'Unable to load farm data.'}</p>
          <button
            type="button"
            onClick={refreshState}
            className="px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </AppShell>
    );
  }

  const totalPonds = state.ponds.length;
  const highCount = state.assessments.filter((a) => a.riskLevel === 'HIGH').length;
  const modCount = state.assessments.filter((a) => a.riskLevel === 'MODERATE').length;
  const safeCount = state.assessments.filter((a) => a.riskLevel === 'LOW').length;

  const overallStatus =
    highCount > 0 ? 'HIGH' : modCount > 0 ? 'MODERATE' : 'LOW';

  const topConcern =
    state.assessments.find((a) => a.riskLevel === 'HIGH') ||
    state.assessments.find((a) => a.riskLevel === 'MODERATE') ||
    state.assessments[0];

  const heroSpeechText =
    overallStatus === 'HIGH'
      ? lang === 'te'
        ? `ప్రమాదం! మీ ${highCount} చెరువులో తక్షణ జాగ్రత్త అవసరం. ${topConcern?.summary.te || ''} ${topConcern?.primaryAction.te || ''}`
        : `Danger! ${highCount} pond needs urgent attention. ${topConcern?.summary.en || ''} ${topConcern?.primaryAction.en || ''}`
      : overallStatus === 'MODERATE'
        ? lang === 'te'
          ? `జాగ్రత్త! ${modCount} చెరువును గమనించాలి. ${topConcern?.summary.te || ''} ${topConcern?.primaryAction.te || ''}`
          : `Be Careful! ${modCount} pond requires attention. ${topConcern?.summary.en || ''}`
        : lang === 'te'
          ? `శుభవార్త! మీ ${totalPonds} చెరువులు సురక్షితంగా ఉన్నాయి. సాధారణ మేత కొనసాగించండి.`
          : `All ${totalPonds} ponds are safe. Continue routine monitoring.`;

  const district = getDistrictById(state.activeFarm.districtId);
  const weatherIsRainy =
    state.weather.heavyRainWarning ||
    state.weather.stormWarning ||
    state.weather.condition === 'rain' ||
    state.weather.condition === 'heavy_rain' ||
    state.weather.condition === 'storm' ||
    state.weather.rainfallNext24hMm >= 10;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* 1. Scenic Andhra Pradesh Aquaculture Farm Hero Banner */}
        <PageHero
          imageSrc="/images/hero-dashboard.jpg"
          imageAlt="Andhra Pradesh aquaculture farm with paddlewheel aerators and farmer inspecting pond"
          badge={`📍 ${state.activeFarm.village}, ${lang === 'te' ? district.nameTe : district.nameEn}`}
          title={
            lang === 'te'
              ? 'మీ చెరువు... మా బాధ్యత!'
              : lang === 'hi'
                ? 'आपका तालाब... हमारी ज़िम्मेदारी!'
                : 'Your Pond... Our Responsibility!'
          }
          subtitle={
            lang === 'te'
              ? 'మీ చేపలు మరియు రొయ్యల పెంపకానికి స్మార్ట్ రక్షణ.'
              : lang === 'hi'
                ? 'आपकी मछली और झींगा खेती के लिए स्मार्ट सुरक्षा।'
                : 'Smart AI early-warning protection for your fish & shrimp aquaculture farm.'
          }
          theme="ocean"
          rightSlot={
            <SpeakButton text={heroSpeechText} id="dashboard_hero" size="lg" />
          }
          bottomSlot={
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                className="py-3 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <Mic className="w-5 h-5" />
                <span>
                  {lang === 'te'
                    ? '“నా చెరువు ఎలా ఉంది?” అడగండి'
                    : 'Ask in Telugu by Voice'}
                </span>
              </button>
              <Link
                href="/water-quality"
                className="py-3 px-4 rounded-2xl bg-white/95 hover:bg-white text-[#0F3D6E] font-bold text-sm flex items-center gap-2 shadow"
              >
                <Droplets className="w-4 h-4 text-sky-600" />
                <span>{lang === 'te' ? 'నీటి విలువలు నమోదు' : 'Log Water Check'}</span>
              </Link>
              <Link
                href="/disease"
                className="py-3 px-4 rounded-2xl bg-white/95 hover:bg-white text-rose-800 font-bold text-sm flex items-center gap-2 shadow"
              >
                <Stethoscope className="w-4 h-4 text-rose-600" />
                <span>{lang === 'te' ? 'మరణాలు / లక్షణాలు' : 'Report Symptoms'}</span>
              </Link>
            </div>
          }
        />

        {/* 2. Immediate Answer Card: Safe? Danger? What to do now? */}
        <section
          className={`rounded-3xl p-5 sm:p-6 border-2 shadow-md transition ${
            overallStatus === 'HIGH'
              ? 'bg-gradient-to-r from-red-50 to-rose-50 border-red-300'
              : overallStatus === 'MODERATE'
                ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300'
                : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm ${
                  overallStatus === 'HIGH'
                    ? 'bg-red-600 text-white'
                    : overallStatus === 'MODERATE'
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-600 text-white'
                }`}
              >
                {overallStatus === 'HIGH' ? '🔴' : overallStatus === 'MODERATE' ? '🟡' : '🟢'}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    {lang === 'te' ? 'ఈరోజు తక్షణ నివేదిక' : 'IMMEDIATE FARM STATUS'}
                  </span>
                  <DataSourceTag isDemo={state.activeFarm.isDemo || state.scenario !== 'DEFAULT_FARM'} />
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F3D6E]">
                  {overallStatus === 'HIGH'
                    ? lang === 'te'
                      ? `ప్రమాదం! ${highCount} చెరువుకు తక్షణ సహాయం కావాలి`
                      : `Danger! ${highCount} Pond Needs Urgent Care`
                    : overallStatus === 'MODERATE'
                      ? lang === 'te'
                        ? `జాగ్రత్త! ${modCount} చెరువును పరిశీలించండి`
                        : `Be Careful! ${modCount} Pond Needs Attention`
                      : lang === 'te'
                        ? 'మీ చెరువులన్నీ సురక్షితంగా ఉన్నాయి!'
                        : 'All Your Ponds Are Safe!'}
                </h2>
              </div>
            </div>
            <SpeakButton text={heroSpeechText} id="dashboard_status_speak" size="md" />
          </div>

          {topConcern && (
            <div className="mt-4 bg-white/95 rounded-2xl p-4 border border-slate-200/80 space-y-2 shadow-xs">
              <p className="text-base sm:text-lg font-bold text-slate-900">
                {topConcern.summary[lang]}
              </p>
              <p className="text-base font-extrabold text-emerald-800 flex items-start gap-2">
                <span aria-hidden="true">👉</span>
                <span>
                  {lang === 'te' ? 'ఇప్పుడు చేయవలసిన పని: ' : 'What to do now: '}
                  {topConcern.primaryAction[lang]}
                </span>
              </p>
            </div>
          )}
        </section>

        {/* 3. KPI Summary Tiles */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="ag-card rounded-2xl p-4">
            <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Waves className="w-4 h-4 text-[#0F3D6E]" />
              {lang === 'te' ? 'మొత్తం చెరువులు' : 'Total Ponds'}
            </div>
            <div className="text-3xl font-extrabold text-[#0F3D6E] mt-1">{totalPonds}</div>
          </div>
          <div className="ag-card rounded-2xl p-4 border-emerald-200">
            <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {t(UI_STRINGS.safeLabel, lang)}
            </div>
            <div className="text-3xl font-extrabold text-emerald-700 mt-1">{safeCount}</div>
          </div>
          <div className="ag-card rounded-2xl p-4 border-amber-200">
            <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              {t(UI_STRINGS.warningLabel, lang)}
            </div>
            <div className="text-3xl font-extrabold text-amber-600 mt-1">{modCount}</div>
          </div>
          <div className="ag-card rounded-2xl p-4 border-red-200">
            <div className="text-xs font-bold text-red-700 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              {t(UI_STRINGS.criticalLabel, lang)}
            </div>
            <div className="text-3xl font-extrabold text-red-600 mt-1">{highCount}</div>
          </div>
        </section>

        {/* 4. Visual Weather Strip (Dynamic Sunny vs Rainy background!) */}
        <section className="relative overflow-hidden rounded-3xl shadow-md border border-sky-200">
          <Image
            src={weatherIsRainy ? '/images/weather-rain.jpg' : '/images/weather-sunny.jpg'}
            alt={weatherIsRainy ? 'Rainy pond weather' : 'Sunny pond weather'}
            fill
            sizes="(max-width: 768px) 100vw, 1100px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#072644]/92 via-[#0F3D6E]/80 to-[#0369a1]/65" />
          <div className="relative z-10 p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/30 border border-white/25 flex items-center justify-center shrink-0">
                <CloudRain className="w-7 h-7 text-sky-200" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-white">
                    🔵 {lang === 'te' ? 'ఈరోజు వాతావరణం' : "Today's Weather"} —{' '}
                    {state.activeFarm.village}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-white/20 border border-white/25 text-sky-100">
                    {state.weather.isDemo ? 'DEMO WEATHER' : 'LIVE WEATHER'}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-bold text-sky-100 mt-1">
                  🌡️ {state.weather.currentTempC}°C • 🌧️ {state.weather.rainfallNext24hMm} mm (24h) • 💨 {state.weather.windKmh} km/h
                </p>
                <p className="text-sm text-sky-100/95 mt-1">
                  {state.weather.impactSummary[lang]}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SpeakButton
                text={`${state.weather.impactSummary[lang]} ${state.weather.recommendedAction[lang]}`}
                id="weather_banner"
                size="sm"
              />
              <Link
                href="/weather"
                className="px-4 py-2 rounded-xl bg-white text-[#0F3D6E] font-bold text-sm hover:bg-sky-50 shadow"
              >
                {lang === 'te' ? 'వివరాలు' : 'Details'}
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Separate Visual Pond Cards with Species Imagery */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#0F3D6E]">
              {lang === 'te' ? '🐟 నా చెరువులు (ప్రతి చెరువు స్థితి)' : '🐟 My Ponds'}
            </h2>
            <Link
              href="/ponds"
              className="text-sm font-bold text-emerald-700 hover:underline flex items-center gap-1"
            >
              <span>{lang === 'te' ? 'అన్ని చెరువులు' : 'Manage Ponds'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {state.ponds.map((pond) => {
              const assessment = state.assessments.find((a) => a.pondId === pond.id);
              const latest = state.latestReadings[pond.id];
              const isShrimp = pond.species === 'vannamei' || pond.species === 'tiger_shrimp';
              const speciesLabel = SPECIES_META[pond.species]?.label[lang] || pond.species;
              const stageLabel = STAGE_META[pond.stage]?.label[lang] || pond.stage;
              const level = assessment?.riskLevel || 'LOW';

              const cardBorder =
                level === 'HIGH'
                  ? 'border-red-300 ring-2 ring-red-100'
                  : level === 'MODERATE'
                    ? 'border-amber-300'
                    : 'border-emerald-200';

              return (
                <div
                  key={pond.id}
                  className={`group ag-card rounded-3xl overflow-hidden border-2 flex flex-col justify-between ${cardBorder}`}
                >
                  {/* Pond Photo Header */}
                  <div className="relative h-36 overflow-hidden">
                    <Image
                      src={isShrimp ? '/images/pond-shrimp.jpg' : '/images/pond-fish.jpg'}
                      alt={pond.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08223d]/85 via-[#08223d]/30 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <RiskBadge level={level} />
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <div>
                        <h3 className="text-lg font-extrabold leading-tight">
                          {lang === 'te' ? pond.nameTe : pond.name}
                        </h3>
                        <p className="text-xs text-sky-100 font-semibold">
                          {speciesLabel} • {pond.sizeAcres} {lang === 'te' ? 'ఎకరాలు' : 'Acres'}
                        </p>
                      </div>
                      <PondSpeciesIllustration isShrimp={isShrimp} className="w-11 h-11 shrink-0 drop-shadow" />
                    </div>
                  </div>

                  {/* Pond Metrics & Action */}
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-slate-500">{stageLabel}</p>

                      {latest ? (
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                            <div className="text-[11px] font-bold text-slate-500">
                              {lang === 'te' ? 'ఆక్సిజన్ (DO)' : 'Oxygen (DO)'}
                            </div>
                            <div className="font-extrabold text-[#0F3D6E] text-base">
                              {latest.do} mg/L
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                            <div className="text-[11px] font-bold text-slate-500">pH</div>
                            <div className="font-extrabold text-[#0F3D6E] text-base">
                              {latest.ph}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                            <div className="text-[11px] font-bold text-slate-500">
                              {lang === 'te' ? 'ఉష్ణోగ్రత' : 'Temp'}
                            </div>
                            <div className="font-extrabold text-[#0F3D6E] text-base">
                              {latest.temperature}°C
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-100">
                            <div className="text-[11px] font-bold text-slate-500">
                              {lang === 'te' ? 'అమోనియా (NH₃-N)' : 'NH₃-N'}
                            </div>
                            <div className="font-extrabold text-[#0F3D6E] text-base">
                              {latest.nh3} mg/L
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">
                          No readings yet.
                        </div>
                      )}

                      {assessment && (
                        <p className="text-sm font-semibold text-slate-700 leading-snug">
                          {assessment.summary[lang]}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      {assessment && (
                        <SpeakButton
                          text={`${assessment.headline[lang]}. ${assessment.summary[lang]} ${assessment.primaryAction[lang]}`}
                          id={`pond_card_${pond.id}`}
                          size="sm"
                        />
                      )}
                      <Link
                        href={`/ponds/${pond.id}`}
                        className="px-4 py-2 rounded-xl bg-[#0F3D6E] hover:bg-slate-800 text-white font-bold text-sm"
                      >
                        {lang === 'te' ? 'చెరువు చూడండి' : 'Open Pond'}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
