import {
  LanguageCode,
  Pond,
  PondRiskAssessment,
  WaterReading,
  WeatherReport,
} from '@/types/aquaraksha';

interface AssistantContext {
  question: string;
  language: LanguageCode;
  farmerName: string;
  ponds: Pond[];
  assessments: PondRiskAssessment[];
  latestReadings: Record<string, WaterReading | undefined>;
  weather: WeatherReport;
}

export interface AssistantReply {
  replyText: string;
  suggestedAction: string;
  sourceNote: string;
  usedGemini: boolean;
}

export async function generateFarmerAssistantReply(
  ctx: AssistantContext
): Promise<AssistantReply> {
  const q = ctx.question.toLowerCase();
  const assessments = ctx.assessments;
  const highRisk = assessments.filter((a) => a.riskLevel === 'HIGH');
  const modRisk = assessments.filter((a) => a.riskLevel === 'MODERATE');

  // Optional server-side Gemini enhancement if GEMINI_API_KEY is configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const pondSummary = assessments.map((a) => {
        const r = ctx.latestReadings[a.pondId];
        return `${a.pondName} (${a.pondNameTe}): risk=${a.riskLevel}, DO=${r?.do ?? 'N/A'} mg/L, pH=${r?.ph ?? 'N/A'}, Temp=${r?.temperature ?? 'N/A'}C, Sal=${r?.salinity ?? 'N/A'} ppt, NH3-N=${r?.nh3 ?? 'N/A'} mg/L, Source=${r?.sourceLabel ?? 'none'}`;
      }).join('\n');

      const prompt = `You are AquaRaksha AI, a helpful aquaculture assistant for Andhra Pradesh fish and shrimp farmers.
Respond in simple, everyday ${ctx.language === 'te' ? 'Telugu (తెలుగు)' : ctx.language === 'hi' ? 'Hindi' : 'English'} using short sentences.
Avoid scientific jargon. Never invent readings or claim physical sensors are connected when source says DEMO DATA or Manual.
If mortality or disease is asked, state clearly you cannot diagnose disease from water readings alone and advise contacting an aquaculture expert.

Current Pond Data:
${pondSummary}
Weather: ${ctx.weather.currentTempC}C, rain next 24h: ${ctx.weather.rainfallNext24hMm}mm (Source: ${ctx.weather.source})

Farmer asks: "${ctx.question}"
Reply concisely in 2-4 short sentences.`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            replyText: text.trim(),
            suggestedAction: assessments[0]?.primaryAction[ctx.language] || '',
            sourceNote: 'Grounded in recorded pond data (Gemini server-side)',
            usedGemini: true,
          };
        }
      }
    } catch {
      // Fallback cleanly to deterministic context-grounded assistant
    }
  }

  // Grounded deterministic rule + context engine
  const isOxygenAsk =
    q.includes('ఆక్సిజన్') || q.includes('oxygen') || q.includes('గాలి') || q.includes('ऑक्सीजन');
  const isMortalityAsk =
    q.includes('చనిపో') || q.includes('మరణ') || q.includes('వ్యాధి') || q.includes('dying') || q.includes('dead') || q.includes('disease') || q.includes('मर');
  const isWeatherAsk =
    q.includes('వర్ష') || q.includes('వాతావరణ') || q.includes('తుఫాను') || q.includes('rain') || q.includes('weather') || q.includes('बारिश');
  const isAmmoniaAsk =
    q.includes('అమోనియా') || q.includes('ammonia') || q.includes('ph');

  const firstCritical = highRisk[0] || modRisk[0] || assessments[0];
  const criticalReading = firstCritical ? ctx.latestReadings[firstCritical.pondId] : undefined;
  const sourceDesc = criticalReading?.isDemo
    ? ctx.language === 'te'
      ? 'నమూనా (DEMO) రీడింగ్ ఆధారంగా'
      : 'Based on DEMO DATA'
    : ctx.language === 'te'
      ? 'నమోదు చేసిన రీడింగ్ ఆధారంగా'
      : 'Based on recorded data';

  if (isMortalityAsk) {
    if (ctx.language === 'te') {
      const extra = criticalReading
        ? `ప్రస్తుతం ${firstCritical.pondNameTe}లో ఆక్సిజన్ ${criticalReading.do} mg/L, NH₃-N ${criticalReading.nh3} mg/L గా ఉంది.`
        : '';
      return {
        replyText: `చనిపోయిన రొయ్యలు లేదా చేపలను వెంటనే చెరువు నుండి తీసివేయండి. ${extra} మేతను తాత్కాలికంగా తగ్గించి ఏరేటర్లను నడపండి. ఇది నీటి ఒత్తిడి వల్లనా లేదా వ్యాధి వల్లనా అని నిర్ధారించడానికి స్థానిక ఆక్వా నిపుణుడికి నమూనా చూపించండి.`,
        suggestedAction: 'వెంటనే ఏరేటర్ ఆన్ చేసి మత్స్య శాఖ / ఆక్వా ల్యాబ్ నిపుణుడిని సంప్రదించండి.',
        sourceNote: `${sourceDesc} • వ్యాధి నిర్ధారణ కాదు (ముందస్తు సహాయం మాత్రమే)`,
        usedGemini: false,
      };
    }
    return {
      replyText: `Remove dead stock immediately and pause or reduce feeding. Check dissolved oxygen (${criticalReading?.do ?? 'N/A'} mg/L) and run aerators. Note: I cannot confirm a disease diagnosis from water data alone — please get a sample tested at an aquaculture lab.`,
      suggestedAction: 'Run aerators and contact a local aquaculture officer.',
      sourceNote: `${sourceDesc} • Not a confirmed diagnosis`,
      usedGemini: false,
    };
  }

  if (isOxygenAsk) {
    const lowDoPonds = assessments.filter(
      (a) => a.parameterStatuses.do === 'critical' || a.parameterStatuses.do === 'warning'
    );
    if (ctx.language === 'te') {
      if (lowDoPonds.length > 0) {
        const p = lowDoPonds[0];
        const r = ctx.latestReadings[p.pondId];
        return {
          replyText: `అవును. ${p.pondNameTe}లో ఆక్సిజన్ తక్కువగా (${r?.do} mg/L) ఉంది. ముందుగా ఆక్సిజన్ రీడింగ్‌ను మళ్లీ పరీక్షించండి. ఏరేటర్ పనిచేస్తుందో చూసి వెంటనే ఆన్ చేయండి. ఫీడ్ వేయడం తగ్గించండి.`,
          suggestedAction: p.primaryAction.te,
          sourceNote: `${sourceDesc} (${r?.sourceLabel || ''})`,
          usedGemini: false,
        };
      }
      return {
        replyText: `మీ అన్ని చెరువులలో ఆక్సిజన్ ప్రస్తుతం సురక్షిత స్థాయిలోనే ఉంది (${criticalReading?.do ?? '5+'} mg/L). అయినా ఉదయం 5–6 గంటల సమయంలో ఒకసారి తనిఖీ చేయడం మంచిది.`,
        suggestedAction: 'సాధారణ ఏరేషన్ మరియు ఉదయం తనిఖీ కొనసాగించండి.',
        sourceNote: sourceDesc,
        usedGemini: false,
      };
    }
    return {
      replyText:
        lowDoPonds.length > 0
          ? `Yes, ${lowDoPonds[0].pondName} has low DO (${ctx.latestReadings[lowDoPonds[0].pondId]?.do} mg/L). Re-check DO, verify your aerators are running, and pause feeding.`
          : `All ponds currently have safe recorded oxygen levels. Continue morning DO checks around 5–6 AM.`,
      suggestedAction: lowDoPonds[0]?.primaryAction[ctx.language] || 'Keep normal monitoring.',
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }

  if (isWeatherAsk) {
    if (ctx.language === 'te') {
      return {
        replyText: `ప్రస్తుత ఉష్ణోగ్రత ${ctx.weather.currentTempC}°C, రాబోయే 24 గంటల్లో ${ctx.weather.rainfallNext24hMm} mm వర్ష సూచన ఉంది. ${ctx.weather.impactSummary.te} ${ctx.weather.recommendedAction.te}`,
        suggestedAction: ctx.weather.recommendedAction.te,
        sourceNote: ctx.weather.isDemo ? 'నమూనా వాతావరణ డేటా (DEMO WEATHER)' : 'లైవ్ వాతావరణ అంచనా',
        usedGemini: false,
      };
    }
    return {
      replyText: `Current temp is ${ctx.weather.currentTempC}°C with ${ctx.weather.rainfallNext24hMm} mm rain forecast. ${ctx.weather.impactSummary[ctx.language]} ${ctx.weather.recommendedAction[ctx.language]}`,
      suggestedAction: ctx.weather.recommendedAction[ctx.language],
      sourceNote: ctx.weather.isDemo ? 'DEMO WEATHER' : 'Live Open-Meteo / Weather API',
      usedGemini: false,
    };
  }

  if (isAmmoniaAsk) {
    if (ctx.language === 'te') {
      return {
        replyText: `${firstCritical?.pondNameTe || 'మీ చెరువు'}లో మొత్తం అమోనియా (TAN) ${criticalReading?.tan ?? 'N/A'} mg/L, విషపూరిత NH₃-N ${criticalReading?.nh3 ?? 'N/A'} mg/L, pH ${criticalReading?.ph ?? 'N/A'} గా ఉంది. అమోనియా పెరిగితే మేత తగ్గించి 20% నీరు మార్చడం మంచిది.`,
        suggestedAction: 'ఫీడ్ మిగిలిపోకుండా చూసుకోండి మరియు ప్రోబయోటిక్ వాడకంపై నిపుణుడిని అడగండి.',
        sourceNote: sourceDesc,
        usedGemini: false,
      };
    }
    return {
      replyText: `Latest reading in ${firstCritical?.pondName || 'your pond'}: TAN ${criticalReading?.tan ?? 'N/A'} mg/L, NH₃-N ${criticalReading?.nh3 ?? 'N/A'} mg/L, pH ${criticalReading?.ph ?? 'N/A'}. Avoid overfeeding if ammonia rises.`,
      suggestedAction: 'Reduce excess feed and exchange partial water if NH3-N stays high.',
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }

  // General pond status / danger check ("నా చెరువులో నీటి పరిస్థితి ఎలా ఉంది?" / "ఈరోజు చెరువుకు ప్రమాదం ఉందా?")
  if (ctx.language === 'te') {
    if (highRisk.length > 0) {
      const p = highRisk[0];
      return {
        replyText: `జాగ్రత్త! మీ ${highRisk.length} చెరువులో అధిక ప్రమాదం ఉంది. ముఖ్యంగా ${p.pondNameTe}: ${p.summary.te} వెంటనే చేయవలసిన పని: ${p.primaryAction.te}`,
        suggestedAction: p.primaryAction.te,
        sourceNote: `${sourceDesc} • సేకరించిన డేటా ఆధారంగా`,
        usedGemini: false,
      };
    }
    if (modRisk.length > 0) {
      const p = modRisk[0];
      return {
        replyText: `మీ చెరువులలో ${p.pondNameTe} పై కొంచెం జాగ్రత్త అవసరం. ${p.summary.te} ${p.primaryAction.te}`,
        suggestedAction: p.primaryAction.te,
        sourceNote: sourceDesc,
        usedGemini: false,
      };
    }
    return {
      replyText: `శుభవార్త! మీ ${assessments.length} చెరువులు ప్రస్తుతం సురక్షితంగా (ఆకుపచ్చ స్థితిలో) ఉన్నాయి. ఆక్సిజన్ ${criticalReading?.do ?? '5+'} mg/L, pH ${criticalReading?.ph ?? '8.0'} బాగుంది. సాధారణ మేత కొనసాగించండి.`,
      suggestedAction: 'రోజువారీ ఉదయం ఆక్సిజన్ తనిఖీ కొనసాగించండి.',
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }

  if (ctx.language === 'hi') {
    if (highRisk.length > 0) {
      const p = highRisk[0];
      return {
        replyText: `सावधान! ${p.pondName} में उच्च जोखिम है। ${p.summary.hi} तुरंत करें: ${p.primaryAction.hi}`,
        suggestedAction: p.primaryAction.hi,
        sourceNote: sourceDesc,
        usedGemini: false,
      };
    }
    return {
      replyText: `आपके ${assessments.length} तालाब अभी सुरक्षित स्थिति में हैं। सामान्य देखभाल जारी रखें।`,
      suggestedAction: 'नियमित पानी जांच जारी रखें।',
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }

  if (highRisk.length > 0) {
    const p = highRisk[0];
    return {
      replyText: `Alert: ${highRisk.length} pond(s) need urgent attention. In ${p.pondName}: ${p.summary.en} Recommended action: ${p.primaryAction.en}`,
      suggestedAction: p.primaryAction.en,
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }
  if (modRisk.length > 0) {
    const p = modRisk[0];
    return {
      replyText: `${p.pondName} needs careful monitoring. ${p.summary.en} Action: ${p.primaryAction.en}`,
      suggestedAction: p.primaryAction.en,
      sourceNote: sourceDesc,
      usedGemini: false,
    };
  }
  return {
    replyText: `Good news! All ${assessments.length} ponds are currently in safe (green) condition. Continue routine morning DO checks.`,
    suggestedAction: 'Continue standard feeding and morning checks.',
    sourceNote: sourceDesc,
    usedGemini: false,
  };
}
