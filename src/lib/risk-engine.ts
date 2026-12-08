import {
  DiseaseReport,
  MultilingualText,
  ParameterStatus,
  Pond,
  PondRiskAssessment,
  RiskFactor,
  RiskLevel,
  ThresholdProfile,
  WaterReading,
  WeatherReport,
} from '@/types/aquaraksha';
import { evaluateParameter } from './thresholds';
import { SPECIES_META, STAGE_META } from './ap-districts';

interface AssessPondInput {
  pond: Pond;
  readings: WaterReading[]; // sorted newest first OR any order (we sort safely)
  threshold: ThresholdProfile;
  weather?: WeatherReport | null;
  recentDiseaseReports?: DiseaseReport[];
}

export function assessPondRisk({
  pond,
  readings,
  threshold,
  weather,
  recentDiseaseReports = [],
}: AssessPondInput): PondRiskAssessment {
  const sorted = [...readings].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const latest = sorted[0];
  const prev = sorted[1];
  const baseline3d = sorted.slice(1, 5);

  const factors: RiskFactor[] = [];
  const speciesLabel = SPECIES_META[pond.species]?.label || {
    te: pond.species,
    en: pond.species,
    hi: pond.species,
  };
  const stageLabel = STAGE_META[pond.stage]?.label || {
    te: pond.stage,
    en: pond.stage,
    hi: pond.stage,
  };

  if (!latest) {
    return {
      pondId: pond.id,
      pondName: pond.name,
      pondNameTe: pond.nameTe,
      riskLevel: 'MODERATE',
      riskScore: 40,
      headline: {
        te: `${pond.nameTe}: ఇంకా నీటి రీడింగ్ లేదు`,
        en: `${pond.name}: No water reading recorded yet`,
        hi: `${pond.name}: अभी पानी की जांच दर्ज नहीं हुई`,
      },
      summary: {
        te: 'ఈ చెరువుకు నీటి పరీక్ష వివరాలు నమోదు చేయలేదు. దయచేసి కనీసం ఆక్సిజన్, pH నమోదు చేయండి.',
        en: 'No water-quality readings recorded for this pond yet. Please enter DO and pH manually.',
        hi: 'इस तालाब के लिए पानी की रीडिंग दर्ज नहीं है। कृपया DO और pH दर्ज करें।',
      },
      primaryAction: {
        te: 'నీటి పరీక్ష విలువలు నమోదు చేయండి.',
        en: 'Enter today’s water quality readings.',
        hi: 'आज की पानी की जांच दर्ज करें।',
      },
      factors: [],
      parameterStatuses: {
        do: 'warning',
        ph: 'warning',
        temperature: 'safe',
        salinity: 'safe',
        tan: 'safe',
        nh3: 'safe',
      },
      assessedAt: new Date().toISOString(),
      modelType: 'EXPLAINABLE_RULE_ENGINE_V1',
      validationNotice: {
        te: 'గమనిక: ఇది నియమ ఆధారిత ముందస్తు హెచ్చరిక వ్యవస్థ (MVP). శాస్త్రీయ ధృవీకరణ కోసం స్థానిక ఆక్వా నిపుణుడిని సంప్రదించండి.',
        en: 'Note: Explainable rule-based MVP engine. Not a substitute for laboratory diagnostics or field-validated ML.',
        hi: 'नोट: यह नियम-आधारित प्रारंभिक चेतावनी प्रणाली है। वैज्ञानिक पुष्टि के लिए विशेषज्ञ की सलाह लें।',
      },
    };
  }

  const doStatus = evaluateParameter(latest.do, threshold.do);
  const phStatus = evaluateParameter(latest.ph, threshold.ph);
  const tempStatus = evaluateParameter(latest.temperature, threshold.temperature);
  const salinityStatus = evaluateParameter(latest.salinity, threshold.salinity);
  const tanStatus = evaluateParameter(latest.tan, threshold.tan);
  const nh3Status = evaluateParameter(latest.nh3, threshold.nh3);
  const transparencyStatus: ParameterStatus | undefined =
    typeof latest.transparencyCm === 'number'
      ? evaluateParameter(latest.transparencyCm, threshold.transparency)
      : undefined;

  let score = 8; // baseline operational risk

  // 1. Dissolved Oxygen
  if (doStatus === 'critical') {
    score += 48;
    factors.push({
      id: 'do_critical',
      category: 'water',
      severity: 'critical',
      title: {
        te: `ఆక్సిజన్ చాలా తక్కువగా ఉంది (${latest.do} mg/L)`,
        en: `Critically low Dissolved Oxygen (${latest.do} mg/L)`,
        hi: `ऑक्सीजन बहुत कम है (${latest.do} mg/L)`,
      },
      whatChanged: {
        te: `${pond.nameTe}లో ఆక్సిజన్ ${latest.do} mg/L కు పడిపోయింది (సురక్షిత స్థాయి: ${threshold.do.safeMin}+ mg/L).`,
        en: `DO in ${pond.name} dropped to ${latest.do} mg/L (safe min for ${speciesLabel.en}: ${threshold.do.safeMin} mg/L).`,
        hi: `${pond.name} में ऑक्सीजन ${latest.do} mg/L पर गिर गई (सुरक्षित सीमा: ${threshold.do.safeMin}+ mg/L).`,
      },
      whyDangerous: {
        te: 'తక్కువ ఆక్సిజన్ వల్ల రొయ్యలు/చేపలు శ్వాస తీసుకోలేక పైకి తేలి చనిపోయే ప్రమాదం ఉంది.',
        en: 'Severe hypoxia causes immediate respiratory stress, surface gasping, and mass mortality.',
        hi: 'कम ऑक्सीजन से झींगा/मछली को सांस लेने में दिक्कत होती है और मृत्यु का खतरा रहता है।',
      },
      action: {
        te: pond.hasAerator
          ? 'వెంటనే అన్ని ఏరేటర్లను ఆన్ చేయండి. ఫీడ్ వేయడం తాత్కాలికంగా ఆపండి.'
          : 'వెంటనే ఏరేటర్లు లేదా నీటి మార్పిడి ఏర్పాటు చేయండి. ఫీడ్ వేయడం ఆపండి.',
        en: pond.hasAerator
          ? 'Turn ON all aerators immediately and pause feeding until DO recovers above safe minimum.'
          : 'Arrange emergency aeration or fresh water exchange immediately and pause feeding.',
        hi: 'तुरंत सभी एरेटर चालू करें और ऑक्सीजन सामान्य होने तक दाना देना बंद करें।',
      },
      scoreContribution: 48,
    });
  } else if (doStatus === 'warning') {
    score += 24;
    factors.push({
      id: 'do_warning',
      category: 'water',
      severity: 'warning',
      title: {
        te: `ఆక్సిజన్ తగ్గుతోంది (${latest.do} mg/L)`,
        en: `Low Dissolved Oxygen warning (${latest.do} mg/L)`,
        hi: `ऑक्सीजन कम हो रही है (${latest.do} mg/L)`,
      },
      whatChanged: {
        te: `${pond.nameTe}లో ఆక్సిజన్ ${latest.do} mg/L వద్ద ఉంది.`,
        en: `DO in ${pond.name} is ${latest.do} mg/L, below the optimal ${threshold.do.safeMin} mg/L floor.`,
        hi: `${pond.name} में ऑक्सीजन ${latest.do} mg/L है।`,
      },
      whyDangerous: {
        te: 'రాత్రి లేదా తెల్లవారుజామున ఆక్సిజన్ మరింత తగ్గితే రొయ్యలు/చేపలకు ఒత్తిడి కలుగుతుంది.',
        en: 'DO may drop further overnight due to respiration, stressing stock.',
        hi: 'रात या सुबह ऑक्सीजन और कम हो सकती है जिससे तनाव बढ़ता है।',
      },
      action: {
        te: 'ఏరేటర్ పనిచేస్తుందో పరిశీలించండి. సాయంత్రం ఫీడ్ కొద్దిగా తగ్గించండి.',
        en: 'Check aerator operation and slightly reduce evening feed ration.',
        hi: 'एरेटर की जांच करें और शाम का दाना थोड़ा कम करें।',
      },
      scoreContribution: 24,
    });
  }

  // 2. Un-ionized Ammonia (NH3-N) & TAN
  if (nh3Status === 'critical' || tanStatus === 'critical') {
    score += 36;
    factors.push({
      id: 'ammonia_critical',
      category: 'water',
      severity: 'critical',
      title: {
        te: `అమోనియా (NH₃-N) ప్రమాద స్థాయిలో ఉంది (${latest.nh3} mg/L)`,
        en: `Toxic Un-ionized Ammonia high (NH₃-N ${latest.nh3} mg/L)`,
        hi: `अमोनिया (NH₃-N) खतरनाक स्तर पर है (${latest.nh3} mg/L)`,
      },
      whatChanged: {
        te: `మొత్తం అమోనియా (TAN) ${latest.tan} mg/L కాగా, విషపూరిత NH₃-N ${latest.nh3} mg/L కు చేరింది.`,
        en: `TAN is ${latest.tan} mg/L and toxic NH₃-N reached ${latest.nh3} mg/L (safe max: ${threshold.nh3.safeMax} mg/L).`,
        hi: `TAN ${latest.tan} mg/L और विषैली NH₃-N ${latest.nh3} mg/L तक पहुँच गई।`,
      },
      whyDangerous: {
        te: 'అధిక అమోనియా మొప్పలను దెబ్బతీసి ఆక్సిజన్ తీసుకోవడాన్ని అడ్డుకుంటుంది.',
        en: 'Elevated un-ionized ammonia damages gills and impairs oxygen transport.',
        hi: 'अधिक अमोनिया गिल्स को नुकसान पहुंचाती है और रोग बढ़ाती है।',
      },
      action: {
        te: 'ఫీడ్ 30–50% తగ్గించండి. 20% నీటి మార్పిడి చేసి ప్రోబయోటిక్/జియోలైట్ గురించి నిపుణుడిని అడగండి.',
        en: 'Cut feed by 30–50%, perform partial water exchange, and consult an aquaculture officer on probiotics/zeolite.',
        hi: 'दाना 30–50% कम करें, आंशिक पानी बदलें और विशेषज्ञ से सलाह लें।',
      },
      scoreContribution: 36,
    });
  } else if (nh3Status === 'warning' || tanStatus === 'warning') {
    score += 18;
    factors.push({
      id: 'ammonia_warning',
      category: 'water',
      severity: 'warning',
      title: {
        te: `అమోనియా పెరుగుతోంది (NH₃-N ${latest.nh3} mg/L)`,
        en: `Ammonia rising (NH₃-N ${latest.nh3} mg/L)`,
        hi: `अमोनिया बढ़ रही है (NH₃-N ${latest.nh3} mg/L)`,
      },
      whatChanged: {
        te: `${pond.nameTe}లో TAN ${latest.tan} mg/L, NH₃-N ${latest.nh3} mg/L గా నమోదైంది.`,
        en: `TAN is ${latest.tan} mg/L (NH₃-N ${latest.nh3} mg/L), nearing stress levels.`,
        hi: `TAN ${latest.tan} mg/L और NH₃-N ${latest.nh3} mg/L दर्ज हुई।`,
      },
      whyDangerous: {
        te: 'pH లేదా ఉష్ణోగ్రత పెరిగితే అమోనియా విషప్రభావం ఇంకా పెరుగుతుంది.',
        en: 'If pH or temperature increases, ammonia toxicity escalates rapidly.',
        hi: 'pH या तापमान बढ़ने पर अमोनिया का जहर तेजी से बढ़ता है।',
      },
      action: {
        te: 'మిగులు ఫీడ్ తగ్గించండి మరియు చెరువు అడుగు శుభ్రతను పరిశీలించండి.',
        en: 'Avoid overfeeding and check pond bottom sludge buildup.',
        hi: 'अतिरिक्त दाना न डालें और तालाब की तलहटी की जांच करें।',
      },
      scoreContribution: 18,
    });
  }

  // 3. pH, Salinity, Temperature
  if (phStatus !== 'safe') {
    const pts = phStatus === 'critical' ? 28 : 14;
    score += pts;
    factors.push({
      id: 'ph_issue',
      category: 'water',
      severity: phStatus,
      title: {
        te: `pH స్థాయి అసమతుల్యంగా ఉంది (${latest.ph})`,
        en: `pH outside optimal range (${latest.ph})`,
        hi: `pH संतुलन से बाहर है (${latest.ph})`,
      },
      whatChanged: {
        te: `pH ${latest.ph} గా ఉంది (సురక్షిత పరిధి: ${threshold.ph.safeMin}–${threshold.ph.safeMax}).`,
        en: `Measured pH is ${latest.ph} vs safe range ${threshold.ph.safeMin}–${threshold.ph.safeMax}.`,
        hi: `pH ${latest.ph} है (सुरक्षित सीमा: ${threshold.ph.safeMin}–${threshold.ph.safeMax}).`,
      },
      whyDangerous: {
        te: 'pH హెచ్చుతగ్గులు రొయ్యల పెంకు గట్టిపడటాన్ని ఆలస్యం చేసి ఒత్తిడిని పెంచుతాయి.',
        en: 'pH stress affects molting in shrimp, gill function, and ammonia toxicity.',
        hi: 'pH गड़बड़ होने से झींगा के खोल बदलने और गिल्स पर असर पड़ता है।',
      },
      action: {
        te: latest.ph < threshold.ph.safeMin
          ? 'సున్నం (Agricultural Lime) అవసరమా అని స్థానిక నిపుణుడిని అడిగి వాడండి.'
          : 'నీటి మార్పిడి మరియు ప్లాంక్టన్ సాంద్రతను పరిశీలించండి.',
        en: latest.ph < threshold.ph.safeMin
          ? 'Verify morning/afternoon pH and apply recommended agricultural lime dose if needed.'
          : 'Check algal bloom density and consider controlled water exchange.',
        hi: 'सुबह-शाम pH जांचें और जरूरत पड़ने पर विशेषज्ञ की सलाह से चूना या पानी बदलें।',
      },
      scoreContribution: pts,
    });
  }

  if (salinityStatus !== 'safe') {
    const pts = salinityStatus === 'critical' ? 25 : 12;
    score += pts;
    factors.push({
      id: 'salinity_issue',
      category: 'water',
      severity: salinityStatus,
      title: {
        te: `లవణీయత (Salinity) మార్పు (${latest.salinity} ppt)`,
        en: `Salinity out of target range (${latest.salinity} ppt)`,
        hi: `खारापन (Salinity) सीमा से बाहर (${latest.salinity} ppt)`,
      },
      whatChanged: {
        te: `ప్రస్తుత లవణీయత ${latest.salinity} ppt (సరైన పరిధి: ${threshold.salinity.safeMin}–${threshold.salinity.safeMax} ppt).`,
        en: `Salinity is ${latest.salinity} ppt vs target ${threshold.salinity.safeMin}–${threshold.salinity.safeMax} ppt.`,
        hi: `लवणता ${latest.salinity} ppt है (सही सीमा: ${threshold.salinity.safeMin}–${threshold.salinity.safeMax} ppt).`,
      },
      whyDangerous: {
        te: 'లవణీయత ఎక్కువగా మారితే రొయ్యలు/చేపల శరీర సమతుల్యత దెబ్బతింటుంది.',
        en: 'Abrupt or extreme salinity disrupts osmoregulation and feeding.',
        hi: 'लवणता में अचानक बदलाव से जीव कमजोर पड़ते हैं और खाना कम कर देते हैं।',
      },
      action: {
        te: 'బోర్ లేదా కాలవ నీటిని నెమ్మదిగా కలపండి; ఒకేసారి ఎక్కువ మార్చకండి.',
        en: 'Adjust water slowly via controlled mixing; avoid sudden >2 ppt changes in 24h.',
        hi: 'पानी धीरे-धीरे मिलाएं; एक साथ ज्यादा बदलाव न करें।',
      },
      scoreContribution: pts,
    });
  }

  if (tempStatus !== 'safe') {
    const pts = tempStatus === 'critical' ? 20 : 10;
    score += pts;
    factors.push({
      id: 'temp_issue',
      category: 'water',
      severity: tempStatus,
      title: {
        te: `నీటి ఉష్ణోగ్రత మార్పు (${latest.temperature}°C)`,
        en: `Water temperature stress (${latest.temperature}°C)`,
        hi: `पानी का तापमान असामान्य (${latest.temperature}°C)`,
      },
      whatChanged: {
        te: `నీటి ఉష్ణోగ్రత ${latest.temperature}°C వద్ద ఉంది (సరైన పరిధి: ${threshold.temperature.safeMin}–${threshold.temperature.safeMax}°C).`,
        en: `Water temperature is ${latest.temperature}°C vs optimal ${threshold.temperature.safeMin}–${threshold.temperature.safeMax}°C.`,
        hi: `पानी का तापमान ${latest.temperature}°C है।`,
      },
      whyDangerous: {
        te: 'అధిక వేడి ఆక్సిజన్‌ను తగ్గిస్తుంది; చలి పెరుగుదలను మరియు ఆకలిని తగ్గిస్తుంది.',
        en: 'High temperature reduces dissolved oxygen saturation; cold temperature slows feeding and immunity.',
        hi: 'अधिक गर्मी ऑक्सीजन घटाती है और ठंड से भूख कम होती है।',
      },
      action: {
        te: latest.temperature > threshold.temperature.safeMax
          ? 'నీటి లోతు పెంచండి మరియు మధ్యాహ్నం ఏరేషన్ నడపండి.'
          : 'చలి సమయంలో ఫీడ్ తగ్గించి ఉదయం నీటిని పరీక్షించండి.',
        en: latest.temperature > threshold.temperature.safeMax
          ? 'Maintain pond water depth and run aerators to break thermal stratification.'
          : 'Reduce feeding during cool spells and monitor morning DO.',
        hi: 'तालाब में पानी की गहराई बनाए रखें और तापमान के अनुसार दाना समायोजित करें।',
      },
      scoreContribution: pts,
    });
  }

  // 4. Sudden Parameter Changes (Delta vs previous reading / 3-day mean)
  if (prev) {
    const doDrop = Number((prev.do - latest.do).toFixed(2));
    const salDrop = Number((prev.salinity - latest.salinity).toFixed(2));
    const tempShift = Number(Math.abs(latest.temperature - prev.temperature).toFixed(2));
    const phShift = Number(Math.abs(latest.ph - prev.ph).toFixed(2));

    if (doDrop >= 1.4) {
      score += 24;
      factors.push({
        id: 'sudden_do_drop',
        category: 'delta',
        severity: 'critical',
        title: {
          te: `ఆక్సిజన్ హఠాత్తుగా ${doDrop} mg/L పడిపోయింది!`,
          en: `Sudden DO drop of ${doDrop} mg/L detected`,
          hi: `ऑक्सीजन अचानक ${doDrop} mg/L गिर गई!`,
        },
        whatChanged: {
          te: `గత రీడింగ్ (${prev.do} mg/L) నుండి ఇప్పుడు ${latest.do} mg/L కు తగ్గింది.`,
          en: `DO fell from ${prev.do} mg/L to ${latest.do} mg/L compared to the previous reading.`,
          hi: `पिछली जांच (${prev.do} mg/L) से घटकर ${latest.do} mg/L हो गई।`,
        },
        whyDangerous: {
          te: 'ఆక్సిజన్ వేగంగా తగ్గడం ఆల్గే చనిపోవడం లేదా ఏరేటర్ ఆగిపోవడానికి సంకేతం కావచ్చు.',
          en: 'Rapid oxygen drops often indicate plankton crash, cloudy weather, or aerator failure.',
          hi: 'तेजी से ऑक्सीजन गिरना काई सड़ने या एरेटर बंद होने का संकेत हो सकता है।',
        },
        action: {
          te: 'తక్షణమే ఏరేటర్లు, విద్యుత్ సరఫరా మరియు నీటి రంగును తనిఖీ చేయండి.',
          en: 'Immediately inspect aerators, power supply, and water colour for plankton die-off.',
          hi: 'तुरंत एरेटर, बिजली और पानी के रंग की जांच करें।',
        },
        scoreContribution: 24,
      });
    }

    if (salDrop >= 3.0) {
      score += 18;
      factors.push({
        id: 'sudden_salinity_drop',
        category: 'delta',
        severity: 'warning',
        title: {
          te: `లవణీయత హఠాత్తుగా ${salDrop} ppt తగ్గింది`,
          en: `Sudden salinity drop (-${salDrop} ppt)`,
          hi: `लवणता अचानक ${salDrop} ppt कम हुई`,
        },
        whatChanged: {
          te: `గతంలో ${prev.salinity} ppt ఉండగా ఇప్పుడు ${latest.salinity} ppt కు తగ్గింది.`,
          en: `Salinity dropped from ${prev.salinity} ppt to ${latest.salinity} ppt.`,
          hi: `खारापन ${prev.salinity} ppt से घटकर ${latest.salinity} ppt हुआ।`,
        },
        whyDangerous: {
          te: 'వర్షపు నీరు చేరడం వల్ల లవణీయత తగ్గి రొయ్యల్లో షాక్ కలగవచ్చు.',
          en: 'Rainwater dilution causes osmotic shock and premature molting in shrimp.',
          hi: 'बारिश के पानी से लवणता घटने पर झींगा को झटका लग सकता है।',
        },
        action: {
          te: 'పై పొరలోని మంచినీటిని బయటకు పంపి, ఖనిజాలు/సున్నం అవసరమైతే నిపుణుడిని అడగండి.',
          en: 'Drain top freshwater layer via overflow outlet and consult advisor on mineral supplementation.',
          hi: 'ऊपरी मीठे पानी की परत निकालें और खनिज संतुलन के लिए सलाह लें।',
        },
        scoreContribution: 18,
      });
    }

    if (tempShift >= 3.0 || phShift >= 0.6) {
      score += 14;
      factors.push({
        id: 'sudden_env_shift',
        category: 'delta',
        severity: 'warning',
        title: {
          te: 'ఉష్ణోగ్రత లేదా pH లో వేగవంతమైన మార్పు',
          en: 'Rapid Temperature / pH Shift',
          hi: 'तापमान या pH में अचानक बदलाव',
        },
        whatChanged: {
          te: `గత రీడింగ్‌తో పోలిస్తే ఉష్ణోగ్రత ${tempShift}°C లేదా pH ${phShift} మారింది.`,
          en: `Temperature shifted by ${tempShift}°C and pH shifted by ${phShift} vs prior reading.`,
          hi: `तापमान में ${tempShift}°C और pH में ${phShift} का बदलाव देखा गया।`,
        },
        whyDangerous: {
          te: 'ఆకస్మిక మార్పులు రోగనిరోధక శక్తిని తగ్గించి వ్యాధి ప్రమాదాన్ని పెంచుతాయి.',
          en: 'Abrupt shifts weaken immunity and increase susceptibility to opportunistic infections.',
          hi: 'अचानक बदलाव से रोग प्रतिरोधक क्षमता कम होती है।',
        },
        action: {
          te: 'రెండు సార్లు నీటి పరీక్ష చేసి ఫీడ్ మోతాదును తగ్గించి గమనించండి.',
          en: 'Re-test water parameters in 6 hours and reduce feed slightly.',
          hi: '6 घंटे बाद दोबारा पानी जांचें और दाना थोड़ा कम करें।',
        },
        scoreContribution: 14,
      });
    }
  } else if (baseline3d.length > 0) {
    const avgDo =
      baseline3d.reduce((acc, r) => acc + r.do, 0) / baseline3d.length;
    if (avgDo - latest.do >= 1.5) {
      score += 15;
    }
  }

  // 5. Weather Conditions
  if (weather) {
    if (weather.heavyRainWarning || weather.stormWarning || weather.rainfallNext24hMm >= 35) {
      const pts = weather.stormWarning ? 25 : 18;
      score += pts;
      factors.push({
        id: 'weather_heavy_rain',
        category: 'weather',
        severity: weather.stormWarning ? 'critical' : 'warning',
        title: {
          te: weather.stormWarning
            ? 'తుఫాను / భారీ వర్షం హెచ్చరిక'
            : `భారీ వర్ష సూచన (${weather.rainfallNext24hMm} mm)`,
          en: weather.stormWarning
            ? 'Storm / Cyclone Wind & Rain Alert'
            : `Heavy Rainfall Forecast (${weather.rainfallNext24hMm} mm)`,
          hi: weather.stormWarning
            ? 'तूफान और भारी बारिश की चेतावनी'
            : `भारी बारिश का अनुमान (${weather.rainfallNext24hMm} mm)`,
        },
        whatChanged: {
          te: `${weather.village} ప్రాంతంలో రాబోయే 24 గంటల్లో ${weather.rainfallNext24hMm} mm వర్షం, గాలి ${weather.windKmh} km/h అంచనా.`,
          en: `${weather.rainfallNext24hMm} mm rain and ${weather.windKmh} km/h winds forecast near ${weather.village}.`,
          hi: `${weather.village} में अगले 24 घंटों में ${weather.rainfallNext24hMm} mm बारिश का अनुमान है।`,
        },
        whyDangerous: {
          te: 'భారీ వర్షంతో చెరువు గట్లు తెగవచ్చు, pH & లవణీయత పడిపోయి ఆక్సిజన్ తగ్గిపోతుంది.',
          en: 'Heavy rain lowers pH/salinity, turns water turbid, and cuts sunlight causing DO drops.',
          hi: 'तेज बारिश से pH और लवणता गिरती है और ऑक्सीजन कम हो जाती है।',
        },
        action: {
          te: 'చెరువు గట్లు, అవుట్‌లెట్ పైపులు మరియు జనరేటర్/ఏరేటర్లను ముందే సిద్ధం చేయండి.',
          en: 'Inspect pond bunds, clear overflow drainage pipes, and keep aerator backup power ready.',
          hi: 'तालाब की मेड़, निकासी पाइप और एरेटर बैकअप पहले से जांच लें।',
        },
        scoreContribution: pts,
      });
    }
  }

  // 6. Recent Farmer-Reported Disease / Mortality Symptoms
  const openDisease = recentDiseaseReports.filter((d) => d.pondId === pond.id);
  if (openDisease.length > 0) {
    const latestD = openDisease[0];
    const hasHighMortality =
      latestD.mortalityLevel === 'moderate' || latestD.mortalityLevel === 'high';
    const hasSymptom =
      latestD.reducedFeeding ||
      latestD.abnormalSwimming ||
      latestD.visibleSymptoms.length > 0;

    if (hasHighMortality || hasSymptom) {
      const pts = hasHighMortality ? 35 : 20;
      score += pts;
      factors.push({
        id: 'disease_symptom_risk',
        category: 'disease',
        severity: hasHighMortality ? 'critical' : 'warning',
        title: {
          te: hasHighMortality
            ? 'అసాధారణ మరణాలు / వ్యాధి అనుమాన ప్రమాదం'
            : 'మేత తగ్గుదల / అసాధారణ కదలికల నివేదిక',
          en: hasHighMortality
            ? 'Unusual Mortality & Possible Disease Risk'
            : 'Reduced Feeding / Abnormal Behaviour Reported',
          hi: hasHighMortality
            ? 'असामान्य मृत्यु / संभावित रोग जोखिम'
            : 'कम भोजन / असामान्य व्यवहार की रिपोर्ट',
        },
        whatChanged: {
          te: `${pond.nameTe}లో రైతు నివేదిక: ${
            hasHighMortality ? 'రొయ్యలు/చేపలు చనిపోతున్నాయి' : 'మేత తగ్గింది లేదా వింత కదలికలు'
          }.`,
          en: `Farmer reported ${
            hasHighMortality ? 'unusual mortality' : 'behaviour/feeding changes'
          } in ${pond.name}.`,
          hi: `किसान ने ${pond.name} में असामान्य मृत्यु या लक्षण दर्ज किए हैं।`,
        },
        whyDangerous: {
          te: 'ఇది నీటి ఒత్తిడి లేదా వ్యాధికి ప్రాథమిక సంకేతం కావచ్చు (ఖచ్చితమైన నిర్ధారణ కాదు).',
          en: 'Combined with water history, this signals possible health stress (not a confirmed diagnosis).',
          hi: 'पानी की स्थिति के साथ यह संभावित स्वास्थ्य जोखिम का संकेत है (पक्का निदान नहीं)।',
        },
        action: {
          te: 'చనిపోయిన వాటిని వెంటనే తీసివేయండి. ఆక్వా నిపుణుడు లేదా మత్స్య శాఖ అధికారితో నమూనా పరీక్ష చేయించండి.',
          en: 'Remove dead stock hygienically, isolate water exchange, and contact a qualified aquaculture expert for lab testing.',
          hi: 'मृत मछली/झींगा तुरंत हटाएं और लैब जांच के लिए मत्स्य विशेषज्ञ से संपर्क करें।',
        },
        scoreContribution: pts,
      });
    }
  }

  // 7. Farming Stage Vulnerability note
  if (pond.stage === 'stocking' || pond.stage === 'pre_harvest') {
    score += 4;
    if (factors.length > 0) {
      factors.push({
        id: 'stage_sensitivity',
        category: 'stage',
        severity: 'warning',
        title: {
          te: `${stageLabel.te} సున్నితత్వం`,
          en: `${stageLabel.en} Sensitivity`,
          hi: `${stageLabel.hi} संवेदनशीलता`,
        },
        whatChanged: {
          te: `ప్రస్తుతం చెరువు ${stageLabel.te}లో ఉంది.`,
          en: `Pond is currently in ${stageLabel.en}.`,
          hi: `तालाब वर्तमान में ${stageLabel.hi} में है।`,
        },
        whyDangerous: {
          te:
            pond.stage === 'stocking'
              ? 'చిన్న పిల్లలు నీటి మార్పులను త్వరగా తట్టుకోలేవు.'
              : 'పంట పట్టే దశలో బయోమాస్ ఎక్కువగా ఉండి ఆక్సిజన్ త్వరగా ఖర్చవుతుంది.',
          en:
            pond.stage === 'stocking'
              ? 'Post-larvae / fingerlings are highly sensitive to parameter fluctuations.'
              : 'High biomass in pre-harvest ponds increases overnight oxygen demand.',
          hi: 'इस अवस्था में पानी के बदलाव का असर बहुत तेजी से होता है।',
        },
        action: {
          te: 'రోజుకు కనీసం ఉదయం, సాయంత్రం రెండు సార్లు ఆక్సిజన్ పరిశీలించండి.',
          en: 'Check dissolved oxygen at both early morning (5–6 AM) and evening.',
          hi: 'सुबह और शाम दोनों समय ऑक्सीजन की जांच करें।',
        },
        scoreContribution: 4,
      });
    }
  }

  const clampedScore = Math.min(100, Math.max(0, score));
  const hasCriticalFactor = factors.some((f) => f.severity === 'critical');
  const hasWarningFactor = factors.some((f) => f.severity === 'warning');

  let riskLevel: RiskLevel = 'LOW';
  if (hasCriticalFactor || clampedScore >= 60) {
    riskLevel = 'HIGH';
  } else if (hasWarningFactor || clampedScore >= 30) {
    riskLevel = 'MODERATE';
  }

  const topFactor = [...factors].sort(
    (a, b) => b.scoreContribution - a.scoreContribution
  )[0];

  const headline: MultilingualText =
    riskLevel === 'HIGH'
      ? {
          te: `🔴 ప్రమాదం! ${pond.nameTe}లో తక్షణ జాగ్రత్త అవసరం`,
          en: `🔴 HIGH RISK in ${pond.name}`,
          hi: `🔴 खतरा! ${pond.name} में तुरंत ध्यान दें`,
        }
      : riskLevel === 'MODERATE'
        ? {
            te: `🟡 జాగ్రత్త! ${pond.nameTe}ను గమనించండి`,
            en: `🟡 MODERATE RISK in ${pond.name}`,
            hi: `🟡 सावधान! ${pond.name} पर नज़र रखें`,
          }
        : {
            te: `🟢 ${pond.nameTe} సురక్షితంగా ఉంది`,
            en: `🟢 ${pond.name} is Safe`,
            hi: `🟢 ${pond.name} सुरक्षित है`,
          };

  const summary: MultilingualText = topFactor
    ? topFactor.whatChanged
    : {
        te: `${pond.nameTe}లో అన్ని నీటి విలువలు (${speciesLabel.te}) సురక్షిత స్థాయిలో ఉన్నాయి.`,
        en: `All recorded water parameters in ${pond.name} are within reference safe bounds for ${speciesLabel.en}.`,
        hi: `${pond.name} के सभी पानी के मानक सुरक्षित सीमा में हैं।`,
      };

  const primaryAction: MultilingualText = topFactor
    ? topFactor.action
    : {
        te: 'సాధారణ మేత మరియు ఉదయం ఆక్సిజన్ తనిఖీని కొనసాగించండి.',
        en: 'Continue routine feeding and standard morning water checks.',
        hi: 'सामान्य दाना और रोज़ाना सुबह पानी की जांच जारी रखें।',
      };

  return {
    pondId: pond.id,
    pondName: pond.name,
    pondNameTe: pond.nameTe,
    riskLevel,
    riskScore: clampedScore,
    headline,
    summary,
    primaryAction,
    factors,
    parameterStatuses: {
      do: doStatus,
      ph: phStatus,
      temperature: tempStatus,
      salinity: salinityStatus,
      tan: tanStatus,
      nh3: nh3Status,
      transparency: transparencyStatus,
    },
    assessedAt: new Date().toISOString(),
    modelType: 'EXPLAINABLE_RULE_ENGINE_V1',
    validationNotice: {
      te: 'గమనిక: ఇది వివరణాత్మక నియమ ఆధారిత AI అంచనా (MVP). శాస్త్రీయ వ్యాధి నిర్ధారణ కోసం స్థానిక ఆక్వా నిపుణుడిని సంప్రదించండి.',
      en: 'Disclaimer: Explainable rule-based MVP risk assessment. Not clinically validated for definitive disease diagnosis.',
      hi: 'नोट: यह नियम-आधारित जोखिम अनुमान (MVP) है। पक्के रोग निदान के लिए विशेषज्ञ से संपर्क करें।',
    },
  };
}
