import { DeliveryOrder, OptimizedRoutePlan, RouteComparison, RouteMetrics, WarehouseHub } from './types';
import { MapplsService, mapplsClient } from './mappls';

export class RouteOptimizer {
  private mappls: MapplsService;

  constructor(mapplsInstance?: MapplsService) {
    this.mappls = mapplsInstance || mapplsClient;
  }

  /**
   * Solves Multi-Stop TSP starting from Warehouse Hub through all delivery stops and returning to Hub
   */
  async optimizeRoute(
    hub: WarehouseHub,
    orders: DeliveryOrder[],
    driverInfo = {
      driverId: 'drv_101',
      driverName: 'Suresh Kumar',
      driverPhone: '+91 98450 99881',
    }
  ): Promise<OptimizedRoutePlan> {
    if (orders.length === 0) {
      throw new Error('Cannot optimize an empty set of orders');
    }

    // Coordinates array: index 0 is Hub, indices 1..N are orders
    const allCoords: [number, number][] = [
      [hub.latitude, hub.longitude],
      ...orders.map(o => [o.latitude, o.longitude] as [number, number]),
    ];

    // 1. Fetch all-pairs Distance Matrix
    const matrixRes = await this.mappls.getDistanceMatrix(allCoords);
    const distanceMatrix = matrixRes.distances; // meters
    const durationMatrix = matrixRes.durations; // seconds
    const n = allCoords.length;

    // 2. Compute Baseline (Unoptimized Sequential Order: 0 -> 1 -> 2 -> ... -> N -> 0)
    const baselineTourIndices = [0, ...orders.map((_, idx) => idx + 1), 0];
    const baselineMetrics = this.computeTourMetrics(baselineTourIndices, distanceMatrix, durationMatrix, orders);

    // 3. Run Nearest Neighbor Heuristic for initial TSP tour
    const initialTour = this.nearestNeighborTour(n, distanceMatrix);

    // 4. Run 2-Opt Optimization to untangle crossings and minimize total cost
    const optimizedTourIndices = this.twoOptOptimization(initialTour, distanceMatrix);

    // Extract ordered stop objects (excluding Hub at start/end)
    const orderedStops: DeliveryOrder[] = [];
    for (let i = 1; i < optimizedTourIndices.length - 1; i++) {
      const orderIdx = optimizedTourIndices[i] - 1;
      const order = { ...orders[orderIdx] };
      order.sequenceIndex = i;
      orderedStops.push(order);
    }

    // 5. Compute Optimized Metrics
    const optimizedMetrics = this.computeTourMetrics(optimizedTourIndices, distanceMatrix, durationMatrix, orderedStops);

    // 6. Compute Comprehensive Savings Comparison
    const comparison = this.calculateComparison(baselineMetrics, optimizedMetrics);

    // 7. Get Turn-by-Turn Route Polyline Geometry
    const sortedCoordsForPolyline: [number, number][] = optimizedTourIndices.map(idx => allCoords[idx]);
    const routeDirections = await this.mappls.getOptimizedDirections(sortedCoordsForPolyline);

    return {
      id: `route_${Date.now()}`,
      hub,
      driverId: driverInfo.driverId,
      driverName: driverInfo.driverName,
      driverPhone: driverInfo.driverPhone,
      orderedStops,
      routePolyline: routeDirections.polyline,
      metrics: optimizedMetrics,
      comparison,
      optimizedAt: new Date().toISOString(),
      algorithmUsed: matrixRes.source === 'MAPPLS_LIVE_API' ? 'MAPPLS_DISTANCE_MATRIX_2OPT' : '2-OPT_TSP_EUCLIDEAN_MATRIX',
    };
  }

  /**
   * Nearest Neighbor algorithm to build a valid initial TSP tour
   */
  private nearestNeighborTour(n: number, distanceMatrix: number[][]): number[] {
    const visited = new Array(n).fill(false);
    const tour = [0]; // Start at Hub (index 0)
    visited[0] = true;

    let current = 0;
    for (let step = 1; step < n; step++) {
      let nearest = -1;
      let minDistance = Infinity;

      for (let next = 1; next < n; next++) {
        if (!visited[next] && distanceMatrix[current][next] < minDistance) {
          minDistance = distanceMatrix[current][next];
          nearest = next;
        }
      }

      if (nearest !== -1) {
        tour.push(nearest);
        visited[nearest] = true;
        current = nearest;
      }
    }

    tour.push(0); // Return to Hub
    return tour;
  }

