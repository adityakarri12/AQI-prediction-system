import React from 'react';
import { motion } from 'framer-motion';

export const VisualizationBackground: React.FC = () => {
  const bars = [22, 48, 30, 62, 38, 55, 44, 68, 36, 52, 28, 60];
  const points = [
    { x: '8%', y: '58%' },
    { x: '16%', y: '47%' },
    { x: '25%', y: '53%' },
    { x: '36%', y: '38%' },
    { x: '46%', y: '44%' },
    { x: '56%', y: '31%' },
    { x: '66%', y: '36%' },
    { x: '76%', y: '25%' },
    { x: '88%', y: '30%' },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-cyan-50/70 to-indigo-100/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950" />

      <motion.div
        className="absolute -top-20 -left-16 w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl"
        animate={{ x: [0, 20, -10, 0], y: [0, 18, -10, 0], opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-20 right-0 w-96 h-96 rounded-full bg-violet-400/20 blur-3xl"
        animate={{ x: [0, -24, 12, 0], y: [0, 16, -8, 0], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="absolute inset-0 opacity-50 dark:opacity-35">
        <svg className="w-full h-full" viewBox="0 0 1200 900" preserveAspectRatio="none">
          <defs>
            <pattern id="viz-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(59,130,246,0.18)" strokeWidth="0.8" />
            </pattern>
            <linearGradient id="analytics-line" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(34,211,238,0.85)" />
              <stop offset="100%" stopColor="rgba(99,102,241,0.9)" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="1200" height="900" fill="url(#viz-grid)" />

          <polyline
            points="60,550 190,430 300,500 430,330 550,410 680,280 810,340 940,220 1090,280"
            fill="none"
            stroke="url(#analytics-line)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-48 px-8 pb-8 flex items-end gap-3 opacity-35 dark:opacity-30">
        {bars.map((height, index) => (
          <motion.div
            key={`viz-bar-${index}`}
            className="flex-1 rounded-t-md bg-gradient-to-t from-blue-500/70 to-cyan-400/80"
            style={{ height: `${height}%` }}
            animate={{ scaleY: [0.88, 1.12, 0.92, 1], opacity: [0.8, 1, 0.85, 0.95] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: index * 0.12, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {points.map((point, index) => (
        <motion.div
          key={`viz-point-${index}`}
          className="absolute w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.9)]"
          style={{ left: point.x, top: point.y }}
          animate={{ scale: [1, 1.6, 1], opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: index * 0.18 }}
        />
      ))}

      <motion.div
        className="absolute top-24 left-10 text-3xl opacity-70"
        animate={{ y: [0, -8, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        📊
      </motion.div>
      <motion.div
        className="absolute top-40 right-14 text-3xl opacity-70"
        animate={{ y: [0, 8, 0], rotate: [0, -8, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
      >
        📈
      </motion.div>
      <motion.div
        className="absolute bottom-20 right-24 text-3xl opacity-65"
        animate={{ y: [0, -7, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
      >
        🧠
      </motion.div>
    </div>
  );
};

export default VisualizationBackground;
