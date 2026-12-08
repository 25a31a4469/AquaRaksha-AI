import { NextRequest, NextResponse } from 'next/server';
import { addWaterReading } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const doVal = Number(body?.do);
    const phVal = Number(body?.ph);
    const tempVal = Number(body?.temperature);
    const salVal = Number(body?.salinity);
    const tanVal = Number(body?.tan);

    if (
      !body?.pondId ||
      [doVal, phVal, tempVal, salVal, tanVal].some((v) => Number.isNaN(v))
    ) {
      return NextResponse.json(
        { error: 'దయచేసి అన్ని నీటి పరీక్ష విలువలను సరిగ్గా నమోదు చేయండి (All numeric water quality fields are required).' },
        { status: 400 }
      );
    }

    if (doVal < 0 || doVal > 20 || phVal < 4 || phVal > 11 || tempVal < 10 || tempVal > 45 || salVal < 0 || salVal > 50 || tanVal < 0 || tanVal > 20) {
      return NextResponse.json(
        { error: 'నమోదు చేసిన విలువలు అసాధారణ పరిధిలో ఉన్నాయి. దయచేసి సరిచూసుకోండి (Values out of realistic physical bounds).' },
        { status: 400 }
      );
    }

    const result = addWaterReading({
      pondId: String(body.pondId),
      do: doVal,
      ph: phVal,
      temperature: tempVal,
      salinity: salVal,
      tan: tanVal,
      transparencyCm:
        body.transparencyCm !== undefined && body.transparencyCm !== ''
          ? Number(body.transparencyCm)
          : undefined,
      recordedBy: String(body.recordedBy || 'Farmer'),
      notes: body.notes ? String(body.notes) : undefined,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save water reading' },
      { status: 500 }
    );
  }
}
