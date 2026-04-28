import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

interface PollutantData {
  name: string;
  value: number;
  color?: string;
  previous?: number;
}

interface PollutantChartProps {
  data: PollutantData[];
  type?: 'bar' | 'line' | 'pie';
  title?: string;
  animated?: boolean;
  height?: number;
}

export const PollutantChart: React.FC<PollutantChartProps> = ({
  data,
  type = 'bar',
  title,
  animated = true,
  height = 300,
}) => {
  const chartConfig = {
    contentStyle: {
      backgroundColor: 'rgba(15, 23, 42, 0.88)',
      border: '1px solid rgba(148, 163, 184, 0.25)',
      borderRadius: '12px',
      backdropFilter: 'blur(12px)',
      boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
    },
    textStyle: {
      color: '#e2e8f0',
    },
  };

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 50 }}
            >
              <defs>
                <linearGradient id="pollutantBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity={1} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="rgba(148, 163, 184, 0.15)" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                {...chartConfig}
                formatter={(value) => [`${typeof value === 'number' ? value.toFixed(2) : value}`, 'Value']}
              />
              <Bar dataKey="value" fill="url(#pollutantBarGradient)" radius={[10, 10, 0, 0]} animationDuration={1200}>
                {data.map((entry, index) => (
                  <Cell key={`bar-cell-${index}`} fill={entry.color || '#0EA5E9'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip {...chartConfig} />
              <Legend />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0EA5E9"
                dot={{ fill: '#0EA5E9', r: 5 }}
                activeDot={{ r: 7 }}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value.toFixed(1)}%`}
                innerRadius={58}
                outerRadius={108}
                paddingAngle={2}
                fill="#8884d8"
                dataKey="value"
                animationDuration={1000}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color || ['#0EA5E9', '#A855F7', '#F97316', '#10B981'][index % 4]}
                  />
                ))}
              </Pie>
              <Tooltip {...chartConfig} />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      className="glass p-6 rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl relative overflow-hidden"
      initial={animated ? { opacity: 0, y: 20 } : undefined}
      animate={animated ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6 }}
      whileHover={{ scale: 1.01, boxShadow: '0 0 36px rgba(14, 165, 233, 0.22)' }}
    >
      <motion.div
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-blue-400/10 blur-3xl pointer-events-none"
        animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-12 -left-10 w-40 h-40 rounded-full bg-purple-400/10 blur-3xl pointer-events-none"
        animate={{ x: [0, -15, 0], y: [0, 8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {title && (
        <motion.h3
          className="text-lg font-semibold text-slate-900 dark:text-white mb-6 relative z-10"
          initial={animated ? { opacity: 0 } : undefined}
          animate={animated ? { opacity: 1 } : undefined}
          transition={{ delay: 0.2 }}
        >
          {title}
        </motion.h3>
      )}
      <motion.div
        className="relative z-10"
        initial={animated ? { opacity: 0, scale: 0.95 } : undefined}
        animate={animated ? { opacity: 1, scale: 1 } : undefined}
        transition={{ delay: 0.1, duration: 0.6 }}
      >
        {renderChart()}
      </motion.div>
    </motion.div>
  );
};

export default PollutantChart;
