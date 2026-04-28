import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiX, HiInformationCircle } from 'react-icons/hi';

// Breakpoint data matching app.py and CPCB standards
const breakpoints = {
  pm25: [
    { range: '0 - 30', aqi: '0 - 50', category: 'Good' },
    { range: '31 - 60', aqi: '51 - 100', category: 'Safe' },
    { range: '61 - 90', aqi: '101 - 200', category: 'Moderate' },
    { range: '91 - 120', aqi: '201 - 300', category: 'Risk' },
    { range: '121 - 250', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '251+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
  pm10: [
    { range: '0 - 50', aqi: '0 - 50', category: 'Good' },
    { range: '51 - 100', aqi: '51 - 100', category: 'Safe' },
    { range: '101 - 250', aqi: '101 - 200', category: 'Moderate' },
    { range: '251 - 350', aqi: '201 - 300', category: 'Risk' },
    { range: '351 - 430', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '431+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
  no2: [
    { range: '0 - 40', aqi: '0 - 50', category: 'Good' },
    { range: '41 - 80', aqi: '51 - 100', category: 'Safe' },
    { range: '81 - 180', aqi: '101 - 200', category: 'Moderate' },
    { range: '181 - 280', aqi: '201 - 300', category: 'Risk' },
    { range: '281 - 400', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '401+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
  so2: [
    { range: '0 - 40', aqi: '0 - 50', category: 'Good' },
    { range: '41 - 80', aqi: '51 - 100', category: 'Safe' },
    { range: '81 - 380', aqi: '101 - 200', category: 'Moderate' },
    { range: '381 - 800', aqi: '201 - 300', category: 'Risk' },
    { range: '801 - 1600', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '1601+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
  co: [
    { range: '0 - 1.0', aqi: '0 - 50', category: 'Good' },
    { range: '1.1 - 2.0', aqi: '51 - 100', category: 'Safe' },
    { range: '2.1 - 10', aqi: '101 - 200', category: 'Moderate' },
    { range: '10 - 17', aqi: '201 - 300', category: 'Risk' },
    { range: '17 - 34', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '34+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
  o3: [
    { range: '0 - 50', aqi: '0 - 50', category: 'Good' },
    { range: '51 - 100', aqi: '51 - 100', category: 'Safe' },
    { range: '101 - 168', aqi: '101 - 200', category: 'Moderate' },
    { range: '169 - 208', aqi: '201 - 300', category: 'Risk' },
    { range: '209 - 748', aqi: '301 - 400', category: 'Highly Risk' },
    { range: '749+', aqi: '401 - 500', category: 'Highly Risk' },
  ],
};

const pollutants = [
  { id: 'pm25', name: 'PM2.5', unit: 'µg/m³' },
  { id: 'pm10', name: 'PM10', unit: 'µg/m³' },
  { id: 'no2', name: 'NO2', unit: 'µg/m³' },
  { id: 'so2', name: 'SO2', unit: 'µg/m³' },
  { id: 'co', name: 'CO', unit: 'mg/m³' },
  { id: 'o3', name: 'O3', unit: 'µg/m³' },
];

export const AQIInfoModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredPollutant, setHoveredPollutant] = useState<string | null>(null);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Good': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'Safe': return 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Risk': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      case 'Highly Risk': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors text-sm font-semibold bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg border border-blue-100 dark:border-blue-800"
        type="button"
      >
        <HiInformationCircle className="w-5 h-5" />
        <span>How is AQI Calculated?</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HiInformationCircle className="text-blue-500" />
                  AQI Calculation Standards (CPCB India)
                </h2>
                <button onClick={() => setIsOpen(false)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  <HiX className="w-6 h-6 text-slate-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-8 bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800">
                  <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300 mb-3">Calculation Formula</h3>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-blue-200 dark:border-blue-800 font-mono text-sm md:text-base text-center shadow-sm mb-4">
                    AQI = [ (IHI - ILO) / (BPHI - BPLO) ] * (C - BPLO) + ILO
                  </div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
                    Final AQI = Max(Sub-indices of all pollutants)
                  </p>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Pollutant Breakpoints</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Hover on a pollutant to view its breakpoint table.</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-60 md:pb-72">
                    {pollutants.map((p, index) => (
                      <div
                        key={p.id}
                        className="relative"
                        onMouseEnter={() => setHoveredPollutant(p.id)}
                        onMouseLeave={() => setHoveredPollutant(null)}
                      >
                        <div className={`px-4 py-3 rounded-xl font-semibold text-center border transition-all ${
                          hoveredPollutant === p.id
                            ? 'bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-500/30'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}>
                          <p className="text-base">{p.name}</p>
                          <p className="text-xs opacity-90">{p.unit}</p>
                        </div>

                        <AnimatePresence>
                          {hoveredPollutant === p.id && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 8 }}
                              transition={{ duration: 0.2 }}
                              className={`absolute top-full mt-2 w-[22rem] max-w-[85vw] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl z-30 overflow-hidden ${
                                p.id === 'pm10' || p.id === 'co'
                                  ? ''
                                  : index % 3 === 0
                                    ? 'left-0'
                                    : 'right-0'
                              }`}
                              style={
                                p.id === 'pm10' || p.id === 'co'
                                  ? { left: '50%', right: 'auto', transform: 'translateX(-50%)' }
                                  : undefined
                              }
                            >
                              <table className="w-full text-xs text-left">
                                <thead className="text-[11px] text-slate-500 uppercase bg-slate-50 dark:bg-slate-700/30">
                                  <tr>
                                    <th className="px-3 py-2">Concentration</th>
                                    <th className="px-3 py-2">AQI</th>
                                    <th className="px-3 py-2">Category</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {breakpoints[p.id as keyof typeof breakpoints].map((row, index) => (
                                    <tr key={`${p.id}-row-${index}`} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
                                      <td className="px-3 py-2 font-medium">{row.range}</td>
                                      <td className="px-3 py-2">{row.aqi}</td>
                                      <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getCategoryColor(row.category)}`}>{row.category}</span></td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};