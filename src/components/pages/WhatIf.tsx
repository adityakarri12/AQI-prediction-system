import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { getAQIStageInfo } from '../../utils/aqiUtils';

export const WhatIf: React.FC = () => {
  const [parameters, setParameters] = useState({
    trafficIncrease: 0,
    industrialActivity: 0,
    temperatureChange: 0,
    windSpeedChange: 0,
  });

  const baselineAQI = 87;
  
  const calculateProjectedAQI = useMemo(() => {
    const trafficImpact = parameters.trafficIncrease * 0.8; // Traffic increases AQI
    const industrialImpact = parameters.industrialActivity * 0.6;
    const tempImpact = -parameters.temperatureChange * 0.3; // Higher temp reduces AQI
    const windImpact = -parameters.windSpeedChange * 0.5; // Higher wind reduces AQI

    return Math.max(0, baselineAQI + trafficImpact + industrialImpact + tempImpact + windImpact);
  }, [parameters]);

  const projectionData = useMemo(() => {
    const data = [];
    for (let i = 0; i <= 100; i += 10) {
      const tempData = { ...parameters, trafficIncrease: i };
      const trafficImpact = tempData.trafficIncrease * 0.8;
      const industrialImpact = tempData.industrialActivity * 0.6;
      const tempImpact = -tempData.temperatureChange * 0.3;
      const windImpact = -tempData.windSpeedChange * 0.5;
      const projectedAQI = Math.max(
        0,
        baselineAQI + trafficImpact + industrialImpact + tempImpact + windImpact
      );
      data.push({
        traffic: i,
        AQI: projectedAQI,
      });
    }
    return data;
  }, [parameters]);

  const currentStage = getAQIStageInfo(baselineAQI);
  const projectedStage = getAQIStageInfo(calculateProjectedAQI);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParameters({
      ...parameters,
      [e.target.name]: parseFloat(e.target.value),
    });
  };

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-12 text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl font-bold mb-4">
            🔮 What-If Analysis
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Explore how different scenarios affect air quality
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Parameters */}
          <motion.div
            className="glass rounded-2xl p-8"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-semibold mb-6">Adjust Parameters</h2>
            <div className="space-y-6">
              {[
                { key: 'trafficIncrease', label: 'Traffic Increase (%)', max: 100 },
                { key: 'industrialActivity', label: 'Industrial Activity (%)', max: 100 },
                { key: 'temperatureChange', label: 'Temperature Change (°C)', max: 20, min: -20 },
                { key: 'windSpeedChange', label: 'Wind Speed Change (m/s)', max: 20, min: -10 },
              ].map((param, i) => (
                <motion.div
                  key={param.key}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <label className="block text-sm font-medium mb-2">{param.label}</label>
                  <input
                    type="range"
                    name={param.key}
                    min={param.min || 0}
                    max={param.max}
                    step="1"
                    value={parameters[param.key as keyof typeof parameters]}
                    onChange={handleChange}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span>{param.min || 0}</span>
                    <span className="font-semibold">
                      {parameters[param.key as keyof typeof parameters]}
                    </span>
                    <span>{param.max}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Comparison */}
          <motion.div
            className="glass rounded-2xl p-8"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-semibold mb-6">Impact Analysis</h2>
            <div className="space-y-4">
              <motion.div
                className="p-4 bg-white/10 dark:bg-white/5 rounded-lg"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Baseline AQI</p>
                <p className={`text-3xl font-bold ${currentStage.textColor}`}>
                  {Math.round(baselineAQI)}
                </p>
              </motion.div>

              <motion.div
                className={`p-4 rounded-lg border-l-4`}
                style={{ borderLeftColor: projectedStage.color, backgroundColor: `${projectedStage.color}15` }}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Projected AQI</p>
                <p className={`text-3xl font-bold ${projectedStage.textColor}`}>
                  {Math.round(calculateProjectedAQI)}
                </p>
                <p className={`text-sm mt-2 ${projectedStage.textColor}`}>
                  {projectedStage.icon} {projectedStage.label}
                </p>
              </motion.div>

              <motion.div
                className="p-4 bg-blue-100/20 dark:bg-blue-900/20 rounded-lg text-sm"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <p className="font-semibold text-blue-700 dark:text-blue-400 mb-2">Recommendation</p>
                <p className={`${calculateProjectedAQI > baselineAQI ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>
                  {calculateProjectedAQI > baselineAQI
                    ? '⚠️ Current parameters will worsen air quality'
                    : '✓ Current parameters will improve air quality'}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Projection Chart */}
        <motion.div
          className="glass rounded-2xl p-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-xl font-semibold mb-6">Traffic Impact Projection</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="traffic" label={{ value: 'Traffic Increase (%)', position: 'insideBottomRight', offset: -5 }} />
              <YAxis label={{ value: 'AQI', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="AQI"
                stroke="#0EA5E9"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
};

export default WhatIf;
