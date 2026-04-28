import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { LottieIcon } from '../LottieIcon';
import { VisualizationBackground } from '../VisualizationBackground';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { clearPredictionHistory, getPredictionHistory, type PredictionHistoryEntry } from '../../utils/predictionHistory';
import { getApiUrl } from '../../utils/apiBase';

type ChartType = 'bar' | 'line' | 'pie' | 'histogram' | 'area';
type RankingLevel = 'country' | 'state' | 'city';
type RankingCondition = 'top10_polluted' | 'top20_polluted' | 'top10_clean' | 'top20_clean';

type RankingRow = {
  rank: number;
  name: string;
  avg_aqi: number;
  aqi_category: string;
  samples: number;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    so2: number;
    o3: number;
    co: number;
  };
};

const CHART_OPTIONS: { label: string; value: ChartType }[] = [
  { label: 'Bar Chart', value: 'bar' },
  { label: 'Line Chart', value: 'line' },
  { label: 'Pie Chart', value: 'pie' },
  { label: 'Histogram', value: 'histogram' },
  { label: 'Area Chart', value: 'area' },
];

const RANK_LEVEL_OPTIONS: { label: string; value: RankingLevel }[] = [
  { label: 'Country', value: 'country' },
  { label: 'State', value: 'state' },
  { label: 'City', value: 'city' },
];

const RANK_CONDITION_OPTIONS: { label: string; value: RankingCondition }[] = [
  { label: 'Top 10 Polluted', value: 'top10_polluted' },
  { label: 'Top 20 Polluted', value: 'top20_polluted' },
  { label: 'Top 10 Clean', value: 'top10_clean' },
  { label: 'Top 20 Clean', value: 'top20_clean' },
];

const COLORS = ['#3B82F6', '#8B5CF6', '#14B8A6', '#F59E0B', '#EF4444', '#10B981', '#06B6D4'];
const AXIS_TICK_STYLE = { fill: '#ffffff', fontSize: 12, fontWeight: 800 };
const AXIS_LINE_COLOR = '#e2e8f0';

type TooltipPayloadItem = {
  name?: string;
  dataKey?: string;
  value?: string | number;
  color?: string;
  payload?: {
    aqi?: number;
    value?: number;
    [key: string]: unknown;
  };
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
};

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  const pointData = payload[0]?.payload;
  const payloadAqi = payload.find((item) => item.dataKey === 'aqi');
  const derivedAqi =
    typeof payloadAqi?.value === 'number'
      ? payloadAqi.value
      : typeof pointData?.aqi === 'number'
      ? pointData.aqi
      : null;

  return (
    <div className="rounded-xl border border-white/30 bg-slate-900/95 backdrop-blur-sm px-4 py-3 shadow-[0_0_24px_rgba(59,130,246,0.35)]">
      <p className="text-sm font-extrabold text-white">{label}</p>
      {derivedAqi !== null && (
        <p className="text-sm font-extrabold text-cyan-300">Predicted AQI: {derivedAqi}</p>
      )}
      {payload
        .filter((item) => (item.name ?? '').toLowerCase() !== 'aqi')
        .map((item, index: number) => (
        <p key={`tooltip-item-${index}`} className="text-sm font-bold" style={{ color: item.color || '#ffffff' }}>
          {item.name}: {item.value}
        </p>
        ))}
    </div>
  );
};

const CustomTooltipBlack: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  const pointData = payload[0]?.payload;
  const payloadAqi = payload.find((item) => item.dataKey === 'aqi');
  const derivedAqi =
    typeof payloadAqi?.value === 'number'
      ? payloadAqi.value
      : typeof pointData?.aqi === 'number'
      ? pointData.aqi
      : null;

  return (
    <div className="rounded-xl border border-slate-300 bg-white/95 backdrop-blur-sm px-4 py-3 shadow-[0_0_22px_rgba(15,23,42,0.2)]">
      <p className="text-sm font-extrabold text-black">{label}</p>
      {derivedAqi !== null && (
        <p className="text-sm font-extrabold text-black">Predicted AQI: {derivedAqi}</p>
      )}
      {payload
        .filter((item) => (item.name ?? '').toLowerCase() !== 'aqi')
        .map((item, index: number) => (
          <p key={`tooltip-black-item-${index}`} className="text-sm font-bold text-black">
            {item.name}: {item.value}
          </p>
        ))}
    </div>
  );
};

