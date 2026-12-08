import { NextRequest, NextResponse } from 'next/server';
import { updateThresholdProfile } from '@/lib/db';
import { ThresholdProfile } from '@/types/aquaraksha';

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as ThresholdProfile;
    if (!body?.id || !body?.do || !body?.ph) {
      return NextResponse.json({ error: 'Invalid threshold profile' }, { status: 400 });
    }
    const thresholds = updateThresholdProfile(body);
    return NextResponse.json({ thresholds });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update thresholds' },
      { status: 500 }
    );
  }
}