  /**
   * 2-Opt Heuristic Solver:
   * Iteratively swaps edges to remove self-intersections until local optimum is reached
   */
  private twoOptOptimization(initialTour: number[], distanceMatrix: number[][]): number[] {
    let tour = [...initialTour];
    let improved = true;
    let iterations = 0;
    const maxIterations = 500;

    while (improved && iterations < maxIterations) {
      improved = false;
      iterations++;

      // We fix start (0) and end (0), and test sub-tour reversals between 1 and tour.length - 2
      for (let i = 1; i < tour.length - 2; i++) {
        for (let j = i + 1; j < tour.length - 1; j++) {
          const u1 = tour[i - 1];
          const v1 = tour[i];
          const u2 = tour[j];
          const v2 = tour[j + 1];

          const currentCost = distanceMatrix[u1][v1] + distanceMatrix[u2][v2];
          const newCost = distanceMatrix[u1][u2] + distanceMatrix[v1][v2];

          if (newCost < currentCost - 1) { // 1 meter threshold to avoid floating jitter
            // Reverse sub-segment [i .. j]
            tour = this.twoOptSwap(tour, i, j);
            improved = true;
            break;
          }
        }
        if (improved) break;
      }
    }

    return tour;
  }

  /**
   * Performs 2-Opt sub-array inversion
   */
  private twoOptSwap(tour: number[], i: number, j: number): number[] {
    const newTour = tour.slice(0, i);
    const reversedSegment = tour.slice(i, j + 1).reverse();
    const remaining = tour.slice(j + 1);
    return [...newTour, ...reversedSegment, ...remaining];
  }

  /**
   * Dynamic Mid-Day Re-Routing Engine:
   * Inserts an urgent new delivery order into an active route without disrupting already-completed stops.
   */
  async dynamicInsertOrder(
    currentPlan: OptimizedRoutePlan,
    currentDriverLocation: [number, number],
    completedStopIds: string[],
    newOrder: DeliveryOrder
  ): Promise<OptimizedRoutePlan> {
    const completedStops = currentPlan.orderedStops.filter(s => completedStopIds.includes(s.id));
    const pendingStops = currentPlan.orderedStops.filter(s => !completedStopIds.includes(s.id));

    // Remaining stops including the new urgent order
    const remainingToOptimize = [...pendingStops, newOrder];

    // Build virtual hub at driver's current live GPS coordinate
    const driverOriginHub: WarehouseHub = {
      id: 'driver_live_pos',
      name: `Agent Live Location (${currentPlan.driverName})`,
      address: 'Live GPS Telemetry Coordinate',
      latitude: currentDriverLocation[0],
      longitude: currentDriverLocation[1],
      eLoc: 'LIVE01',
      city: currentPlan.hub.city,
    };

    // Re-optimize remaining leg
    const reoptimizedRemaining = await this.optimizeRoute(driverOriginHub, remainingToOptimize, {
      driverId: currentPlan.driverId,
      driverName: currentPlan.driverName,
      driverPhone: currentPlan.driverPhone,
    });

    // Merge completed history with newly sequenced pending stops
    const finalOrderedStops: DeliveryOrder[] = [
      ...completedStops,
      ...reoptimizedRemaining.orderedStops.map((stop, idx) => ({
        ...stop,
        sequenceIndex: completedStops.length + idx + 1,
      })),
    ];

    // Combine coordinates for overall updated polyline
    const combinedCoordinates: [number, number][] = [
      [currentPlan.hub.latitude, currentPlan.hub.longitude],
      ...finalOrderedStops.map(s => [s.latitude, s.longitude] as [number, number]),
      [currentPlan.hub.latitude, currentPlan.hub.longitude],
    ];

    const updatedDirections = await this.mappls.getOptimizedDirections(combinedCoordinates);

    return {
      ...currentPlan,
      id: `reroute_${Date.now()}`,
      orderedStops: finalOrderedStops,
      routePolyline: updatedDirections.polyline,
      metrics: reoptimizedRemaining.metrics,
      optimizedAt: new Date().toISOString(),
    };
  }

