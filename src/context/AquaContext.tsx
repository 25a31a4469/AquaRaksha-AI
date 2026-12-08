'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  DiseaseReport,
  Farm,
  FarmAlert,
  Farmer,
  HackathonScenarioId,
  IntegrationStatus,
  LanguageCode,
  Pond,
  PondRiskAssessment,
  ThresholdProfile,
  WaterReading,
  WeatherReport,
} from '@/types/aquaraksha';

export interface FarmStatePayload {
  scenario: HackathonScenarioId;
  activeFarmer: Farmer;
  activeFarm: Farm;
  farmers: Farmer[];
  farms: Farm[];
  allPonds: Pond[];
  ponds: Pond[];
  readings: WaterReading[];
  latestReadings: Record<string, WaterReading | undefined>;
  diseaseReports: DiseaseReport[];
  alerts: FarmAlert[];
  allAlerts: FarmAlert[];
  thresholds: ThresholdProfile[];
  weather: WeatherReport;
  assessments: PondRiskAssessment[];
  integrations: IntegrationStatus;
  lastUpdated: string;
}

interface AquaContextValue {
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
  farmerId: string;
  farmId: string;
  scenario: HackathonScenarioId;
  setScenario: (s: HackathonScenarioId) => void;
  switchSession: (farmerId: string, farmId?: string) => void;
  state: FarmStatePayload | null;
  loading: boolean;
  error: string | null;
  refreshState: () => Promise<void>;
  lowBandwidth: boolean;
  setLowBandwidth: (v: boolean) => void;
  speechRate: number;
  setSpeechRate: (r: number) => void;
  isSpeaking: boolean;
  speakingId: string | null;
  speak: (text: string, id?: string, overrideLang?: LanguageCode) => void;
  stopSpeaking: () => void;
  voiceModalOpen: boolean;
  setVoiceModalOpen: (v: boolean) => void;
}

const AquaContext = createContext<AquaContextValue | null>(null);

export function AquaProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>('te');
  const [farmerId, setFarmerId] = useState<string>('farmer_1');
  const [farmId, setFarmId] = useState<string>('farm_1');
  const [scenario, setScenarioState] = useState<HackathonScenarioId>('DEFAULT_FARM');
  const [state, setState] = useState<FarmStatePayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lowBandwidth, setLowBandwidth] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(0.92);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceModalOpen, setVoiceModalOpen] = useState<boolean>(false);

  const fetchStatePayload = useCallback(
    async (fId: string, fmId: string, sc: HackathonScenarioId) => {
      const params = new URLSearchParams();
      if (fId) params.set('farmerId', fId);
      if (fmId) params.set('farmId', fmId);
      if (sc) params.set('scenario', sc);

      const res = await fetch(`/api/state?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as FarmStatePayload;
    },
    []
  );

  // Restore saved session preferences from localStorage, register PWA SW, and fetch initial state
  useEffect(() => {
    let active = true;
    let initFarmer = 'farmer_1';
    let initFarm = 'farm_1';
    let initScenario: HackathonScenarioId = 'DEFAULT_FARM';

    const hydrateAndFetch = async () => {
      try {
        const savedLang = localStorage.getItem('aq_lang') as LanguageCode | null;
        const savedFarmer = localStorage.getItem('aq_farmer_id');
        const savedFarm = localStorage.getItem('aq_farm_id');
        const savedScenario = localStorage.getItem('aq_scenario') as HackathonScenarioId | null;
        const savedLowBw = localStorage.getItem('aq_low_bw');

        if (savedLang && ['te', 'en', 'hi'].includes(savedLang)) setLangState(savedLang);
        if (savedFarmer) {
          initFarmer = savedFarmer;
          setFarmerId(savedFarmer);
        }
        if (savedFarm) {
          initFarm = savedFarm;
          setFarmId(savedFarm);
        }
        if (savedScenario) {
          initScenario = savedScenario;
          setScenarioState(savedScenario);
        }
        if (savedLowBw === '1') setLowBandwidth(true);
      } catch {
        // Ignore storage errors
      }

      try {
        const data = await fetchStatePayload(initFarmer, initFarm, initScenario);
        if (active) {
          setState(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load farm data');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    hydrateAndFetch();

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [fetchStatePayload]);

  const refreshState = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStatePayload(farmerId, farmId, scenario);
      setState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load farm data');
    } finally {
      setLoading(false);
    }
  }, [farmerId, farmId, scenario, fetchStatePayload]);

  const setLang = useCallback((l: LanguageCode) => {
    setLangState(l);
    try {
      localStorage.setItem('aq_lang', l);
    } catch {}
  }, []);

  const setScenario = useCallback(
    (s: HackathonScenarioId) => {
      setScenarioState(s);
      try {
        localStorage.setItem('aq_scenario', s);
      } catch {}
      fetchStatePayload(farmerId, farmId, s)
        .then((data) => setState(data))
        .catch(() => {});
    },
    [farmerId, farmId, fetchStatePayload]
  );

  const switchSession = useCallback(
    (newFarmerId: string, newFarmId?: string) => {
      setFarmerId(newFarmerId);
      const nextFarm = newFarmId || '';
      setFarmId(nextFarm);
      try {
        localStorage.setItem('aq_farmer_id', newFarmerId);
        if (newFarmId) localStorage.setItem('aq_farm_id', newFarmId);
        else localStorage.removeItem('aq_farm_id');
      } catch {}
      fetchStatePayload(newFarmerId, nextFarm, scenario)
        .then((data) => setState(data))
        .catch(() => {});
    },
    [scenario, fetchStatePayload]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text: string, id?: string, overrideLang?: LanguageCode) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      window.speechSynthesis.cancel();

      const targetLang = overrideLang || lang;
      const bcp47 =
        targetLang === 'te' ? 'te-IN' : targetLang === 'hi' ? 'hi-IN' : 'en-IN';
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      utterance.rate = speechRate;

      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang)) ||
        voices.find((v) => v.lang.toLowerCase().includes('in'));
      if (matched) {
        utterance.voice = matched;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingId(id || 'global');
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      setIsSpeaking(true);
      setSpeakingId(id || 'global');
      window.speechSynthesis.speak(utterance);
    },
    [lang, speechRate]
  );

  return (
    <AquaContext.Provider
      value={{
        lang,
        setLang,
        farmerId,
        farmId,
        scenario,
        setScenario,
        switchSession,
        state,
        loading,
        error,
        refreshState,
        lowBandwidth,
        setLowBandwidth: (v: boolean) => {
          setLowBandwidth(v);
          try {
            localStorage.setItem('aq_low_bw', v ? '1' : '0');
          } catch {}
        },
        speechRate,
        setSpeechRate,
        isSpeaking,
        speakingId,
        speak,
        stopSpeaking,
        voiceModalOpen,
        setVoiceModalOpen,
      }}
    >
      {children}
    </AquaContext.Provider>
  );
}

export function useAqua() {
  const ctx = useContext(AquaContext);
  if (!ctx) {
    throw new Error('useAqua must be used inside AquaProvider');
  }
  return ctx;
}
