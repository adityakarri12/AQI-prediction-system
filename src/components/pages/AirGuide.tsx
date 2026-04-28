import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LottieIcon } from '../LottieIcon';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { AQI_STAGES } from '../../utils/aqiUtils';
import type { AQIStageInfo } from '../../utils/aqiUtils';

export const AirGuide: React.FC = () => {
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [hoveredPollutant, setHoveredPollutant] = useState<number | null>(null);
  const [flippedPollutants, setFlippedPollutants] = useState<Record<string, boolean>>({});

  const togglePollutantFlip = (pollutantId: string) => {
    setFlippedPollutants((prev) => ({
      ...prev,
      [pollutantId]: !prev[pollutantId],
    }));
  };

  const stageAnimations = [
    'save environment.json',
    'Thumbs Up.json',
    'Alert.json',
    'Alert high.json',
    'Incorrect.json',
    'Incorrect.json',
  ];

  const pollutants = [
    {
      id: 'pm25',
      name: 'PM2.5',
      emoji: '🌫️',
      fullName: 'Fine Particulate Matter',
      desc: 'Fine inhalable particles, with diameters that are generally 2.5 micrometers and smaller. They can penetrate deep into the lungs and enter the bloodstream.',
      causes: ['Vehicle exhausts', 'Wood burning', 'Industrial processes', 'Forest fires'],
      effects: ['Respiratory infections', 'Heart disease', 'Lung cancer', 'Asthma attacks'],
      reduce: ['Use air purifiers', 'Wear N95 masks', 'Avoid outdoor exercise', 'Keep windows closed'],
      color: 'from-blue-400 to-indigo-500'
    },
    {
      id: 'pm10',
      name: 'PM10',
      emoji: '💨',
      fullName: 'Coarse Particulate Matter',
      desc: 'Inhalable particles, with diameters that are generally 10 micrometers and smaller. Includes dust, pollen, and mold.',
      causes: ['Dust from roads', 'Construction sites', 'Agricultural operations', 'Industrial sources'],
      effects: ['Eye, nose and throat irritation', 'Coughing', 'Breathing difficulties', 'Aggravated asthma'],
      reduce: ['Wet mopping', 'Avoid dusty areas', 'Use door mats', 'Keep windows closed on windy days'],
      color: 'from-emerald-400 to-teal-500'
    },
    {
      id: 'no2',
      name: 'NO₂',
      emoji: '🚗',
      fullName: 'Nitrogen Dioxide',
      desc: 'A reddish-brown gas that has a characteristic sharp, biting odor and is a prominent air pollutant.',
      causes: ['Burning of fuel', 'Car emissions', 'Power plants', 'Off-road equipment'],
      effects: ['Airway inflammation', 'Reduced lung function', 'Increased asthma attacks', 'Respiratory symptoms'],
      reduce: ['Maintain vehicles', 'Use electric appliances', 'Avoid idling cars', 'Use public transport'],
      color: 'from-orange-400 to-red-500'
    },
    {
      id: 'so2',
      name: 'SO₂',
      emoji: '🏭',
      fullName: 'Sulfur Dioxide',
      desc: 'A toxic gas with a pungent, irritating smell. It is released naturally by volcanic activity and by industrial processes.',
      causes: ['Burning of fossil fuels', 'Industrial processes', 'Locomotives', 'Ships'],
      effects: ['Eye irritation', 'Shortness of breath', 'Chest tightness', 'Respiratory distress'],
      reduce: ['Use low-sulfur fuels', 'Energy conservation', 'Scrubbers in industries', 'Renewable energy'],
      color: 'from-yellow-400 to-amber-500'
    },
    {
      id: 'co',
      name: 'CO',
      emoji: '🔥',
      fullName: 'Carbon Monoxide',
      desc: 'A colorless, odorless, and tasteless flammable gas that is slightly less dense than air. It is toxic to humans.',
      causes: ['Incomplete combustion', 'Vehicle exhaust', 'Gas stoves', 'Fireplaces'],
      effects: ['Dizziness', 'Headache', 'Confusion', 'Unconsciousness', 'Reduced oxygen delivery'],
      reduce: ['Proper ventilation', 'Regular equipment maintenance', 'CO detectors', 'Avoid indoor burning'],
      color: 'from-gray-400 to-slate-500'
    },
    {
      id: 'o3',
      name: 'O₃',
      emoji: '☀️',
      fullName: 'Ozone',
      desc: 'Ground-level ozone is not emitted directly but created by chemical reactions between oxides of nitrogen (NOx) and VOCs.',
      causes: ['Chemical reactions (NOx + VOCs)', 'Industrial emissions', 'Vehicle exhaust', 'Gasoline vapors'],
      effects: ['Chest pain', 'Coughing', 'Throat irritation', 'Airway inflammation', 'Reduced lung function'],
      reduce: ['Refuel in evenings', 'Conserve energy', 'Limit driving', 'Use environmentally safe paints'],
      color: 'from-cyan-400 to-blue-500'
    }
  ];

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 relative overflow-hidden">
      {/* Background Animation Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`cloud-${i}`}
            className="absolute text-4xl opacity-10 will-change-transform"
            initial={{ top: `${Math.random() * 60}%`, left: -100 }}
            animate={{ left: '110vw' }}
            transition={{ 
              duration: 20 + Math.random() * 10, 
              delay: Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          >
            ☁️
          </motion.div>
        ))}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`bubble-${i}`}
            className="absolute rounded-full bg-blue-400/10 dark:bg-blue-600/10 will-change-transform"
            style={{ width: Math.random() * 50 + 20, height: Math.random() * 50 + 20 }}
            initial={{ bottom: -50, left: `${Math.random() * 100}%` }}
            animate={{ bottom: '110vh', x: [0, Math.random() * 50 - 25, 0] }}
            transition={{ duration: 8 + Math.random() * 6, delay: Math.random() * 5, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section */}
        <motion.div
          className="text-center mb-20 mt-10"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-slate-900 dark:text-white flex items-center justify-center gap-3 sm:gap-4">
            <span className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center flex-shrink-0">
              <LottieIcon animationFile="info.json" size="full" />
            </span>
            <span>Air Quality Guide</span>
          </motion.h1>
          <motion.div variants={itemVariants} className="mb-8 flex justify-center">
             <div className="w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
               <LottieIcon animationFile="Analytics.json" size="full" />
             </div>
          </motion.div>
          <motion.p variants={itemVariants} className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Understand the invisible particles around you. Learn about pollutants, their sources, health impacts, and how the Air Quality Index (AQI) helps protect your well-being.
          </motion.p>
        </motion.div>

        {/* Pollutants Section */}
        <motion.section
          className="mb-0"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-3xl font-bold mb-12 text-center flex items-center justify-center gap-3">
            <span className="text-4xl">🧪</span> Major Pollutants
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pollutants.map((pollutant, idx) => (
              <motion.div
                key={pollutant.id}
                className={`relative group h-full cursor-pointer ${
                  hoveredPollutant === idx ? 'z-20' : ''
                }`}
                variants={itemVariants}
                onMouseEnter={() => setHoveredPollutant(idx)}
                onMouseLeave={() => setHoveredPollutant(null)}
                onClick={() => togglePollutantFlip(pollutant.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    togglePollutantFlip(pollutant.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Flip ${pollutant.name} card`}
                aria-pressed={Boolean(flippedPollutants[pollutant.id])}
                whileHover={{ y: -10 }}
                whileTap={{ scale: 0.99 }}
              >
                {/* Glow Effect */}
                <div
                  className={`absolute -inset-2 z-0 bg-gradient-to-br ${pollutant.color} opacity-0 group-hover:opacity-80 rounded-3xl transition-all duration-500 blur-2xl scale-95 group-hover:scale-105 pointer-events-none`}
                />

                <div className="relative z-10 h-full min-h-[34rem] [perspective:1400px]">
                  <motion.div
                    className="relative h-full w-full [transform-style:preserve-3d]"
                    animate={{
                      rotateY: flippedPollutants[pollutant.id] ? 180 : 0,
                      rotateX: flippedPollutants[pollutant.id] ? 2 : -2,
                      scale: flippedPollutants[pollutant.id] ? 1.015 : 1,
                      boxShadow: flippedPollutants[pollutant.id]
                        ? '0 22px 52px rgba(15, 23, 42, 0.22)'
                        : '0 10px 24px rgba(15, 23, 42, 0.13)',
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.7 }}
                  >
                    <div className="glass h-full p-8 rounded-2xl border border-white/20 dark:border-white/10 relative overflow-hidden flex flex-col bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl [backface-visibility:hidden]">
                      <motion.div
                        className="absolute inset-0 pointer-events-none"
                        animate={{
                          opacity: flippedPollutants[pollutant.id] ? 0.08 : 0.18,
                          background: flippedPollutants[pollutant.id]
                            ? `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))`
                            : `linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04))`,
                        }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                      />
                      {/* Front Side */}
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300">
                          {pollutant.name}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg bg-gradient-to-r ${pollutant.color}`}>
                          {pollutant.id.toUpperCase()}
                        </span>
                      </div>

                      <div className="mb-4 flex items-center justify-center">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${pollutant.color} shadow-lg flex items-center justify-center text-3xl`}>
                          {pollutant.emoji}
                        </div>
                      </div>

                      <div className="flex-grow flex flex-col justify-center">
                        <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wide text-center">{pollutant.fullName}</h4>
                        <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed text-center">
                          {pollutant.desc}
                        </p>

                        <div className="mt-6 grid grid-cols-1 gap-2">
                          <span className="text-xs px-3 py-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-lg text-slate-700 dark:text-slate-200 text-center">
                            Source: {pollutant.causes[0]}
                          </span>
                          <span className="text-xs px-3 py-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-lg text-slate-700 dark:text-slate-200 text-center">
                            Impact: {pollutant.effects[0]}
                          </span>
                          <span className="text-xs px-3 py-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-lg text-slate-700 dark:text-slate-200 text-center">
                            Tip: {pollutant.reduce[0]}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 text-center">
                        Click to flip for full causes, effects & remedies ↻
                      </div>
                    </div>

                    <div className="glass absolute inset-0 h-full p-8 rounded-2xl border border-white/20 dark:border-white/10 overflow-hidden flex flex-col bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl [transform:rotateY(180deg)] [backface-visibility:hidden]">
                      <motion.div
                        className="absolute inset-0 pointer-events-none"
                        animate={{
                          opacity: flippedPollutants[pollutant.id] ? 0.2 : 0.08,
                          background: flippedPollutants[pollutant.id]
                            ? `linear-gradient(315deg, rgba(255,255,255,0.2), rgba(255,255,255,0.02))`
                            : `linear-gradient(315deg, rgba(255,255,255,0.08), rgba(255,255,255,0.01))`,
                        }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                      />
                      {/* Back Side */}
                      <div className="flex-1 flex flex-col gap-3 justify-between pt-0">
                        <div className="rounded-xl bg-white/40 dark:bg-slate-900/30 p-3 border border-slate-200/70 dark:border-slate-700/60 flex-1">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                            <span className="text-red-500">⚠️</span> Causes
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {pollutant.causes.map((cause, i) => (
                              <span key={i} className="text-xs px-2 py-1 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded text-red-700 dark:text-red-300">{cause}</span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/40 dark:bg-slate-900/30 p-3 border border-slate-200/70 dark:border-slate-700/60 flex-1">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                            <span className="text-orange-500">🤒</span> Effects
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {pollutant.effects.map((effect, i) => (
                              <span key={i} className="text-xs px-2 py-1 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/30 rounded text-orange-700 dark:text-orange-300">{effect}</span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl bg-white/40 dark:bg-slate-900/30 p-3 border border-slate-200/70 dark:border-slate-700/60 flex-1">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                            <span className="text-green-500">🛡️</span> How to Reduce
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {pollutant.reduce.map((item, i) => (
                              <span key={i} className="text-xs px-2 py-1 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30 rounded text-green-700 dark:text-green-300">{item}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 text-center">
                        Click again to flip back ↻
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="-mt-12 mb-[-2rem]"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={itemVariants} className="flex justify-center">
            <div className="w-80 h-80 sm:w-[26rem] sm:h-[26rem] lg:w-[30rem] lg:h-[30rem] flex items-center justify-center">
              <LottieIcon animationFile="bar.json" size="full" />
            </div>
          </motion.div>
        </motion.section>

        {/* AQI Stages Section (Moved from Home) */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-4 text-center">
            Understanding AQI Stages
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-300 text-center mb-12 max-w-2xl mx-auto"
          >
            Air Quality Index (AQI) measures air pollution levels. Here are the stages and what they mean:
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {Object.values(AQI_STAGES).map((stage: AQIStageInfo, idx: number) => (
              <motion.div
                key={stage.label}
                className={`relative rounded-2xl p-6 text-white text-center shadow-lg overflow-visible`}
                style={{ backgroundColor: stage.color }}
                variants={itemVariants}
                whileHover={{ scale: 1.05, zIndex: 50, boxShadow: `0 0 40px ${stage.color}` }}
                onMouseEnter={() => setHoveredStage(idx)}
                onMouseLeave={() => setHoveredStage(null)}
              >
                <motion.div
                  className="absolute -top-44 left-1/2 -translate-x-1/2 w-64 h-64 z-50 pointer-events-none flex items-center justify-center"
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={hoveredStage === idx ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.5, y: 20 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <div className="w-full h-full transform scale-150">
                    <LottieIcon 
                      animationFile={stageAnimations[idx] || 'save environment.json'} 
                      size="xl" 
                    />
                  </div>
                </motion.div>

                <div className="text-6xl mb-4">{stage.icon}</div>
                <h3 className="font-bold text-lg mb-2 uppercase">{stage.label}</h3>
                <p className="text-sm font-semibold mb-3">
                  {stage.min} - {stage.max}
                </p>
                <p className="text-xs leading-relaxed">{stage.recommendations[0]}</p>
              </motion.div>
            ))}
          </div>

          {/* Stage Details */}
          <div className="mt-12 space-y-4">
            {Object.values(AQI_STAGES).map((stage: AQIStageInfo, idx: number) => (
              <motion.div
                key={`${stage.label}-detail`}
                className="glass rounded-xl p-6 group"
                variants={itemVariants}
                whileHover={{ 
                  x: 5,
                  backgroundColor: [
                    'rgba(21, 128, 61, 0.95)',  // Good - Dark Green
                    'rgba(134, 239, 172, 0.95)', // Safe - Light Green
                    'rgba(250, 204, 21, 0.95)',  // Moderate - Yellow
                    'rgba(249, 115, 22, 0.95)',  // Risk - Orange
                    'rgba(239, 68, 68, 0.95)',   // Highly Risk - Red
                    'rgba(185, 28, 28, 0.95)'    // Severe
                  ][idx],
                  boxShadow: [
                    '0 0 25px rgba(21, 128, 61, 0.6)',
                    '0 0 25px rgba(134, 239, 172, 0.6)',
                    '0 0 25px rgba(250, 204, 21, 0.6)',
                    '0 0 25px rgba(249, 115, 22, 0.6)',
                    '0 0 25px rgba(239, 68, 68, 0.6)',
                    '0 0 25px rgba(185, 28, 28, 0.6)'
                  ][idx]
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-4 h-4 rounded-full mt-2 flex-shrink-0"
                    style={{ backgroundColor: stage.color }}
                  />
                  <div>
                    <h4 className="font-bold text-lg mb-2 group-hover:text-black">
                      {stage.icon} {stage.label} ({stage.min}-{stage.max})
                    </h4>
                    <div className="space-y-1">
                      {stage.recommendations.map((rec: string, idx: number) => (
                        <p key={idx} className="text-slate-600 dark:text-slate-400 text-sm group-hover:text-black group-hover:font-bold">
                          • {rec}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default AirGuide;
