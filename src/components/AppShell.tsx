'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Waves,
  Droplets,
  ShieldAlert,
  CloudRain,
  Stethoscope,
  Mic,
  Bell,
  BarChart3,
  Settings,
  Database,
  Menu,
  X,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { useAqua } from '@/context/AquaContext';
import { UI_STRINGS, t } from '@/lib/i18n';
import { HACKATHON_SCENARIOS } from '@/lib/demo-data';
import { getDistrictById } from '@/lib/ap-districts';
import { LanguageCode } from '@/types/aquaraksha';
import { VoiceMicModal } from './VoiceMicModal';
import { AquaLogoMark } from './AquaIllustrations';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    lang,
    setLang,
    scenario,
    setScenario,
    state,
    setVoiceModalOpen,
  } = useAqua();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [demoBarOpen, setDemoBarOpen] = useState(true);

  const navItems = [
    { href: '/dashboard', label: t(UI_STRINGS.navHome, lang), icon: Home },
    { href: '/ponds', label: t(UI_STRINGS.navPonds, lang), icon: Waves },
    { href: '/water-quality', label: t(UI_STRINGS.navWater, lang), icon: Droplets },
    { href: '/risk', label: t(UI_STRINGS.navRisk, lang), icon: ShieldAlert },
    { href: '/weather', label: t(UI_STRINGS.navWeather, lang), icon: CloudRain },
    { href: '/disease', label: t(UI_STRINGS.navDisease, lang), icon: Stethoscope },
    { href: '/assistant', label: t(UI_STRINGS.navAssistant, lang), icon: Mic },
    { href: '/alerts', label: t(UI_STRINGS.navAlerts, lang), icon: Bell },
    { href: '/reports', label: t(UI_STRINGS.navReports, lang), icon: BarChart3 },
    { href: '/settings', label: t(UI_STRINGS.navSettings, lang), icon: Settings },
    { href: '/admin', label: t(UI_STRINGS.navAdmin, lang), icon: Database },
  ];

  const unackCount =
    state?.alerts.filter((a) => !a.acknowledged).length || 0;
  const activeDistrict = state?.activeFarm
    ? getDistrictById(state.activeFarm.districtId)
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Sticky Agritech Header */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#092748] via-[#0F3D6E] to-[#0d5e58] text-white shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
              aria-label="Toggle Menu"
            >
              {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/dashboard" className="flex items-center gap-3 min-w-0 group">
              <AquaLogoMark className="w-10 h-10 shrink-0 shadow-md rounded-2xl transition-transform group-hover:scale-105" />
              <div className="min-w-0">
                <div className="font-extrabold text-base sm:text-lg leading-tight truncate flex items-center gap-1.5">
                  <span>{t(UI_STRINGS.appName, lang)}</span>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
                    <Sparkles className="w-2.5 h-2.5" />
                    Smart Guardian
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs text-sky-200 truncate">
                  {state?.activeFarm
                    ? `${lang === 'te' ? state.activeFarm.nameTe : state.activeFarm.name} • ${
                        activeDistrict
                          ? lang === 'te'
                            ? activeDistrict.nameTe
                            : activeDistrict.nameEn
                          : ''
                      }`
                    : t(UI_STRINGS.tagline, lang)}
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher */}
            <div className="flex bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-0.5 text-xs font-bold">
              {(
                [
                  { code: 'te', label: 'తెలుగు' },
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिं' },
                ] as { code: LanguageCode; label: string }[]
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                    lang === item.code
                      ? 'bg-white text-[#0F3D6E] shadow-xs'
                      : 'text-sky-100 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Header Voice Assistant Quick Button */}
            <button
              type="button"
              onClick={() => setVoiceModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-sm shadow-md transition cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{t(UI_STRINGS.askByVoice, lang)}</span>
            </button>
          </div>
        </div>

        {/* Hackathon Judge Demonstration Scenario Switcher */}
        <div className="bg-[#061b33]/90 border-t border-white/10 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'te'
                    ? 'హ్యాకథాన్ డెమో మోడ్ (నమూనా పరిస్థితి మార్చండి):'
                    : 'Hackathon Demo Mode (Simulated Scenarios):'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDemoBarOpen(!demoBarOpen)}
                className="text-xs text-sky-200 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <span>{demoBarOpen ? 'Hide' : 'Show'}</span>
                {demoBarOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {demoBarOpen && (
              <div className="flex gap-1.5 overflow-x-auto py-1.5 no-scrollbar">
                {HACKATHON_SCENARIOS.map((sc) => {
                  const active = scenario === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenario(sc.id)}
                      title={sc.descTe}
                      className={`shrink-0 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer border ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                          : 'bg-white/10 text-sky-100 border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {lang === 'te' ? sc.titleTe : sc.titleEn}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu for all 13 screens + Admin */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-76 bg-gradient-to-b from-white to-sky-50 h-full p-4 shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-sky-100">
              <div className="flex items-center gap-2.5">
                <AquaLogoMark className="w-9 h-9" />
                <span className="font-extrabold text-[#0F3D6E] text-lg">
                  {t(UI_STRINGS.appName, lang)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-2xl font-semibold text-base transition ${
                      active
                        ? 'bg-gradient-to-r from-[#0F3D6E] to-[#0284c7] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-sky-100/60'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-5 h-5" />
                      {item.label}
                    </span>
                    {item.href === '/alerts' && unackCount > 0 && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-red-600 text-white font-bold">
                        {unackCount}
                      </span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/auth"
                onClick={() => setDrawerOpen(false)}
                className="block mt-3 px-3.5 py-3 rounded-2xl bg-emerald-50 text-emerald-800 font-bold text-sm text-center border border-emerald-200"
              >
                {lang === 'te' ? 'రైతు ఖాతా మార్చండి / కొత్త రిజిస్ట్రేషన్' : 'Switch Farmer / Register'}
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex gap-6 px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-10">
        {/* Premium Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-28 bg-white/90 backdrop-blur-md rounded-3xl border border-sky-100 shadow-md p-3.5 space-y-1.5">
            <div className="px-3 py-2 mb-1 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 border border-sky-100">
              <div className="text-xs font-extrabold text-[#0F3D6E] truncate">
                {state?.activeFarmer?.name || 'Farmer'}
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 truncate">
                📍 {state?.activeFarm?.village || 'Andhra Pradesh'}
              </div>
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-semibold text-sm transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#0F3D6E] to-[#0369a1] text-white shadow-md translate-x-0.5'
                      : 'text-slate-700 hover:bg-sky-50 hover:text-[#0F3D6E] hover:translate-x-0.5'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.href === '/alerts' && unackCount > 0 && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-red-600 text-white font-bold shadow-xs">
                      {unackCount}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-slate-100">
              <Link
                href="/auth"
                className="block px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 text-emerald-800 font-bold text-xs text-center border border-emerald-200 transition"
              >
                {lang === 'te' ? '🔄 రైతు ఖాతా / రిజిస్ట్రేషన్' : '🔄 Switch Farmer / Register'}
              </Link>
            </div>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Prominent Floating Microphone Button on Mobile & Desktop */}
      <button
        type="button"
        onClick={() => setVoiceModalOpen(true)}
        aria-label={t(UI_STRINGS.askByVoice, lang)}
        className="fixed right-4 bottom-20 lg:bottom-6 z-30 w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-2xl flex flex-col items-center justify-center mic-pulse cursor-pointer border-4 border-white transition-transform hover:scale-105"
      >
        <Mic className="w-7 h-7" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-sky-100 shadow-lg grid grid-cols-5">
        {[
          { href: '/dashboard', label: t(UI_STRINGS.navHome, lang), icon: Home },
          { href: '/ponds', label: t(UI_STRINGS.navPonds, lang), icon: Waves },
          { href: '/water-quality', label: t(UI_STRINGS.navWater, lang), icon: Droplets },
          { href: '/assistant', label: t(UI_STRINGS.navAssistant, lang), icon: Mic },
          { href: '/alerts', label: t(UI_STRINGS.navAlerts, lang), icon: Bell, badge: unackCount },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-2 text-[11px] font-bold transition ${
                active ? 'text-[#0F3D6E] bg-sky-50' : 'text-slate-600'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate max-w-full px-1">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-1 right-3 px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-bold">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Voice Assistant Modal */}
      <VoiceMicModal />
    </div>
  );
}
