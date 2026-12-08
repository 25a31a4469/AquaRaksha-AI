import fs from 'node:fs';
import path from 'node:path';
import {
  AppDatabase,
  DiseaseReport,
  Farm,
  FarmAlert,
  Farmer,
  FarmType,
  FarmingStage,
  IntegrationStatus,
  LanguageCode,
  Pond,
  SpeciesId,
  ThresholdProfile,
  WaterReading,
} from '@/types/aquaraksha';
import { buildInitialDemoDatabase } from './demo-data';
import { calculateUnionizedAmmonia, findThresholdProfile } from './thresholds';
import { assessPondRisk } from './risk-engine';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'aquaraksha-db.json');

let memoryCache: AppDatabase | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): AppDatabase {
  if (memoryCache) {
    return memoryCache;
  }

  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && Array.isArray(parsed.ponds) && Array.isArray(parsed.thresholds)) {
        memoryCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed if file is unreadable
  }

  const seeded = buildInitialDemoDatabase();
  writeDatabase(seeded);
  return seeded;
}

export function writeDatabase(db: AppDatabase): AppDatabase {
  db.lastUpdated = new Date().toISOString();
  memoryCache = db;
  try {
    ensureDataDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // Keep memoryCache usable even if filesystem is read-only
  }
  return db;
}

export function resetDemoDatabase(): AppDatabase {
  const seeded = buildInitialDemoDatabase();
  return writeDatabase(seeded);
}

export interface RegisterFarmerInput {
  name: string;
  mobile: string;
  village: string;
  districtId: string;
  preferredLanguage?: LanguageCode;
  farmName?: string;
  farmType: FarmType;
  numberOfPonds: number;
  pondSizeAcres: number;
  species: SpeciesId;
  stage: FarmingStage;
}

export function registerFarmerWithFarm(input: RegisterFarmerInput): {
  farmer: Farmer;
  farm: Farm;
  ponds: Pond[];
} {
  const db = readDatabase();
  const cleanMobile = input.mobile.replace(/\D/g, '').slice(-10);

  // Check if mobile already exists
  const existingFarmer = db.farmers.find(
    (f) => f.mobile.replace(/\D/g, '').slice(-10) === cleanMobile
  );

  if (existingFarmer) {
    const existingFarm = db.farms.find((fm) => fm.farmerId === existingFarmer.id) || db.farms[0];
    const existingPonds = db.ponds.filter((p) => p.farmId === existingFarm.id);
    return { farmer: existingFarmer, farm: existingFarm, ponds: existingPonds };
  }

  const now = new Date().toISOString();
  const farmerId = `farmer_${Date.now()}`;
  const farmId = `farm_${Date.now()}`;

  const farmer: Farmer = {
    id: farmerId,
    name: input.name.trim(),
    mobile: cleanMobile,
    village: input.village.trim(),
    districtId: input.districtId,
    preferredLanguage: input.preferredLanguage || 'te',
    createdAt: now,
    isDemo: false,
  };

  const farm: Farm = {
    id: farmId,
    farmerId,
    name: input.farmName?.trim() || `${input.village.trim()} Aqua Farm`,
    nameTe: `${input.village.trim()} ఆక్వా ఫామ్`,
    village: input.village.trim(),
    districtId: input.districtId,
    farmType: input.farmType,
    createdAt: now,
    isDemo: false,
  };

  const count = Math.min(20, Math.max(1, Number(input.numberOfPonds) || 1));
  const createdPonds: Pond[] = [];
  for (let i = 1; i <= count; i++) {
    createdPonds.push({
      id: `pond_${Date.now()}_${i}`,
      farmId,
      name: `Pond ${i}`,
      nameTe: `చెరువు ${i}`,
      sizeAcres: Number(input.pondSizeAcres) || 1.0,
      species: input.species,
      stage: input.stage,
      stockingDate: now.slice(0, 10),
      hasAerator: input.farmType !== 'fish',
      aeratorCount: input.farmType !== 'fish' ? 2 : 0,
      isDemo: false,
    });
  }

  db.farmers.push(farmer);
  db.farms.push(farm);
  db.ponds.push(...createdPonds);
  writeDatabase(db);

  return { farmer, farm, ponds: createdPonds };
}

