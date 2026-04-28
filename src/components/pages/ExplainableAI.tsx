import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { containerVariants, itemVariants } from '../../utils/helpers';

export const ExplainableAI: React.FC = () => {
  const featureImportanceData = [
    { feature: 'PM2.5', importance: 40, color: '#EF4444' },
    { feature: 'Wind Speed', importance: 25, color: '#3B82F6' },
    { feature: 'Temperature', importance: 18, color: '#F59E0B' },
    { feature: 'Humidity', importance: 12, color: '#10B981' },
    { feature: 'PM10', importance: 5, color: '#F97316' },
  ];

  const shapExplanation = [
    {
      factor: 'High PM2.5 levels',
      impact: '+80 AQI',
      reason: 'Fine particulates directly indicate poor air quality',
    },
    {
      factor: 'Low wind speed',
      impact: '+35 AQI',
      reason: 'Pollutants accumulate without dispersion',
    },
    {
      factor: 'High temperature',
      impact: '-25 AQI',
      reason: 'Temperature helps identify atmospheric mixing',
    },
    {
      factor: 'High humidity',
      impact: '+15 AQI',
      reason: 'Moisture affects pollutant interactions',
    },
  ];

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
            🧠 Explainable AI
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Understand how our model predicts AQI and which factors matter most
          </motion.p>
        </motion.div>

        {/* Feature Importance */}
        <motion.div
          className="glass rounded-2xl p-8 mb-12"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-2xl font-semibold mb-8">Feature Importance Analysis</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={featureImportanceData}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="feature" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis label={{ value: 'Importance %', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '12px',
                }}
              />
              <Bar dataKey="importance" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* SHAP Explanation */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
            <h2 className="text-2xl font-semibold">SHAP Explanation Values</h2>
            {shapExplanation.map((item, i) => (
              <motion.div
                key={i}
                className="glass rounded-xl p-6"
                variants={itemVariants}
                whileHover={{ x: 10 }}
              >
                <h3 className="font-semibold mb-2">{item.factor}</h3>
                <p className={`text-lg font-bold mb-2 ${item.impact.startsWith('+') ? 'text-red-500' : 'text-green-500'}`}>
                  {item.impact}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.reason}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Model Explanation */}
          <motion.div className="glass rounded-2xl p-8" variants={itemVariants}>
            <h2 className="text-2xl font-semibold mb-6">How Our Model Works</h2>
            <div className="space-y-6">
              {[
                {
                  step: '1',
                  title: 'Data Collection',
                  description: 'We collect real-time data from environmental sensors',
                },
                {
                  step: '2',
                  title: 'Feature Engineering',
                  description: 'Transform raw data into meaningful features',
                },
                {
                  step: '3',
                  title: 'ML Model Processing',
                  description: 'Apply trained neural networks for prediction',
                },
                {
                  step: '4',
                  title: 'Interpretation',
                  description: 'SHAP values explain each prediction outcome',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  className="flex gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold flex-shrink-0">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Model Performance */}
        <motion.div
          className="glass rounded-2xl p-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-2xl font-semibold mb-6">Model Performance Metrics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { metric: 'Accuracy', value: '94.2%', color: 'green' },
              { metric: 'Precision', value: '92.8%', color: 'blue' },
              { metric: 'Recall', value: '93.5%', color: 'purple' },
              { metric: 'F1-Score', value: '93.1%', color: 'orange' },
            ].map((item, i) => (
              <motion.div
                key={i}
                className={`bg-${item.color}-100 dark:bg-${item.color}-900/30 rounded-lg p-6 text-center`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{item.metric}</p>
                <p className={`text-3xl font-bold text-${item.color}-600 dark:text-${item.color}-400`}>
                  {item.value}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ExplainableAI;
