import {
  FarmingStage,
  ParameterRange,
  ParameterStatus,
  SpeciesId,
  ThresholdProfile,
} from '@/types/aquaraksha';

/**
 * Calculates un-ionized ammonia (NH3-N mg/L) from Total Ammonia Nitrogen (TAN mg/L),
 * pH, and water temperature (°C) using Emerson et al. (1975) equilibrium equation.
 */
export function calculateUnionizedAmmonia(
  tanMgL: number,
  ph: number,
  tempC: number
): number {
  const tempK = tempC + 273.15;
  const pKa = 0.09018 + 2729.92 / tempK;
  const fractionNh3 = 1 / (1 + Math.pow(10, pKa - ph));
  return Number((tanMgL * fractionNh3).toFixed(4));
}

export function evaluateParameter(
  value: number,
  range: ParameterRange
): ParameterStatus {
  if (value >= range.safeMin && value <= range.safeMax) {
    return 'safe';
  }
  if (value >= range.warnMin && value <= range.warnMax) {
    return 'warning';
  }
  return 'critical';
}

const SHRIMP_STAGE_OVERRIDES: Record<
  FarmingStage,
  { doSafeMin: number; doWarnMin: number; nh3SafeMax: number; nh3WarnMax: number }
> = {
  stocking: { doSafeMin: 5.0, doWarnMin: 4.0, nh3SafeMax: 0.05, nh3WarnMax: 0.1 },
  early_growout: { doSafeMin: 4.5, doWarnMin: 3.8, nh3SafeMax: 0.08, nh3WarnMax: 0.12 },
  mid_growout: { doSafeMin: 4.5, doWarnMin: 3.5, nh3SafeMax: 0.1, nh3WarnMax: 0.15 },
  pre_harvest: { doSafeMin: 4.8, doWarnMin: 3.8, nh3SafeMax: 0.08, nh3WarnMax: 0.12 },
};

const FISH_STAGE_OVERRIDES: Record<
  FarmingStage,
  { doSafeMin: number; doWarnMin: number; nh3SafeMax: number; nh3WarnMax: number }
> = {
  stocking: { doSafeMin: 5.0, doWarnMin: 4.0, nh3SafeMax: 0.04, nh3WarnMax: 0.08 },
  early_growout: { doSafeMin: 4.2, doWarnMin: 3.2, nh3SafeMax: 0.05, nh3WarnMax: 0.1 },
  mid_growout: { doSafeMin: 4.0, doWarnMin: 3.0, nh3SafeMax: 0.05, nh3WarnMax: 0.12 },
  pre_harvest: { doSafeMin: 4.2, doWarnMin: 3.2, nh3SafeMax: 0.05, nh3WarnMax: 0.1 },
};

export function buildDefaultThresholds(): ThresholdProfile[] {
  const speciesList: SpeciesId[] = [
    'vannamei',
    'tiger_shrimp',
    'rohu',
    'catla',
    'pangasius',
  ];
  const stages: FarmingStage[] = [
    'stocking',
    'early_growout',
    'mid_growout',
    'pre_harvest',
  ];

  const profiles: ThresholdProfile[] = [];
  const now = '2026-12-01T00:00:00.000Z';

  for (const species of speciesList) {
    const isShrimp = species === 'vannamei' || species === 'tiger_shrimp';
    const isPangasius = species === 'pangasius';

    for (const stage of stages) {
      const ov = isShrimp
        ? SHRIMP_STAGE_OVERRIDES[stage]
        : FISH_STAGE_OVERRIDES[stage];

      const doSafeMin = isPangasius ? Math.max(3.5, ov.doSafeMin - 0.5) : ov.doSafeMin;
      const doWarnMin = isPangasius ? Math.max(2.5, ov.doWarnMin - 0.5) : ov.doWarnMin;

      const salinityRange: ParameterRange =
        species === 'vannamei'
          ? { safeMin: 5, safeMax: 25, warnMin: 2, warnMax: 32, unit: 'ppt' }
          : species === 'tiger_shrimp'
            ? { safeMin: 10, safeMax: 25, warnMin: 5, warnMax: 32, unit: 'ppt' }
            : { safeMin: 0, safeMax: 1.5, warnMin: 0, warnMax: 3.0, unit: 'ppt' };

      const phRange: ParameterRange = isShrimp
        ? { safeMin: 7.5, safeMax: 8.5, warnMin: 7.0, warnMax: 8.8, unit: 'pH' }
        : { safeMin: 7.0, safeMax: 8.5, warnMin: 6.5, warnMax: 8.9, unit: 'pH' };

      const tempRange: ParameterRange = isShrimp
        ? { safeMin: 26, safeMax: 32, warnMin: 23, warnMax: 34, unit: '°C' }
        : { safeMin: 24, safeMax: 31, warnMin: 20, warnMax: 33.5, unit: '°C' };

      profiles.push({
        id: `${species}__${stage}`,
        species,
        stage,
        do: { safeMin: doSafeMin, safeMax: 12, warnMin: doWarnMin, warnMax: 14, unit: 'mg/L' },
        ph: phRange,
        temperature: tempRange,
        salinity: salinityRange,
        tan: { safeMin: 0, safeMax: 1.0, warnMin: 0, warnMax: 1.8, unit: 'TAN mg/L' },
        nh3: {
          safeMin: 0,
          safeMax: ov.nh3SafeMax,
          warnMin: 0,
          warnMax: ov.nh3WarnMax,
          unit: 'NH₃-N mg/L',
        },
        transparency: { safeMin: 30, safeMax: 45, warnMin: 20, warnMax: 60, unit: 'cm' },
        notes: {
          te: isShrimp
            ? 'రొయ్యల పెంపకానికి ఉదయం ఆక్సిజన్ 4.5 mg/L పైన, NH₃-N 0.1 mg/L లోపల ఉండాలి.'
            : 'చేపల చెరువులో ఆక్సిజన్ 4.0 mg/L పైన మరియు మంచినీటి లవణీయత 1.5 ppt లోపల ఉండటం మంచిది.',
          en: isShrimp
            ? 'Reference guideline for coastal/brackish shrimp ponds; adjust salinity bounds for inland low-salinity farms.'
            : 'Reference guideline for freshwater carp/pangasius ponds; monitor early morning DO closely.',
          hi: isShrimp
            ? 'झींगा तालाब के लिए संदर्भ सीमा; सुबह ऑक्सीजन 4.5 mg/L से ऊपर रखें।'
            : 'मीठे पानी की मछली तालाब के लिए संदर्भ सीमा; सुबह ऑक्सीजन की जांच करें।',
        },
        updatedAt: now,
      });
    }
  }

  return profiles;
}

export function findThresholdProfile(
  profiles: ThresholdProfile[],
  species: SpeciesId,
  stage: FarmingStage
): ThresholdProfile {
  return (
    profiles.find((p) => p.species === species && p.stage === stage) ||
    profiles[0]
  );
}
