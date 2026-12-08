import { NextRequest, NextResponse } from 'next/server';
import { readDatabase } from '@/lib/db';
import { fetchDistrictWeather } from '@/lib/weather-service';
import { applyHackathonScenario } from '@/lib/demo-data';
import { findThresholdProfile } from '@/lib/thresholds';
import { assessPondRisk } from '@/lib/risk-engine';
import { generateFarmerAssistantReply } from '@/lib/assistant-engine';
import { HackathonScenarioId, LanguageCode, WaterReading } from '@/types/aquaraksha';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = String(body?.question || '').trim();
    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const db = readDatabase();
    const language = (body?.language || 'te') as LanguageCode;
    const scenario = (body?.scenario || 'DEFAULT_FARM') as HackathonScenarioId;
    const activeFarm =
      db.farms.find((fm) => fm.id === body?.farmId) || db.farms[0];
    const activeFarmer =
      db.farmers.find((fr) => fr.id === activeFarm?.farmerId) || db.farmers[0];

    const farmPonds = db.ponds.filter((p) => p.farmId === activeFarm?.id);
    const farmPondIds = new Set(farmPonds.map((p) => p.id));
    const baseReadings = db.readings.filter((r) => farmPondIds.has(r.pondId));
    const baseDisease = db.diseaseReports.filter((d) => farmPondIds.has(d.pondId));
    const baseWeather = await fetchDistrictWeather(
      activeFarm?.districtId || 'konaseema',
      activeFarm?.village,
      scenario
    );

    const simulated = applyHackathonScenario(
      scenario,
      farmPonds,
      baseReadings,
      baseDisease,
      baseWeather
    );

    const assessments = farmPonds.map((pond) => {
      const pondReadings = simulated.readings.filter((r) => r.pondId === pond.id);
      const pondDiseases = simulated.diseaseReports.filter((d) => d.pondId === pond.id);
      const threshold = findThresholdProfile(db.thresholds, pond.species, pond.stage);
      return assessPondRisk({
        pond,
        readings: pondReadings,
        threshold,
        weather: simulated.weather,
        recentDiseaseReports: pondDiseases,
      });
    });

    const latestReadings: Record<string, WaterReading | undefined> = {};
    for (const pond of farmPonds) {
      const sorted = simulated.readings
        .filter((r) => r.pondId === pond.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      latestReadings[pond.id] = sorted[0];
    }

    const reply = await generateFarmerAssistantReply({
      question,
      language,
      farmerName: activeFarmer?.name || 'Farmer',
      ponds: farmPonds,
      assessments,
      latestReadings,
      weather: simulated.weather,
    });

    return NextResponse.json(reply);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Assistant failed' },
      { status: 500 }
    );
  }
}
