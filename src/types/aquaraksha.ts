export type LanguageCode = 'te' | 'en' | 'hi';

export type FarmType = 'fish' | 'shrimp' | 'both';

export type SpeciesId =
  | 'vannamei'
  | 'tiger_shrimp'
  | 'rohu'
  | 'catla'
  | 'pangasius';

export type FarmingStage =
  | 'stocking'
  | 'early_growout'
  | 'mid_growout'
  | 'pre_harvest';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH';

export type ParameterStatus = 'safe' | 'warning' | 'critical';

export type ReadingSource =
  | 'DEMO_SEED'
  | 'MANUAL_FARMER'
  | 'SIMULATED_SCENARIO'
  | 'IOT_GATEWAY_FUTURE';

export type WeatherSource = 'OPEN_METEO_LIVE' | 'OPENWEATHER_LIVE' | 'DEMO_WEATHER';

export type AlertCategory =
  | 'WATER_QUALITY'
  | 'LOW_OXYGEN'
  | 'WEATHER'
  | 'POSSIBLE_DISEASE'
  | 'UNUSUAL_MORTALITY'
  | 'MAINTENANCE';

export type HackathonScenarioId =
  | 'DEFAULT_FARM'
  | 'SCENARIO_A_HEALTHY'
  | 'SCENARIO_B_LOW_OXYGEN'
  | 'SCENARIO_C_HEAVY_RAIN'
  | 'SCENARIO_D_DISEASE_RISK'
  | 'SCENARIO_E_SUDDEN_CHANGE';

export interface MultilingualText {
  te: string;
  en: string;
  hi: string;
}

export interface DistrictInfo {
  id: string;
  nameEn: string;
  nameTe: string;
  nameHi: string;
  lat: number;
  lon: number;
  villages: { nameEn: string; nameTe: string; nameHi: string }[];
}

export interface ParameterRange {
  safeMin: number;
  safeMax: number;
  warnMin: number;
  warnMax: number;
  unit: string;
}

export interface ThresholdProfile {
  id: string;
  species: SpeciesId;
  stage: FarmingStage;
  do: ParameterRange; // mg/L
  ph: ParameterRange; // unitless
  temperature: ParameterRange; // °C
  salinity: ParameterRange; // ppt
  tan: ParameterRange; // Total Ammonia Nitrogen (mg/L)
  nh3: ParameterRange; // Un-ionized Ammonia NH3-N (mg/L)
  transparency: ParameterRange; // Secchi disk depth (cm)
  notes: MultilingualText;
  updatedAt: string;
}

export interface Farmer {
  id: string;
  name: string;
  mobile: string;
  village: string;
  districtId: string;
  preferredLanguage: LanguageCode;
  createdAt: string;
  isDemo: boolean;
}

export interface Farm {
  id: string;
  farmerId: string;
  name: string;
  nameTe: string;
  village: string;
  districtId: string;
  farmType: FarmType;
  createdAt: string;
  isDemo: boolean;
}

export interface Pond {
  id: string;
  farmId: string;
  name: string;
  nameTe: string;
  sizeAcres: number;
  species: SpeciesId;
  stage: FarmingStage;
  stockingDate: string;
  hasAerator: boolean;
  aeratorCount: number;
  isDemo: boolean;
}

export interface WaterReading {
  id: string;
  pondId: string;
  timestamp: string;
  do: number; // Dissolved Oxygen (mg/L)
  ph: number; // pH (unitless)
  temperature: number; // °C
  salinity: number; // ppt
  tan: number; // Total Ammonia Nitrogen (mg/L)
  nh3: number; // Calculated Un-ionized Ammonia NH3-N (mg/L)
  transparencyCm?: number; // Secchi disk transparency (cm), optional
  source: ReadingSource;
  sourceLabel: string;
  recordedBy: string;
  isDemo: boolean;
  notes?: string;
}

export interface WeatherForecastDay {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  rainMm: number;
  windKmh: number;
  condition: 'clear' | 'cloudy' | 'rain' | 'heavy_rain' | 'storm';
}

export interface WeatherReport {
  districtId: string;
  village: string;
  timestamp: string;
  currentTempC: number;
  humidityPct: number;
  windKmh: number;
  rainfallNext24hMm: number;
  heavyRainWarning: boolean;
  stormWarning: boolean;
  condition: 'clear' | 'cloudy' | 'rain' | 'heavy_rain' | 'storm';
  source: WeatherSource;
  isDemo: boolean;
  forecast: WeatherForecastDay[];
  impactSummary: MultilingualText;
  recommendedAction: MultilingualText;
}

export interface DiseaseReport {
  id: string;
  pondId: string;
  timestamp: string;
  mortalityLevel: 'none' | 'few' | 'moderate' | 'high';
  reducedFeeding: boolean;
  abnormalSwimming: boolean;
  visibleSymptoms: string[]; // e.g. 'white_spots', 'red_gills', 'surface_gasping', 'shell_lesions'
  notes: string;
  possibleRiskSummary: MultilingualText;
  recommendedAction: MultilingualText;
  disclaimer: MultilingualText;
  isDemo: boolean;
}

export interface RiskFactor {
  id: string;
  category: 'water' | 'delta' | 'weather' | 'disease' | 'stage';
  severity: ParameterStatus;
  title: MultilingualText;
  whatChanged: MultilingualText;
  whyDangerous: MultilingualText;
  action: MultilingualText;
  scoreContribution: number;
}

export interface PondRiskAssessment {
  pondId: string;
  pondName: string;
  pondNameTe: string;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100 explainable weighted rule score
  headline: MultilingualText;
  summary: MultilingualText;
  primaryAction: MultilingualText;
  factors: RiskFactor[];
  parameterStatuses: {
    do: ParameterStatus;
    ph: ParameterStatus;
    temperature: ParameterStatus;
    salinity: ParameterStatus;
    tan: ParameterStatus;
    nh3: ParameterStatus;
    transparency?: ParameterStatus;
  };
  assessedAt: string;
  modelType: 'EXPLAINABLE_RULE_ENGINE_V1';
  validationNotice: MultilingualText;
}

export interface FarmAlert {
  id: string;
  farmId: string;
  pondId?: string;
  pondName?: string;
  category: AlertCategory;
  severity: RiskLevel;
  title: MultilingualText;
  explanation: MultilingualText;
  instruction: MultilingualText;
  timestamp: string;
  acknowledged: boolean;
  source: string;
  isDemo: boolean;
}

export interface IntegrationStatus {
  iotSensors: {
    connected: boolean;
    protocol: string;
    note: string;
  };
  weatherApi: {
    mode: 'LIVE_OPEN_METEO' | 'LIVE_OPENWEATHER' | 'DEMO_FALLBACK';
    note: string;
  };
  smsWhatsapp: {
    configured: boolean;
    provider: string;
    note: string;
  };
  aiAssistant: {
    mode: 'RULE_AND_CONTEXT_ENGINE' | 'GEMINI_ENHANCED';
    note: string;
  };
  database: {
    mode: 'LOCAL_JSON_STORE' | 'POSTGRES_SUPABASE_READY';
    note: string;
  };
}

export interface AppDatabase {
  farmers: Farmer[];
  farms: Farm[];
  ponds: Pond[];
  readings: WaterReading[];
  diseaseReports: DiseaseReport[];
  alerts: FarmAlert[];
  thresholds: ThresholdProfile[];
  lastUpdated: string;
}
