import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { containerVariants, itemVariants, mockSourceData } from '../../utils/helpers';

export const SourceEstimation: React.FC = () => {
  const sourceImpactData = [
    { category: 'Traffic', percentage: 40, impact: 'Vehicles emit CO, NO2, and particulates' },
    { category: 'Industry', percentage: 30, impact: 'Manufacturing plants release SO2, PM10' },
    { category: 'Construction', percentage: 20, impact: 'Dust and equipment emissions' },
    { category: 'Domestic', percentage: 10, impact: 'Cooking, heating, waste burning' },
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
            🏭 Source Estimation
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Identify the primary sources of air pollution in your area
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Pie Chart */}
          <motion.div
            className="glass rounded-2xl p-8"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-xl font-semibold mb-6">Pollution Source Distribution</h2>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={sourceImpactData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="percentage"
                >
                  {sourceImpactData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={mockSourceData[index]?.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Impact Details */}
          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {sourceImpactData.map((source, i) => (
              <motion.div
                key={source.category}
                className="glass rounded-xl p-6 border-l-4"
                style={{ borderLeftColor: mockSourceData[i].color }}
                variants={itemVariants}
                whileHover={{ x: 5 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: mockSourceData[i].color }}
                  />
                  <h3 className="text-lg font-semibold">{source.category}</h3>
                </div>
                <p className="text-2xl font-bold mb-2">{source.percentage}%</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{source.impact}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Detailed Analysis */}
        <motion.div
          className="glass rounded-2xl p-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-2xl font-semibold mb-6">Mitigation Strategies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: '🚗 Reduce Traffic Emissions',
                strategies: [
                  'Encourage public transportation',
                  'Implement electric vehicle incentives',
                  'Create low-emission zones',
                  'Promote carpooling programs',
                ],
              },
              {
                title: '🏭 Industrial Controls',
                strategies: [
                  'Stricter emission standards',
                  'Upgrade industrial equipment',
                  'Install air filtration systems',
                  'Regular pollution monitoring',
                ],
              },
              {
                title: '🏗️ Construction Management',
                strategies: [
                  'Dust control measures',
                  'Restrict working hours',
                  'Equipment maintenance',
                  'Site water spraying',
                ],
              },
              {
                title: '🏠 Domestic Improvements',
                strategies: [
                  'Cleaner cooking fuels',
                  'Better waste management',
                  'Green spaces and vegetation',
                  'Public awareness campaigns',
                ],
              },
            ].map((section, i) => (
              <motion.div
                key={i}
                className="bg-white/10 dark:bg-white/5 rounded-lg p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
                <ul className="space-y-2">
                  {section.strategies.map((strategy, j) => (
                    <motion.li
                      key={j}
                      className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (i * 0.1) + (j * 0.05) }}
                    >
                      <span className="text-green-500 mt-0.5">✓</span>
                      {strategy}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SourceEstimation;
