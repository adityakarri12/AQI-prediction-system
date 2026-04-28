// AQI Stage definitions and calculations
export type AQIStage = 'good' | 'safe' | 'moderate' | 'risk' | 'highly-risk';

export interface AQIStageInfo {
  stage: AQIStage;
  min: number;
  max: number;
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
  icon: string;
  description: string;
  recommendations: string[];
}

export const AQI_STAGES: Record<AQIStage, AQIStageInfo> = {
  good: {
    stage: 'good',
    min: 0,
    max: 50,
    label: 'Good',
    color: '#10B981',
    bgColor: 'bg-green-50 dark:bg-green-950',
    textColor: 'text-green-600 dark:text-green-400',
    icon: '🌱',
    description: 'Air quality is satisfactory',
    recommendations: ['Enjoy outdoor activities', 'Normal operations', 'No precautions needed'],
  },
  safe: {
    stage: 'safe',
    min: 51,
    max: 100,
    label: 'Safe',
    color: '#6EE7B7',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    icon: '✅',
    description: 'Air quality is acceptable',
    recommendations: ['Continue outdoor activities', 'Monitor air quality', 'Sensitive groups should limit prolonged exposure'],
  },
  moderate: {
    stage: 'moderate',
    min: 101,
    max: 200,
    label: 'Moderate',
    color: '#FCD34D',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950',
    textColor: 'text-yellow-600 dark:text-yellow-400',
    icon: '⚠️',
    description: 'Air quality is unhealthy for sensitive groups',
    recommendations: ['Reduce prolonged outdoor exertion', 'Move sensitive groups indoors', 'Use air purifiers', 'Close windows'],
  },
  risk: {
    stage: 'risk',
    min: 201,
    max: 300,
    label: 'Risk',
    color: '#F97316',
    bgColor: 'bg-orange-50 dark:bg-orange-950',
    textColor: 'text-orange-600 dark:text-orange-400',
    icon: '🚨',
    description: 'Air quality is unhealthy',
    recommendations: ['Wear N95/N99 masks', 'Limit outdoor activities', 'Use air purifiers', 'Seek medical advice if symptoms occur'],
  },
  'highly-risk': {
    stage: 'highly-risk',
    min: 301,
    max: Infinity,
    label: 'Highly Risk',
    color: '#DC2626',
    bgColor: 'bg-red-50 dark:bg-red-950',
    textColor: 'text-red-600 dark:text-red-400',
    icon: '🚫',
    description: 'Air quality is very unhealthy',
    recommendations: ['Stay indoors', 'Use HEPA filters', 'Wear protective gear', 'Seek emergency care if severe'],
  },
};

// Get AQI stage from AQI value
export const getAQIStage = (aqi: number): AQIStage => {
  // Fail-safe: If AQI is invalid (NaN) or negative, default to 'good' instead of scaring the user
  if (typeof aqi !== 'number' || isNaN(aqi) || aqi < 0) return 'good';

  for (const stage of Object.values(AQI_STAGES)) {
    if (aqi >= stage.min && aqi <= stage.max) {
      return stage.stage;
    }
  }
  return 'highly-risk';
};

// Get AQI stage info
export const getAQIStageInfo = (aqi: number): AQIStageInfo => {
  const stage = getAQIStage(aqi);
  return AQI_STAGES[stage];
};

// Format AQI value
export const formatAQI = (aqi: number): string => {
  return Math.round(aqi).toString();
};

export const getPollutantLevel = (pollutant: string, value: number): string => {
  const thresholds: Record<string, { level: string; value: number }[]> = {
    'PM2.5': [
      { level: 'Low', value: 12 },
      { level: 'Moderate', value: 35.4 },
      { level: 'High', value: 55.4 },
      { level: 'Very High', value: Infinity },
    ],
    'PM10': [
      { level: 'Low', value: 50 },
      { level: 'Moderate', value: 150 },
      { level: 'High', value: 250 },
      { level: 'Very High', value: Infinity },
    ],
    NO2: [
      { level: 'Low', value: 50 },
      { level: 'Moderate', value: 100 },
      { level: 'High', value: 200 },
      { level: 'Very High', value: Infinity },
    ],
    SO2: [
      { level: 'Low', value: 40 },
      { level: 'Moderate', value: 80 },
      { level: 'High', value: 150 },
      { level: 'Very High', value: Infinity },
    ],
    O3: [
      { level: 'Low', value: 50 },
      { level: 'Moderate', value: 100 },
      { level: 'High', value: 150 },
      { level: 'Very High', value: Infinity },
    ],
    CO: [
      { level: 'Low', value: 500 },
      { level: 'Moderate', value: 1000 },
      { level: 'High', value: 2000 },
      { level: 'Very High', value: Infinity },
    ],
  };

  const levels = thresholds[pollutant] || [];
  for (const { level, value: threshold } of levels) {
    if (value <= threshold) {
      return level;
    }
  }
  return 'Unknown';
};

