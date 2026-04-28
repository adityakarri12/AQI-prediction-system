import React from 'react';
import { motion } from 'framer-motion';
import { getAQIStageInfo } from '../utils/aqiUtils';

interface AQIGaugeProps {
  aqi: number;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  animated?: boolean;
}

export const AQIGauge: React.FC<AQIGaugeProps> = ({
  aqi,
  size = 'medium',
  showLabel = true,
  animated = true,
}) => {
  const stageInfo = getAQIStageInfo(aqi);
  const percentage = Math.min((aqi / 400) * 100, 100);

  const sizes = {
    small: { container: 120, gauge: 100, text: 'text-sm' },
    medium: { container: 200, gauge: 170, text: 'text-xl' },
    large: { container: 300, gauge: 260, text: 'text-3xl' },
  };

  const dims = sizes[size];

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Gauge Container */}
      <motion.div
        className="relative"
        style={{
          width: dims.container,
          height: dims.container,
        }}
        initial={animated ? { scale: 0, opacity: 0 } : undefined}
        animate={animated ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* SVG Gauge */}
        <svg
          className="w-full h-full"
          viewBox="0 0 200 200"
          style={{
            filter: 'drop-shadow(0 5px 15px rgba(0, 0, 0, 0.2))',
          }}
        >
          {/* Background circle */}
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-slate-700" />

          {/* Gradient arc background */}
          <defs>
            <linearGradient id="aqiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="25%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>

          {/* Filled arc */}
          <motion.circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="url(#aqiGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            style={{
              strokeDasharray: '424.115',
              strokeDashoffset: 424.115 * (1 - percentage / 100),
            }}
            animate={{ strokeDashoffset: 424.115 * (1 - percentage / 100) }}
            transition={{ duration: 1 }}
            opacity="0.3"
          />
        </svg>

        {/* Value text */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center flex-col"
          initial={animated ? { opacity: 0 } : undefined}
          animate={animated ? { opacity: 1 } : undefined}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <span className={`font-bold ${dims.text} text-slate-900 dark:text-white`}>
            {Math.round(aqi)}
          </span>
          {showLabel && (
            <span className={`text-xs font-semibold ${stageInfo.textColor} mt-1`}>
              {stageInfo.label}
            </span>
          )}
        </motion.div>
      </motion.div>

      {/* Legend */}
      {size === 'large' && (
        <motion.div
          className="flex gap-2 mt-6 text-xs font-semibold"
          initial={animated ? { y: 10, opacity: 0 } : undefined}
          animate={animated ? { y: 0, opacity: 1 } : undefined}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-slate-600 dark:text-slate-400">Good</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
            <span className="text-slate-600 dark:text-slate-400">Safe</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <span className="text-slate-600 dark:text-slate-400">Moderate</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-slate-600 dark:text-slate-400">Risk</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span className="text-slate-600 dark:text-slate-400">High Risk</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AQIGauge;
