import { NextRequest, NextResponse } from 'next/server';
import { mapplsClient } from '@/lib/mappls';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { coordinates } = body;

    if (!coordinates || !Array.isArray(coordinates) || coordinates.length < 2) {
      return NextResponse.json(
        { error: 'Payload must contain at least 2 [lat, lng] coordinates' },
        { status: 400 }
      );
    }

    const route = await mapplsClient.getOptimizedDirections(coordinates);
    return NextResponse.json({ success: true, ...route });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Directions routing failed' }, { status: 500 });
  }
}
