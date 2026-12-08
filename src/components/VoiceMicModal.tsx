'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, Send, X, Volume2, Sparkles } from 'lucide-react';
import { useAqua } from '@/context/AquaContext';
import { VOICE_PRESET_QUESTIONS, t } from '@/lib/i18n';
import { SpeakButton } from './SpeakButton';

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

export function VoiceMicModal() {
  const {
    lang,
    farmId,
    scenario,
    voiceModalOpen,
    setVoiceModalOpen,
    speak,
    stopSpeaking,
  } = useAqua();

  const [listening, setListening] = useState(false);
  const [speechOverrideUnsupported, setSpeechOverrideUnsupported] = useState(false);
  const [question, setQuestion] = useState('');
  const [loadingReply, setLoadingReply] = useState(false);
  const [reply, setReply] = useState<{
    replyText: string;
    suggestedAction: string;
    sourceNote: string;
  } | null>(null);
  const [micNote, setMicNote] = useState<string | null>(null);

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

  const askAssistant = async (textToAsk: string) => {
    const clean = textToAsk.trim();
    if (!clean) return;
    setQuestion(clean);
    setLoadingReply(true);
    setMicNote(null);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          language: lang,
          farmId,
          scenario,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReply(data);
        speak(data.replyText, 'voice_modal_reply');
      } else {
        setMicNote(data.error || 'Unable to reach assistant.');
      }
    } catch {
      setMicNote('Network error. Please try again.');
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
      setMicNote(
        lang === 'te'
          ? 'మీ బ్రౌజర్‌లో వాయిస్ గుర్తింపు లేదు. కింద ఉన్న ప్రశ్నలను నొక్కండి లేదా టైప్ చేయండి.'
          : 'Browser speech recognition is unavailable here. Tap a preset question or type below.'
      );
      return;
    }

    stopSpeaking();
    setMicNote(null);
    const rec = new Rec();
    rec.lang = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) {
        askAssistant(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setMicNote(
        lang === 'te'
          ? 'మైక్రోఫోన్ వినపడలేదు. దయచేసి మళ్లీ ప్రయత్నించండి లేదా కింది ప్రశ్నను నొక్కండి.'
          : 'Could not capture voice. Please try again or tap a quick question below.'
      );
    };
    rec.onend = () => {
      setListening(false);
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  if (!voiceModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl border border-sky-100 p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F3D6E]">
                {lang === 'te'
                  ? 'తెలుగు వాయిస్ సహాయకుడు'
                  : lang === 'hi'
                    ? 'आवाज़ सहायक'
                    : 'Telugu Voice Assistant'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'te'
                  ? 'మైక్ నొక్కి తెలుగులో అడగండి'
                  : 'Tap mic & ask about your pond'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setVoiceModalOpen(false);
            }}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Microphone Button */}
        <div className="py-5 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={toggleMic}
            className={`w-24 h-24 rounded-full flex items-center justify-center text-white shadow-xl transition cursor-pointer ${
              listening
                ? 'bg-red-600 hover:bg-red-700 scale-105'
                : 'bg-emerald-600 hover:bg-emerald-700 mic-pulse'
            }`}
          >
            {listening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
          </button>
          <p className="mt-3 text-base font-bold text-[#0F3D6E]">
            {listening
              ? lang === 'te'
                ? '🎙️ వింటున్నాను... ఇప్పుడు మాట్లాడండి'
                : '🎙️ Listening... Speak now'
              : lang === 'te'
                ? 'మాట్లాడటానికి మైక్ నొక్కండి'
                : 'Tap Microphone to Speak'}
          </p>
          {!speechSupported && (
            <p className="mt-1 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
              {lang === 'te'
                ? 'ఈ బ్రౌజర్‌లో మైక్ వాయిస్ గుర్తింపు అందుబాటులో లేదు — కింది బటన్లను నొక్కి వినండి.'
                : 'Voice-to-text unsupported in this browser — use the quick tap questions below.'}
            </p>
          )}
          {micNote && (
            <p className="mt-2 text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg">
              {micNote}
            </p>
          )}
        </div>

        {/* Quick Preset Farmer Questions */}
        <div className="space-y-2 mb-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {lang === 'te'
              ? 'త్వరిత ప్రశ్నలు (నొక్కండి)'
              : 'Quick Farmer Questions (Tap to Ask)'}
          </p>
          <div className="grid grid-cols-1 gap-2">
            {VOICE_PRESET_QUESTIONS.map((qItem, idx) => {
              const label = t(qItem, lang);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => askAssistant(label)}
                  className="text-left px-4 py-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0F3D6E] font-semibold text-sm sm:text-base transition cursor-pointer flex items-center justify-between gap-2"
                >
                  <span>“{label}”</span>
                  <Volume2 className="w-4 h-4 shrink-0 text-sky-600" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Input Fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAssistant(question);
          }}
          className="flex gap-2 mb-4"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              lang === 'te'
                ? 'ఇక్కడ మీ ప్రశ్న రాయండి...'
                : 'Type your pond question...'
            }
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 text-base focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={loadingReply}
            className="px-5 py-3 rounded-2xl bg-[#0F3D6E] text-white font-bold hover:bg-slate-800 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Assistant Reply Card */}
        {loadingReply && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-sm">
            {lang === 'te' ? 'మీ చెరువు సమాచారం చూస్తున్నాను...' : 'Checking your pond data...'}
          </div>
        )}

        {reply && !loadingReply && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                {reply.replyText}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200">
              <span className="text-xs font-medium text-emerald-800">
                {reply.sourceNote}
              </span>
              <SpeakButton text={reply.replyText} id="voice_modal_reply" size="sm" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
