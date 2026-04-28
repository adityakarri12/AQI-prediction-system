import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AQIGauge } from '../AQIGauge';
import { PollutantChart } from '../PollutantChart';
import { calculateAQIFromPollutants, getAQIStageInfo } from '../../utils/aqiUtils';
import { containerVariants, itemVariants } from '../../utils/helpers';

export const ManualPrediction: React.FC = () => {
  const [pollutants, setPollutants] = useState({
    pm25: 24.5,
    pm10: 45.2,
    no2: 32.1,
    so2: 8.5,
    o3: 28.9,
    co: 250,
  });

  const [aqi, setAqi] = useState(calculateAQIFromPollutants(pollutants));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPollutants = {
      ...pollutants,
      [e.target.name]: parseFloat(e.target.value),
    };
    setPollutants(newPollutants);
    setAqi(calculateAQIFromPollutants(newPollutants));
  };

  const stageInfo = getAQIStageInfo(aqi);

  const pollutantList = [
    { key: 'pm25', label: 'PM2.5 (μg/m³)', max: 100, unit: 'μg/m³' },
    { key: 'pm10', label: 'PM10 (μg/m³)', max: 200, unit: 'μg/m³' },
    { key: 'no2', label: 'NO2 (ppb)', max: 200, unit: 'ppb' },
    { key: 'so2', label: 'SO2 (ppb)', max: 100, unit: 'ppb' },
    { key: 'o3', label: 'O3 (ppb)', max: 100, unit: 'ppb' },
    { key: 'co', label: 'CO (ppm)', max: 1000, unit: 'ppm' },
  ];

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-x -7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-12 text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl font-bold mb-4">
            🧪 Manual Pollutant Entry
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Enter pollutant values manually and calculate AQI in real-time
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <motion.div
            className="lg:col-span-1 space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {pollutantList.map((pollutant) => (
              <motion.div key={pollutant.key} variants={itemVariants} className="glass rounded-xl p-6">
                <label className="block text-sm font-semibold mb-3">{pollutant.label}</label>
                <input
                  type="number"
                  name={pollutant.key}
                  min="0"
                  max={pollutant.max}
                  step="0.1"
                  value={pollutants[pollutant.key as keyof typeof pollutants]}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white/5 dark:bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="text-right text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Max: {pollutant.max} {pollutant.unit}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Results */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* AQI Gauge */}
            <motion.div
              className="glass rounded-2xl p-8 flex justify-center"
              variants={itemVariants}
            >
              <AQIGauge aqi={aqi} size="large" />
            </motion.div>

            {/* Stage Info */}
            <motion.div
              className={`glass rounded-2xl p-8 text-center border-l-4`}
              style={{ borderLeftColor: stageInfo.color }}
              variants={itemVariants}
            >
              <h3 className={`text-2xl font-bold ${stageInfo.textColor} mb-3`}>
                {stageInfo.icon} {stageInfo.label}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">{stageInfo.description}</p>
              <div className="space-y-2">
                {stageInfo.recommendations.map((rec, i) => (
                  <p key={i} className="text-sm">
                    ✓ {rec}
                  </p>
                ))}
              </div>
            </motion.div>

            {/* Contribution Chart */}
            <motion.div variants={itemVariants}>
              <PollutantChart
                data={[
                  { name: 'PM2.5', value: pollutants.pm25, color: '#EF4444' },
                  { name: 'PM10', value: pollutants.pm10, color: '#F97316' },
                  { name: 'NO2', value: pollutants.no2, color: '#F59E0B' },
                  { name: 'SO2', value: pollutants.so2, color: '#FBBF24' },
                  { name: 'O3', value: pollutants.o3, color: '#10B981' },
                ]}
                type="pie"
                title="Pollutant Distribution"
                height={300}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ManualPrediction;