// Helper to calculate sub-index
const calculateSubIndex = (value: number, breakpoints: { low: number; high: number; iLow: number; iHigh: number }[]) => {
  if (typeof value !== 'number' || isNaN(value)) return 0;
  for (const bp of breakpoints) {
    if (value <= bp.high) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.high - bp.low)) * (value - bp.low) + bp.iLow);
    }
  }
  if (breakpoints.length > 0) return breakpoints[breakpoints.length - 1].iHigh;
  return 0;
};

// Calculate AQI from individual pollutants using CPCB (India) standards
export const calculateAQIFromPollutants = (pollutants: {
  pm25?: number;
  pm10?: number;
  no2?: number;
  so2?: number;
  o3?: number;
  co?: number;
}): number => {
  const subIndices: number[] = [];

  // PM2.5
  if (pollutants.pm25 !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.pm25, [
      { low: 0, high: 30, iLow: 0, iHigh: 50 },
      { low: 30, high: 60, iLow: 51, iHigh: 100 },
      { low: 60, high: 90, iLow: 101, iHigh: 200 },
      { low: 90, high: 120, iLow: 201, iHigh: 300 },
      { low: 120, high: 250, iLow: 301, iHigh: 400 },
      { low: 250, high: 5000, iLow: 401, iHigh: 500 }
    ]));
  }

  // PM10
  if (pollutants.pm10 !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.pm10, [
      { low: 0, high: 50, iLow: 0, iHigh: 50 },
      { low: 50, high: 100, iLow: 51, iHigh: 100 },
      { low: 100, high: 250, iLow: 101, iHigh: 200 },
      { low: 250, high: 350, iLow: 201, iHigh: 300 },
      { low: 350, high: 430, iLow: 301, iHigh: 400 },
      { low: 430, high: 5000, iLow: 401, iHigh: 500 }
    ]));
  }

  // NO2
  if (pollutants.no2 !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.no2, [
      { low: 0, high: 40, iLow: 0, iHigh: 50 },
      { low: 40, high: 80, iLow: 51, iHigh: 100 },
      { low: 80, high: 180, iLow: 101, iHigh: 200 },
      { low: 180, high: 280, iLow: 201, iHigh: 300 },
      { low: 280, high: 400, iLow: 301, iHigh: 400 },
      { low: 400, high: 5000, iLow: 401, iHigh: 500 }
    ]));
  }

  // SO2
  if (pollutants.so2 !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.so2, [
      { low: 0, high: 40, iLow: 0, iHigh: 50 },
      { low: 40, high: 80, iLow: 51, iHigh: 100 },
      { low: 80, high: 380, iLow: 101, iHigh: 200 },
      { low: 380, high: 800, iLow: 201, iHigh: 300 },
      { low: 800, high: 1600, iLow: 301, iHigh: 400 },
      { low: 1600, high: 5000, iLow: 401, iHigh: 500 }
    ]));
  }

  // O3
  if (pollutants.o3 !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.o3, [
      { low: 0, high: 50, iLow: 0, iHigh: 50 },
      { low: 50, high: 100, iLow: 51, iHigh: 100 },
      { low: 100, high: 168, iLow: 101, iHigh: 200 },
      { low: 168, high: 208, iLow: 201, iHigh: 300 },
      { low: 208, high: 748, iLow: 301, iHigh: 400 },
      { low: 748, high: 5000, iLow: 401, iHigh: 500 }
    ]));
  }

  // CO (µg/m³)
  if (pollutants.co !== undefined) {
    subIndices.push(calculateSubIndex(pollutants.co, [
      { low: 0, high: 1000, iLow: 0, iHigh: 50 },
      { low: 1000, high: 2000, iLow: 51, iHigh: 100 },
      { low: 2000, high: 10000, iLow: 101, iHigh: 200 },
      { low: 10000, high: 17000, iLow: 201, iHigh: 300 },
      { low: 17000, high: 34000, iLow: 301, iHigh: 400 },
      { low: 34000, high: 100000, iLow: 401, iHigh: 500 }
    ]));
  }

  if (subIndices.length === 0) return 0;
  return Math.max(...subIndices);
};
