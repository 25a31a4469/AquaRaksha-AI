'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserCheck, UserPlus, ArrowLeft, Smartphone, MapPin } from 'lucide-react';
import { useAqua } from '@/context/AquaContext';
import { AP_DISTRICTS, SPECIES_META, STAGE_META } from '@/lib/ap-districts';
import { FarmType, FarmingStage, SpeciesId } from '@/types/aquaraksha';
import { PageHero } from '@/components/PageHero';

export default function AuthPage() {
  const router = useRouter();
  const { lang, state, switchSession, refreshState } = useAqua();

  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [districtId, setDistrictId] = useState('konaseema');
  const [village, setVillage] = useState('Mummidivaram');
  const [farmType, setFarmType] = useState<FarmType>('shrimp');
  const [numberOfPonds, setNumberOfPonds] = useState(2);
  const [pondSizeAcres, setPondSizeAcres] = useState(1.2);
  const [species, setSpecies] = useState<SpeciesId>('vannamei');
  const [stage, setStage] = useState<FarmingStage>('early_growout');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedDistrict =
    AP_DISTRICTS.find((d) => d.id === districtId) || AP_DISTRICTS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          mobile,
          name,
          village,
          districtId,
          preferredLanguage: lang,
          farmType,
          numberOfPonds,
          pondSizeAcres,
          species,
          stage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Error');
        return;
      }
      switchSession(data.farmer.id, data.farm?.id);
      await refreshState();
      router.push('/dashboard');
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (farmerId: string, farmId?: string) => {
    switchSession(farmerId, farmId);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#0F3D6E] font-bold text-sm bg-white/90 px-4 py-2.5 rounded-xl border border-sky-200 shadow-xs hover:bg-sky-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'te' ? 'వెనుకకు' : 'Back'}</span>
          </Link>
          <span className="font-extrabold text-[#0F3D6E] text-lg">🦐 AquaRaksha AI</span>
        </div>

        <PageHero
          imageSrc="/images/pond-fish.jpg"
          imageAlt="Rural Andhra Pradesh aquaculture pond"
          badge={lang === 'te' ? 'రైతు ఖాతా & ఫామ్ నమోదు' : 'Farmer Onboarding'}
          title={lang === 'te' ? 'మీ ఫామ్‌ను సులభంగా నమోదు చేయండి' : 'Simple Farmer Registration & Login'}
          subtitle={
            lang === 'te'
              ? 'మీ మొబైల్ నంబర్ మరియు చెరువు వివరాలతో వెంటనే ప్రారంభించండి లేదా డెమో ఫామ్‌ను చూడండి.'
              : 'Get started with your mobile number and pond details, or explore 5 pre-seeded AP demo farms.'
          }
          theme="emerald"
          compact
        />

        {/* 1-Tap Demo Farms for Judges & Quick Testing */}
        <div className="ag-card rounded-3xl p-5 space-y-3">
          <h2 className="font-extrabold text-[#0F3D6E] text-base sm:text-lg">
            {lang === 'te'
              ? '🧪 ఒక్క క్లిక్‌తో డెమో రైతు ఫామ్‌లోకి వెళ్ళండి (DEMO DATA)'
              : '🧪 1-Tap Demo AP Farmer Accounts (DEMO DATA)'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {(state?.farms || []).map((fm) => {
              const dist = AP_DISTRICTS.find((d) => d.id === fm.districtId);
              return (
                <button
                  key={fm.id}
                  type="button"
                  onClick={() => quickDemoLogin(fm.farmerId, fm.id)}
                  className="text-left p-3.5 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 hover:from-sky-100 hover:to-emerald-100 border border-sky-200 transition cursor-pointer"
                >
                  <div className="font-bold text-[#0F3D6E] text-sm">
                    {lang === 'te' ? fm.nameTe : fm.name}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {fm.village}, {lang === 'te' ? dist?.nameTe : dist?.nameEn} •{' '}
                    {fm.farmType.toUpperCase()}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Registration / Login Card */}
        <div className="ag-card rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-2 gap-2 bg-sky-50 p-1.5 rounded-2xl border border-sky-100">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`py-3 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
                mode === 'register'
                  ? 'bg-[#0F3D6E] text-white shadow'
                  : 'text-slate-600'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{lang === 'te' ? 'కొత్త రైతు నమోదు' : 'New Farmer Register'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-3 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition ${
                mode === 'login'
                  ? 'bg-[#0F3D6E] text-white shadow'
                  : 'text-slate-600'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{lang === 'te' ? 'మొబైల్ లాగిన్' : 'Mobile Login'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#0F3D6E]" />
                  {lang === 'te' ? 'మొబైల్ నంబర్ (10 అంకెలు) *' : 'Mobile Number (10 digits) *'}
                </span>
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="9848011223"
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base font-semibold focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'రైతు పేరు *' : 'Farmer Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'te' ? 'ఉదా: రాజు గారు' : 'e.g. Srinivasa Rao'}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'జిల్లా (Andhra Pradesh) *' : 'AP District *'}
                    </label>
                    <select
                      value={districtId}
                      onChange={(e) => {
                        const dId = e.target.value;
                        setDistrictId(dId);
                        const dist = AP_DISTRICTS.find((d) => d.id === dId);
                        if (dist?.villages[0]) {
                          setVillage(dist.villages[0].nameEn);
                        }
                      }}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    >
                      {AP_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {lang === 'te' ? `${d.nameTe} (${d.nameEn})` : d.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'గ్రామం పేరు *' : 'Village *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      list="ap-villages"
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                    <datalist id="ap-villages">
                      {selectedDistrict.villages.map((v) => (
                        <option key={v.nameEn} value={v.nameEn} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'పెంపకం రకం' : 'Farm Type'}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'shrimp', te: 'రొయ్యలు', en: 'Shrimp' },
                          { id: 'fish', te: 'చేపలు', en: 'Fish' },
                          { id: 'both', te: 'రెండూ', en: 'Both' },
                        ] as { id: FarmType; te: string; en: string }[]
                      ).map((ft) => (
                        <button
                          key={ft.id}
                          type="button"
                          onClick={() => {
                            setFarmType(ft.id);
                            if (ft.id === 'fish') setSpecies('rohu');
                            else setSpecies('vannamei');
                          }}
                          className={`py-3 rounded-xl font-bold text-sm border cursor-pointer ${
                            farmType === ft.id
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-slate-50 text-slate-700 border-slate-300'
                          }`}
                        >
                          {lang === 'te' ? ft.te : ft.en}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'చెరువుల సంఖ్య' : 'Number of Ponds'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={numberOfPonds}
                      onChange={(e) => setNumberOfPonds(Number(e.target.value))}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'చెరువు విస్తీర్ణం (ఎకరాలు)' : 'Pond Size (Acres)'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0.2}
                      max={25}
                      value={pondSizeAcres}
                      onChange={(e) => setPondSizeAcres(Number(e.target.value))}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'పెంచుతున్న రకం (Species)' : 'Species Cultivated'}
                    </label>
                    <select
                      value={species}
                      onChange={(e) => setSpecies(e.target.value as SpeciesId)}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base bg-white"
                    >
                      {Object.entries(SPECIES_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">
                      {lang === 'te' ? 'పెంపకం దశ (Farming Stage)' : 'Farming Stage'}
                    </label>
                    <select
                      value={stage}
                      onChange={(e) => setStage(e.target.value as FarmingStage)}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 text-base bg-white"
                    >
                      {Object.entries(STAGE_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-lg shadow-lg disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? lang === 'te'
                  ? 'దయచేసి ఆగండి...'
                  : 'Saving...'
                : mode === 'register'
                  ? lang === 'te'
                    ? 'నమోదు చేసి డాష్‌బోర్డ్ తెరవండి'
                    : 'Register & Open Dashboard'
                  : lang === 'te'
                    ? 'లాగిన్ చేయండి'
                    : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
