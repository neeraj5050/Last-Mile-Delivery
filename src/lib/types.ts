export type MatchLevel = 
  | 'ROOFTOP' 
  | 'HOUSE_NUMBER' 
  | 'BUILDING' 
  | 'POI' 
  | 'STREET' 
  | 'SUB_LOCALITY' 
  | 'LOCALITY' 
  | 'CITY' 
  | 'UNKNOWN';

export type RiskCategory = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type OrderStatus = 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED' | 'RE_ROUTED';

export type PackagePriority = 'NORMAL' | 'HIGH' | 'URGENT_MEDICINE' | 'VIP';

export interface RemediationAction {
  type: 'WHATSAPP_PIN_PROMPT' | 'DISPATCHER_CALL_REQUIRED' | 'ADD_LANDMARK' | 'SAFE_AUTODISPATCH' | 'MANUAL_OVERRIDE';
  label: string;
  description: string;
  triggered: boolean;
  statusText?: string;
}

export interface AddressRiskAnalysis {
  riskScore: number; // 0 (Zero risk / perfect rooftop) to 100 (Extremely high failure risk)
  riskCategory: RiskCategory;
  matchLevel: MatchLevel;
  confidenceScore: number; // 0 - 1
  eLoc?: string; // Mappls 6-character digital pin
  issues: string[];
  positiveFactors: string[];
  remediation: RemediationAction;
  addressCompletenessScore: number; // 0 - 100
}

export interface DeliveryOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  rawAddress: string;
  city: string;
  pincode: string;
  latitude: number;
  longitude: number;
  timeWindow?: {
    start: string; // e.g. "09:00"
    end: string;   // e.g. "12:00"
  };
  packageWeightKg: number;
  priority: PackagePriority;
  status: OrderStatus;
  riskAnalysis: AddressRiskAnalysis;
  assignedDriverId?: string;
  deliveredAt?: string;
  failedReason?: string;
  sequenceIndex?: number;
}

export interface WarehouseHub {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  eLoc: string;
  city: string;
}

export interface RouteMetrics {
  totalDistanceKm: number;
  totalDurationMinutes: number;
  estimatedFuelLiters: number;
  estimatedFuelCostInr: number; // calculated at ~₹102 / Liter
  co2EmissionsKg: number;       // 2.31 kg CO2 per liter petrol/diesel
  onTimeSlaPercentage: number;
  highRiskOrdersCount: number;
  totalStops: number;
}

export interface RouteComparison {
  baseline: RouteMetrics;
  optimized: RouteMetrics;
  savings: {
    distanceKm: number;
    distancePercentage: number;
    durationMinutes: number;
    durationPercentage: number;
    fuelLiters: number;
    fuelCostInr: number;
    co2Kg: number;
  };
}

export interface OptimizedRoutePlan {
  id: string;
  hub: WarehouseHub;
  driverId: string;
  driverName: string;
  driverPhone: string;
  orderedStops: DeliveryOrder[];
  routePolyline: [number, number][]; // Array of [lat, lng] coordinates for map rendering
  metrics: RouteMetrics;
  comparison: RouteComparison;
  optimizedAt: string;
  algorithmUsed: '2-OPT_TSP_EUCLIDEAN_MATRIX' | 'MAPPLS_DISTANCE_MATRIX_2OPT';
}

export interface DriverLiveState {
  driverId: string;
  driverName: string;
  currentLocation: [number, number]; // [lat, lng]
  heading: number;
  speedKmh: number;
  currentStopIndex: number;
  currentOrderId?: string;
  status: 'IDLE' | 'EN_ROUTE' | 'AT_STOP' | 'COMPLETED';
  batteryLevel: number;
  completedStopsCount: number;
  remainingStopsCount: number;
}
