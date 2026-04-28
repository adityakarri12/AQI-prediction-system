import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import { LottieIcon } from '../LottieIcon';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { HiArrowRight } from 'react-icons/hi';
import { Link } from 'react-router-dom';

export const Home: React.FC = () => {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);
  const [partnershipAnimationData, setPartnershipAnimationData] = useState<Record<string, unknown> | null>(null);
  const [aiAnimationData, setAiAnimationData] = useState<Record<string, unknown> | null>(null);
  const [aiError, setAiError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<number | null>(null);

  useEffect(() => {
    const loadAnimations = async () => {
      // Load Greenify
      try {
        const response1 = await fetch('/animations/Greenify the Earth.json');
        if (response1.ok) {
          const data = await response1.json();
          setAnimationData(data);
        }
      } catch (err) {
        console.error('Error loading Greenify:', err);
      }

      // Load Partnership
      try {
        const response2 = await fetch('/animations/Partnership.json');
        if (response2.ok) {
          const data = await response2.json();
          setPartnershipAnimationData(data);
        }
      } catch (err) {
        console.error('Error loading Partnership:', err);
      }

      // Load AI
      try {
        const response3 = await fetch('/animations/artificial intelligence.json');
        if (response3.ok) {
          const data = await response3.json();
          setAiAnimationData(data);
        } else {
          console.error('Failed to load AI animation (404 or other). Check public/animations/artificial intelligence.json');
          setAiError(true);
        }
      } catch (err) {
        console.error('Error loading AI animation:', err);
        setAiError(true);
      }
      
      setLoading(false);
    };

    loadAnimations();
  }, []);

  const features = [
    {
      lottieFile: 'live.json',
      icon: '📍',
      title: 'Live AQI Monitoring',
      desc: 'Real-time air quality data with automatic geolocation detection',
    },
    {
      lottieFile: 'RobotSaludando.json',
      icon: '🤖',
      title: 'AI Predictions',
      desc: 'Machine learning-based AQI predictions from environmental inputs',
    },
    {
      lottieFile: 'Creative Idea.json',
      icon: '💡',
      title: 'Explainable AI',
      desc: 'Understand how predictions are made with feature importance analysis',
    },
    {
      lottieFile: 'Questioning.json',
      icon: '🌍',
      title: 'What-If Analysis',
      desc: 'Simulate different scenarios to see impact on air quality',
    },
    {
      lottieFile: 'Carbon dioxide emissions from factory..json',
      icon: '🏭',
      title: 'Source Estimation',
      desc: 'Identify pollution sources and their contribution levels',
    },
    {
      lottieFile: 'Heart Rate.json',
      icon: '🏥',
      title: 'Health Remedies',
      desc: 'Get personalized health recommendations based on AQI levels',
    },
  ];

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-green-50 via-teal-50 to-emerald-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 relative overflow-hidden">
      {/* Background Animation Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={`leaf-${i}`}
            className="absolute text-2xl opacity-20 will-change-transform"
            initial={{ top: -50, left: `${Math.random() * 100}%`, rotate: 0 }}
            animate={{ 
              top: '110vh', 
              rotate: 360,
              x: [0, Math.random() * 100 - 50, 0] 
            }}
            transition={{ 
              duration: 5 + Math.random() * 5, 
              delay: Math.random() * 5, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          >
            🍃
          </motion.div>
        ))}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`bubble-${i}`}
            className="absolute rounded-full bg-green-400/10 dark:bg-green-600/10 will-change-transform"
            style={{ width: Math.random() * 30 + 10, height: Math.random() * 30 + 10 }}
            initial={{ bottom: -50, left: `${Math.random() * 100}%` }}
            animate={{ bottom: '110vh', x: [0, Math.random() * 50 - 25, 0] }}
            transition={{ duration: 4 + Math.random() * 6, delay: Math.random() * 5, repeat: Infinity, ease: "linear" }}
          />
        ))}
        {/* Clouds - Moving horizontally */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`cloud-${i}`}
            className="absolute text-4xl opacity-10 will-change-transform"
            initial={{ top: `${Math.random() * 60}%`, left: -100 }}
            animate={{ left: '110vw' }}
            transition={{ 
              duration: 15 + Math.random() * 10, 
              delay: Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          >
            ☁️
          </motion.div>
        ))}
        {/* Dust Particles */}
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={`dust-${i}`}
            className="absolute rounded-full bg-slate-400/20 will-change-transform"
            style={{ width: Math.random() * 4 + 2, height: Math.random() * 4 + 2 }}
            initial={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%` }}
            animate={{ y: [0, -30, 0], x: [0, 20, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Lottie Animation */}
          <motion.div variants={itemVariants} className="mb-8 flex justify-center">
            <div className="w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              {animationData ? (
                <Lottie 
                  animationData={animationData}
                  loop={true}
                  autoplay={true}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : !loading ? (
                <div className="text-slate-400 text-center">Animation not loaded</div>
              ) : (
                <div className="text-slate-400 text-center">Loading...</div>
              )}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-4 flex flex-wrap items-center justify-center gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 relative flex items-center justify-center flex-shrink-0">
                {aiAnimationData ? (
                  <Lottie
                    animationData={aiAnimationData}
                    loop={true}
                    autoplay={true}
                    className="w-full h-full"
                  />
                ) : (
                  /* Fallback to verify position if file fails to load */
                  <div className={`w-full h-full rounded-full flex items-center justify-center text-xs ${aiError ? 'bg-red-100 text-red-500' : 'bg-slate-200 dark:bg-slate-800 animate-pulse'}`}>
                    {aiError ? '!' : ''}
                  </div>
                )}
              </div>
              <span>AQI Prediction System</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
              AI-powered air quality monitoring and prediction platform. Make informed decisions about your health and environment with real-time data and intelligent forecasts.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="flex gap-4 justify-center flex-wrap mb-12">
            <Link to="/predict-aqi">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-lg flex items-center gap-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(59, 130, 246, 0.4)' }}
                whileTap={{ scale: 0.95 }}
              >
                Try Predictions <HiArrowRight className="text-xl" />
              </motion.button>
            </Link>
            <Link to="/live-aqi">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-lg flex items-center gap-3 border-2 border-blue-500 text-blue-600 dark:text-blue-400 hover:shadow-lg"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(59, 130, 246, 0.3)' }}
                whileTap={{ scale: 0.95 }}
              >
                Live Data <HiArrowRight className="text-xl" />
              </motion.button>
            </Link>
          </motion.div>
        </motion.div>

        {/* What We Do */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Text */}
            <motion.div variants={itemVariants} className="space-y-6">
              <h2 className="text-4xl font-bold">What We Do</h2>
              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Our platform combines real-time environmental data with advanced machine learning algorithms to provide accurate air quality predictions. We help individuals, communities, and organizations understand and respond to air pollution challenges.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🌍</span>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">Real-Time Monitoring</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Track air quality data across locations</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🤖</span>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">AI Predictions</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Advanced ML models for accurate forecasts</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💡</span>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">Actionable Insights</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Explainable AI for better understanding</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Animation */}
            <motion.div variants={itemVariants} className="flex justify-center">
              <div className="w-80 h-80 flex items-center justify-center">
                {partnershipAnimationData ? (
                  <Lottie
                    animationData={partnershipAnimationData}
                    loop={true}
                    autoplay={true}
                    style={{ width: '100%', height: '100%' }}
                  />
                ) : (
                  <div className="text-slate-400 text-center">Loading animation...</div>
                )}
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Features Grid */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-12 text-center">
            Key Features
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                className="relative rounded-2xl p-8 overflow-hidden cursor-pointer group"
                variants={itemVariants}
                onMouseEnter={() => setHoveredFeature(idx)}
                onMouseLeave={() => setHoveredFeature(null)}
                onClick={() => setSelectedFeature(idx)}
                whileHover={{ translateY: -5 }}
              >
                {/* Hover Effects: Bubbles and Sparkles */}
                <AnimatePresence>
                  {hoveredFeature === idx && (
                    <motion.div 
                      className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {[...Array(6)].map((_, i) => (
                        <motion.div
                          key={`hover-bubble-${i}`}
                          className="absolute bg-white/50 dark:bg-white/30 rounded-full shadow-sm will-change-transform"
                          initial={{ bottom: -20, left: `${Math.random() * 100}%`, opacity: 0 }}
                          animate={{ bottom: '120%', opacity: [0, 0.8, 0] }}
                          transition={{ duration: 1.5 + Math.random(), repeat: Infinity, delay: Math.random() * 0.5 }}
                          style={{ width: Math.random() * 15 + 10, height: Math.random() * 15 + 10 }}
                        />
                      ))}
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={`hover-sparkle-${i}`}
                          className="absolute text-yellow-300/70 text-xs will-change-transform"
                          initial={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, scale: 0 }}
                          animate={{ scale: [0, 1.2, 0], rotate: 180 }}
                          transition={{ duration: 1 + Math.random(), repeat: Infinity, delay: Math.random() }}
                        >
                          ✨
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Animated background color with bright gradient */}
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, ${[
                      'rgba(34, 197, 94, 0.2)',   // Green
                      'rgba(59, 130, 246, 0.2)',  // Blue
                      'rgba(249, 115, 22, 0.2)',  // Orange
                      'rgba(168, 85, 247, 0.2)',  // Purple
                      'rgba(6, 182, 212, 0.2)',   // Cyan
                      'rgba(239, 68, 68, 0.2)'    // Red
                    ][idx]}, ${[
                      'rgba(34, 197, 94, 0.05)',
                      'rgba(59, 130, 246, 0.05)',
                      'rgba(249, 115, 22, 0.05)',
                      'rgba(168, 85, 247, 0.05)',
                      'rgba(6, 182, 212, 0.05)',
                      'rgba(239, 68, 68, 0.05)'
                    ][idx]})`
                  }}
                  initial={{ opacity: 0 }}
                  animate={
                    hoveredFeature === idx ? { opacity: 1 } : { opacity: 0 }
                  }
                  transition={{ duration: 0.3 }}
                />

                {/* Base glass background */}
                <div className="absolute inset-0 glass rounded-2xl" />

                {/* Content */}
                <div className="relative z-10">
                  <motion.div
                    className="mb-4 flex justify-center"
                    animate={hoveredFeature === idx ? { scale: 1.2 } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {'lottieFile' in feature && feature.lottieFile ? (
                      <LottieIcon animationFile={feature.lottieFile} size="lg" />
                    ) : (
                      <div className="text-5xl">{feature.icon}</div>
                    )}
                  </motion.div>
                  <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="text-slate-700 dark:text-slate-300">{feature.desc}</p>
                </div>

                {/* Hover shadow with bright colors */}
                <motion.div
                  className="absolute inset-0 rounded-2xl shadow-lg pointer-events-none"
                  animate={{
                    boxShadow: hoveredFeature === idx
                      ? `0 0 80px ${[
                          'rgba(168, 85, 247, 0.8)', // Purple glow for Green box
                          'rgba(249, 115, 22, 0.8)',  // Orange glow for Blue box
                          'rgba(59, 130, 246, 0.8)',  // Blue glow for Orange box
                          'rgba(34, 197, 94, 0.8)',   // Green glow for Purple box
                          'rgba(239, 68, 68, 0.8)',   // Red glow for Cyan box
                          'rgba(6, 182, 212, 0.8)'    // Cyan glow for Red box
                        ][idx]}`
                      : '0 0 0 rgba(0, 0, 0, 0)',
                  }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>
            ))}
          </div>

          {/* Enlarged Animation Modal on Click */}
          {selectedFeature !== null && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedFeature(null)}
            >
              <motion.div
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl max-w-sm w-full relative overflow-hidden"
                initial={{ scale: 0.5, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.5, opacity: 0, y: 50 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button */}
                <motion.button
                  className="absolute top-3 right-3 z-10 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-white/50 dark:bg-black/50 rounded-full p-1"
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedFeature(null)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>

                <div className="w-full h-72 flex items-center justify-center mx-auto mb-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                  {selectedFeature !== null && 'lottieFile' in features[selectedFeature] && features[selectedFeature].lottieFile ? (
                    <LottieIcon
                      animationFile={features[selectedFeature].lottieFile as string}
                      size="xl"
                    />
                  ) : selectedFeature !== null ? (
                    <div className="text-8xl">{features[selectedFeature].icon}</div>
                  ) : null}
                </div>

                {selectedFeature !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-center"
                  >
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                      {features[selectedFeature].title}
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
                      {features[selectedFeature].desc}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </motion.section>

        {/* Concept Section */}
        <motion.section
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-8 text-center">
            Basic Concept
          </motion.h2>
          <motion.div
            className="glass rounded-2xl p-12 max-w-4xl mx-auto border-2 border-transparent"
            variants={itemVariants}
            whileHover={{
              borderColor: [
                "rgba(34, 197, 94, 0.8)",   // Green
                "rgba(59, 130, 246, 0.8)",  // Blue
                "rgba(168, 85, 247, 0.8)",  // Purple
                "rgba(239, 68, 68, 0.8)",   // Red
                "rgba(249, 115, 22, 0.8)",  // Orange
                "rgba(34, 197, 94, 0.8)",   // Back to Green
              ],
              boxShadow: [
                "0 0 30px rgba(34, 197, 94, 0.3)",
                "0 0 30px rgba(59, 130, 246, 0.3)",
                "0 0 30px rgba(168, 85, 247, 0.3)",
                "0 0 30px rgba(239, 68, 68, 0.3)",
                "0 0 30px rgba(249, 115, 22, 0.3)",
                "0 0 30px rgba(34, 197, 94, 0.3)",
              ],
              transition: {
                duration: 3,
                repeat: Infinity,
                ease: "linear"
              }
            }}
          >
            <div className="space-y-6 text-slate-700 dark:text-slate-300">
              <p>
                <strong>AQI (Air Quality Index)</strong> is a standardized measure used to communicate how polluted the air currently is or how polluted it is forecast to become. It combines measurements of several pollutants into a single number and color symbol.
              </p>
              <p>
                Our system analyzes multiple air quality parameters including:
              </p>
              <ul className="space-y-2 ml-4">
                <li>✓ PM2.5 (Fine Particulate Matter)</li>
                <li>✓ PM10 (Coarse Particulate Matter)</li>
                <li>✓ NO₂ (Nitrogen Dioxide)</li>
                <li>✓ SO₂ (Sulfur Dioxide)</li>
                <li>✓ O₃ (Ozone)</li>
                <li>✓ CO (Carbon Monoxide)</li>
              </ul>
              <p>
                Using these parameters along with environmental factors like temperature, humidity, and wind speed, our AI model predicts future AQI values and provides actionable recommendations for health and mitigation strategies.
              </p>
            </div>
          </motion.div>
        </motion.section>

        {/* CTA Section */}
        <motion.section
          className="text-center py-20 mb-20"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-8">
            Ready to Check Air Quality?
          </motion.h2>
          <motion.div variants={itemVariants} className="flex gap-4 justify-center flex-wrap">
            <Link to="/live-aqi">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-lg bg-gradient-to-r from-green-500 to-teal-600 text-white hover:shadow-lg"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(34, 197, 94, 0.4)' }}
                whileTap={{ scale: 0.95 }}
              >
                Check Live AQI Now
              </motion.button>
            </Link>
            <Link to="/predict-aqi">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-lg border-2 border-green-500 text-green-600 dark:text-green-400 hover:shadow-lg"
                whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(34, 197, 94, 0.3)' }}
                whileTap={{ scale: 0.95 }}
              >
                Make Predictions
              </motion.button>
            </Link>
          </motion.div>
        </motion.section>
      </div>
    </div>
  );
};

export default Home;
