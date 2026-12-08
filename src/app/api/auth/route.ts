import { NextRequest, NextResponse } from 'next/server';
import { readDatabase, registerFarmerWithFarm } from '@/lib/db';
import { FarmType, FarmingStage, LanguageCode, SpeciesId } from '@/types/aquaraksha';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body?.mode === 'login' ? 'login' : 'register';
    const mobile = String(body?.mobile || '').replace(/\D/g, '').slice(-10);

    if (mobile.length !== 10) {
      return NextResponse.json(
        { error: 'దయచేసి 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి (Enter a valid 10-digit mobile number).' },
        { status: 400 }
      );
    }

    const db = readDatabase();
    if (mode === 'login') {
      const farmer = db.farmers.find(
        (f) => f.mobile.replace(/\D/g, '').slice(-10) === mobile
      );
      if (!farmer) {
        return NextResponse.json(
          { error: 'ఈ మొబైల్ నంబర్ నమోదు కాలేదు. దయచేసి కొత్తగా రిజిస్టర్ చేయండి (Mobile number not found).' },
          { status: 404 }
        );
      }
      const farm = db.farms.find((fm) => fm.farmerId === farmer.id) || db.farms[0];
      return NextResponse.json({ farmer, farm });
    }

    const name = String(body?.name || '').trim();
    const village = String(body?.village || '').trim();
    const districtId = String(body?.districtId || 'konaseema');
    if (name.length < 2 || village.length < 2) {
      return NextResponse.json(
        { error: 'దయచేసి రైతు పేరు మరియు గ్రామం పేరు నమోదు చేయండి (Name and village are required).' },
        { status: 400 }
      );
    }

    const result = registerFarmerWithFarm({
      name,
      mobile,
      village,
      districtId,
      preferredLanguage: (body?.preferredLanguage || 'te') as LanguageCode,
      farmName: body?.farmName,
      farmType: (body?.farmType || 'shrimp') as FarmType,
      numberOfPonds: Number(body?.numberOfPonds || 1),
      pondSizeAcres: Number(body?.pondSizeAcres || 1.2),
      species: (body?.species || 'vannamei') as SpeciesId,
      stage: (body?.stage || 'early_growout') as FarmingStage,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Authentication failed' },
      { status: 500 }
    );
  }
}