export function addPondToFarm(input: {
  farmId: string;
  name: string;
  nameTe?: string;
  sizeAcres: number;
  species: SpeciesId;
  stage: FarmingStage;
  hasAerator: boolean;
  aeratorCount: number;
}): Pond {
  const db = readDatabase();
  const pond: Pond = {
    id: `pond_${Date.now()}`,
    farmId: input.farmId,
    name: input.name.trim(),
    nameTe: input.nameTe?.trim() || input.name.trim(),
    sizeAcres: Number(input.sizeAcres) || 1.0,
    species: input.species,
    stage: input.stage,
    stockingDate: new Date().toISOString().slice(0, 10),
    hasAerator: Boolean(input.hasAerator),
    aeratorCount: Number(input.aeratorCount) || 0,
    isDemo: false,
  };
  db.ponds.push(pond);
  writeDatabase(db);
  return pond;
}

export function addWaterReading(input: {
  pondId: string;
  do: number;
  ph: number;
  temperature: number;
  salinity: number;
  tan: number;
  transparencyCm?: number;
  recordedBy: string;
  notes?: string;
}): { reading: WaterReading; generatedAlert?: FarmAlert } {
  const db = readDatabase();
  const pond = db.ponds.find((p) => p.id === input.pondId);
  if (!pond) {
    throw new Error('Pond not found');
  }

  const nh3 = calculateUnionizedAmmonia(input.tan, input.ph, input.temperature);
  const now = new Date().toISOString();

  const reading: WaterReading = {
    id: `rd_manual_${Date.now()}`,
    pondId: input.pondId,
    timestamp: now,
    do: Number(input.do),
    ph: Number(input.ph),
    temperature: Number(input.temperature),
    salinity: Number(input.salinity),
    tan: Number(input.tan),
    nh3,
    transparencyCm:
      typeof input.transparencyCm === 'number' && !Number.isNaN(input.transparencyCm)
        ? Number(input.transparencyCm)
        : undefined,
    source: 'MANUAL_FARMER',
    sourceLabel: 'Manual Farmer Entry',
    recordedBy: input.recordedBy || 'Farmer',
    isDemo: false,
    notes: input.notes,
  };

  db.readings.push(reading);

  // Immediately run explainable risk assessment and create alert if MODERATE or HIGH
  const pondReadings = db.readings.filter((r) => r.pondId === pond.id);
  const threshold = findThresholdProfile(db.thresholds, pond.species, pond.stage);
  const assessment = assessPondRisk({ pond, readings: pondReadings, threshold });

  let generatedAlert: FarmAlert | undefined;
  if (assessment.riskLevel !== 'LOW') {
    generatedAlert = {
      id: `alert_manual_${Date.now()}`,
      farmId: pond.farmId,
      pondId: pond.id,
      pondName: pond.nameTe,
      category:
        assessment.parameterStatuses.do === 'critical'
          ? 'LOW_OXYGEN'
          : 'WATER_QUALITY',
      severity: assessment.riskLevel,
      title: assessment.headline,
      explanation: assessment.summary,
      instruction: assessment.primaryAction,
      timestamp: now,
      acknowledged: false,
      source: 'Manual Reading + Explainable Rule Engine',
      isDemo: false,
    };
    db.alerts.unshift(generatedAlert);
  }

  writeDatabase(db);
  return { reading, generatedAlert };
}

