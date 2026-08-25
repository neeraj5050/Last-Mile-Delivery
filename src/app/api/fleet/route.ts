import { NextRequest, NextResponse } from 'next/server';
import { routeOptimizer } from '@/lib/optimizer';
import { mapplsClient } from '@/lib/mappls';
import { calculateAddressRisk } from '@/lib/risk-engine';
import { DeliveryOrder, OptimizedRoutePlan } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, currentPlan, currentDriverLocation, completedStopIds, newOrderData, city = 'Bangalore' } = body;

    if (action === 'DYNAMIC_INSERT') {
      if (!currentPlan || !currentDriverLocation || !newOrderData) {
        return NextResponse.json({ error: 'Missing parameters for dynamic insertion' }, { status: 400 });
      }

      // Geocode and risk-score the new urgent order
      const geo = await mapplsClient.geocodeAddress(newOrderData.rawAddress, city);
      const risk = calculateAddressRisk(geo, newOrderData.rawAddress);

      const newOrder: DeliveryOrder = {
        id: `ord_urgent_${Date.now()}`,
        orderNumber: `URG-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: newOrderData.customerName || 'Priority Customer',
        customerPhone: newOrderData.customerPhone || '+91 99880 11223',
        rawAddress: newOrderData.rawAddress,
        city,
        pincode: newOrderData.pincode || '560001',
        latitude: geo.latitude || currentDriverLocation[0] + 0.01,
        longitude: geo.longitude || currentDriverLocation[1] + 0.01,
        packageWeightKg: newOrderData.packageWeightKg || 1.2,
        priority: newOrderData.priority || 'URGENT_MEDICINE',
        status: 'PENDING',
        timeWindow: newOrderData.timeWindow,
        riskAnalysis: risk,
      };

      const updatedPlan = await routeOptimizer.dynamicInsertOrder(
        currentPlan as OptimizedRoutePlan,
        currentDriverLocation,
        completedStopIds || [],
        newOrder
      );

      return NextResponse.json({
        success: true,
        insertedOrder: newOrder,
        updatedPlan,
      });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Fleet operation failed' }, { status: 500 });
  }
}
