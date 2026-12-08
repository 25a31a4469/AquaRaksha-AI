import { NextRequest, NextResponse } from 'next/server';
import { addDiseaseReport } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.pondId) {
      return NextResponse.json({ error: 'pondId is required' }, { status: 400 });
    }

    const result = addDiseaseReport({
      pondId: String(body.pondId),
      mortalityLevel: body.mortalityLevel || 'none',
      reducedFeeding: Boolean(body.reducedFeeding),
      abnormalSwimming: Boolean(body.abnormalSwimming),
      visibleSymptoms: Array.isArray(body.visibleSymptoms) ? body.visibleSymptoms : [],
      notes: String(body.notes || ''),
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save disease report' },
      { status: 500 }
    );
  }
}
