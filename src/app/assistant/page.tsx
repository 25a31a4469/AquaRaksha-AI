'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, Send, Volume2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAqua } from '@/context/AquaContext';
import { VOICE_PRESET_QUESTIONS, t } from '@/lib/i18n';
import { SpeakButton } from '@/components/SpeakButton';
import { PageHero } from '@/components/PageHero';
import { VoiceWaveGraphic } from '@/components/AquaIllustrations';

interface ChatTurn {
  id: string;
  role: 'farmer' | 'assistant';
  text: string;
  sourceNote?: string;
}

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function AssistantPage() {
  const { lang, farmId, scenario, speak, stopSpeaking, isSpeaking } = useAqua();
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'init',
      role: 'assistant',
      text:
        lang === 'te'
          ? 'నమస్కారం! నేను మీ ఆక్వారక్ష AI మిత్రుడిని. మీ చెరువు పరిస్థితి, ఆక్సిజన్, వాతావరణం లేదా రొయ్యల ఆరోగ్యం గురించి తెలుగులో అడగండి.'
          : 'Namaskaram! Ask me anything about your pond water quality, oxygen, weather, or shrimp/fish health.',
      sourceNote: 'AquaRaksha AI Assistant',
    },
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speechOverrideUnsupported, setSpeechOverrideUnsupported] = useState(false);
  const [loadingReply, setLoadingReply] = useState(false);
  const recRef = useRef<SpeechRecInstance | null>(null);

  const browserSpeechSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecInstance;
        webkitSpeechRecognition?: new () => SpeechRecInstance;
      };
      return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    },
    () => true
  );
  const speechSupported = browserSpeechSupported && !speechOverrideUnsupported;

  const sendQuestion = async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setInput('');
    const userTurn: ChatTurn = { id: `u_${Date.now()}`, role: 'farmer', text: clean };
    setMessages((prev) => [...prev, userTurn]);
    setLoadingReply(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: clean, language: lang, farmId, scenario }),
      });
      const data = await res.json();
      const replyId = `a_${Date.now()}`;
      const replyText = data.replyText || 'Unable to answer right now.';
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          text: replyText,
          sourceNote: data.sourceNote,
        },
      ]);
      speak(replyText, replyId);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: 'నెట్‌వర్క్ సమస్య ఉంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
        },
      ]);
    } finally {
      setLoadingReply(false);
    }
  };

  const toggleMic = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setSpeechOverrideUnsupported(true);
      return;
    }

    stopSpeaking();
    const rec = new Rec();
    rec.lang = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) sendQuestion(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          imageSrc="/images/voice-farmer.jpg"
          imageAlt="Andhra Pradesh farmer speaking into smartphone beside green aquaculture pond"
          badge={lang === 'te' ? 'తెలుగు వాయిస్ సహాయకుడు' : 'Farmer-Friendly Voice AI'}
          title={lang === 'te' ? 'మాట్లాడి మీ చెరువు పరిస్థితి తెలుసుకోండి' : 'Telugu Voice Farmer Assistant'}
          subtitle={
            lang === 'te'
              ? 'చదవాల్సిన అవసరం లేదు — మైక్ నొక్కి మీ ప్రశ్న తెలుగులో అడిగి సమాధానం వినండి.'
              : 'Press the microphone button, ask in simple Telugu, and listen to grounded answers immediately.'
          }
          theme="emerald"
          compact
        />

        {/* Interactive Voice Studio Card */}
        <div className="ag-card rounded-3xl p-5 sm:p-6 text-center space-y-4">
          <div className="flex flex-col items-center space-y-3">
            <button
              type="button"
              onClick={toggleMic}
              className={`w-28 h-28 rounded-full flex flex-col items-center justify-center text-white shadow-2xl transition cursor-pointer border-4 border-white ${
                listening
                  ? 'bg-red-600 hover:bg-red-700 scale-105'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 mic-pulse'
              }`}
            >
              {listening ? <MicOff className="w-11 h-11" /> : <Mic className="w-11 h-11" />}
            </button>

            <VoiceWaveGraphic active={listening || isSpeaking} />

            <p className="font-extrabold text-lg text-[#0F3D6E]">
              {listening
                ? lang === 'te'
                  ? '🎙️ వింటున్నాను... తెలుగులో మాట్లాడండి'
                  : '🎙️ Listening...'
                : lang === 'te'
                  ? 'మైక్ నొక్కి మీ చెరువు గురించి అడగండి'
                  : 'Tap the Microphone & Ask About Your Pond'}
            </p>
            {!speechSupported && (
              <p className="text-xs text-amber-800 bg-amber-50 inline-block px-3 py-1.5 rounded-lg border border-amber-200">
                {lang === 'te'
                  ? 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు — కింది బటన్లను నొక్కండి.'
                  : 'Speech-to-text is not supported in this browser; tap quick questions or type below.'}
              </p>
            )}
          </div>

          {/* Preset Farmer Questions */}
          <div className="grid sm:grid-cols-2 gap-2.5 text-left pt-2">
            {VOICE_PRESET_QUESTIONS.map((q, idx) => {
              const label = t(q, lang);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendQuestion(label)}
                  className="px-4 py-3.5 rounded-2xl bg-gradient-to-r from-sky-50 to-emerald-50 hover:from-sky-100 hover:to-emerald-100 border border-sky-200 text-[#0F3D6E] font-bold text-sm flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span>“{label}”</span>
                  <Volume2 className="w-4 h-4 shrink-0 text-sky-600" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Conversation Thread */}
        <div className="ag-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'farmer' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-4 space-y-2 shadow-xs ${
                    m.role === 'farmer'
                      ? 'bg-gradient-to-r from-[#0F3D6E] to-[#0369a1] text-white'
                      : 'bg-gradient-to-br from-emerald-50 to-sky-50 border border-emerald-200 text-slate-900'
                  }`}
                >
                  <p className="text-base font-semibold leading-relaxed">{m.text}</p>
                  {m.role === 'assistant' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/70">
                      <span className="text-[11px] font-semibold text-emerald-800">
                        {m.sourceNote || ''}
                      </span>
                      <SpeakButton text={m.text} id={m.id} size="sm" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loadingReply && (
              <div className="text-sm text-slate-500 font-semibold px-2">
                {lang === 'te' ? 'సమాధానం సిద్ధం చేస్తున్నాను...' : 'Checking pond readings...'}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex gap-2 pt-2 border-t border-slate-100"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === 'te'
                  ? 'తెలుగు లేదా ఇంగ్లీషులో మీ ప్రశ్న రాయండి...'
                  : 'Type your farming question...'
              }
              className="flex-1 px-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-base focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={loadingReply}
              className="px-5 py-3.5 rounded-2xl bg-[#0F3D6E] hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
