import { NextRequest, NextResponse } from 'next/server';
import { routeOptimizer } from '@/lib/optimizer';
import { SAMPLE_HUBS } from '@/lib/sample-data';
import { calculateAddressRisk } from '@/lib/risk-engine';
import { mapplsClient } from '@/lib/mappls';
import { DeliveryOrder } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hub, orders, city = 'Bangalore', driverInfo } = body;

    const selectedHub = hub || SAMPLE_HUBS[city] || SAMPLE_HUBS['Bangalore'];

    if (!orders || !Array.isArray(orders) || orders.length === 0) {
      return NextResponse.json({ error: 'Orders array is required' }, { status: 400 });
    }

    // Ensure all orders have risk analysis and coordinates populated
    const processedOrders: DeliveryOrder[] = await Promise.all(
      orders.map(async (ord: any, idx: number) => {
        let lat = ord.latitude;
        let lng = ord.longitude;
        let risk = ord.riskAnalysis;

        if (!lat || !lng || !risk) {
          const geo = await mapplsClient.geocodeAddress(ord.rawAddress, city);
          lat = lat || geo.latitude;
          lng = lng || geo.longitude;
          risk = risk || calculateAddressRisk(geo, ord.rawAddress);
        }

        return {
          id: ord.id || `ord_${idx + 1}`,
          orderNumber: ord.orderNumber || `ORD-${1000 + idx}`,
          customerName: ord.customerName || `Customer ${idx + 1}`,
          customerPhone: ord.customerPhone || '+91 98000 00000',
          rawAddress: ord.rawAddress,
          city: ord.city || city,
          pincode: ord.pincode || '560001',
          latitude: lat,
          longitude: lng,
          packageWeightKg: ord.packageWeightKg || 1.0,
          priority: ord.priority || 'NORMAL',
          status: ord.status || 'PENDING',
          timeWindow: ord.timeWindow,
          riskAnalysis: risk,
        };
      })
    );

    const plan = await routeOptimizer.optimizeRoute(selectedHub, processedOrders, driverInfo);

    return NextResponse.json({
      success: true,
      plan,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Optimization failed' }, { status: 500 });
  }
}
