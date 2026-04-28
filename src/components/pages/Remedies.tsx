import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AQI_STAGES } from '../../utils/aqiUtils';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { HiChevronDown } from 'react-icons/hi';

interface Remedy {
  title: string;
  description: string;
  icon: string;
  category: string;
}

const remediesByStage: Record<string, Remedy[]> = {
  good: [
    {
      title: 'Maintain Outdoor Activities',
      description: 'Air quality is excellent. Feel free to engage in outdoor sports and activities.',
      icon: '🏃',
      category: 'Recreation',
    },
    {
      title: 'Continue Normal Operations',
      description: 'No special precautions needed. Enjoy the fresh air!',
      icon: '✅',
      category: 'Lifestyle',
    },
  ],
  safe: [
    {
      title: 'Normal Activities Safe',
      description: 'Air quality is acceptable for all groups. Enjoy outdoor activities.',
      icon: '✅',
      category: 'General',
    },
    {
      title: 'Monitor Air Quality',
      description: 'Keep track of AQI changes, especially if you are sensitive.',
      icon: '📊',
      category: 'Monitoring',
    },
  ],
  moderate: [
    {
      title: 'Reduce Outdoor Exposure',
      description: 'Limit time spent outdoors, especially for sensitive groups.',
      icon: '🏠',
      category: 'Lifestyle',
    },
    {
      title: 'Use Air Purifiers',
      description: 'Run HEPA air purifiers indoors to improve air quality.',
      icon: '🌬️',
      category: 'Indoor Air',
    },
  ],
  risk: [
    {
      title: 'Wear N95/N99 Masks',
      description: 'Use proper respiratory protection when going outside.',
      icon: '😷',
      category: 'Protection',
    },
    {
      title: 'Limit Outdoor Activities',
      description: 'Avoid strenuous outdoor activities. Stay indoors as much as possible.',
      icon: '🏠',
      category: 'Lifestyle',
    },
  ],
  'highly-risk': [
    {
      title: 'Stay Indoors',
      description: 'Avoid all outdoor exposure. Remain in filtered spaces.',
      icon: '🚫',
      category: 'Urgent',
    },
    {
      title: 'Emergency Medical Support',
      description: 'Seek immediate medical attention if experiencing symptoms.',
      icon: '🚨',
      category: 'Emergency',
    },
  ],
};

export const Remedies: React.FC = () => {
  const [expandedStage, setExpandedStage] = useState<string>('good');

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
            💡 Remedies & Recommendations
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg text-slate-600 dark:text-slate-400"
          >
            Personalized recommendations based on current air quality status
          </motion.p>
        </motion.div>

        {/* AQI Stage Remedies */}
        <motion.div
          className="space-y-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {Object.entries(AQI_STAGES).map(([stage, stageInfo]) => (
            <motion.div key={stage} variants={itemVariants}>
              <motion.button
                onClick={() => setExpandedStage(expandedStage === stage ? '' : stage)}
                className="w-full glass rounded-xl p-6 text-left flex items-center justify-between transition-all border-l-4"
                style={{ borderLeftColor: stageInfo.color }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">{stageInfo.icon}</span>
                  <div>
                    <h3 className="text-xl font-semibold">{stageInfo.label}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      AQI {stageInfo.min}-{stageInfo.max === Infinity ? '400+' : stageInfo.max}
                    </p>
                  </div>
                </div>
                <motion.div animate={{ rotate: expandedStage === stage ? 180 : 0 }} transition={{ duration: 0.3 }}>
                  <HiChevronDown className="w-6 h-6" />
                </motion.div>
              </motion.button>

              <AnimatePresence>
                {expandedStage === stage && (
                  <motion.div
                    className="glass rounded-b-xl p-6 border-l-4"
                    style={{ borderLeftColor: stageInfo.color }}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {remediesByStage[stage]?.map((remedy, i) => (
                        <motion.div
                          key={i}
                          className="bg-white/10 dark:bg-white/5 rounded-lg p-4"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1 }}
                          whileHover={{ scale: 1.05 }}
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-2xl">{remedy.icon}</span>
                            <div>
                              <h4 className="font-semibold mb-1">{remedy.title}</h4>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {remedy.description}
                              </p>
                              <span className="inline-block mt-2 text-xs bg-white/20 dark:bg-white/10 px-2 py-1 rounded">
                                {remedy.category}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>

        {/* General Tips */}
        <motion.div
          className="glass rounded-2xl p-8 mt-12"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-2xl font-semibold mb-6">General Air Quality Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: '📱', title: 'Check Daily', text: 'Monitor air quality forecasts regularly' },
              { icon: '🌿', title: 'Green Spaces', text: 'Visit parks with healthy vegetation' },
              { icon: '💪', title: 'Stay Healthy', text: 'Maintain good physical fitness' },
              { icon: '🏥', title: 'Health Checks', text: 'Get regular respiratory health checkups' },
              { icon: '🌱', title: 'Plant Trees', text: 'Support tree planting initiatives' },
              { icon: '🚴', title: 'Use Clean Transport', text: 'Prefer walking, cycling, or public transit' },
            ].map((tip, i) => (
              <motion.div
                key={i}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-4xl mb-3">{tip.icon}</div>
                <h3 className="font-semibold mb-2">{tip.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{tip.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Remedies;
