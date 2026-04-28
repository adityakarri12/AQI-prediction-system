import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AQIGauge } from '../AQIGauge';
import { PollutantChart } from '../PollutantChart';
import { LoadingAnimation } from '../LoadingAnimation';
import { LottieIcon } from '../LottieIcon';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { useGeolocation } from '../../utils/hooks';
import { getAQIStageInfo, AQI_STAGES, calculateAQIFromPollutants } from '../../utils/aqiUtils';
import Swal from 'sweetalert2';
import { HiChevronDown } from 'react-icons/hi';
import { AnimatedBackground } from '../AnimatedBackground';
import { getApiUrl } from '../../utils/apiBase';

type PollutantData = {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
};

type PollutantItem = {
  name: string;
  value: number;
  unit: string;
  color: string;
};

type WhatIfInputs = {
  vehicleUsage: number;
  industrialActivity: number;
  burningWaste: number;
  constructionActivity: number;
  deforestation: number;
};

type AnalysisResult = {
  title: string;
  level: string;
  message: string;
  actionPoints: string[];
  estimatedAQI: number;
  currentStage: string;
  predictedStage: string;
  animationFile: string;
  colorClasses: string;
};

type InsightItem = {
  label: string;
  value: number;
  emoji: string;
  color: string;
};

type ProtectionProduct = {
  name: string;
  emoji: string;
  website: string;
  link: string;
};

const STAGE_ANIMATIONS = [
  'save environment.json',
  'Thumbs Up.json',
  'Alert.json',
  'Alert high.json',
  'Incorrect.json',
  'Incorrect.json',
];

