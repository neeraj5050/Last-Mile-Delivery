import { NextRequest, NextResponse } from 'next/server';
import { mapplsClient } from '@/lib/mappls';
import { calculateAddressRisk } from '@/lib/risk-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { addresses, city = 'Bangalore' } = body;

    if (!addresses || !Array.isArray(addresses)) {
      return NextResponse.json({ error: 'Payload must contain an "addresses" array' }, { status: 400 });
    }

    const results = await Promise.all(
      addresses.map(async (rawAddr: string, idx: number) => {
        const geocode = await mapplsClient.geocodeAddress(rawAddr, city);
        const risk = calculateAddressRisk(geocode, rawAddr);
        return {
          id: `eval_${idx + 1}`,
          rawAddress: rawAddr,
          geocode,
          riskAnalysis: risk,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Geocoding failed' }, { status: 500 });
  }
}