  /**
   * Computes Tour Metrics (distance, time, fuel, cost, SLA)
   */
  private computeTourMetrics(
    tourIndices: number[],
    distanceMatrix: number[][],
    durationMatrix: number[][],
    stops: DeliveryOrder[]
  ): RouteMetrics {
    let totalDistanceMeters = 0;
    let totalDurationSeconds = 0;

    for (let i = 0; i < tourIndices.length - 1; i++) {
      const from = tourIndices[i];
      const to = tourIndices[i + 1];
      totalDistanceMeters += distanceMatrix[from][to];
      totalDurationSeconds += durationMatrix[from][to];
    }

    // Add 8 minutes per delivery stop for customer handover, OTP verification, elevator transit
    const stopDwellTimeSeconds = stops.length * 8 * 60;
    totalDurationSeconds += stopDwellTimeSeconds;

    const totalDistanceKm = Number((totalDistanceMeters / 1000).toFixed(2));
    const totalDurationMinutes = Math.round(totalDurationSeconds / 60);

    // Fuel calculation: Average delivery two-wheeler/van consumes ~1 Liter per 12 km in stop-and-go city traffic
    const estimatedFuelLiters = Number((totalDistanceKm / 12).toFixed(2));
    const estimatedFuelCostInr = Math.round(estimatedFuelLiters * 102); // ~₹102 / Liter petrol
    const co2EmissionsKg = Number((estimatedFuelLiters * 2.31).toFixed(2));

    const highRiskOrdersCount = stops.filter(
      s => s.riskAnalysis?.riskCategory === 'HIGH' || s.riskAnalysis?.riskCategory === 'CRITICAL'
    ).length;

    // SLA estimation: High risk stops have 35% probability of 15 min delay
    const projectedDelayMinutes = highRiskOrdersCount * 15 * 0.35;
    const onTimeSlaPercentage = Math.max(60, Math.min(99, Math.round(98 - (projectedDelayMinutes / 2))));

    return {
      totalDistanceKm,
      totalDurationMinutes,
      estimatedFuelLiters,
      estimatedFuelCostInr,
      co2EmissionsKg,
      onTimeSlaPercentage,
      highRiskOrdersCount,
      totalStops: stops.length,
    };
  }

  /**
   * Calculates Delta & Percentages between Baseline & Optimized metrics
   */
  private calculateComparison(baseline: RouteMetrics, optimized: RouteMetrics): RouteComparison {
    const distSavingsKm = Number((baseline.totalDistanceKm - optimized.totalDistanceKm).toFixed(2));
    const distSavingsPct = baseline.totalDistanceKm > 0 
      ? Number(((distSavingsKm / baseline.totalDistanceKm) * 100).toFixed(1)) 
      : 0;

    const durSavingsMins = baseline.totalDurationMinutes - optimized.totalDurationMinutes;
    const durSavingsPct = baseline.totalDurationMinutes > 0
      ? Number(((durSavingsMins / baseline.totalDurationMinutes) * 100).toFixed(1))
      : 0;

    const fuelSavedLiters = Number((baseline.estimatedFuelLiters - optimized.estimatedFuelLiters).toFixed(2));
    const fuelCostSaved = baseline.estimatedFuelCostInr - optimized.estimatedFuelCostInr;
    const co2SavedKg = Number((baseline.co2EmissionsKg - optimized.co2EmissionsKg).toFixed(2));

    return {
      baseline,
      optimized,
      savings: {
        distanceKm: Math.max(0, distSavingsKm),
        distancePercentage: Math.max(0, distSavingsPct),
        durationMinutes: Math.max(0, durSavingsMins),
        durationPercentage: Math.max(0, durSavingsPct),
        fuelLiters: Math.max(0, fuelSavedLiters),
        fuelCostInr: Math.max(0, fuelCostSaved),
        co2Kg: Math.max(0, co2SavedKg),
      },
    };
  }
}

export const routeOptimizer = new RouteOptimizer();
