'use client';

import React from 'react';
import { CloudRain, Wind, Thermometer, AlertTriangle, Sun, Cloud } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { SpeakButton } from '@/components/SpeakButton';
import { getDistrictById } from '@/lib/ap-districts';
import { PageHero } from '@/components/PageHero';

export default function WeatherPage() {
  const { lang, state } = useAqua();
  const weather = state?.weather;
  const district = state?.activeFarm
    ? getDistrictById(state.activeFarm.districtId)
    : null;

  const isRainyOrStorm = Boolean(
    weather &&
      (weather.heavyRainWarning ||
        weather.stormWarning ||
        weather.condition === 'rain' ||
        weather.condition === 'heavy_rain' ||
        weather.condition === 'storm' ||
        weather.rainfallNext24hMm >= 10)
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc={isRainyOrStorm ? '/images/weather-rain.jpg' : '/images/weather-sunny.jpg'}
          imageAlt={
            isRainyOrStorm
              ? 'Monsoon rainfall over aquaculture ponds'
              : 'Sunny clear sky over coastal Andhra Pradesh aquaculture ponds'
          }
          badge={
            weather
              ? `${weather.isDemo ? 'DEMO WEATHER DATA' : `LIVE (${weather.source})`} • ${
                  state?.activeFarm?.village || ''
                }, ${district ? (lang === 'te' ? district.nameTe : district.nameEn) : ''}`
              : 'Weather Monitor'
          }
          title={
            lang === 'te' ? 'వాతావరణ రక్షణ హెచ్చరికలు' : 'Weather-Based Farm Protection'
          }
          subtitle={
            weather
              ? weather.impactSummary[lang]
              : 'Monitoring local weather conditions for your aquaculture ponds.'
          }
          theme={isRainyOrStorm ? 'storm' : 'sun'}
          compact
          rightSlot={
            weather && (
              <SpeakButton
                text={`${weather.impactSummary[lang]} ${weather.recommendedAction[lang]}`}
                id="weather_page_speak"
                size="lg"
              />
            )
          }
        />

        {weather && (
          <div className="ag-card rounded-3xl p-5 sm:p-6 space-y-5">
            {(weather.heavyRainWarning || weather.stormWarning) && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300 flex items-start gap-3">
                <AlertTriangle className="w-7 h-7 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-extrabold text-red-900 text-lg">
                    {lang === 'te'
                      ? '🔴 భారీ వర్షం / తుఫాను హెచ్చరిక!'
                      : '🔴 Heavy Rainfall / Storm Warning!'}
                  </div>
                  <p className="text-sm font-semibold text-red-800 mt-1">
                    {weather.impactSummary[lang]}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200">
                <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Thermometer className="w-4 h-4 text-sky-600" />
                  {lang === 'te' ? 'ఉష్ణోగ్రత' : 'Temperature'}
                </div>
                <div className="text-2xl font-extrabold text-[#0F3D6E] mt-1">
                  {weather.currentTempC}°C
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200">
                <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <CloudRain className="w-4 h-4 text-sky-600" />
                  {lang === 'te' ? '24 గంటల వర్షం' : '24h Rain Forecast'}
                </div>
                <div className="text-2xl font-extrabold text-[#0F3D6E] mt-1">
                  {weather.rainfallNext24hMm} mm
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200">
                <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Wind className="w-4 h-4 text-sky-600" />
                  {lang === 'te' ? 'గాలి వేగం' : 'Wind Speed'}
                </div>
                <div className="text-2xl font-extrabold text-[#0F3D6E] mt-1">
                  {weather.windKmh} km/h
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200">
                <div className="text-xs font-bold text-slate-500">
                  {lang === 'te' ? 'తేమ (Humidity)' : 'Humidity'}
                </div>
                <div className="text-2xl font-extrabold text-[#0F3D6E] mt-1">
                  {weather.humidityPct}%
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-sky-200 space-y-2">
              <p className="font-bold text-[#0F3D6E]">
                {lang === 'te' ? 'చెరువుపై ప్రభావం: ' : 'Pond Impact: '}
                {weather.impactSummary[lang]}
              </p>
              <p className="font-extrabold text-emerald-800">
                👉 {lang === 'te' ? 'రైతు చేయవలసిన పని: ' : 'Action: '}
                {weather.recommendedAction[lang]}
              </p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-[#0F3D6E]">
                {lang === 'te' ? '3 రోజుల వాతావరణ అంచనా' : '3-Day Forecast'}
              </h2>
              <div className="grid sm:grid-cols-3 gap-3.5">
                {weather.forecast.map((day) => {
                  const Icon =
                    day.condition === 'rain' ||
                    day.condition === 'heavy_rain' ||
                    day.condition === 'storm'
                      ? CloudRain
                      : day.condition === 'cloudy'
                        ? Cloud
                        : Sun;
                  return (
                    <div
                      key={day.date}
                      className="p-4 rounded-2xl bg-gradient-to-br from-white to-sky-50 border border-sky-200 space-y-1.5 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#0F3D6E]">{day.date}</span>
                        <Icon
                          className={`w-6 h-6 ${
                            day.condition === 'clear' ? 'text-amber-500' : 'text-sky-600'
                          }`}
                        />
                      </div>
                      <div className="text-sm font-semibold text-slate-700">
                        🌡️ {day.tempMinC}°C – {day.tempMaxC}°C
                      </div>
                      <div className="text-sm font-bold text-sky-800">
                        🌧️ {day.rainMm} mm • 💨 {day.windKmh} km/h
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
