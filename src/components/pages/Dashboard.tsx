import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { containerVariants, itemVariants } from '../../utils/helpers';

// Mock data for dashboard
const generateTrendData = () => {
  const data = [];
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      AQI: Math.max(0, 85 + Math.random() * 80 - 40),
      PM25: Math.max(0, 25 + Math.random() * 30 - 15),
    });
  }
  return data;
};

const generatePollutantData = () => [
  { name: 'PM2.5', value: 40 },
  { name: 'PM10', value: 25 },
  { name: 'NO2', value: 18 },
  { name: 'SO2', value: 10 },
  { name: 'Other', value: 7 },
];

const generateStageDistribution = () => [
  { name: 'Good', value: 15 },
  { name: 'Safe', value: 25 },
  { name: 'Moderate', value: 35 },
  { name: 'Risk', value: 20 },
  { name: 'Highly Risk', value: 5 },
];

export const Dashboard: React.FC = () => {
  const trendData = useMemo(() => generateTrendData(), []);
  const pollutantData = useMemo(() => generatePollutantData(), []);
  const stageData = useMemo(() => generateStageDistribution(), []);

  const stats = [
    { label: 'Current AQI', value: '87', unit: '', color: 'yellow' },
    { label: 'Avg This Month', value: '95', unit: '', color: 'orange' },
    { label: 'Highest', value: '312', unit: '', color: 'red' },
    { label: 'Days Good', value: '5', unit: 'days', color: 'green' },
  ];

  const colors = ['#10B981', '#6EE7B7', '#FCD34D', '#F97316', '#DC2626'];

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
            📈 Air Quality Dashboard
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Comprehensive overview of air pollution trends and statistics
          </motion.p>
        </motion.div>

        {/* KPI Cards */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              className="glass rounded-xl p-6 text-center"
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{stat.label}</p>
              <p className={`text-3xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400`}>
                {stat.value}
                {stat.unit && <span className="text-sm ml-1">{stat.unit}</span>}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* AQI Trend */}
          <motion.div className="glass rounded-2xl p-8" variants={itemVariants}>
            <h2 className="text-xl font-semibold mb-6">AQI Trend (30 Days)</h2>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '12px',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="AQI" stroke="#0EA5E9" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pollutant Distribution */}
          <motion.div className="glass rounded-2xl p-8" variants={itemVariants}>
            <h2 className="text-xl font-semibold mb-6">Pollutant Composition</h2>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={pollutantData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pollutantData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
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
        </motion.div>

        {/* Stage Distribution */}
        <motion.div
          className="glass rounded-2xl p-8 mb-12"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-xl font-semibold mb-6">AQI Stage Distribution</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={stageData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '12px',
                }}
              />
              <Bar dataKey="value" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quick Insights */}
        <motion.div
          className="glass rounded-2xl p-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-2xl font-semibold mb-6">Quick Insights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: '📊 Trend Analysis',
                insight: 'AQI has increased by 12% this month, primarily due to increased traffic.',
              },
              {
                title: '🚗 Traffic Impact',
                insight: 'Rush hours show 40% higher AQI. Peak pollution: 07:00-09:00 and 17:00-19:00.',
              },
              {
                title: '🌡️ Weather Effect',
                insight: 'Lower wind speeds correlate with 35% higher AQI levels.',
              },
              {
                title: '⚠️ Critical Days',
                insight: 'Expect moderate-risk days during winter months due to temperature inversions.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="bg-white/10 dark:bg-white/5 rounded-lg p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.insight}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
