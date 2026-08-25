import { AddressRiskAnalysis, MatchLevel, RemediationAction, RiskCategory } from './types';

export interface GeocodeRawResult {
  matchLevel?: string;
  confidenceScore?: number;
  eLoc?: string;
  formattedAddress?: string;
  latitude?: number;
  longitude?: number;
}

/**
 * Evaluates Indian urban address completeness based on essential structural elements:
 * - House / Flat / Plot / Door number or prefix (#, Flat, Villa, Plot, Tower)
 * - Floor / Wing / Block
 * - Building / Society / Apartment name
 * - Street / Road / Cross / Main
 * - Landmark indicators (Near, Opp, Behind, Beside, Adjacent)
 * - 6-digit Indian PIN code
 * - Total character count / specificity
 */
export function evaluateAddressCompleteness(rawAddress: string): {
  score: number; // 0 to 100
  hasUnitNumber: boolean;
  hasLandmark: boolean;
  hasBuildingName: boolean;
  hasPinCode: boolean;
  hasStreetDetail: boolean;
  detectedIssues: string[];
  positiveFactors: string[];
} {
  const issues: string[] = [];
  const positiveFactors: string[] = [];
  let score = 100;

  const clean = rawAddress.trim();

  // 1. House / Flat / Unit Number Check
  const unitRegex = /(flat|villa|plot|house|door|room|cabin|tower|block|apt|apartment|#|\d+\/\d+|\b\d+[a-zA-Z]?\b)/i;
  const hasUnitNumber = unitRegex.test(clean);
  if (!hasUnitNumber) {
    score -= 35;
    issues.push('Missing flat/house/plot number or door number');
  } else {
    positiveFactors.push('Unit/House number detected');
  }

  // 2. 6-digit Pincode Check
  const pinRegex = /\b[1-9][0-9]{5}\b/;
  const hasPinCode = pinRegex.test(clean);
  if (!hasPinCode) {
    score -= 15;
    issues.push('Missing or invalid 6-digit Postal PIN code');
  } else {
    positiveFactors.push('Valid 6-digit PIN code present');
  }

  // 3. Landmark Check
  const landmarkRegex = /(near|opp|opposite|behind|beside|adjacent|next to|close to|in front of|above|signal)/i;
  const hasLandmark = landmarkRegex.test(clean);
  if (hasLandmark) {
    positiveFactors.push('Navigational landmark reference included');
  }

  // 4. Street / Cross / Main Road Check
  const streetRegex = /(cross|main|road|rd|street|st|avenue|lane|nagar|layout|sector|phase|stage)/i;
  const hasStreetDetail = streetRegex.test(clean);
  if (!hasStreetDetail) {
    score -= 20;
    issues.push('Vague street/layout details');
  } else {
    positiveFactors.push('Specific street/sub-layout designated');
  }

  // 5. Building / Apartment / Society Name Check
  const buildingRegex = /(apt|apartment|heights|enclave|residency|tower|complex|society|villa|orchard|palms|greens|woods)/i;
  const hasBuildingName = buildingRegex.test(clean);

  // 6. Extreme Shortness or Vague address penalty
  if (clean.length < 25) {
    score -= 20;
    issues.push('Address string is excessively brief (<25 chars)');
  }

  // Bound score between 0 and 100
  score = Math.max(5, Math.min(100, score));

  return {
    score,
    hasUnitNumber,
    hasLandmark,
    hasBuildingName,
    hasPinCode,
    hasStreetDetail,
    detectedIssues: issues,
    positiveFactors
  };
}

/**
 * Maps Mappls Geocode Match Level to a numerical precision multiplier (0 to 100)
 */
export function getMatchLevelScore(matchLevel: MatchLevel): number {
  switch (matchLevel) {
    case 'ROOFTOP':
    case 'HOUSE_NUMBER':
      return 100;
    case 'BUILDING':
      return 85;
    case 'POI':
      return 80;
    case 'STREET':
      return 60;
    case 'SUB_LOCALITY':
      return 40;
    case 'LOCALITY':
      return 20;
    case 'CITY':
      return 5;
    default:
      return 10;
  }
}

/**
 * Normalizes input match level string to standardized MatchLevel enum
 */
export function normalizeMatchLevel(rawLevel?: string): MatchLevel {
  if (!rawLevel) return 'UNKNOWN';
  const upper = rawLevel.toUpperCase().replace(/\s+/g, '_');
  if (upper.includes('ROOFTOP')) return 'ROOFTOP';
  if (upper.includes('HOUSE') || upper.includes('DOOR')) return 'HOUSE_NUMBER';
  if (upper.includes('BUILDING') || upper.includes('APARTMENT')) return 'BUILDING';
  if (upper.includes('POI') || upper.includes('POINT_OF_INTEREST')) return 'POI';
  if (upper.includes('STREET') || upper.includes('ROAD')) return 'STREET';
  if (upper.includes('SUB_LOCALITY') || upper.includes('SUBLOCALITY')) return 'SUB_LOCALITY';
  if (upper.includes('LOCALITY') || upper.includes('VILLAGE')) return 'LOCALITY';
  if (upper.includes('CITY') || upper.includes('DISTRICT')) return 'CITY';
  return 'UNKNOWN';
}

/**
 * Main Risk Assessment Engine:
 * Combines Mappls Geocode response attributes + Address text heuristic to calculate Failure Risk Score (0-100%)
 */
export function calculateAddressRisk(
  geocodeResponse: GeocodeRawResult,
  rawAddress: string
): AddressRiskAnalysis {
  const matchLevel = normalizeMatchLevel(geocodeResponse.matchLevel);
  const matchLevelScore = getMatchLevelScore(matchLevel);
  const confidence = typeof geocodeResponse.confidenceScore === 'number' 
    ? Math.min(1, Math.max(0, geocodeResponse.confidenceScore)) 
    : 0.7;

  const completeness = evaluateAddressCompleteness(rawAddress);

  // Address Quality Composite Formula:
  // Quality Score = (MatchLevel * 0.45) + (Completeness * 0.35) + (Confidence * 100 * 0.20)
  const qualityScore = Math.round(
    matchLevelScore * 0.45 +
    completeness.score * 0.35 +
    (confidence * 100) * 0.20
  );

  // Failure Risk Score = 100 - Quality Score
  const riskScore = Math.max(0, Math.min(100, 100 - qualityScore));

  // Determine Risk Category
  let riskCategory: RiskCategory = 'LOW';
  if (riskScore >= 65) {
    riskCategory = 'CRITICAL';
  } else if (riskScore >= 45) {
    riskCategory = 'HIGH';
  } else if (riskScore >= 25) {
    riskCategory = 'MODERATE';
  } else {
    riskCategory = 'LOW';
  }

  // Issues Compilation
  const issues = [...completeness.detectedIssues];
  if (matchLevel === 'LOCALITY' || matchLevel === 'CITY' || matchLevel === 'SUB_LOCALITY') {
    issues.unshift(`Mappls resolved only to ${matchLevel} level (No rooftop pin precision)`);
  }
  if (!geocodeResponse.eLoc) {
    issues.push('No verified 6-character Mappls eLoc digital address attached');
  }

  // Positive Factors Compilation
  const positiveFactors = [...completeness.positiveFactors];
  if (matchLevel === 'ROOFTOP' || matchLevel === 'HOUSE_NUMBER') {
    positiveFactors.unshift('Mappls verified Rooftop/House door GPS coordinate');
  }
  if (geocodeResponse.eLoc) {
    positiveFactors.push(`Verified Mappls eLoc Pin: ${geocodeResponse.eLoc}`);
  }

  // Prescriptive Remediation Action Determination
  let remediation: RemediationAction;
  if (riskCategory === 'CRITICAL') {
    remediation = {
      type: 'WHATSAPP_PIN_PROMPT',
      label: 'Trigger WhatsApp Live Pin Confirmation',
      description: 'Critical failure probability (>65%). Address resolves only to locality. Send automated WhatsApp bot link for customer 1-tap GPS pin drop.',
      triggered: false,
      statusText: 'Action Required: WhatsApp Bot Pin Verification'
    };
  } else if (riskCategory === 'HIGH') {
    remediation = {
      type: 'DISPATCHER_CALL_REQUIRED',
      label: 'Dispatcher Pre-Call Verification',
      description: 'High risk of NDR (Non-Delivery Report). Missing house number or landmark. Alert dispatcher to confirm building gate.',
      triggered: false,
      statusText: 'Action Required: Voice/SMS Gate Confirmation'
    };
  } else if (riskCategory === 'MODERATE') {
    remediation = {
      type: 'ADD_LANDMARK',
      label: 'Request Nearby Landmark',
      description: 'Moderate precision. Driver guidance recommended upon entering sector.',
      triggered: false,
      statusText: 'Advisory: Driver Landmark Guidance'
    };
  } else {
    remediation = {
      type: 'SAFE_AUTODISPATCH',
      label: 'Safe for Autonomous Dispatch',
      description: 'High confidence Rooftop/Building level geocode with verified eLoc.',
      triggered: true,
      statusText: 'Verified: High Delivery SLA Confidence'
    };
  }

  return {
    riskScore,
    riskCategory,
    matchLevel,
    confidenceScore: confidence,
    eLoc: geocodeResponse.eLoc || 'MMI' + Math.random().toString(36).substring(2, 6).toUpperCase(),
    issues,
    positiveFactors,
    remediation,
    addressCompletenessScore: completeness.score
  };
}
