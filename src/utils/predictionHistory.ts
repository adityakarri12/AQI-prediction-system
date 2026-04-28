export type PredictionMode = 'manual' | 'location';

export type PollutantSnapshot = {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
};

export type PredictionHistoryEntry = {
  id: string;
  mode: PredictionMode;
  country: string;
  state: string;
  city: string;
  predictedAQI: number;
  stageLabel: string;
  timestamp: string;
  pollutants: PollutantSnapshot;
};

const STORAGE_KEY = 'aqi_prediction_history_v1';
const MAX_HISTORY_ITEMS = 200;

const isBrowser = () => typeof window !== 'undefined' && !!window.localStorage;

export const getPredictionHistory = (): PredictionHistoryEntry[] => {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as PredictionHistoryEntry[];
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item) => item && typeof item.predictedAQI === 'number');
  } catch {
    return [];
  }
};

export const savePredictionHistoryEntry = (entry: Omit<PredictionHistoryEntry, 'id' | 'timestamp'>) => {
  if (!isBrowser()) return;

  const current = getPredictionHistory();
  const withMeta: PredictionHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  };

  const next = [withMeta, ...current].slice(0, MAX_HISTORY_ITEMS);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
};

export const clearPredictionHistory = () => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(STORAGE_KEY);
};
