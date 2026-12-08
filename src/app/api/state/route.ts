import { NextRequest, NextResponse } from 'next/server';
import { getIntegrationStatus, readDatabase, resetDemoDatabase } from '@/lib/db';
import { fetchDistrictWeather } from '@/lib/weather-service';
import { applyHackathonScenario } from '@/lib/demo-data';
import { findThresholdProfile } from '@/lib/thresholds';
import { assessPondRisk } from '@/lib/risk-engine';
import { HackathonScenarioId, PondRiskAssessment, WaterReading } from '@/types/aquaraksha';

export async function GET(req: NextRequest) {
  try {
    const db = readDatabase();
    const { searchParams } = new URL(req.url);
    const farmerIdParam = searchParams.get('farmerId');
    const farmIdParam = searchParams.get('farmId');
    const scenario = (searchParams.get('scenario') || 'DEFAULT_FARM') as HackathonScenarioId;

    const activeFarmer =
      db.farmers.find((f) => f.id === farmerIdParam) || db.farmers[0];
    const activeFarm =
      db.farms.find((fm) => fm.id === farmIdParam) ||
      db.farms.find((fm) => fm.farmerId === activeFarmer?.id) ||
      db.farms[0];

    const farmPonds = db.ponds.filter((p) => p.farmId === activeFarm?.id);
    const farmPondIds = new Set(farmPonds.map((p) => p.id));

    const baseReadings = db.readings.filter((r) => farmPondIds.has(r.pondId));
    const baseDisease = db.diseaseReports.filter((d) => farmPondIds.has(d.pondId));

    const baseWeather = await fetchDistrictWeather(
      activeFarm?.districtId || 'konaseema',
      activeFarm?.village || 'Mummidivaram',
      scenario
    );

    const simulated = applyHackathonScenario(
      scenario,
      farmPonds,
      baseReadings,
      baseDisease,
      baseWeather
    );

    const assessments: PondRiskAssessment[] = farmPonds.map((pond) => {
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

    const farmAlerts = db.alerts.filter((a) => a.farmId === activeFarm?.id);

    return NextResponse.json({
      scenario,
      activeFarmer,
      activeFarm,
      farmers: db.farmers,
      farms: db.farms,
      allPonds: db.ponds,
      ponds: farmPonds,
      readings: simulated.readings,
      latestReadings,
      diseaseReports: simulated.diseaseReports,
      alerts: farmAlerts,
      allAlerts: db.alerts,
      thresholds: db.thresholds,
      weather: simulated.weather,
      assessments,
      integrations: getIntegrationStatus(),
      lastUpdated: db.lastUpdated,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load farm state' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body?.action === 'reset_demo') {
      const db = resetDemoDatabase();
      return NextResponse.json({ ok: true, lastUpdated: db.lastUpdated });
    }
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed' },
      { status: 500 }
    );
  }
}
