'use client';

import React, { useState } from 'react';
import Image from 'next/image';

export type HeroTheme =
  | 'ocean'
  | 'emerald'
  | 'aqua'
  | 'navy'
  | 'storm'
  | 'sun'
  | 'rose';

const THEME_OVERLAYS: Record<HeroTheme, string> = {
  ocean:
    'from-[#071f38]/92 via-[#0F3D6E]/78 to-[#0d6e5e]/45',
  emerald:
    'from-[#062c22]/92 via-[#0e5a44]/76 to-[#0F3D6E]/40',
  aqua:
    'from-[#082f49]/92 via-[#0369a1]/75 to-[#0d9488]/45',
  navy:
    'from-[#091834]/95 via-[#0f2952]/82 to-[#0e7490]/50',
  storm:
    'from-[#1e293b]/94 via-[#0f172a]/80 to-[#0369a1]/50',
  sun:
    'from-[#0c4a6e]/88 via-[#0284c7]/68 to-[#16a34a]/40',
  rose:
    'from-[#3b0d1e]/90 via-[#0F3D6E]/78 to-[#0d9488]/40',
};

interface PageHeroProps {
  imageSrc: string;
  imageAlt: string;
  badge?: string;
  title: string;
  subtitle: string;
  theme?: HeroTheme;
  compact?: boolean;
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
}

export function PageHero({
  imageSrc,
  imageAlt,
  badge,
  title,
  subtitle,
  theme = 'ocean',
  compact = false,
  rightSlot,
  bottomSlot,
}: PageHeroProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      className={`group relative overflow-hidden rounded-3xl shadow-lg border border-white/40 ${
        compact ? 'min-h-[190px]' : 'min-h-[240px] sm:min-h-[280px]'
      }`}
    >
      {/* Background Photograph with Fallback Gradient */}
      {!imgError ? (
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority={!compact}
          sizes="(max-width: 768px) 100vw, 1200px"
          onError={() => setImgError(true)}
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F3D6E] via-[#0284c7] to-[#16A34A]" />
      )}

      {/* Protective Gradient Overlay for High-Contrast Readability */}
      <div
        className={`absolute inset-0 bg-gradient-to-r ${THEME_OVERLAYS[theme]}`}
      />

      {/* Subtle Decorative Water Wave Texture */}
      <svg
        className="absolute bottom-0 inset-x-0 w-full h-10 text-white/10 pointer-events-none"
        preserveAspectRatio="none"
        viewBox="0 0 1200 120"
      >
        <path
          d="M0,64 C240,120 480,10 720,64 C960,118 1100,40 1200,56 L1200,120 L0,120 Z"
          fill="currentColor"
        />
      </svg>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-7 gap-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            {badge && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-bold text-sky-100 shadow-xs">
                {badge}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white drop-shadow-sm leading-tight">
              {title}
            </h1>
            <p className="text-sm sm:text-base font-medium text-sky-100/95 leading-relaxed">
              {subtitle}
            </p>
          </div>

          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>

        {bottomSlot && <div className="pt-1">{bottomSlot}</div>}
      </div>
    </section>
  );
}
