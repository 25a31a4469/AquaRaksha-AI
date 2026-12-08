import {
  AppDatabase,
  DiseaseReport,
  Farm,
  FarmAlert,
  Farmer,
  HackathonScenarioId,
  Pond,
  SpeciesId,
  WaterReading,
  WeatherReport,
} from '@/types/aquaraksha';
import { buildDefaultThresholds, calculateUnionizedAmmonia } from './thresholds';

function isoDaysAgo(daysAgo: number, hour = 6): string {
  const base = new Date('2026-12-08T00:00:00+05:30').getTime();
  const d = new Date(base - daysAgo * 86400_000);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

type CurveProfile =
  | 'healthy_shrimp'
  | 'mild_afternoon_stress'
  | 'declining_do_critical'
  | 'healthy_fish'
  | 'ammonia_rising_fish'
  | 'rain_salinity_drop'
  | 'coastal_tiger_healthy'
  | 'high_temp_stress';

function generate30DayReadings(
  pondId: string,
  species: SpeciesId,
  profile: CurveProfile,
  recordedBy: string
): WaterReading[] {
  const readings: WaterReading[] = [];
  const isShrimp = species === 'vannamei' || species === 'tiger_shrimp';

  for (let day = 29; day >= 0; day--) {
    // Deterministic wave so values are realistic, non-random, and reproducible
    const wave = Math.sin(day * 0.45);
    const wave2 = Math.cos(day * 0.3);

    let doVal = isShrimp ? 5.6 + wave * 0.4 : 5.2 + wave * 0.35;
    let phVal = isShrimp ? 8.0 + wave2 * 0.15 : 7.7 + wave2 * 0.15;
    let tempVal = 28.8 + wave * 0.9;
    let salinityVal =
      species === 'tiger_shrimp'
        ? 18.0 + wave2 * 0.6
        : species === 'vannamei'
          ? 12.0 + wave2 * 0.5
          : 0.4 + Math.abs(wave2) * 0.2;
    let tanVal = 0.28 + Math.abs(wave) * 0.12;
    let transparency = 36 + Math.round(wave2 * 3);

    if (profile === 'mild_afternoon_stress') {
      if (day <= 2) {
        doVal = day === 0 ? 4.1 : 4.3;
        phVal = day === 0 ? 8.45 : 8.35;
        tempVal = 31.6;
        tanVal = 0.65;
      } else {
        doVal = 5.0 + wave * 0.3;
        phVal = 8.15 + wave2 * 0.15;
        tanVal = 0.45 + Math.abs(wave) * 0.12;
      }
    } else if (profile === 'declining_do_critical') {
      if (day === 0) {
        doVal = 2.9;
        phVal = 7.4;
        tempVal = 30.8;
        tanVal = 1.45;
        transparency = 22;
      } else if (day === 1) {
        doVal = 4.6;
        phVal = 7.7;
        tanVal = 1.1;
      } else if (day <= 4) {
        doVal = 4.8 - (4 - day) * 0.15;
        tanVal = 0.75 + (4 - day) * 0.1;
      }
    } else if (profile === 'ammonia_rising_fish') {
      if (day === 0) {
        doVal = 3.6;
        phVal = 8.4;
        tempVal = 30.5;
        tanVal = 1.65;
        transparency = 24;
      } else if (day <= 3) {
        doVal = 4.2 - (3 - day) * 0.2;
        tanVal = 0.95 + (3 - day) * 0.2;
      }
    } else if (profile === 'rain_salinity_drop') {
      if (day === 0) {
        salinityVal = 6.2;
        phVal = 7.15;
        doVal = 4.1;
        tempVal = 25.8;
        transparency = 19;
      } else if (day === 1) {
        salinityVal = 11.4;
        phVal = 7.85;
        doVal = 5.3;
      }
    } else if (profile === 'high_temp_stress') {
      if (day <= 2) {
        tempVal = 33.6;
        doVal = 4.2;
        phVal = 8.45;
        tanVal = 0.85;
      }
    }

    const doRounded = Number(doVal.toFixed(2));
    const phRounded = Number(phVal.toFixed(2));
    const tempRounded = Number(tempVal.toFixed(1));
    const salRounded = Number(salinityVal.toFixed(1));
    const tanRounded = Number(tanVal.toFixed(2));
    const nh3Rounded = calculateUnionizedAmmonia(
      tanRounded,
      phRounded,
      tempRounded
    );

    readings.push({
      id: `rd_${pondId}_d${day}`,
      pondId,
      timestamp: isoDaysAgo(day, day === 0 ? 6 : 7),
      do: doRounded,
      ph: phRounded,
      temperature: tempRounded,
      salinity: salRounded,
      tan: tanRounded,
      nh3: nh3Rounded,
      transparencyCm: transparency,
      source: 'DEMO_SEED',
      sourceLabel: 'DEMO DATA (Seeded AP Pond Pattern)',
      recordedBy,
      isDemo: true,
    });
  }

  return readings;
}

export function buildInitialDemoDatabase(): AppDatabase {
  const thresholds = buildDefaultThresholds();

  const farmers: Farmer[] = [
    {
      id: 'farmer_1',
      name: 'రామారావు నడిపల్లి (Ramarao Nadipalli)',
      mobile: '9848011223',
      village: 'Mummidivaram',
      districtId: 'konaseema',
      preferredLanguage: 'te',
      createdAt: '2026-10-15T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farmer_2',
      name: 'సత్యనారాయణ పెనుమత్స (Satyanarayana P.)',
      mobile: '9849122334',
      village: 'Bhimavaram',
      districtId: 'west-godavari',
      preferredLanguage: 'te',
      createdAt: '2026-10-18T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farmer_3',
      name: 'వెంకటేశ్వరరావు కొల్లేరు (Venkateswara Rao K.)',
      mobile: '9989033445',
      village: 'Kaikaluru',
      districtId: 'krishna',
      preferredLanguage: 'te',
      createdAt: '2026-10-20T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farmer_4',
      name: 'సుబ్బారెడ్డి నెల్లూరు (Subba Reddy N.)',
      mobile: '9440144556',
      village: 'Gudur',
      districtId: 'nellore',
      preferredLanguage: 'te',
      createdAt: '2026-10-25T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farmer_5',
      name: 'లక్ష్మీనారాయణ బాపట్ల (Lakshminarayana B.)',
      mobile: '9701255667',
      village: 'Nizampatnam',
      districtId: 'bapatla',
      preferredLanguage: 'te',
      createdAt: '2026-11-01T08:00:00.000Z',
      isDemo: true,
    },
  ];

  const farms: Farm[] = [
    {
      id: 'farm_1',
      farmerId: 'farmer_1',
      name: 'Godavari Delta Shrimp Farm',
      nameTe: 'గోదావరి డెల్టా రొయ్యల క్షేత్రం',
      village: 'Mummidivaram',
      districtId: 'konaseema',
      farmType: 'shrimp',
      createdAt: '2026-10-15T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farm_2',
      farmerId: 'farmer_2',
      name: 'Bhimavaram Mixed Aqua Farm',
      nameTe: 'భీమవరం చేపలు & రొయ్యల ఫామ్',
      village: 'Bhimavaram',
      districtId: 'west-godavari',
      farmType: 'both',
      createdAt: '2026-10-18T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farm_3',
      farmerId: 'farmer_3',
      name: 'Kolleru Belt Carp Farm',
      nameTe: 'కొల్లేరు మంచినీటి చేపల ఫామ్',
      village: 'Kaikaluru',
      districtId: 'krishna',
      farmType: 'fish',
      createdAt: '2026-10-20T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farm_4',
      farmerId: 'farmer_4',
      name: 'Pennar Coastal Tiger Farm',
      nameTe: 'పెన్నా తీర టైగర్ రొయ్యల ఫామ్',
      village: 'Gudur',
      districtId: 'nellore',
      farmType: 'shrimp',
      createdAt: '2026-10-25T08:00:00.000Z',
      isDemo: true,
    },
    {
      id: 'farm_5',
      farmerId: 'farmer_5',
      name: 'Nizampatnam Coastal Aqua',
      nameTe: 'నిజాంపట్నం ఆక్వా క్షేత్రం',
      village: 'Nizampatnam',
      districtId: 'bapatla',
      farmType: 'shrimp',
      createdAt: '2026-11-01T08:00:00.000Z',
      isDemo: true,
    },
  ];

  const ponds: Pond[] = [
    // Farm 1 (Konaseema - default showcase farm with Green, Yellow, Red!)
    {
      id: 'pond_1',
      farmId: 'farm_1',
      name: 'Pond 1 (East Bund)',
      nameTe: 'చెరువు 1 (తూర్పు గట్టు)',
      sizeAcres: 1.5,
      species: 'vannamei',
      stage: 'early_growout',
      stockingDate: '2026-10-22',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_2',
      farmId: 'farm_1',
      name: 'Pond 2 (Canal Side)',
      nameTe: 'చెరువు 2 (కాలవ పక్క)',
      sizeAcres: 1.2,
      species: 'vannamei',
      stage: 'mid_growout',
      stockingDate: '2026-09-20',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_3',
      farmId: 'farm_1',
      name: 'Pond 3 (Pre-Harvest)',
      nameTe: 'చెరువు 3 (పంట దశ)',
      sizeAcres: 2.0,
      species: 'vannamei',
      stage: 'pre_harvest',
      stockingDate: '2026-08-25',
      hasAerator: true,
      aeratorCount: 6,
      isDemo: true,
    },

    // Farm 2 (West Godavari)
    {
      id: 'pond_4',
      farmId: 'farm_2',
      name: 'Pond A (Vannamei)',
      nameTe: 'చెరువు A (వనామీ)',
      sizeAcres: 1.8,
      species: 'vannamei',
      stage: 'mid_growout',
      stockingDate: '2026-09-25',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_5',
      farmId: 'farm_2',
      name: 'Pond B (Rohu)',
      nameTe: 'చెరువు B (రోహు)',
      sizeAcres: 3.0,
      species: 'rohu',
      stage: 'pre_harvest',
      stockingDate: '2026-07-10',
      hasAerator: false,
      aeratorCount: 0,
      isDemo: true,
    },
    {
      id: 'pond_6',
      farmId: 'farm_2',
      name: 'Pond C (Catla)',
      nameTe: 'చెరువు C (కట్ల)',
      sizeAcres: 2.5,
      species: 'catla',
      stage: 'early_growout',
      stockingDate: '2026-10-12',
      hasAerator: false,
      aeratorCount: 0,
      isDemo: true,
    },

    // Farm 3 (Krishna)
    {
      id: 'pond_7',
      farmId: 'farm_3',
      name: 'Kolleru Tank 1',
      nameTe: 'కొల్లేరు ట్యాంక్ 1',
      sizeAcres: 4.0,
      species: 'rohu',
      stage: 'mid_growout',
      stockingDate: '2026-09-01',
      hasAerator: false,
      aeratorCount: 0,
      isDemo: true,
    },
    {
      id: 'pond_8',
      farmId: 'farm_3',
      name: 'Kolleru Tank 2',
      nameTe: 'కొల్లేరు ట్యాంక్ 2',
      sizeAcres: 3.5,
      species: 'pangasius',
      stage: 'pre_harvest',
      stockingDate: '2026-08-05',
      hasAerator: true,
      aeratorCount: 2,
      isDemo: true,
    },
    {
      id: 'pond_9',
      farmId: 'farm_3',
      name: 'Kolleru Nursery 3',
      nameTe: 'కొల్లేరు నర్సరీ 3',
      sizeAcres: 1.0,
      species: 'catla',
      stage: 'stocking',
      stockingDate: '2026-11-22',
      hasAerator: false,
      aeratorCount: 0,
      isDemo: true,
    },

    // Farm 4 (Nellore)
    {
      id: 'pond_10',
      farmId: 'farm_4',
      name: 'Tiger Pond 1',
      nameTe: 'టైగర్ చెరువు 1',
      sizeAcres: 1.4,
      species: 'tiger_shrimp',
      stage: 'mid_growout',
      stockingDate: '2026-09-18',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_11',
      farmId: 'farm_4',
      name: 'Tiger Pond 2',
      nameTe: 'టైగర్ చెరువు 2',
      sizeAcres: 1.6,
      species: 'tiger_shrimp',
      stage: 'early_growout',
      stockingDate: '2026-10-15',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_12',
      farmId: 'farm_4',
      name: 'Vannamei Creek 3',
      nameTe: 'వనామీ క్రీక్ 3',
      sizeAcres: 1.2,
      species: 'vannamei',
      stage: 'stocking',
      stockingDate: '2026-11-20',
      hasAerator: true,
      aeratorCount: 3,
      isDemo: true,
    },

    // Farm 5 (Bapatla)
    {
      id: 'pond_13',
      farmId: 'farm_5',
      name: 'Coastal Pond 1',
      nameTe: 'తీర చెరువు 1',
      sizeAcres: 1.0,
      species: 'vannamei',
      stage: 'early_growout',
      stockingDate: '2026-10-20',
      hasAerator: true,
      aeratorCount: 3,
      isDemo: true,
    },
    {
      id: 'pond_14',
      farmId: 'farm_5',
      name: 'Coastal Pond 2',
      nameTe: 'తీర చెరువు 2',
      sizeAcres: 1.5,
      species: 'vannamei',
      stage: 'mid_growout',
      stockingDate: '2026-09-15',
      hasAerator: true,
      aeratorCount: 4,
      isDemo: true,
    },
    {
      id: 'pond_15',
      farmId: 'farm_5',
      name: 'Coastal Pond 3',
      nameTe: 'తీర చెరువు 3',
      sizeAcres: 2.0,
      species: 'vannamei',
      stage: 'pre_harvest',
      stockingDate: '2026-08-22',
      hasAerator: true,
      aeratorCount: 6,
      isDemo: true,
    },
  ];

  const pondCurves: Record<string, CurveProfile> = {
    pond_1: 'healthy_shrimp',
    pond_2: 'mild_afternoon_stress',
    pond_3: 'declining_do_critical',
    pond_4: 'healthy_shrimp',
    pond_5: 'ammonia_rising_fish',
    pond_6: 'healthy_fish',
    pond_7: 'healthy_fish',
    pond_8: 'ammonia_rising_fish',
    pond_9: 'healthy_fish',
    pond_10: 'coastal_tiger_healthy',
    pond_11: 'high_temp_stress',
    pond_12: 'coastal_tiger_healthy',
    pond_13: 'rain_salinity_drop',
    pond_14: 'healthy_shrimp',
    pond_15: 'mild_afternoon_stress',
  };

  const readings: WaterReading[] = [];
  for (const pond of ponds) {
    const farm = farms.find((f) => f.id === pond.farmId)!;
    const farmer = farmers.find((fr) => fr.id === farm.farmerId)!;
    readings.push(
      ...generate30DayReadings(
        pond.id,
        pond.species,
        pondCurves[pond.id] || 'healthy_shrimp',
        farmer.name
      )
    );
  }

  const diseaseReports: DiseaseReport[] = [
    {
      id: 'dis_1',
      pondId: 'pond_3',
      timestamp: isoDaysAgo(0, 8),
      mortalityLevel: 'few',
      reducedFeeding: true,
      abnormalSwimming: true,
      visibleSymptoms: ['surface_gasping'],
      notes: 'చెరువు 3లో ఉదయం రొయ్యలు గట్టు దగ్గర పైకి వస్తున్నాయి, మేత తగ్గింది.',
      possibleRiskSummary: {
        te: 'తక్కువ ఆక్సిజన్ (2.9 mg/L) కారణంగా రొయ్యలకు శ్వాస ఒత్తిడి ఉన్నట్లు కనిపిస్తోంది.',
        en: 'Surface gasping and reduced feeding coincide with low DO (2.9 mg/L). Possible environmental stress.',
        hi: 'कम ऑक्सीजन (2.9 mg/L) के कारण ऊपरी सतह पर तैरने के लक्षण दिख रहे हैं।',
      },
      recommendedAction: {
        te: 'వెంటనే ఏరేటర్లు నడిపి ఆక్సిజన్ పెంచండి. మరణాలు కొనసాగితే ఆక్వా నిపుణుడితో నమూనా పరీక్ష చేయించండి.',
        en: 'Restore aeration immediately and consult a local aquaculture specialist if mortality continues.',
        hi: 'तुरंत एरेटर चलाएं और यदि मृत्यु जारी रहे तो मत्स्य विशेषज्ञ से जांच कराएं।',
      },
      disclaimer: {
        te: 'గమనిక: ఇది నీటి పరీక్ష మరియు లక్షణాల ఆధారంగా ప్రాథమిక అంచనా మాత్రమే, వ్యాధి నిర్ధారణ కాదు.',
        en: 'Important: Possible risk indicator only — not a confirmed laboratory disease diagnosis.',
        hi: 'महत्वपूर्ण: यह केवल संभावित जोखिम संकेत है, पक्का रोग निदान नहीं।',
      },
      isDemo: true,
    },
  ];

  const alerts: FarmAlert[] = [
    {
      id: 'alert_1',
      farmId: 'farm_1',
      pondId: 'pond_3',
      pondName: 'చెరువు 3 (పంట దశ)',
      category: 'LOW_OXYGEN',
      severity: 'HIGH',
      title: {
        te: 'చెరువు 3లో ఆక్సిజన్ ప్రమాద స్థాయికి పడిపోయింది!',
        en: 'Critical Low Oxygen in Pond 3',
        hi: 'तालाब 3 में ऑक्सीजन खतरनाक स्तर पर!',
      },
      explanation: {
        te: 'చెరువు 3లో ఆక్సిజన్ 2.9 mg/L కు తగ్గింది (నిన్న 4.6 mg/L ఉండేది). దీనివల్ల రొయ్యలకు శ్వాస అందక ప్రమాదం ఉంది.',
        en: 'DO dropped from 4.6 mg/L to 2.9 mg/L in Pond 3, risking severe hypoxia.',
        hi: 'तालाब 3 में ऑक्सीजन 4.6 से घटकर 2.9 mg/L हो गई है।',
      },
      instruction: {
        te: 'వెంటనే అన్ని ఏరేటర్లను ఆన్ చేయండి. ఫీడ్ వేయడం తాత్కాలికంగా ఆపండి.',
        en: 'Turn ON all aerators immediately and pause feeding.',
        hi: 'तुरंत सभी एरेटर चालू करें और दाना बंद करें।',
      },
      timestamp: isoDaysAgo(0, 6),
      acknowledged: false,
      source: 'DEMO DATA (Explainable Rule Engine)',
      isDemo: true,
    },
    {
      id: 'alert_2',
      farmId: 'farm_1',
      pondId: 'pond_2',
      pondName: 'చెరువు 2 (కాలవ పక్క)',
      category: 'WATER_QUALITY',
      severity: 'MODERATE',
      title: {
        te: 'చెరువు 2లో ఆక్సిజన్ తగ్గుతోంది & pH పెరుగుతోంది',
        en: 'Pond 2 Oxygen Dipping & pH Rising',
        hi: 'तालाब 2 में ऑक्सीजन घट रही है और pH बढ़ रहा है',
      },
      explanation: {
        te: 'చెరువు 2లో ఆక్సిజన్ 4.1 mg/L, pH 8.45 వద్ద ఉంది.',
        en: 'DO is 4.1 mg/L and pH reached 8.45 in Pond 2.',
        hi: 'तालाब 2 में ऑक्सीजन 4.1 mg/L और pH 8.45 है।',
      },
      instruction: {
        te: 'ఏరేటర్లను పరిశీలించండి మరియు సాయంత్రం మేతను 20% తగ్గించండి.',
        en: 'Check aerators and reduce evening feed by 20%.',
        hi: 'एरेटर जांचें और शाम का दाना 20% कम करें।',
      },
      timestamp: isoDaysAgo(0, 7),
      acknowledged: false,
      source: 'DEMO DATA (Explainable Rule Engine)',
      isDemo: true,
    },
    {
      id: 'alert_3',
      farmId: 'farm_1',
      category: 'WEATHER',
      severity: 'MODERATE',
      title: {
        te: 'కోనసీమ ప్రాంతంలో తేలికపాటి నుండి మోస్తరు వర్ష సూచన',
        en: 'Moderate Rain Forecast in Konaseema',
        hi: 'कोनसीमा क्षेत्र में मध्यम बारिश का अनुमान',
      },
      explanation: {
        te: 'రాబోయే 24 గంటల్లో 18 mm వర్షం పడే అవకాశం ఉంది.',
        en: '18 mm rainfall expected in the next 24 hours.',
        hi: 'अगले 24 घंटों में 18 mm बारिश की संभावना है।',
      },
      instruction: {
        te: 'చెరువు అవుట్‌లెట్ పైపులు శుభ్రంగా ఉన్నాయో లేదో సరిచూసుకోండి.',
        en: 'Ensure pond overflow pipes and bunds are clear.',
        hi: 'तालाब के ओवरफ्लो पाइप और मेड़ की जांच करें।',
      },
      timestamp: isoDaysAgo(0, 8),
      acknowledged: false,
      source: 'DEMO DATA (Sample Weather Forecast)',
      isDemo: true,
    },
    {
      id: 'alert_4',
      farmId: 'farm_1',
      pondId: 'pond_3',
      pondName: 'చెరువు 3 (పంట దశ)',
      category: 'POSSIBLE_DISEASE',
      severity: 'HIGH',
      title: {
        te: 'చెరువు 3లో రొయ్యలు పైకి తేలడం & మేత తగ్గడం గమనించబడింది',
        en: 'Surface Gasping & Low Feeding in Pond 3',
        hi: 'तालाब 3 में सतह पर तैरने और कम खाने की रिपोर्ट',
      },
      explanation: {
        te: 'రైతు నివేదిక + తక్కువ ఆక్సిజన్ కలిసి ఒత్తిడిని సూచిస్తున్నాయి (ఇది వ్యాధి నిర్ధారణ కాదు).',
        en: 'Reported behaviour + low DO indicate acute stress (not a confirmed diagnosis).',
        hi: 'रिपोर्ट और कम ऑक्सीजन से तनाव का संकेत है।',
      },
      instruction: {
        te: 'ఏరేషన్ పెంచి అవసరమైతే స్థానిక ఆక్వా ల్యాబ్‌లో పరీక్ష చేయించండి.',
        en: 'Increase aeration and consult a local aqua lab if mortality persists.',
        hi: 'एरेटर बढ़ाएं और जरूरत पड़ने पर लैब जांच कराएं।',
      },
      timestamp: isoDaysAgo(0, 8),
      acknowledged: false,
      source: 'DEMO DATA (Farmer Report + Rule Check)',
      isDemo: true,
    },
    {
      id: 'alert_5',
      farmId: 'farm_1',
      pondId: 'pond_1',
      pondName: 'చెరువు 1 (తూర్పు గట్టు)',
      category: 'MAINTENANCE',
      severity: 'LOW',
      title: {
        te: 'చెరువు 1 వారపు ప్రోబయోటిక్ & నీటి పరీక్ష రిమైండర్',
        en: 'Pond 1 Weekly Maintenance Reminder',
        hi: 'तालाब 1 साप्ताहिक देखभाल अनुस्मारक',
      },
      explanation: {
        te: 'చెరువు 1 ప్రస్తుతం సురక్షితంగా ఉంది. క్రమం తప్పకుండా ఉదయం ఆక్సిజన్ పరీక్ష చేయండి.',
        en: 'Pond 1 is healthy. Keep logging morning water checks.',
        hi: 'तालाब 1 सुरक्षित है। नियमित सुबह जांच जारी रखें।',
      },
      instruction: {
        te: 'రెగ్యులర్ ఫీడింగ్ ట్రే తనిఖీ కొనసాగించండి.',
        en: 'Continue regular check-tray inspection.',
        hi: 'नियमित चेक-ट्रे निरीक्षण जारी रखें।',
      },
      timestamp: isoDaysAgo(1, 9),
      acknowledged: true,
      source: 'DEMO DATA (Maintenance Schedule)',
      isDemo: true,
    },
  ];

  return {
    farmers,
    farms,
    ponds,
    readings,
    diseaseReports,
    alerts,
    thresholds,
    lastUpdated: new Date().toISOString(),
  };
}

export function buildDemoWeather(
  districtId: string,
  village: string,
  scenario: HackathonScenarioId = 'DEFAULT_FARM'
): WeatherReport {
  const isHeavyRain = scenario === 'SCENARIO_C_HEAVY_RAIN';
  const isHealthy = scenario === 'SCENARIO_A_HEALTHY';

  const rainfallNext24hMm = isHeavyRain ? 78 : isHealthy ? 0 : 18;
  const windKmh = isHeavyRain ? 38 : isHealthy ? 11 : 16;
  const currentTempC = isHeavyRain ? 26.5 : isHealthy ? 29.5 : 30.8;

  return {
    districtId,
    village,
    timestamp: new Date().toISOString(),
    currentTempC,
    humidityPct: isHeavyRain ? 92 : 74,
    windKmh,
    rainfallNext24hMm,
    heavyRainWarning: isHeavyRain,
    stormWarning: isHeavyRain,
    condition: isHeavyRain ? 'heavy_rain' : isHealthy ? 'clear' : 'cloudy',
    source: 'DEMO_WEATHER',
    isDemo: true,
    forecast: [
      {
        date: '2026-12-08',
        tempMaxC: isHeavyRain ? 27 : 31,
        tempMinC: isHeavyRain ? 23 : 24,
        rainMm: rainfallNext24hMm,
        windKmh,
        condition: isHeavyRain ? 'heavy_rain' : isHealthy ? 'clear' : 'rain',
      },
      {
        date: '2026-12-09',
        tempMaxC: isHeavyRain ? 28 : 31,
        tempMinC: 24,
        rainMm: isHeavyRain ? 45 : 4,
        windKmh: isHeavyRain ? 28 : 12,
        condition: isHeavyRain ? 'rain' : 'cloudy',
      },
      {
        date: '2026-12-10',
        tempMaxC: 30,
        tempMinC: 23,
        rainMm: isHeavyRain ? 12 : 0,
        windKmh: 12,
        condition: 'clear',
      },
    ],
    impactSummary: isHeavyRain
      ? {
          te: 'రేపు భారీ వర్షం (78 mm) పడే అవకాశం ఉంది. వర్షపు నీటి వల్ల చెరువులో లవణీయత, pH మరియు ఆక్సిజన్ పడిపోవచ్చు.',
          en: 'Heavy rainfall (78 mm) expected. Rainwater runoff can lower salinity, pH, and dissolved oxygen.',
          hi: 'भारी बारिश (78 mm) की संभावना है। इससे तालाब में लवणता, pH और ऑक्सीजन घट सकती है।',
        }
      : {
          te: isHealthy
            ? 'వాతావరణం చెరువులకు అనుకూలంగా ఉంది. ఈరోజు భారీ వర్ష ప్రమాదం లేదు.'
            : 'తక్కువ నుండి మోస్తరు మేఘావృత వాతావరణం ఉంది. సాయంత్రం ఆక్సిజన్ స్థాయిని గమనించండి.',
          en: isHealthy
            ? 'Clear aquaculture-friendly weather with no storm risk.'
            : 'Partly cloudy weather; reduced sunlight may slightly lower afternoon photosynthesis.',
          hi: isHealthy
            ? 'मौसम अनुकूल है और कोई तूफान खतरा नहीं है।'
            : 'हल्के बादल छाए हैं; शाम को ऑक्सीजन की जांच करें।',
        },
    recommendedAction: isHeavyRain
      ? {
          te: 'చెరువు చుట్టూ నీటి ప్రవాహ మార్గాలను పరిశీలించండి. ఏరేటర్లు & డీజిల్ జనరేటర్ సిద్ధంగా ఉంచండి.',
          en: 'Check bunds and drainage outlets around the pond; keep aerators and generator backup ready.',
          hi: 'तालाब के चारों ओर जल निकासी मार्ग की जांच करें और एरेटर बैकअप तैयार रखें।',
        }
      : {
          te: 'సాధారణ ఉదయం, సాయంత్రం నీటి తనిఖీ కొనసాగించండి.',
          en: 'Continue normal morning and evening pond inspections.',
          hi: 'सामान्य सुबह और शाम की जांच जारी रखें।',
        },
  };
}

export const HACKATHON_SCENARIOS: {
  id: HackathonScenarioId;
  badge: string;
  titleTe: string;
  titleEn: string;
  descTe: string;
}[] = [
  {
    id: 'DEFAULT_FARM',
    badge: '🌾 Default',
    titleTe: 'అసలు డెమో ఫామ్ (3 చెరువులు)',
    titleEn: 'Default AP Farm (Mixed Status)',
    descTe: 'ఆరోగ్యకరమైన, జాగ్రత్త, ప్రమాద చెరువుల మిశ్రమ స్థితి.',
  },
  {
    id: 'SCENARIO_A_HEALTHY',
    badge: '🟢 A',
    titleTe: 'Scenario A: ఆరోగ్యకరమైన చెరువు',
    titleEn: 'Scenario A: Healthy Pond',
    descTe: 'అన్ని నీటి విలువలు సురక్షితం, ఆకుపచ్చ స్థితి.',
  },
  {
    id: 'SCENARIO_B_LOW_OXYGEN',
    badge: '🔴 B',
    titleTe: 'Scenario B: తక్కువ ఆక్సిజన్ ప్రమాదం',
    titleEn: 'Scenario B: Low Oxygen Alert',
    descTe: 'ఆక్సిజన్ 2.4 mg/L కు పడిపోయి ఎరుపు హెచ్చరిక & తెలుగు వాయిస్.',
  },
  {
    id: 'SCENARIO_C_HEAVY_RAIN',
    badge: '🌧️ C',
    titleTe: 'Scenario C: భారీ వర్షం హెచ్చరిక',
    titleEn: 'Scenario C: Heavy Rainfall Risk',
    descTe: '78 mm వర్ష సూచన మరియు చెరువు రక్షణ సూచనలు.',
  },
  {
    id: 'SCENARIO_D_DISEASE_RISK',
    badge: '🦠 D',
    titleTe: 'Scenario D: వ్యాధి అనుమాన ప్రమాదం',
    titleEn: 'Scenario D: Possible Disease Risk',
    descTe: 'రొయ్యల మరణాల నివేదిక + నీటి చరిత్ర విశ్లేషణ.',
  },
  {
    id: 'SCENARIO_E_SUDDEN_CHANGE',
    badge: '⚡ E',
    titleTe: 'Scenario E: హఠాత్తుగా నీటి మార్పు',
    titleEn: 'Scenario E: Sudden Water Change',
    descTe: 'గత రీడింగ్‌తో పోల్చి ఆక్సిజన్ & లవణీయత పతనం గుర్తింపు.',
  },
];

/**
 * Applies a simulated Hackathon Judge scenario cleanly on top of a farm's ponds
 * and readings in memory (clearly marked as SIMULATED_SCENARIO / DEMO DATA).
 */
export function applyHackathonScenario(
  scenario: HackathonScenarioId,
  ponds: Pond[],
  readings: WaterReading[],
  diseaseReports: DiseaseReport[],
  weather: WeatherReport
): {
  readings: WaterReading[];
  diseaseReports: DiseaseReport[];
  weather: WeatherReport;
} {
  if (scenario === 'DEFAULT_FARM') {
    return { readings, diseaseReports, weather };
  }

  const targetPond = ponds[0];
  if (!targetPond) {
    return { readings, diseaseReports, weather };
  }

  const nowIso = new Date().toISOString();
  let updatedReadings = [...readings];
  let updatedDisease = [...diseaseReports];
  const updatedWeather = { ...weather };

  // Helper to inject a clearly labeled simulated current reading on pond(s)
  const injectReading = (
    pondId: string,
    vals: { do: number; ph: number; temp: number; sal: number; tan: number; trans?: number; note: string }
  ) => {
    const nh3 = calculateUnionizedAmmonia(vals.tan, vals.ph, vals.temp);
    const sim: WaterReading = {
      id: `sim_${scenario}_${pondId}`,
      pondId,
      timestamp: nowIso,
      do: vals.do,
      ph: vals.ph,
      temperature: vals.temp,
      salinity: vals.sal,
      tan: vals.tan,
      nh3,
      transparencyCm: vals.trans ?? 35,
      source: 'SIMULATED_SCENARIO',
      sourceLabel: `SIMULATED DEMO DATA (${scenario})`,
      recordedBy: 'Hackathon Judge Simulator',
      isDemo: true,
      notes: vals.note,
    };
    updatedReadings = [sim, ...updatedReadings];
  };

  if (scenario === 'SCENARIO_A_HEALTHY') {
    updatedReadings = [];
    for (const p of ponds) {
      const isShrimp = p.species === 'vannamei' || p.species === 'tiger_shrimp';
      const sal = p.species === 'tiger_shrimp' ? 18 : p.species === 'vannamei' ? 12 : 0.4;
      const ph = isShrimp ? 8.0 : 7.6;
      const nh3 = calculateUnionizedAmmonia(0.25, ph, 28.5);
      for (let d = 0; d < 7; d++) {
        updatedReadings.push({
          id: `sim_${scenario}_${p.id}_d${d}`,
          pondId: p.id,
          timestamp: d === 0 ? nowIso : isoDaysAgo(d, 7),
          do: 5.8,
          ph,
          temperature: 28.5,
          salinity: sal,
          tan: 0.25,
          nh3,
          transparencyCm: 38,
          source: 'SIMULATED_SCENARIO',
          sourceLabel: `SIMULATED DEMO DATA (${scenario})`,
          recordedBy: 'Hackathon Judge Simulator',
          isDemo: true,
          notes: 'Scenario A: Healthy normal readings (SIMULATED DEMO DATA)',
        });
      }
    }
    updatedDisease = [];
  } else if (scenario === 'SCENARIO_B_LOW_OXYGEN') {
    injectReading(targetPond.id, {
      do: 2.4,
      ph: 7.45,
      temp: 30.8,
      sal: 12.0,
      tan: 1.15,
      trans: 24,
      note: 'Scenario B: Simulated critical low DO reading (SIMULATED DEMO DATA)',
    });
  } else if (scenario === 'SCENARIO_C_HEAVY_RAIN') {
    injectReading(targetPond.id, {
      do: 4.1,
      ph: 7.2,
      temp: 26.2,
      sal: 7.5,
      tan: 0.65,
      trans: 20,
      note: 'Scenario C: Heavy rainfall runoff simulation (SIMULATED DEMO DATA)',
    });
  } else if (scenario === 'SCENARIO_D_DISEASE_RISK') {
    injectReading(targetPond.id, {
      do: 3.7,
      ph: 8.55,
      temp: 31.8,
      sal: 13.0,
      tan: 1.35,
      trans: 22,
      note: 'Scenario D: Stressful water conditions paired with mortality report (SIMULATED DEMO DATA)',
    });
    updatedDisease = [
      {
        id: `sim_dis_${targetPond.id}`,
        pondId: targetPond.id,
        timestamp: nowIso,
        mortalityLevel: 'moderate',
        reducedFeeding: true,
        abnormalSwimming: true,
        visibleSymptoms: ['white_spots', 'red_gills', 'surface_gasping'],
        notes: 'Simulated Scenario D: Farmer reported sudden deaths and reduced feeding.',
        possibleRiskSummary: {
          te: 'రొయ్యల మరణాలు, మేత తగ్గుదల మరియు అమోనియా/ఆక్సిజన్ ఒత్తిడి వల్ల వ్యాధి ప్రమాద అవకాశం ఉంది (ఇది ఖచ్చితమైన నిర్ధారణ కాదు).',
          en: 'Unusual mortality + water stress indicate possible health/disease risk. Not a confirmed diagnosis.',
          hi: 'असामान्य मृत्यु और पानी के तनाव से संभावित रोग जोखिम दिख रहा है।',
        },
        recommendedAction: {
          te: 'వెంటనే ఆక్వాకల్చర్ నిపుణుడిని లేదా మత్స్య శాఖ ల్యాబ్‌ను సంప్రదించి నమూనా పరీక్ష చేయించండి.',
          en: 'Contact an aquaculture expert / fisheries lab for sample testing immediately.',
          hi: 'तुरंत मत्स्य विशेषज्ञ या लैब में सैंपल जांच कराएं।',
        },
        disclaimer: {
          te: 'గమనిక: నీటి రీడింగ్‌ల ఆధారంగా వ్యాధిని ఖచ్చితంగా నిర్ధారించలేము. ఇది ముందస్తు హెచ్చరిక మాత్రమే.',
          en: 'Cannot diagnose disease from water readings alone. Lab verification required.',
          hi: 'केवल पानी की जांच से रोग की पुष्टि नहीं हो सकती। लैब जांच आवश्यक है।',
        },
        isDemo: true,
      },
      ...updatedDisease,
    ];
  } else if (scenario === 'SCENARIO_E_SUDDEN_CHANGE') {
    injectReading(targetPond.id, {
      do: 3.1,
      ph: 7.1,
      temp: 25.4,
      sal: 6.0,
      tan: 1.2,
      trans: 18,
      note: 'Scenario E: Sudden overnight DO (-2.5 mg/L) and salinity (-6 ppt) drop (SIMULATED DEMO DATA)',
    });
  }

  return {
    readings: updatedReadings,
    diseaseReports: updatedDisease,
    weather: updatedWeather,
  };
}
