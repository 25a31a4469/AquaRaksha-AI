import { NextRequest, NextResponse } from 'next/server';
import { addPondToFarm } from '@/lib/db';
import { FarmingStage, SpeciesId } from '@/types/aquaraksha';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.farmId || !body?.name) {
      return NextResponse.json(
        { error: 'farmId and pond name are required' },
        { status: 400 }
      );
    }
    const pond = addPondToFarm({
      farmId: String(body.farmId),
      name: String(body.name),
      nameTe: body.nameTe ? String(body.nameTe) : undefined,
      sizeAcres: Number(body.sizeAcres || 1.0),
      species: (body.species || 'vannamei') as SpeciesId,
      stage: (body.stage || 'stocking') as FarmingStage,
      hasAerator: Boolean(body.hasAerator ?? true),
      aeratorCount: Number(body.aeratorCount || 2),
    });
    return NextResponse.json({ pond }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create pond' },
      { status: 500 }
    );
  }
}
