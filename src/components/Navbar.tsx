import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiMenu, HiX, HiMoon, HiSun } from 'react-icons/hi';
import { useTheme } from '../utils/hooks';
import { LottieIcon } from './LottieIcon';

const navigationItems = [
  { name: 'Home', path: '/', lottie: 'Home.json' },
  { name: 'Air Guide', path: '/air-guide', lottie: 'info.json' },
  { name: 'Live AQI', path: '/live-aqi', lottie: 'live.json' },
  { name: 'Predict AQI', path: '/predict-aqi', lottie: 'RobotSaludando.json' },
  { name: 'Visualizations', path: '/visualizations', lottie: 'abcd.json' },
  { name: 'About', path: '/about', lottie: 'About.json' },
];

const PlantIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
    <path d="M12 22c4.97 0 9-4.03 9-9-4.97 0-9 4.03-9 9zM12 22c-4.97 0-9-4.03-9-9 4.97 0 9 4.03 9 9zM12 2C12 2 7 6 7 11s5 9 5 9 5-4 5-9-5-9-5-9-5-9z" opacity="0.2"/>
    <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6.71 19.7C7.21 19.84 7.7 19.94 8.19 20C19.19 20 22.19 3 22.19 3C21.19 5 14.19 5.25 9.19 6.25C4.19 7.25 2.19 11.5 2.19 13.5C2.19 15.37 2.92 16.96 3.94 18.25C3.94 18.25 3.95 18.25 3.95 18.26C7.19 8 17.19 8 17.19 8Z" />
  </svg>
);

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const isActive = (path: string) => location.pathname === path;

  const navVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  const menuVariants = {
    hidden: { opacity: 0, x: -300 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
      },
    },
    exit: {
      opacity: 0,
      x: -300,
      transition: {
        duration: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
      },
    }),
  };

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 dark:border-white/5"
        initial="hidden"
        animate="visible"
        variants={navVariants}
      >
        {/* Dynamic Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl animate-pulse will-change-transform" />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl animate-pulse delay-1000 will-change-transform" />
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group cursor-pointer -ml-2">
              <motion.div
                className="text-4xl p-2 bg-white/10 dark:bg-white/5 rounded-2xl backdrop-blur-md border border-white/20 shadow-lg"
                whileHover={{ scale: 1.1, rotate: 10, backgroundColor: "rgba(255,255,255,0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                💨
              </motion.div>
              <div>
                <motion.h1
                  className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-teal-500 bg-clip-text text-transparent drop-shadow-sm"
                  whileHover={{ scale: 1.02 }}
                >
                  AirQuality
                </motion.h1>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">AI Prediction System</span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center relative px-2">
              {/* Road Background */}
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-2 overflow-hidden">
                <div className="w-full h-full border-t border-dashed border-slate-400/50 mt-0.5" />
              </div>

              {navigationItems.map((item) => (
                <Link key={item.path} to={item.path} className="relative px-6 py-5 group">
                  <motion.div
                    className={`relative z-10 flex flex-row items-center gap-3 text-lg font-bold transition-colors ${
                      isActive(item.path)
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="w-12 h-12 flex-shrink-0">
                      <LottieIcon 
                        animationFile={item.lottie} 
                        size="sm" 
                        loop={isActive(item.path)} 
                        autoplay={isActive(item.path)} 
                      />
                    </div>
                    {item.name}
                  </motion.div>

                  {isActive(item.path) && (
                    <motion.div
                      className="absolute -bottom-3 left-0 right-0 flex justify-center items-end z-20 pointer-events-none"
                      layoutId="nav-car"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                      <div className="relative">
                        {/* Leaf/Pollen Particles */}
                        <div className="absolute bottom-1 right-full mr-1">
                          {[...Array(3)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="absolute bottom-0 right-0 bg-green-400/40 rounded-full"
                              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                              animate={{
                                opacity: [0.6, 0],
                                scale: [0.5, 1.5],
                                x: [-10, -20],
                                y: [0, -10],
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                delay: i * 0.3,
                                ease: "easeOut"
                              }}
                              style={{ width: 4, height: 4 }}
                            />
                          ))}
                        </div>
                        
                        {/* Plant Icon */}
                        <div className="text-green-600 dark:text-green-400 drop-shadow-lg transform -translate-y-1">
                          <PlantIcon />
                        </div>
                        
                        {/* Glow */}
                        <div className="absolute bottom-2 left-1 w-8 h-6 bg-green-400/40 blur-md rounded-full" />
                      </div>
                    </motion.div>
                  )}
                </Link>
              ))}
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              <motion.button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-white/10 dark:bg-white/5 hover:bg-white/20 dark:hover:bg-white/10 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isDark ? (
                  <HiSun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <HiMoon className="w-5 h-5 text-slate-700" />
                )}
              </motion.button>

              {/* Mobile menu button */}
              <motion.button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 rounded-lg bg-white/10 dark:bg-white/5 hover:bg-white/20 dark:hover:bg-white/10"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isOpen ? (
                  <HiX className="w-6 h-6" />
                ) : (
                  <HiMenu className="w-6 h-6" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed top-20 left-0 right-0 z-40 bg-white dark:bg-slate-950 border-b border-white/10 dark:border-white/5 lg:hidden"
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="max-w-7xl mx-auto px-4 py-4">
              <div className="flex flex-col gap-1">
                {navigationItems.map((item, i) => (
                  <motion.div
                    key={item.path}
                    custom={i}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link to={item.path} onClick={() => setIsOpen(false)}>
                      <motion.div
                        className={`px-4 py-3 rounded-lg text-lg font-medium flex items-center gap-3 transition-colors ${
                          isActive(item.path)
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="w-8 h-8">
                          <LottieIcon 
                            animationFile={item.lottie} 
                            size="sm" 
                            loop={isActive(item.path)} 
                            autoplay={isActive(item.path)} 
                          />
                        </div>
                        {item.name}
                      </motion.div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for fixed navbar */}
      <div className="h-20" />
    </>
  );
};

export default Navbar;
