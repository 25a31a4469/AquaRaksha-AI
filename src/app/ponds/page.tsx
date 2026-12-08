'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, MapPin, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { RiskBadge, DataSourceTag } from '@/components/StatusBadge';
import { AP_DISTRICTS, SPECIES_META, STAGE_META } from '@/lib/ap-districts';
import { FarmingStage, SpeciesId } from '@/types/aquaraksha';
import { PageHero } from '@/components/PageHero';
import { PondSpeciesIllustration } from '@/components/AquaIllustrations';

export default function PondsPage() {
  const { lang, state, switchSession, refreshState } = useAqua();

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [sizeAcres, setSizeAcres] = useState(1.2);
  const [species, setSpecies] = useState<SpeciesId>('vannamei');
  const [stage, setStage] = useState<FarmingStage>('stocking');
  const [hasAerator, setHasAerator] = useState(true);
  const [aeratorCount, setAeratorCount] = useState(2);
  const [saving, setSaving] = useState(false);

  const handleAddPond = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state?.activeFarm || !name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/ponds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmId: state.activeFarm.id,
          name: name.trim(),
          nameTe: name.trim(),
          sizeAcres,
          species,
          stage,
          hasAerator,
          aeratorCount,
        }),
      });
      if (res.ok) {
        setName('');
        setShowAdd(false);
        await refreshState();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/pond-shrimp.jpg"
          imageAlt="Shrimp and fish aquaculture ponds"
          badge={lang === 'te' ? 'చెరువుల నిర్వహణ' : 'Farm & Pond Manager'}
          title={lang === 'te' ? 'నా ఫామ్‌లు & చెరువులు' : 'My Farms & Ponds'}
          subtitle={
            lang === 'te'
              ? 'మీ చెరువులన్నింటినీ ఒకే చోట చూడండి, ఫామ్ మార్చండి లేదా కొత్త చెరువును కలపండి.'
              : 'Manage multiple ponds, switch between Andhra Pradesh farms, and track each pond individually.'
          }
          theme="emerald"
          compact
          rightSlot={
            <button
              type="button"
              onClick={() => setShowAdd(!showAdd)}
              className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>{lang === 'te' ? 'కొత్త చెరువు కలపండి' : 'Add New Pond'}</span>
            </button>
          }
        />

        {/* Add Pond Form */}
        {showAdd && (
          <form
            onSubmit={handleAddPond}
            className="ag-card rounded-3xl p-5 border-2 border-emerald-300 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#0F3D6E]">
              {lang === 'te' ? 'కొత్త చెరువు వివరాలు' : 'New Pond Details'}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'చెరువు పేరు *' : 'Pond Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'te' ? 'ఉదా: చెరువు 4 (ఉత్తర గట్టు)' : 'e.g. Pond 4 (North)'}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'విస్తీర్ణం (ఎకరాలు)' : 'Pond Size (Acres)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0.2}
                  value={sizeAcres}
                  onChange={(e) => setSizeAcres(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 bg-white text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'రకం (Species)' : 'Species'}
                </label>
                <select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value as SpeciesId)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-base bg-white"
                >
                  {Object.entries(SPECIES_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {lang === 'te' ? 'దశ (Stage)' : 'Farming Stage'}
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as FarmingStage)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-base bg-white"
                >
                  {Object.entries(STAGE_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label[lang]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 font-bold text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={hasAerator}
                  onChange={(e) => setHasAerator(e.target.checked)}
                  className="w-5 h-5"
                />
                {lang === 'te' ? 'ఏరేటర్ సౌకర్యం ఉంది' : 'Has Aerators'}
              </label>
              {hasAerator && (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={aeratorCount}
                  onChange={(e) => setAeratorCount(Number(e.target.value))}
                  className="w-24 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold cursor-pointer"
              >
                {saving ? 'Saving...' : lang === 'te' ? 'చెరువు సేవ్ చేయండి' : 'Save Pond'}
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
              >
                {lang === 'te' ? 'రద్దు' : 'Cancel'}
              </button>
            </div>
          </form>
        )}

        {/* Farm Switcher */}
        <div className="ag-card rounded-3xl p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[#0F3D6E]">
            {lang === 'te' ? 'అందుబాటులో ఉన్న ఫామ్‌లు (నొక్కండి)' : 'Available Farms (Tap to Switch)'}
          </h2>
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {(state?.farms || []).map((fm) => {
              const active = fm.id === state?.activeFarm.id;
              const dist = AP_DISTRICTS.find((d) => d.id === fm.districtId);
              return (
                <button
                  key={fm.id}
                  type="button"
                  onClick={() => switchSession(fm.farmerId, fm.id)}
                  className={`shrink-0 text-left px-4 py-3 rounded-2xl border transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#0F3D6E] to-[#0369a1] text-white border-[#0F3D6E] shadow-md'
                      : 'bg-sky-50 text-slate-800 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <div className="font-bold text-sm">
                    {lang === 'te' ? fm.nameTe : fm.name}
                  </div>
                  <div className={`text-xs flex items-center gap-1 mt-0.5 ${active ? 'text-sky-200' : 'text-slate-500'}`}>
                    <MapPin className="w-3 h-3" />
                    {fm.village}, {lang === 'te' ? dist?.nameTe : dist?.nameEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Farm Ponds Photo Cards */}
        <div className="grid md:grid-cols-2 gap-5">
          {(state?.ponds || []).map((pond) => {
            const assessment = state?.assessments.find((a) => a.pondId === pond.id);
            const latest = state?.latestReadings[pond.id];
            const isShrimp = pond.species === 'vannamei' || pond.species === 'tiger_shrimp';

            return (
              <div
                key={pond.id}
                className="group ag-card rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={isShrimp ? '/images/pond-shrimp.jpg' : '/images/pond-fish.jpg'}
                    alt={pond.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 550px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08223d]/85 via-[#08223d]/25 to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    <RiskBadge level={assessment?.riskLevel || 'LOW'} />
                  </div>
                  <div className="absolute top-3 right-3">
                    <DataSourceTag isDemo={pond.isDemo} />
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <h3 className="text-xl font-extrabold">
                        {lang === 'te' ? pond.nameTe : pond.name}
                      </h3>
                      <p className="text-xs font-semibold text-sky-100">
                        {SPECIES_META[pond.species]?.label[lang]} • {pond.sizeAcres}{' '}
                        {lang === 'te' ? 'ఎకరాలు' : 'Acres'}
                      </p>
                    </div>
                    <PondSpeciesIllustration isShrimp={isShrimp} className="w-12 h-12 shrink-0" />
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0F3D6E] border border-sky-200">
                      {STAGE_META[pond.stage]?.label[lang]}
                    </span>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {pond.hasAerator ? `⚙️ ${pond.aeratorCount} Aerators` : '🌊 Natural Aeration'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700">
                    {latest
                      ? `DO: ${latest.do} mg/L • pH: ${latest.ph} • Temp: ${latest.temperature}°C • Sal: ${latest.salinity} ppt`
                      : 'No water readings yet.'}
                  </div>

                  <div className="flex justify-end">
                    <Link
                      href={`/ponds/${pond.id}`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0F3D6E] to-[#0369a1] text-white font-bold text-sm shadow"
                    >
                      <span>{lang === 'te' ? 'పూర్తి వివరాలు' : 'View Pond Details'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
