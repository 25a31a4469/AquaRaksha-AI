import { NextRequest, NextResponse } from 'next/server';
import { updateFarmerProfile } from '@/lib/db';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.farmerId) {
      return NextResponse.json({ error: 'farmerId is required' }, { status: 400 });
    }
    const farmer = updateFarmerProfile(String(body.farmerId), {
      name: body.name,
      village: body.village,
      districtId: body.districtId,
      preferredLanguage: body.preferredLanguage,
    });
    if (!farmer) {
      return NextResponse.json({ error: 'Farmer not found' }, { status: 404 });
    }
    return NextResponse.json({ farmer });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update profile' },
      { status: 500 }
    );
  }
}
