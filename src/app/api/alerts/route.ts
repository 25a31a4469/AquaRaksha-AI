import { NextRequest, NextResponse } from 'next/server';
import { acknowledgeAlert } from '@/lib/db';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.alertId) {
      return NextResponse.json({ error: 'alertId is required' }, { status: 400 });
    }
    const alerts = acknowledgeAlert(String(body.alertId));
    return NextResponse.json({ alerts });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update alert' },
      { status: 500 }
    );
  }
}
