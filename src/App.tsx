import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Components
import Navbar from './components/Navbar';

// Pages
import HomePage from './components/pages/Home';
import LiveAQI from './components/pages/LiveAQI';
import PredictAQI from './components/pages/PredictAQI';
import Visualizations from './components/pages/Visualizations';
import About from './components/pages/About';
import AirGuide from './components/pages/AirGuide';   // ✅ IMPORTANT LINE

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />

        {/* ✅ ADDED ROUTE */}
        <Route path="/air-guide" element={<AirGuide />} />

        <Route path="/live-aqi" element={<LiveAQI />} />
        <Route path="/predict-aqi" element={<PredictAQI />} />
        <Route path="/visualizations" element={<Visualizations />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </AnimatePresence>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen">
        {/* Navbar */}
        <Navbar />

        {/* Routes */}
        <AnimatedRoutes />

        {/* Footer */}
        <footer className="border-t border-white/10 dark:border-white/5 mt-20 py-10 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              
              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <span className="text-2xl">💨</span>
                  AirQuality AI
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  AI-powered air pollution and AQI prediction system
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Features</h4>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>📊 Live AQI Monitoring</li>
                  <li>🤖 AQI Prediction</li>
                  <li>🔮 What-If Analysis</li>
                  <li>🧠 Explainable AI</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Resources</h4>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>📖 Documentation</li>
                  <li>🤝 Support</li>
                  <li>⚙️ Settings</li>
                  <li>🔒 Privacy</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-4">Follow Us</h4>
                <div className="flex gap-4 text-2xl">
                  <a href="#" className="hover:opacity-80 transition-opacity">🐙</a>
                  <a href="#" className="hover:opacity-80 transition-opacity">💼</a>
                  <a href="#" className="hover:opacity-80 transition-opacity">🐦</a>
                </div>
              </div>

            </div>

            <div className="border-t border-white/10 dark:border-white/5 pt-8 text-center text-sm text-slate-600 dark:text-slate-400">
              <p>© 2026 AirQuality AI Prediction System. All rights reserved.</p>
              <p className="mt-2">Built with ❤️ for a healthier planet</p>
            </div>
          </div>
        </footer>

      </div>
    </Router>
  );
};

export default App;