const formatTimestamp = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const Visualizations: React.FC = () => {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [history, setHistory] = useState<PredictionHistoryEntry[]>(() => getPredictionHistory());
  const [rankLevel, setRankLevel] = useState<RankingLevel>('country');
  const [rankCondition, setRankCondition] = useState<RankingCondition>('top10_polluted');
  const [rankingRows, setRankingRows] = useState<RankingRow[]>([]);
  const [rankingLoading, setRankingLoading] = useState<boolean>(false);
  const [rankingError, setRankingError] = useState<string | null>(null);
  const [rankingNote, setRankingNote] = useState<string>('');

  const orderedHistory = useMemo(() => [...history].reverse(), [history]);

  const handleResetHistory = () => {
    clearPredictionHistory();
    setHistory([]);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchRankings = async () => {
      setRankingLoading(true);
      setRankingError(null);

      try {
        const response = await fetch(
          getApiUrl(`/analytics-rankings?level=${rankLevel}&condition=${rankCondition}`),
          { signal: controller.signal }
        );

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || 'Failed to fetch analytics rankings');
        }

        setRankingRows(Array.isArray(data?.rankings) ? data.rankings : []);
        setRankingNote(typeof data?.note === 'string' ? data.note : '');
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
        setRankingError(error instanceof Error ? error.message : 'Unable to fetch ranking data');
        setRankingRows([]);
        setRankingNote('');
      } finally {
        setRankingLoading(false);
      }
    };

    void fetchRankings();
    return () => controller.abort();
  }, [rankLevel, rankCondition]);

  const chartData = useMemo(
    () =>
      orderedHistory.map((entry, index) => ({
        index: index + 1,
        pointLabel: `#${index + 1} • ${entry.city} • ${formatTimestamp(entry.timestamp)}`,
        city: entry.city,
        mode: entry.mode,
        timeLabel: formatTimestamp(entry.timestamp),
        cityTime: `${entry.city} • ${formatTimestamp(entry.timestamp)}`,
        aqi: entry.predictedAQI,
        pm25: entry.pollutants.pm25,
        pm10: entry.pollutants.pm10,
        no2: entry.pollutants.no2,
        so2: entry.pollutants.so2,
        o3: entry.pollutants.o3,
        co: entry.pollutants.co,
      })),
    [orderedHistory]
  );

  const pieData = useMemo(
    () =>
      chartData.slice(-10).map((item) => ({
        name: item.pointLabel,
        value: item.aqi,
      })),
    [chartData]
  );

  const histogramData = useMemo(() => {
    const bins = [
      { range: '0-50', min: 0, max: 50, count: 0, samples: [] as string[] },
      { range: '51-100', min: 51, max: 100, count: 0, samples: [] as string[] },
      { range: '101-200', min: 101, max: 200, count: 0, samples: [] as string[] },
      { range: '201-300', min: 201, max: 300, count: 0, samples: [] as string[] },
      { range: '301-500', min: 301, max: 500, count: 0, samples: [] as string[] },
    ];

    chartData.forEach((item) => {
      const target = bins.find((bin) => item.aqi >= bin.min && item.aqi <= bin.max);
      if (target) {
        target.count += 1;
        if (target.samples.length < 4) {
          target.samples.push(item.pointLabel);
        }
      }
    });

    return bins;
  }, [chartData]);

  const sideBarData = useMemo(
    () => rankingRows.map((item) => ({ name: item.name, aqi: Number(item.avg_aqi.toFixed(1)) })),
    [rankingRows]
  );

  const pollutantMixData = useMemo(() => {
    if (rankingRows.length === 0) return [];

    const sums = rankingRows.reduce(
      (acc, row) => {
        acc.pm25 += row.pollutants.pm25;
        acc.pm10 += row.pollutants.pm10;
        acc.no2 += row.pollutants.no2;
        acc.so2 += row.pollutants.so2;
        acc.o3 += row.pollutants.o3;
        acc.co += row.pollutants.co;
        return acc;
      },
      { pm25: 0, pm10: 0, no2: 0, so2: 0, o3: 0, co: 0 }
    );

    return [
      { name: 'PM2.5', value: Number((sums.pm25 / rankingRows.length).toFixed(2)) },
      { name: 'PM10', value: Number((sums.pm10 / rankingRows.length).toFixed(2)) },
      { name: 'NO2', value: Number((sums.no2 / rankingRows.length).toFixed(2)) },
      { name: 'SO2', value: Number((sums.so2 / rankingRows.length).toFixed(2)) },
      { name: 'O3', value: Number((sums.o3 / rankingRows.length).toFixed(2)) },
      { name: 'CO', value: Number((sums.co / rankingRows.length).toFixed(2)) },
    ];
  }, [rankingRows]);

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 relative">
      <VisualizationBackground />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-28 -left-20 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-28 -right-20 w-72 h-72 rounded-full bg-violet-400/20 blur-3xl"
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.45, 0.3, 0.45] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="max-w-7xl mx-auto text-white">
        <motion.div
          className="mb-10 text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="flex items-center justify-center gap-4 mb-2" variants={itemVariants}>
            <LottieIcon animationFile="abcd.json" size="lg" />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Prediction Insights Visualizations</h1>
            <motion.span
              className="text-3xl"
              animate={{ y: [0, -8, 0], rotate: [0, 8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              📈
            </motion.span>
          </motion.div>
          <motion.p variants={itemVariants} className="text-white font-bold text-lg">
            Visual history of manual and location-based AQI predictions with city and timestamp details.
          </motion.p>
        </motion.div>

        {history.length === 0 ? (
          <motion.div
            className="glass rounded-2xl p-10 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-lg text-white font-bold">No predictions found yet.</p>
            <p className="text-sm text-white font-semibold mt-2">
              Run predictions in Predict AQI (manual or location mode), then come back here.
            </p>
          </motion.div>
        ) : (
          <>
            <motion.div
              className="flex justify-end mb-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <motion.button
                type="button"
                onClick={handleResetHistory}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold border border-red-300/40 shadow-[0_0_20px_rgba(239,68,68,0.35)]"
                whileHover={{ scale: 1.04, boxShadow: '0 0 28px rgba(239,68,68,0.45)' }}
                whileTap={{ scale: 0.96 }}
              >
                🗑️ Reset History
              </motion.button>
            </motion.div>

            <motion.div
              className="flex justify-center mb-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <motion.div
                className="relative w-full max-w-sm"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  key={`select-glow-${chartType}`}
                  className="absolute inset-0 rounded-xl bg-blue-500/30 blur-xl pointer-events-none"
                  initial={{ opacity: 0.35, scale: 1 }}
                  animate={{ opacity: [0.35, 0.8, 0.35], scale: [1, 1.04, 1] }}
                  transition={{ duration: 0.45 }}
                />

                <motion.span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-xl z-10 pointer-events-none"
                  animate={{ y: [0, -4, 0], rotate: [0, 8, 0] }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {chartType === 'bar' && '📊'}
                  {chartType === 'line' && '📈'}
                  {chartType === 'pie' && '🧭'}
                  {chartType === 'histogram' && '📶'}
                  {chartType === 'area' && '🌊'}
                </motion.span>

                <motion.select
                  key={`select-${chartType}`}
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value as ChartType)}
                  className="relative z-10 w-full px-4 py-3 pl-12 rounded-xl bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 border border-cyan-300/60 text-white font-extrabold text-center shadow-[0_0_28px_rgba(59,130,246,0.25)] focus:outline-none"
                  style={{ color: '#ffffff', fontWeight: 800 }}
                  initial={{ boxShadow: '0 0 20px rgba(59,130,246,0.25)' }}
                  animate={{ boxShadow: ['0 0 20px rgba(59,130,246,0.25)', '0 0 38px rgba(59,130,246,0.5)', '0 0 20px rgba(59,130,246,0.25)'] }}
                  transition={{ duration: 0.45 }}
                >
                  {CHART_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="text-white font-bold bg-slate-900" style={{ color: '#ffffff', fontWeight: 700 }}>
                      {option.label}
                    </option>
                  ))}
                </motion.select>
              </motion.div>
            </motion.div>

            <motion.div
              className="relative rounded-2xl p-6 mb-8 border border-white/60 bg-white/35 backdrop-blur-sm overflow-hidden"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ boxShadow: '0 0 38px rgba(59,130,246,0.24), inset 0 0 20px rgba(59,130,246,0.08)' }}
            >
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/18 via-white/6 to-cyan-100/14" />
              <div className="h-[460px] rounded-xl bg-white/25 p-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={chartType}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.28 }}
                    className="h-full"
                  >
                    {chartType === 'bar' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <defs>
                            <linearGradient id="aqiBarGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#3B82F6" stopOpacity={1} />
                              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.95} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.25} />
                          <XAxis dataKey="pointLabel" interval={0} angle={-18} height={80} textAnchor="end" tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <YAxis tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="aqi" fill="url(#aqiBarGradient)" radius={[10, 10, 0, 0]} animationDuration={900} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                    {chartType === 'line' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <defs>
                            <linearGradient id="lineGlow" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#8B5CF6" />
                              <stop offset="100%" stopColor="#06B6D4" />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.25} />
                          <XAxis dataKey="pointLabel" interval={0} angle={-18} height={80} textAnchor="end" tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <YAxis tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <Tooltip content={<CustomTooltip />} />
                          <Line type="monotone" dataKey="aqi" stroke="url(#lineGlow)" strokeWidth={4} dot={{ r: 4, fill: '#8B5CF6' }} activeDot={{ r: 7, fill: '#06B6D4', stroke: '#0f172a', strokeWidth: 2 }} animationDuration={950} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}

                    {chartType === 'area' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.85} />
                              <stop offset="100%" stopColor="#14B8A6" stopOpacity={0.08} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.25} />
                          <XAxis dataKey="pointLabel" interval={0} angle={-18} height={80} textAnchor="end" tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <YAxis tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <Tooltip content={<CustomTooltip />} />
                          <Area type="monotone" dataKey="aqi" stroke="#0D9488" fill="url(#areaFill)" strokeWidth={3} animationDuration={900} />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}

                    {chartType === 'pie' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Tooltip content={<CustomTooltip />} />
                          <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={150} paddingAngle={2} label={{ fill: '#0f172a', fontSize: 12, fontWeight: 700 }} animationDuration={850}>
                            {pieData.map((_, index) => (
                              <Cell key={`pie-cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#ffffff" strokeWidth={2} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    )}

                    {chartType === 'histogram' && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={histogramData}>
                          <defs>
                            <linearGradient id="histBarGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#F59E0B" />
                              <stop offset="100%" stopColor="#EA580C" />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.25} />
                          <XAxis dataKey="range" tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <YAxis allowDecimals={false} tick={AXIS_TICK_STYLE} axisLine={{ stroke: AXIS_LINE_COLOR, strokeWidth: 2 }} tickLine={{ stroke: AXIS_LINE_COLOR }} />
                          <Tooltip
                            content={<CustomTooltip />}
                            labelFormatter={(_, payload) => {
                              const item = payload && payload[0] ? payload[0].payload : null;
                              if (!item) return 'AQI Range';
                              return `${item.range} | ${item.samples.join(' | ') || 'No samples'}`;
                            }}
                          />
                          <Bar dataKey="count" fill="url(#histBarGradient)" radius={[10, 10, 0, 0]} animationDuration={900} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.section
              className="relative glass rounded-2xl p-6 mb-8 border border-violet-300/30 overflow-hidden"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ boxShadow: '0 0 44px rgba(139,92,246,0.35), inset 0 0 30px rgba(139,92,246,0.15)' }}
            >
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-violet-400/10 via-transparent to-cyan-500/10" />

              <div className="relative z-10">
                <div className="flex items-center justify-center gap-2 mb-5 text-center">
                  <motion.span
                    className="text-2xl"
                    animate={{ y: [0, -6, 0], rotate: [0, 10, 0] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                  >
                    🧮
                  </motion.span>
                  <h2 className="text-2xl font-extrabold text-white">Advanced Pollution Rankings</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto mb-6">
                  <div className="rounded-xl border border-blue-300/40 bg-white/80 dark:bg-slate-900/70 p-3 shadow-[0_0_22px_rgba(59,130,246,0.22)]">
                    <label className="block text-sm font-extrabold text-white mb-2">Filter Level</label>
                    <select
                      value={rankLevel}
                      onChange={(e) => setRankLevel(e.target.value as RankingLevel)}
                      className="w-full px-3 py-2 rounded-lg border border-blue-300/60 text-white font-extrabold bg-slate-900"
                    >
                      {RANK_LEVEL_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value} className="text-white font-bold bg-slate-900">
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-xl border border-violet-300/40 bg-white/80 dark:bg-slate-900/70 p-3 shadow-[0_0_22px_rgba(139,92,246,0.22)]">
                    <label className="block text-sm font-extrabold text-white mb-2">Condition</label>
                    <select
                      value={rankCondition}
                      onChange={(e) => setRankCondition(e.target.value as RankingCondition)}
                      className="w-full px-3 py-2 rounded-lg border border-violet-300/60 text-white font-extrabold bg-slate-900"
                    >
                      {RANK_CONDITION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value} className="text-white font-bold bg-slate-900">
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {rankingNote && (
                  <p className="text-center text-sm font-bold text-white mb-4">ℹ️ {rankingNote}</p>
                )}

                {rankingError && (
                  <p className="text-center text-sm font-semibold text-rose-600 mb-4">⚠️ {rankingError}</p>
                )}

                {rankingLoading ? (
                    <div className="py-10 text-center text-lg font-extrabold text-white">Loading ranking analytics...</div>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
                    <motion.div
                      className="rounded-2xl border border-blue-300/30 bg-white/75 dark:bg-slate-900/65 p-4"
                      whileHover={{ scale: 1.01, boxShadow: '0 0 30px rgba(59,130,246,0.26)' }}
                    >
                      <h3 className="text-center text-lg font-extrabold text-black mb-3">📊 AQI Ranking Chart</h3>
                      <div className="h-[360px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={sideBarData} layout="vertical" margin={{ top: 8, right: 12, left: 18, bottom: 8 }}>
                            <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.2} />
                            <XAxis type="number" tick={{ fill: '#000000', fontSize: 12, fontWeight: 800 }} axisLine={{ stroke: '#0f172a', strokeWidth: 2 }} tickLine={{ stroke: '#0f172a' }} />
                            <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#000000', fontSize: 11, fontWeight: 800 }} />
                            <Tooltip content={<CustomTooltipBlack />} />
                            <Bar dataKey="aqi" radius={[0, 10, 10, 0]} fill="#3B82F6" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </motion.div>

                    <motion.div
                      className="rounded-2xl border border-violet-300/30 bg-white/80 dark:bg-slate-900/70 p-4 overflow-x-auto"
                      whileHover={{ scale: 1.01, boxShadow: '0 0 34px rgba(139,92,246,0.24)' }}
                    >
                      <h3 className="text-center text-lg font-extrabold text-white mb-3">🏆 Filtered Ranking Table</h3>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left border-b border-slate-300 dark:border-slate-700">
                            <th className="py-2 pr-2 font-extrabold text-white">Rank</th>
                            <th className="py-2 pr-2 font-extrabold text-white">{rankLevel.toUpperCase()}</th>
                            <th className="py-2 pr-2 font-extrabold text-white">AQI</th>
                            <th className="py-2 pr-2 font-extrabold text-white">Category</th>
                            <th className="py-2 pr-2 font-extrabold text-white">Samples</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rankingRows.map((row) => (
                            <tr key={`ranking-row-${row.rank}-${row.name}`} className="border-b border-slate-200 dark:border-slate-800 hover:bg-violet-50/70 dark:hover:bg-violet-900/15 transition-colors">
                              <td className="py-2 pr-2 font-extrabold text-blue-700">#{row.rank}</td>
                              <td className="py-2 pr-2 font-bold text-white">{row.name}</td>
                              <td className="py-2 pr-2 font-extrabold text-rose-600">{row.avg_aqi}</td>
                              <td className="py-2 pr-2 font-bold text-white">{row.aqi_category}</td>
                              <td className="py-2 pr-2 font-bold text-white">{row.samples}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>

                    <motion.div
                      className="rounded-2xl border border-cyan-300/30 bg-white/75 dark:bg-slate-900/65 p-4"
                      whileHover={{ scale: 1.01, boxShadow: '0 0 30px rgba(6,182,212,0.26)' }}
                    >
                      <h3 className="text-center text-lg font-extrabold text-black mb-3">🧪 Pollutant Profile</h3>
                      <div className="h-[360px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Tooltip content={<CustomTooltipBlack />} />
                            <Pie data={pollutantMixData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} innerRadius={55} label={{ fill: '#000000', fontSize: 11, fontWeight: 800 }}>
                              {pollutantMixData.map((_, index) => (
                                <Cell key={`pollutant-cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#ffffff" strokeWidth={2} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.section>

            <motion.div
              className="relative rounded-2xl p-6 border border-white/60 bg-white/32 backdrop-blur-sm overflow-hidden"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ boxShadow: '0 0 36px rgba(14,165,233,0.22)' }}
            >
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/18 via-white/6 to-cyan-100/12" />
              <h2 className="text-xl font-extrabold text-white mb-4 flex items-center gap-2">
                Recent Predictions (City & Time)
                <motion.span
                  className="text-2xl"
                  animate={{ y: [0, -5, 0], rotate: [0, 10, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                >
                  ✨
                </motion.span>
              </h2>
              <div className="overflow-x-auto relative z-10 rounded-xl bg-slate-900/35 p-2">
                <table className="w-full text-sm text-white">
                  <thead>
                    <tr className="text-left border-b border-slate-300/80 dark:border-slate-700">
                      <th className="py-2 pr-3 font-extrabold text-white">Mode</th>
                      <th className="py-2 pr-3 font-extrabold text-white">City</th>
                      <th className="py-2 pr-3 font-extrabold text-white">Time</th>
                      <th className="py-2 pr-3 font-extrabold text-white">AQI</th>
                      <th className="py-2 pr-3 font-extrabold text-white">Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 20).map((item) => (
                      <tr key={item.id} className="border-b border-slate-200/70 dark:border-slate-800 hover:bg-blue-50/55 dark:hover:bg-blue-900/20 transition-colors">
                        <td className="py-2 pr-3 capitalize font-semibold text-white">{item.mode}</td>
                        <td className="py-2 pr-3 font-semibold text-white">{item.city}</td>
                        <td className="py-2 pr-3 font-medium text-white">{formatTimestamp(item.timestamp)}</td>
                        <td className="py-2 pr-3 font-extrabold text-white">{item.predictedAQI}</td>
                        <td className="py-2 pr-3 font-semibold text-white">{item.stageLabel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default Visualizations;
