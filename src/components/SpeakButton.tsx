'use client';

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAqua } from '@/context/AquaContext';
import { UI_STRINGS, t } from '@/lib/i18n';

interface SpeakButtonProps {
  text: string;
  id: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SpeakButton({
  text,
  id,
  size = 'md',
  className = '',
}: SpeakButtonProps) {
  const { lang, speak, stopSpeaking, isSpeaking, speakingId } = useAqua();
  const active = isSpeaking && speakingId === id;

  const sizeClasses =
    size === 'lg'
      ? 'px-4 py-3 text-base gap-2 min-h-[48px]'
      : size === 'sm'
        ? 'px-3 py-1.5 text-sm gap-1.5 min-h-[36px]'
        : 'px-3.5 py-2 text-sm gap-2 min-h-[42px]';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (active) {
          stopSpeaking();
        } else {
          speak(text, id);
        }
      }}
      aria-label={active ? t(UI_STRINGS.stopListenButton, lang) : t(UI_STRINGS.listenButton, lang)}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition cursor-pointer shadow-sm ${
        active
          ? 'bg-amber-600 text-white hover:bg-amber-700'
          : 'bg-sky-50 text-[#0F3D6E] border border-sky-200 hover:bg-sky-100'
      } ${sizeClasses} ${className}`}
    >
      {active ? <VolumeX className="w-5 h-5 shrink-0" /> : <Volume2 className="w-5 h-5 shrink-0" />}
      <span>{active ? t(UI_STRINGS.stopListenButton, lang) : t(UI_STRINGS.listenButton, lang)}</span>
    </button>
  );
}