export function addDiseaseReport(input: {
  pondId: string;
  mortalityLevel: 'none' | 'few' | 'moderate' | 'high';
  reducedFeeding: boolean;
  abnormalSwimming: boolean;
  visibleSymptoms: string[];
  notes: string;
}): { report: DiseaseReport; alert: FarmAlert } {
  const db = readDatabase();
  const pond = db.ponds.find((p) => p.id === input.pondId);
  if (!pond) {
    throw new Error('Pond not found');
  }

  const now = new Date().toISOString();
  const pondReadings = db.readings
    .filter((r) => r.pondId === pond.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const latest = pondReadings[0];

  const hasWaterStress =
    latest && (latest.do < 4.2 || latest.nh3 > 0.1 || latest.ph < 7.2 || latest.ph > 8.7);
  const isSevere =
    input.mortalityLevel === 'moderate' ||
    input.mortalityLevel === 'high' ||
    input.visibleSymptoms.length >= 2;

  const report: DiseaseReport = {
    id: `dis_${Date.now()}`,
    pondId: pond.id,
    timestamp: now,
    mortalityLevel: input.mortalityLevel,
    reducedFeeding: input.reducedFeeding,
    abnormalSwimming: input.abnormalSwimming,
    visibleSymptoms: input.visibleSymptoms,
    notes: input.notes,
    possibleRiskSummary: {
      te: isSevere
        ? `${pond.nameTe}లో మరణాలు/లక్షణాలు నమోదయ్యాయి${
            hasWaterStress ? ' మరియు నీటి నాణ్యత ఒత్తిడి కూడా ఉంది' : ''
          }. ఇది వ్యాధి లేదా నీటి విషప్రభావ ప్రమాదం కావచ్చు.`
        : `${pond.nameTe}లో మేత తగ్గుదల లేదా ప్రారంభ లక్షణాలు నమోదయ్యాయి. వెంటనే నీటిని పరీక్షించి గమనించండి.`,
      en: isSevere
        ? `Unusual mortality/symptoms reported in ${pond.name}${
            hasWaterStress ? ' alongside water-quality stress' : ''
          }. Elevated possible health risk.`
        : `Early feeding or behavioural changes reported in ${pond.name}. Monitor water parameters closely.`,
      hi: isSevere
        ? `${pond.name} में मृत्यु/लक्षण दर्ज किए गए हैं। संभावित स्वास्थ्य जोखिम है।`
        : `${pond.name} में दाना कम खाने या व्यवहार बदलने की रिपोर्ट दर्ज हुई है।`,
    },
    recommendedAction: {
      te: 'చనిపోయిన చేపలు/రొయ్యలను తీసివేయండి. ఫీడ్ తగ్గించి వెంటనే స్థానిక ఆక్వాకల్చర్ నిపుణుడు లేదా మత్స్య శాఖ ల్యాబ్‌ను సంప్రదించండి.',
      en: 'Remove any dead stock hygienically, reduce feeding, and contact an aquaculture specialist / fisheries lab for confirmation.',
      hi: 'मृत जीवों को हटाएं, दाना कम करें और पक्की जांच के लिए मत्स्य विशेषज्ञ से संपर्क करें।',
    },
    disclaimer: {
      te: 'ముఖ్య గమనిక: ఈ యాప్ నీటి రీడింగ్‌లు లేదా లక్షణాలతో వ్యాధిని ఖచ్చితంగా నిర్ధారించదు. కేవలం ముందస్తు హెచ్చరిక మాత్రమే.',
      en: 'Important: AquaRaksha AI cannot diagnose diseases from water readings or symptoms alone. Seek expert lab testing.',
      hi: 'महत्वपूर्ण: यह ऐप रोग की पक्की पुष्टि नहीं करता, केवल प्रारंभिक चेतावनी देता है।',
    },
    isDemo: false,
  };

  db.diseaseReports.unshift(report);

  const alert: FarmAlert = {
    id: `alert_dis_${Date.now()}`,
    farmId: pond.farmId,
    pondId: pond.id,
    pondName: pond.nameTe,
    category:
      input.mortalityLevel === 'moderate' || input.mortalityLevel === 'high'
        ? 'UNUSUAL_MORTALITY'
        : 'POSSIBLE_DISEASE',
    severity: isSevere ? 'HIGH' : 'MODERATE',
    title: {
      te: `${pond.nameTe}: వ్యాధి అనుమాన / ఆరోగ్య హెచ్చరిక`,
      en: `${pond.name}: Possible Health / Disease Risk`,
      hi: `${pond.name}: संभावित स्वास्थ्य / रोग चेतावनी`,
    },
    explanation: report.possibleRiskSummary,
    instruction: report.recommendedAction,
    timestamp: now,
    acknowledged: false,
    source: 'Farmer Symptom Report + Water History Check',
    isDemo: false,
  };

  db.alerts.unshift(alert);
  writeDatabase(db);
  return { report, alert };
}

export function updateThresholdProfile(updated: ThresholdProfile): ThresholdProfile[] {
  const db = readDatabase();
  const idx = db.thresholds.findIndex((t) => t.id === updated.id);
  const stamped = { ...updated, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    db.thresholds[idx] = stamped;
  } else {
    db.thresholds.push(stamped);
  }
  writeDatabase(db);
  return db.thresholds;
}

export function acknowledgeAlert(alertId: string): FarmAlert[] {
  const db = readDatabase();
  db.alerts = db.alerts.map((a) =>
    a.id === alertId ? { ...a, acknowledged: true } : a
  );
  writeDatabase(db);
  return db.alerts;
}

export function updateFarmerProfile(
  farmerId: string,
  updates: Partial<Pick<Farmer, 'name' | 'village' | 'districtId' | 'preferredLanguage'>>
): Farmer | null {
  const db = readDatabase();
  const idx = db.farmers.findIndex((f) => f.id === farmerId);
  if (idx < 0) return null;
  db.farmers[idx] = { ...db.farmers[idx], ...updates };
  writeDatabase(db);
  return db.farmers[idx];
}

export function getIntegrationStatus(): IntegrationStatus {
  const hasOpenWeather = Boolean(process.env.OPENWEATHER_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasTwilio = Boolean(
    process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  );
  const hasPg = Boolean(
    process.env.DATABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );

  return {
    iotSensors: {
      connected: false,
      protocol: 'MQTT / LoRaWAN / Webhook Gateway (Future Ready)',
      note: 'No physical IoT sensors connected. Readings shown are DEMO DATA or manual farmer entries.',
    },
    weatherApi: {
      mode: hasOpenWeather ? 'LIVE_OPENWEATHER' : 'LIVE_OPEN_METEO',
      note: hasOpenWeather
        ? 'Server-side OpenWeatherMap API key configured.'
        : 'Uses live Open-Meteo API when internet is reachable, with clearly labeled DEMO WEATHER fallback if offline.',
    },
    smsWhatsapp: {
      configured: hasTwilio,
      provider: 'Twilio SMS / WhatsApp Business Cloud API (Future Ready)',
      note: hasTwilio
        ? 'SMS/WhatsApp credentials configured.'
        : 'Not configured in this environment. No external SMS/WhatsApp messages are sent.',
    },
    aiAssistant: {
      mode: hasGemini ? 'GEMINI_ENHANCED' : 'RULE_AND_CONTEXT_ENGINE',
      note: hasGemini
        ? 'Gemini API configured server-side grounded in pond readings.'
        : 'Context-grounded Telugu aquaculture assistant using real/demo pond state (never invents readings).',
    },
    database: {
      mode: hasPg ? 'POSTGRES_SUPABASE_READY' : 'LOCAL_JSON_STORE',
      note: hasPg
        ? 'External PostgreSQL/Supabase env detected.'
        : 'Persistent local JSON store (.data/aquaraksha-db.json) active; PostgreSQL/Supabase schema included in db/schema.sql.',
    },
  };
}