export const LiveAQI: React.FC = () => {
  const { coordinates, locationData, loading } = useGeolocation();
  const [aqi, setAqi] = useState(0);
  const [pollutantData, setPollutantData] = useState<PollutantData>({
    pm25: 0, pm10: 0, no2: 0, so2: 0, o3: 0, co: 0
  });
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [loading_, setLoading_] = useState(false);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [selectedPollutant, setSelectedPollutant] = useState<PollutantItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<string | null>(null);
  const [whatIfInputs, setWhatIfInputs] = useState<WhatIfInputs>({
    vehicleUsage: 30,
    industrialActivity: 25,
    burningWaste: 20,
    constructionActivity: 20,
    deforestation: 15,
  });
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showAnalysisPopup, setShowAnalysisPopup] = useState(false);

  const stageInfo = useMemo(() => getAQIStageInfo(aqi), [aqi]);
  const currentStageIndex = useMemo(
    () => Object.values(AQI_STAGES).findIndex((s) => s.label === stageInfo.label),
    [stageInfo.label]
  );

  const fetchLiveData = useCallback(async () => {
    if (!coordinates) return;

    setLoading_(true);
    setError(null);

    try {
      const response = await fetch(getApiUrl(`/live-aqi?lat=${coordinates.lat}&lon=${coordinates.lon}`));
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server error: ${response.status}`);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (!data.components) {
        throw new Error('No air quality data available');
      }

      const comps = data.components as Record<string, number>;

      const normalizedData: PollutantData = {
        pm25: comps.pm25 || comps.pm2_5 || 0,
        pm10: comps.pm10 || 0,
        no2: comps.no2 || 0,
        so2: comps.so2 || 0,
        o3: comps.o3 || 0,
        co: comps.co || 0,
      };

      setPollutantData(normalizedData);

      const calculatedAQI = calculateAQIFromPollutants(normalizedData);
      setAqi(typeof data.aqi_index === 'number' ? data.aqi_index : calculatedAQI);
      if (data.data_source) setDataSource(data.data_source);
    } catch (err: unknown) {
      console.error('Failed to fetch live AQI', err);
      const message = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(message);
    } finally {
      setLoading_(false);
    }
  }, [coordinates]);

  useEffect(() => {
    void fetchLiveData();
  }, [fetchLiveData]);

  useEffect(() => {
    if (aqi >= 201 && !loading_) {
      Swal.fire({
        title: '⚠️ Dangerous AQI Level!',
        html: `<div class="text-left">
          <p class="text-lg font-semibold mb-2">${stageInfo.label.toUpperCase()}</p>
          <p class="text-sm mb-3">AQI: <strong>${aqi}</strong></p>
          <p class="text-sm">⏰ Avoid outdoor activities</p>
          <p class="text-sm">🏠 Stay indoors if possible</p>
          <p class="text-sm">😷 Wear N95 masks if going out</p>
        </div>`,
        icon: 'warning',
        confirmButtonColor: '#DC2626',
        background: '#1E293B',
        color: '#fff',
      });
    }
  }, [aqi, stageInfo, loading_]);

  const pollutantList = useMemo<PollutantItem[]>(() => [
    { name: 'PM2.5', value: pollutantData.pm25 || 0, unit: 'μg/m³', color: '#EF4444' },
    { name: 'PM10', value: pollutantData.pm10 || 0, unit: 'μg/m³', color: '#F97316' },
    { name: 'NO2', value: pollutantData.no2 || 0, unit: 'μg/m³', color: '#F59E0B' },
    { name: 'SO2', value: pollutantData.so2 || 0, unit: 'μg/m³', color: '#FBBF24' },
    { name: 'O3', value: pollutantData.o3 || 0, unit: 'μg/m³', color: '#10B981' },
    { name: 'CO', value: pollutantData.co || 0, unit: 'μg/m³', color: '#06B6D4' },
  ], [pollutantData]);

  const dominantPollutant = useMemo(
    () => pollutantList.reduce((max, current) => (current.value > max.value ? current : max), pollutantList[0]),
    [pollutantList]
  );

  const compositionData = useMemo(() => {
    const total = pollutantList.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) {
      return pollutantList.map((item) => ({ ...item, value: 0 }));
    }
    return pollutantList.map((item) => ({
      name: item.name,
      value: Number(((item.value / total) * 100).toFixed(1)),
      color: item.color,
    }));
  }, [pollutantList]);

  const sourceBreakdown = useMemo<InsightItem[]>(() => {
    const sourceScores = {
      Traffic: pollutantData.no2 * 1.15 + pollutantData.co * 0.95 + pollutantData.pm25 * 0.45,
      Industry: pollutantData.so2 * 1.25 + pollutantData.pm10 * 0.85 + pollutantData.no2 * 0.4,
      Construction: pollutantData.pm10 * 1.35 + pollutantData.pm25 * 0.7,
      Domestic: pollutantData.co * 0.8 + pollutantData.o3 * 0.75 + pollutantData.pm25 * 0.35,
    };

    const total = Object.values(sourceScores).reduce((sum, value) => sum + value, 0);
    if (total === 0) {
      return [
        { label: 'Traffic', value: 0, emoji: '🚗', color: 'from-sky-500 to-blue-600' },
        { label: 'Industry', value: 0, emoji: '🏭', color: 'from-violet-500 to-purple-700' },
        { label: 'Construction', value: 0, emoji: '🏗️', color: 'from-amber-500 to-orange-600' },
        { label: 'Domestic', value: 0, emoji: '🏠', color: 'from-emerald-500 to-green-600' },
      ];
    }

    return [
      { label: 'Traffic', value: Number(((sourceScores.Traffic / total) * 100).toFixed(1)), emoji: '🚗', color: 'from-sky-500 to-blue-600' },
      { label: 'Industry', value: Number(((sourceScores.Industry / total) * 100).toFixed(1)), emoji: '🏭', color: 'from-violet-500 to-purple-700' },
      { label: 'Construction', value: Number(((sourceScores.Construction / total) * 100).toFixed(1)), emoji: '🏗️', color: 'from-amber-500 to-orange-600' },
      { label: 'Domestic', value: Number(((sourceScores.Domestic / total) * 100).toFixed(1)), emoji: '🏠', color: 'from-emerald-500 to-green-600' },
    ];
  }, [pollutantData]);

  const aiContributions = useMemo<InsightItem[]>(() => {
    const stageFactor = Math.min(1.9, Math.max(0.9, aqi / 130));
    const normalized = [
      { label: 'PM2.5', base: pollutantData.pm25 / 120, emoji: '🌫️', color: 'from-rose-500 to-red-600' },
      { label: 'PM10', base: pollutantData.pm10 / 180, emoji: '💨', color: 'from-orange-500 to-amber-600' },
      { label: 'NO2', base: pollutantData.no2 / 120, emoji: '🚦', color: 'from-yellow-500 to-orange-500' },
      { label: 'SO2', base: pollutantData.so2 / 120, emoji: '🏭', color: 'from-fuchsia-500 to-purple-600' },
      { label: 'O3', base: pollutantData.o3 / 120, emoji: '☀️', color: 'from-cyan-500 to-sky-600' },
      { label: 'CO', base: pollutantData.co / 10, emoji: '🔥', color: 'from-slate-500 to-slate-700' },
    ];

    const scored = normalized.map((item) => ({ ...item, score: Math.max(0.001, item.base * stageFactor) }));
    const totalScore = scored.reduce((sum, item) => sum + item.score, 0);

    return scored
      .map((item) => ({
        label: item.label,
        value: Number(((item.score / totalScore) * 100).toFixed(1)),
        emoji: item.emoji,
        color: item.color,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [aqi, pollutantData]);

  const protectionProducts = useMemo<ProtectionProduct[]>(() => {
    const label = stageInfo.label.toLowerCase().trim();

    if (label === 'moderate') {
      return [
        { name: 'Air Purifier', emoji: '🌬️', website: 'Amazon', link: 'https://amzn.in/d/019lb8br' },
        { name: 'Air Mask', emoji: '😷', website: 'Amazon', link: 'https://amzn.in/d/01qnt6yV' },
      ];
    }

    if (label === 'risk') {
      return [
        { name: 'N95 / N99 Mask', emoji: '😷', website: 'Amazon', link: 'https://amzn.in/d/0cEmernB' },
        { name: 'Air Purifier', emoji: '🌬️', website: 'Flipkart', link: 'https://dl.flipkart.com/s/P7CGZsuuuN' },
      ];
    }

    if (label === 'highly risk' || label === 'highly-risk') {
      return [
        { name: 'HEPA Filter', emoji: '🧪', website: 'Amazon', link: 'https://amzn.in/d/07WeyCdi' },
        { name: 'Protective Gear Kit', emoji: '🛡️', website: 'Flipkart', link: 'https://dl.flipkart.com/dl/control-d-pediatric-child-mask-kit-air-tube-medicine-chamber-nebulizer/p/itmf82c2c9e830d5?pid=NEBFJGN24JSCJHNG&lid=LSTNEBFJGN24JSCJHNGVUTQQH&marketplace=FLIPKART&q=air+pollution+protection+kit&store=search.flipkart.com&srno=s_1_1&otracker=search&otracker1=search&fm=Search&iid=en_yanvsAbue508zNPlEilBlZV5EMNvQFcIRZWkss1Yk_nxzQGkmiLSbSOb4hS5IHCSr-w6eX2n_2LlNdqJ9DhL3PUFjCTyOHoHZs-Z5_PS_w0=&ppt=sp&ppn=sp&ssid=ko26ielrcg0000001772346018025&qH=3cacb5a0f44b9572&ov_redirect=true&ov_redirect=true&_refId=&_appId=CL' },
      ];
    }

    return [];
  }, [stageInfo.label]);

  // Get background based on AQI stage
  const getStageId = (aqiValue: number): 'good' | 'safe' | 'moderate' | 'risk' | 'highly-risk' => {
    if (aqiValue <= 50) return 'good';
    if (aqiValue <= 100) return 'safe';
    if (aqiValue <= 200) return 'moderate';
    if (aqiValue <= 300) return 'risk';
    return 'highly-risk';
  };

  const handleRefresh = useCallback(() => {
    void fetchLiveData();
  }, [fetchLiveData]);

  const generateMockHistory = useCallback((baseValue: number) => {
    return Array.from({ length: 24 }, (_, i) => ({
      name: `${i}:00`,
      value: Math.max(0, baseValue * (0.7 + Math.random() * 0.6)),
    }));
  }, []);

  const selectedPollutantHistory = useMemo(
    () => (selectedPollutant ? generateMockHistory(selectedPollutant.value) : []),
    [generateMockHistory, selectedPollutant]
  );

  const expandableFeatures = useMemo(
    () => [
      {
        id: 'remedies',
        title: '🏥 Health Recommendations',
        icon: '💊',
        content: stageInfo.recommendations.map((rec) => `✓ ${rec}`).join('\n'),
      },
      {
        id: 'what-if',
        title: '🔮 What-If Scenarios',
        icon: '📊',
        content: '',
      },
      {
        id: 'source-estimation',
        title: '🏭 Pollution Sources',
        icon: '📍',
        content: sourceBreakdown.map((item) => `${item.label}: ${item.value}%`).join('\n'),
      },
      {
        id: 'explainable-ai',
        title: '💡 AI Insights',
        icon: '🤖',
        content: aiContributions.map((item) => `${item.label} Contribution: ${item.value}%`).join('\n'),
      },
    ],
    [aiContributions, sourceBreakdown, stageInfo.recommendations]
  );

  const handleWhatIfInputChange = useCallback((key: keyof WhatIfInputs, value: number) => {
    setWhatIfInputs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const runWhatIfAnalysis = useCallback(() => {
    const weightedRisk =
      whatIfInputs.vehicleUsage * 0.25 +
      whatIfInputs.industrialActivity * 0.25 +
      whatIfInputs.burningWaste * 0.2 +
      whatIfInputs.constructionActivity * 0.15 +
      whatIfInputs.deforestation * 0.15;

    const estimatedAQI = Math.round(aqi + weightedRisk * 1.4);
    const predictedStageInfo = getAQIStageInfo(estimatedAQI);

    let result;

    if (weightedRisk <= 25) {
      result = {
        title: 'Eco-Safe Zone',
        level: 'Safe',
        message:
          'Current activity pattern appears environmentally safe. You can continue activities with standard responsible behavior.',
        actionPoints: [
          'Continue routine activities with normal environmental care.',
          'Maintain cleaner transport and energy habits to keep AQI stable.',
          'Monitor AQI trends daily to preserve the current safe zone.',
        ],
        animationFile: 'Thumbs Up.json',
        colorClasses: 'from-emerald-500 to-green-600',
      };
    } else if (weightedRisk <= 50) {
      result = {
        title: 'Cautionary Balance',
        level: 'Maintain Precautions',
        message:
          'Moderate risk detected. Continue activities with protective measures and better control on major emission sources.',
        actionPoints: [
          'Use shared/public transport where possible and reduce unnecessary travel.',
          'Limit high-emission operations during poor air hours.',
          'Apply masks, ventilation controls, and local dust suppression.',
        ],
        animationFile: 'Alert.json',
        colorClasses: 'from-amber-500 to-orange-600',
      };
    } else if (weightedRisk <= 75) {
      result = {
        title: 'High Risk Exposure',
        level: 'Dangerous',
        message:
          'High impact scenario. Restrict these activities as they can significantly worsen AQI and raise health/environment risks.',
        actionPoints: [
          'Postpone non-essential construction, burning, and industrial intensity spikes.',
          'Apply strict emission controls before continuing any operation.',
          'Continue only if absolutely necessary and at your own risk.',
        ],
        animationFile: 'Alert high.json',
        colorClasses: 'from-red-500 to-rose-700',
      };
    } else {
      result = {
        title: 'Critical Prohibition Zone',
        level: 'Strictly Prohibited',
        message:
          'Critical environmental impact predicted. Activities in this configuration should not be performed at any cost.',
        actionPoints: [
          'Immediately stop high-impact activities and switch to emergency-safe operations.',
          'Suspend burning, heavy traffic, and emission-intensive actions.',
          'Activate strict compliance controls and safe-environment protocols.',
        ],
        animationFile: 'Incorrect.json',
        colorClasses: 'from-red-700 to-slate-900',
      };
    }

    setAnalysisResult({
      ...result,
      estimatedAQI,
      currentStage: stageInfo.label,
      predictedStage: predictedStageInfo.label,
    });
    setShowAnalysisPopup(true);
  }, [aqi, stageInfo.label, whatIfInputs]);

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 relative">
      <AnimatedBackground stage={getStageId(aqi)} />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-12 text-center relative"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl font-bold mb-4 flex items-center justify-center gap-4 text-slate-900 dark:text-white">
            <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center">
              <LottieIcon animationFile="live.json" size="lg" />
            </div>
            <span>Live AQI Monitoring</span>
          </motion.h1>
          <motion.p variants={itemVariants} className="text-lg text-slate-600 dark:text-slate-400">
            📍 {locationData?.city && locationData.city.toLowerCase() !== 'unknown' ? `${locationData.city}, ` : ''}{locationData?.region || 'Detecting location...'}
          </motion.p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
              Air quality data provided by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-500 dark:hover:text-slate-400">Open-Meteo.com</a>
          </p>

          {dataSource && (
            <motion.div 
              variants={itemVariants}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mt-3 ${
                dataSource.includes('Live') 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800' 
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dataSource.includes('Live') ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${dataSource.includes('Live') ? 'bg-green-500' : 'bg-amber-500'}`}></span>
              </span>
              {dataSource}
            </motion.div>
          )}

          {coordinates && (
            <motion.p variants={itemVariants} className="text-sm text-slate-500 dark:text-slate-500 mt-2">
              Coordinates: {coordinates.lat.toFixed(4)}°, {coordinates.lon.toFixed(4)}°
            </motion.p>
          )}
        </motion.div>

        {loading || loading_ ? (
          <div className="text-center py-12 flex flex-col items-center justify-center">
            <LoadingAnimation size="md" />
            <p className="mt-6 text-slate-600 dark:text-slate-400 text-lg font-semibold">Loading live data...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 flex flex-col items-center justify-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Unable to load AQI Data</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
            <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">Make sure your backend server is running and the Google API key is configured in <code>backend/app.py</code></p>
            <motion.button
              onClick={handleRefresh}
              className="px-8 py-3 rounded-xl font-semibold bg-blue-500 text-white hover:bg-blue-600 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Retry
            </motion.button>
          </div>
        ) : (
          <>
            {/* Current AQI Display */}
            <motion.div
              className="mb-12 flex justify-center items-center relative"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Search Animation - Left of Gauge */}
              <div className="hidden lg:block absolute left-0 xl:left-10 top-1/2 -translate-y-1/2 w-80 h-80 xl:w-96 xl:h-96 pointer-events-none opacity-90">
                <LottieIcon animationFile="Bar Chart.json" size="full" />
              </div>

              <AQIGauge aqi={aqi} size="large" />
            </motion.div>

            {/* AQI Status Card */}
            <motion.div
              className="glass rounded-2xl p-8 mb-12 text-center max-w-2xl mx-auto relative overflow-visible"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              style={{ borderColor: stageInfo.color, borderWidth: 2 }}
              whileHover={{ scale: 1.05, zIndex: 50, boxShadow: `0 0 40px ${stageInfo.color}` }}
              onMouseEnter={() => setHoveredStage(currentStageIndex)}
              onMouseLeave={() => setHoveredStage(null)}
            >
              <motion.div
                className="absolute -top-44 left-1/2 -translate-x-1/2 w-64 h-64 z-50 pointer-events-none flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.5, y: 20 }}
                animate={hoveredStage === currentStageIndex ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.5, y: 20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <div className="w-full h-full transform scale-150">
                  <LottieIcon
                    animationFile={STAGE_ANIMATIONS[currentStageIndex] || 'save environment.json'}
                    size="xl"
                  />
                </div>
              </motion.div>

              <div className="flex items-center justify-center gap-4 mb-4">
                <span className="text-6xl">{stageInfo.icon}</span>
                <div>
                  <h2 className="text-3xl font-bold">{stageInfo.label}</h2>
                  <p className="text-slate-600 dark:text-slate-400">AQI: {aqi}</p>
                </div>
              </div>
            </motion.div>

            {/* Pollutant Details Grid */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {pollutantList.map((pollutant) => (
                <motion.div
                  key={pollutant.name}
                  className="glass rounded-xl p-6 group cursor-pointer"
                  variants={itemVariants}
                  whileHover={{ 
                    scale: 1.05,
                    backgroundColor: pollutant.color,
                    boxShadow: `0 0 30px ${pollutant.color}`
                  }}
                  onClick={() => setSelectedPollutant(pollutant)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold group-hover:text-white transition-colors">{pollutant.name}</h3>
                    <div
                      className="w-4 h-4 rounded-full group-hover:border-2 group-hover:border-white"
                      style={{ backgroundColor: pollutant.color }}
                    />
                  </div>
                  <p className="text-3xl font-bold mb-1 group-hover:text-white transition-colors">{pollutant.value.toFixed(2)}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 group-hover:text-white/90 transition-colors">{pollutant.unit}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Charts */}
            <motion.div
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={itemVariants}>
                <motion.div
                  className="mb-3 px-4 py-3 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/60 transition-all duration-300 hover:bg-gradient-to-r hover:from-sky-500/25 hover:to-blue-600/25"
                  whileHover={{ scale: 1.02, boxShadow: '0 0 28px rgba(22, 223, 42, 0.74)' }}
                >
                  <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Dominant Pollutant</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {dominantPollutant?.name} <span className="text-sm font-medium text-slate-500">({dominantPollutant?.value.toFixed(2)} {dominantPollutant?.unit})</span>
                  </p>
                </motion.div>
                <motion.div whileHover={{ scale: 1.015, boxShadow: '0 0 34px rgba(27, 27, 162, 0.72)' }} transition={{ duration: 0.25 }}>
                  <PollutantChart
                    data={pollutantList}
                    type="bar"
                    title="Pollutant Concentration (Live)"
                    height={300}
                  />
                </motion.div>
              </motion.div>

              <motion.div variants={itemVariants}>
                <motion.div
                  className="mb-3 px-4 py-3 rounded-xl bg-white/60 dark:bg-slate-900/40 border border-white/30 dark:border-slate-700/60 transition-all duration-300 hover:bg-gradient-to-r hover:from-violet-500/25 hover:to-fuchsia-600/25"
                  whileHover={{ scale: 1.02, boxShadow: '0 0 28px rgb(221, 5, 218)' }}
                >
                  <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Composition Basis</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">Relative Share of Current Pollutants</p>
                </motion.div>
                <motion.div whileHover={{ scale: 1.015, boxShadow: '0 0 34px rgba(150, 56, 238, 0.86)' }} transition={{ duration: 0.25 }}>
                  <PollutantChart
                    data={compositionData}
                    type="pie"
                    title="Composition (%)"
                    height={300}
                  />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Expandable Feature Cards */}
            <motion.div
              className="space-y-4 mb-12"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {expandableFeatures.map((feature) => (
                <motion.div
                  key={feature.id}
                  className="glass rounded-xl overflow-hidden"
                  variants={itemVariants}
                >
                  <motion.button
                    onClick={() =>
                      setExpandedSection(expandedSection === feature.id ? null : feature.id)
                    }
                    className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                    whileHover={{ paddingLeft: 24 }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{feature.icon}</span>
                      <h3 className="text-xl font-bold text-left">{feature.title}</h3>
                    </div>
                    <motion.div
                      animate={{ rotate: expandedSection === feature.id ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <HiChevronDown className="w-6 h-6" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {expandedSection === feature.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-white/10 px-6 py-4 bg-white/5"
                      >
                        {feature.id === 'what-if' ? (
                          <div className="max-w-3xl mx-auto py-4">
                            <div className="text-center mb-6">
                              <h4 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">What-If Activity Analyzer</h4>
                              <p className="text-slate-600 dark:text-slate-300">Adjust activity impact levels from 0% to 100% and run analysis.</p>
                            </div>

                            <div className="glass rounded-2xl p-6 sm:p-8 space-y-5 border border-white/20">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <motion.div className="text-center" whileHover={{ scale: 1.01 }} transition={{ duration: 0.2 }}>
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <span className="text-xl">🚗</span>
                                    <label className="font-semibold text-slate-800 dark:text-slate-200">Vehicle Usage</label>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={whatIfInputs.vehicleUsage}
                                    onChange={(e) => handleWhatIfInputChange('vehicleUsage', Number(e.target.value))}
                                    className="w-full cursor-pointer accent-blue-500"
                                  />
                                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">{whatIfInputs.vehicleUsage}%</p>
                                </motion.div>

                                <motion.div className="text-center" whileHover={{ scale: 1.01 }} transition={{ duration: 0.2 }}>
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <span className="text-xl">🔥</span>
                                    <label className="font-semibold text-slate-800 dark:text-slate-200">Burning Fossil Fuels / Garbage Waste</label>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={whatIfInputs.burningWaste}
                                    onChange={(e) => handleWhatIfInputChange('burningWaste', Number(e.target.value))}
                                    className="w-full cursor-pointer accent-blue-500"
                                  />
                                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">{whatIfInputs.burningWaste}%</p>
                                </motion.div>

                                <motion.div className="text-center" whileHover={{ scale: 1.01 }} transition={{ duration: 0.2 }}>
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <span className="text-xl">🏭</span>
                                    <label className="font-semibold text-slate-800 dark:text-slate-200">Industrial Activity</label>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={whatIfInputs.industrialActivity}
                                    onChange={(e) => handleWhatIfInputChange('industrialActivity', Number(e.target.value))}
                                    className="w-full cursor-pointer accent-blue-500"
                                  />
                                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">{whatIfInputs.industrialActivity}%</p>
                                </motion.div>

                                <motion.div className="text-center" whileHover={{ scale: 1.01 }} transition={{ duration: 0.2 }}>
                                  <div className="flex items-center justify-center gap-2 mb-2">
                                    <span className="text-xl">🏗️</span>
                                    <label className="font-semibold text-slate-800 dark:text-slate-200">Construction Activity</label>
                                  </div>
                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={whatIfInputs.constructionActivity}
                                    onChange={(e) => handleWhatIfInputChange('constructionActivity', Number(e.target.value))}
                                    className="w-full cursor-pointer accent-blue-500"
                                  />
                                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">{whatIfInputs.constructionActivity}%</p>
                                </motion.div>
                              </div>

                              <motion.div
                                className="max-w-md mx-auto text-center"
                                whileHover={{ scale: 1.01 }}
                                transition={{ duration: 0.2 }}
                              >
                                <div className="flex items-center justify-center gap-2 mb-2">
                                  <span className="text-xl">🌲</span>
                                  <label className="font-semibold text-slate-800 dark:text-slate-200">Deforestation</label>
                                </div>
                                <input
                                  type="range"
                                  min={0}
                                  max={100}
                                  value={whatIfInputs.deforestation}
                                  onChange={(e) => handleWhatIfInputChange('deforestation', Number(e.target.value))}
                                  className="w-full cursor-pointer accent-blue-500"
                                />
                                <p className="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">{whatIfInputs.deforestation}%</p>
                              </motion.div>

                              <div className="pt-2 flex justify-center">
                                <motion.button
                                  onClick={runWhatIfAnalysis}
                                  className="px-10 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 shadow-lg"
                                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(99, 102, 241, 0.45)' }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  🚀 Make Analysis
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        ) : feature.id === 'remedies' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 border border-emerald-300/30 dark:border-emerald-700/40 transition-all duration-300 hover:from-emerald-400/35 hover:via-teal-400/35 hover:to-cyan-400/35 hover:border-emerald-300/60"
                              whileHover={{
                                scale: 1.02,
                                boxShadow: '0 0 52px rgba(16, 185, 129, 0.55), inset 0 0 38px rgba(16, 185, 129, 0.28)'
                              }}
                            >
                              <motion.span
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl sm:text-3xl pointer-events-none"
                                animate={{ y: [0, -10, 0], rotate: [0, -8, 0] }}
                                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                              >
                                💚
                              </motion.span>
                              <motion.span
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl sm:text-3xl pointer-events-none"
                                animate={{ y: [0, 10, 0], rotate: [0, 8, 0] }}
                                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                              >
                                🌿
                              </motion.span>
                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Health Recommendations</h4>
                              <div className="space-y-2">
                                {feature.content
                                  .split('\n')
                                  .filter((line) => line.trim().length > 0)
                                  .map((line, index) => (
                                    <motion.p
                                      key={`${feature.id}-rec-${index}`}
                                      className="text-slate-700 dark:text-slate-300 font-medium"
                                      initial={{ opacity: 0, y: 6 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: 0.06 * index, duration: 0.25 }}
                                    >
                                      {line}
                                    </motion.p>
                                  ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : feature.id === 'source-estimation' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-purple-500/15 border border-sky-300/30 dark:border-sky-700/40 transition-all duration-300 hover:from-sky-400/30 hover:via-indigo-400/30 hover:to-purple-400/30"
                              whileHover={{ scale: 1.02, boxShadow: '0 0 48px rgba(59, 130, 246, 0.45), inset 0 0 30px rgba(59, 130, 246, 0.25)' }}
                            >
                              <motion.span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                🏭
                              </motion.span>
                              <motion.span className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                📍
                              </motion.span>

                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Dynamic Source Estimation</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {sourceBreakdown.map((item, index) => (
                                  <motion.div
                                    key={`source-${item.label}`}
                                    className="rounded-xl px-4 py-3 bg-white/20 dark:bg-slate-900/30 border border-white/30"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.06 * index }}
                                    whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(99, 102, 241, 0.35)' }}
                                  >
                                    <p className="font-semibold text-slate-900 dark:text-white">{item.emoji} {item.label}</p>
                                    <p className="text-lg font-extrabold text-blue-600 dark:text-blue-300">{item.value}%</p>
                                  </motion.div>
                                ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : feature.id === 'explainable-ai' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-fuchsia-500/15 via-violet-500/15 to-cyan-500/15 border border-fuchsia-300/30 dark:border-fuchsia-700/40 transition-all duration-300 hover:from-fuchsia-400/30 hover:via-violet-400/30 hover:to-cyan-400/30"
                              whileHover={{ scale: 1.02, boxShadow: '0 0 48px rgba(168, 85, 247, 0.45), inset 0 0 30px rgba(168, 85, 247, 0.25)' }}
                            >
                              <motion.span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                🤖
                              </motion.span>
                              <motion.span className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                ✨
                              </motion.span>

                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Dynamic AI Insights</h4>
                              <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">Adjusted by current AQI stage: <span className="font-bold">{stageInfo.label}</span></p>
                              <div className="space-y-2">
                                {aiContributions.map((item, index) => (
                                  <motion.div
                                    key={`ai-${item.label}`}
                                    className="rounded-xl px-4 py-3 bg-white/20 dark:bg-slate-900/30 border border-white/30 flex items-center justify-between"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.06 * index }}
                                    whileHover={{ scale: 1.02, boxShadow: '0 0 18px rgba(168, 85, 247, 0.35)' }}
                                  >
                                    <span className="font-semibold text-slate-900 dark:text-white">{item.emoji} {item.label}</span>
                                    <span className="text-lg font-extrabold text-fuchsia-600 dark:text-fuchsia-300">{item.value}%</span>
                                  </motion.div>
                                ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : (
                          <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">
                            {feature.content}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>

            {protectionProducts.length > 0 && (
              <motion.section
                className="mb-12"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.div
                  className="text-center mb-6"
                  variants={itemVariants}
                >
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">🛒 Recommended Protection Products</h3>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">Suggested products for <span className="font-semibold">{stageInfo.label}</span> AQI stage</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                  {protectionProducts.map((product, index) => (
                    <motion.a
                      key={`live-product-${product.name}`}
                      href={product.link}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative text-center rounded-2xl p-5 glass border border-white/20 dark:border-slate-700/50 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10"
                      variants={itemVariants}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 * index }}
                      whileHover={{ scale: 1.03, boxShadow: '0 0 36px rgba(59,130,246,0.35)' }}
                    >
                      <motion.span
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl"
                        animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      >
                        {product.emoji}
                      </motion.span>
                      <motion.span
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl"
                        animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      >
                        ✨
                      </motion.span>

                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">{product.name}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Website: {product.website}</p>
                      <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold mt-2">Open Product Link ↗</p>
                    </motion.a>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Refresh Button */}
            <motion.div
              className="flex justify-center mb-12"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.button
                onClick={handleRefresh}
                disabled={loading_}
                className="px-8 py-4 rounded-xl font-semibold text-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg disabled:opacity-50"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🔄 Refresh Live Data
              </motion.button>
            </motion.div>

            {/* Location Info Card */}
            <motion.div
              className="glass rounded-2xl p-8 max-w-2xl mx-auto"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
            >
              <h2 className="text-2xl font-semibold mb-6">📍 Location Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">City</p>
                  <p className="text-lg font-semibold">{locationData?.city || 'Detecting...'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">State</p>
                  <p className="text-lg font-semibold">{locationData?.region || 'Detecting...'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Latitude</p>
                  <p className="text-lg font-semibold">{coordinates ? coordinates.lat.toFixed(5) : 'Detecting...'}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Longitude</p>
                  <p className="text-lg font-semibold">{coordinates ? coordinates.lon.toFixed(5) : 'Detecting...'}</p>
                </div>
                <div className="col-span-2 md:col-span-4 mt-2 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Accuracy</p>
                  <p className="text-lg font-semibold">
                    {coordinates ? `±${coordinates.accuracy.toFixed(0)}m` : 'Calculating...'}
                  </p>
                  {coordinates?.accuracy === 1000 && (
                    <p className="text-amber-600 dark:text-amber-400 text-sm mt-2 font-medium">
                      ⚠️ Accurate GPS location failed. Showing approximate IP-based location. Make sure location permissions are allowed in your browser.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>

      {/* Pollutant Detail Modal */}
      <AnimatePresence>
        {showAnalysisPopup && analysisResult && (
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[110] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAnalysisPopup(false)}
          >
            <motion.div
              className="relative w-full max-w-2xl rounded-3xl overflow-hidden border border-white/20"
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${analysisResult.colorClasses} opacity-95`} />
              <div className="absolute inset-0 pointer-events-none">
                <motion.div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white/20 blur-2xl" animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 6 }} />
                <motion.div className="absolute -bottom-10 -right-10 w-52 h-52 rounded-full bg-white/15 blur-2xl" animate={{ x: [0, -25, 0], y: [0, -15, 0] }} transition={{ repeat: Infinity, duration: 7 }} />
              </div>

              <div className="relative z-10 p-6 sm:p-8 text-white">
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowAnalysisPopup(false)}
                    className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors text-sm"
                  >
                    Close ✕
                  </button>
                </div>

                <div className="flex flex-col items-center text-center mb-4">
                  <div className="w-48 h-48 sm:w-56 sm:h-56">
                    <LottieIcon animationFile={analysisResult.animationFile} size="full" />
                  </div>
                  <h3 className="text-3xl font-extrabold -mt-2">{analysisResult.title}</h3>
                  <p className="text-lg font-semibold text-white/90">{analysisResult.level}</p>
                </div>

                <p className="text-center text-white/95 leading-relaxed mb-5">{analysisResult.message}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div className="rounded-xl bg-white/15 p-3 border border-white/20">
                    <p className="text-xs uppercase tracking-wide text-white/80">Current Stage</p>
                    <p className="text-lg font-bold">{analysisResult.currentStage}</p>
                  </div>
                  <div className="rounded-xl bg-white/15 p-3 border border-white/20">
                    <p className="text-xs uppercase tracking-wide text-white/80">Predicted Stage</p>
                    <p className="text-lg font-bold">{analysisResult.predictedStage}</p>
                  </div>
                  <div className="rounded-xl bg-white/15 p-3 border border-white/20 sm:col-span-2">
                    <p className="text-xs uppercase tracking-wide text-white/80">Estimated AQI After Activities</p>
                    <p className="text-2xl font-extrabold">AQI ~ {analysisResult.estimatedAQI}</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/20 p-4">
                  <h4 className="font-bold mb-2">Recommended Actions</h4>
                  <div className="space-y-2">
                    {analysisResult.actionPoints.map((point, index) => (
                      <motion.p
                        key={index}
                        className="text-sm text-white/95"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                      >
                        • {point}
                      </motion.p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {selectedPollutant && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPollutant(null)}
          >
            <motion.div
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl max-w-3xl w-full relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedPollutant(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="mb-6 flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
                  style={{ backgroundColor: selectedPollutant.color, boxShadow: `0 0 20px ${selectedPollutant.color}40` }}
                >
                  {selectedPollutant.name.substring(0, 2)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {selectedPollutant.name} Analysis
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400">
                    24-Hour Trend & Statistics
                  </p>
                </div>
              </div>

              <div className="h-80 w-full mb-6">
                <PollutantChart
                  data={selectedPollutantHistory}
                  type="line"
                  title="Concentration Trend"
                  height={300}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Current Level</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {selectedPollutant.value.toFixed(1)} <span className="text-sm font-normal text-slate-500">{selectedPollutant.unit}</span>
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Daily Average</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {(selectedPollutant.value * 0.92).toFixed(1)} <span className="text-sm font-normal text-slate-500">{selectedPollutant.unit}</span>
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Peak Value</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {(selectedPollutant.value * 1.15).toFixed(1)} <span className="text-sm font-normal text-slate-500">{selectedPollutant.unit}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveAQI;
