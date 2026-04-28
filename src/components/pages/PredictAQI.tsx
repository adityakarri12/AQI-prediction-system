import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import Select, { type SingleValue, type StylesConfig } from 'react-select';
import { Country, State as GeoState, City } from 'country-state-city';
import { AQIGauge } from '../AQIGauge';
import { getAQIStageInfo, calculateAQIFromPollutants } from '../../utils/aqiUtils';
import { LottieIcon } from '../LottieIcon';
import { AQIInfoModal } from '../AQIInfoModal';
import { containerVariants, itemVariants } from '../../utils/helpers';
import { HiChevronDown } from 'react-icons/hi';
import { AnimatedBackground } from '../AnimatedBackground';
import { savePredictionHistoryEntry, type PredictionMode } from '../../utils/predictionHistory';
import { getApiUrl } from '../../utils/apiBase';

const INITIAL_FORM_DATA = {
  pm25: 30,
  pm10: 60,
  co: 1.0, // mg/m³
  no2: 20,
  so2: 10,
  o3: 30,
};

type InsightItem = {
  label: string;
  value: number;
  emoji: string;
  color: string;
};

type ProtectionProduct = {
  name: string;
  emoji: string;
  website: string;
  link: string;
};

type LocationOption = {
  value: string;
  label: string;
};

const locationSelectStyles: StylesConfig<LocationOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: '44px',
    borderRadius: '0.75rem',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: state.isFocused ? 'rgba(59,130,246,0.8)' : 'rgba(148,163,184,0.45)',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(59,130,246,0.25)' : 'none',
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: '#0f172a',
    border: '1px solid rgba(148,163,184,0.35)',
    zIndex: 50,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused ? 'rgba(59,130,246,0.25)' : '#0f172a',
    color: '#e2e8f0',
    cursor: 'pointer',
  }),
  singleValue: (base) => ({ ...base, color: '#e2e8f0' }),
  input: (base) => ({ ...base, color: '#e2e8f0' }),
  placeholder: (base) => ({ ...base, color: '#94a3b8' }),
  noOptionsMessage: (base) => ({ ...base, color: '#94a3b8' }),
};

export const PredictAQI: React.FC = () => {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [predictionMode, setPredictionMode] = useState<PredictionMode>('manual');
  const [selectedCountry, setSelectedCountry] = useState<LocationOption | null>(null);
  const [selectedState, setSelectedState] = useState<LocationOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<LocationOption | null>(null);

  const [predictedAQI, setPredictedAQI] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [locationSource, setLocationSource] = useState<string>('');
  const [openMeteoAQI, setOpenMeteoAQI] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: parseFloat(e.target.value),
    });
  };

  const handleRandomize = () => {
    setFormData({
      pm25: Math.floor(Math.random() * 300),
      pm10: Math.floor(Math.random() * 400),
      co: parseFloat((Math.random() * 10).toFixed(1)), // mg/m³
      no2: Math.floor(Math.random() * 200),
      so2: Math.floor(Math.random() * 100),
      o3: Math.floor(Math.random() * 200),
    });
    setPredictedAQI(null);
    setExpandedSection(null);
  };

  const countryOptions = useMemo<LocationOption[]>(
    () =>
      Country.getAllCountries()
        .map((country) => ({ value: country.isoCode, label: country.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    []
  );

  const stateOptions = useMemo<LocationOption[]>(() => {
    if (!selectedCountry) return [];

    return GeoState.getStatesOfCountry(selectedCountry.value)
      .map((state) => ({ value: state.isoCode, label: state.name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [selectedCountry]);

  const cityOptions = useMemo<LocationOption[]>(() => {
    if (!selectedCountry || !selectedState) return [];

    return City.getCitiesOfState(selectedCountry.value, selectedState.value)
      .map((city, index) => ({ value: `${city.latitude}|${city.longitude}|${index}`, label: city.name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [selectedCountry, selectedState]);

  const handleCountryChange = (option: SingleValue<LocationOption>) => {
    setSelectedCountry(option ?? null);
    setSelectedState(null);
    setSelectedCity(null);
  };

  const handleStateChange = (option: SingleValue<LocationOption>) => {
    setSelectedState(option ?? null);
    setSelectedCity(null);
  };

  const handleCityChange = (option: SingleValue<LocationOption>) => {
    setSelectedCity(option ?? null);
  };

  const handleModeChange = (mode: PredictionMode) => {
    setPredictionMode(mode);
    setPredictedAQI(null);
    setExpandedSection(null);
    setLocationSource('');
    setOpenMeteoAQI(null);
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();

    if (predictionMode === 'location' && (!selectedCountry || !selectedState || !selectedCity)) {
      Swal.fire({
        title: 'Location required',
        text: 'Please select country, state and city for location-based prediction.',
        icon: 'info',
        confirmButtonColor: '#2563EB',
      });
      return;
    }

    setLoading(true);
    setPredictedAQI(null);

    let resultAQI = 0;

    if (predictionMode === 'location') {
      try {
        const [latitudeRaw, longitudeRaw] = (selectedCity?.value ?? '').split('|');
        const latitude = Number(latitudeRaw);
        const longitude = Number(longitudeRaw);

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          throw new Error('Invalid city coordinates');
        }

        const response = await fetch(getApiUrl('/predict-location-aqi'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: latitude, lon: longitude }),
        });

        if (!response.ok) {
          const errorPayload = await response.json().catch(() => ({}));
          throw new Error(errorPayload.error || 'Backend location prediction failed');
        }

        const data = await response.json();
        const apiPollutants = data?.pollutants;

        if (!apiPollutants) {
          throw new Error('No pollutant values returned from backend');
        }

        const normalizedPollutants = {
          pm25: Number(apiPollutants.pm25 ?? 0),
          pm10: Number(apiPollutants.pm10 ?? 0),
          co: Number(apiPollutants.co ?? 0),
          no2: Number(apiPollutants.no2 ?? 0),
          so2: Number(apiPollutants.so2 ?? 0),
          o3: Number(apiPollutants.o3 ?? 0),
        };

        setFormData(normalizedPollutants);
        setLocationSource(data?.data_source ?? 'Open-Meteo');
        setOpenMeteoAQI(typeof data?.open_meteo_aqi === 'number' ? data.open_meteo_aqi : null);
        resultAQI = Math.round(data?.aqi ?? calculateAQIFromPollutants(normalizedPollutants));

        savePredictionHistoryEntry({
          mode: 'location',
          country: selectedCountry?.label ?? 'Unknown Country',
          state: selectedState?.label ?? 'Unknown State',
          city: selectedCity?.label ?? 'Unknown City',
          predictedAQI: resultAQI,
          stageLabel: getAQIStageInfo(resultAQI).label,
          pollutants: normalizedPollutants,
        });
      } catch (error) {
        setLoading(false);
        Swal.fire({
          title: 'Location prediction failed',
          text: error instanceof Error ? error.message : 'Unable to fetch location data from backend Open-Meteo service.',
          icon: 'error',
          confirmButtonColor: '#DC2626',
        });
        return;
      }

      setPredictedAQI(resultAQI);
      setLoading(false);

      if (resultAQI >= 201) {
        Swal.fire({
          title: '⚠️ High AQI Alert',
          text: `Predicted AQI: ${resultAQI}. Please take precautions!`,
          icon: 'warning',
          confirmButtonColor: '#DC2626',
          background: '#1E293B',
          color: '#fff',
        });
      }
      return;
    }

    try {
      // Attempt to fetch prediction from backend AI model
      const response = await fetch(getApiUrl('/predict'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        // Handle response: expect { prediction: number } or { aqi: number }
        resultAQI = Math.round(data.prediction ?? data.aqi);
      } else {
        throw new Error('Backend error');
      }
    } catch {
      console.warn("Backend prediction failed, falling back to local calculation");
      
      // Fallback: Calculate AQI locally using the standard formula
      resultAQI = calculateAQIFromPollutants({
        pm25: formData.pm25,
        pm10: formData.pm10,
        no2: formData.no2,
        so2: formData.so2,
        o3: formData.o3,
        co: formData.co,
      });

      // Simulate processing delay for local calculation
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    savePredictionHistoryEntry({
      mode: 'manual',
      country: 'Manual Entry',
      state: 'Manual Entry',
      city: 'Manual Entry',
      predictedAQI: resultAQI,
      stageLabel: getAQIStageInfo(resultAQI).label,
      pollutants: {
        pm25: formData.pm25,
        pm10: formData.pm10,
        no2: formData.no2,
        so2: formData.so2,
        o3: formData.o3,
        co: formData.co,
      },
    });

    setPredictedAQI(resultAQI);
    setLoading(false);

    if (resultAQI >= 201) {
        Swal.fire({
          title: '⚠️ High AQI Alert',
          text: `Predicted AQI: ${resultAQI}. Please take precautions!`,
          icon: 'warning',
          confirmButtonColor: '#DC2626',
          background: '#1E293B',
          color: '#fff',
        });
    }
  };

  const stageInfo = predictedAQI ? getAQIStageInfo(predictedAQI) : null;

  const sourceBreakdown = useMemo<InsightItem[]>(() => {
    const sourceScores = {
      Traffic: formData.no2 * 1.15 + formData.co * 95 + formData.pm25 * 0.45,
      Industry: formData.so2 * 1.25 + formData.pm10 * 0.85 + formData.no2 * 0.4,
      Construction: formData.pm10 * 1.35 + formData.pm25 * 0.7,
      Domestic: formData.co * 80 + formData.o3 * 0.75 + formData.pm25 * 0.35,
    };

    const total = Object.values(sourceScores).reduce((sum, value) => sum + value, 0);
    if (total === 0) {
      return [
        { label: 'Traffic', value: 0, emoji: '🚗', color: 'from-sky-500 to-blue-600' },
        { label: 'Industry', value: 0, emoji: '🏭', color: 'from-violet-500 to-purple-700' },
        { label: 'Construction', value: 0, emoji: '🏗️', color: 'from-amber-500 to-orange-600' },
        { label: 'Domestic', value: 0, emoji: '🏠', color: 'from-emerald-500 to-green-600' },
      ];
    }

    return [
      { label: 'Traffic', value: Number(((sourceScores.Traffic / total) * 100).toFixed(1)), emoji: '🚗', color: 'from-sky-500 to-blue-600' },
      { label: 'Industry', value: Number(((sourceScores.Industry / total) * 100).toFixed(1)), emoji: '🏭', color: 'from-violet-500 to-purple-700' },
      { label: 'Construction', value: Number(((sourceScores.Construction / total) * 100).toFixed(1)), emoji: '🏗️', color: 'from-amber-500 to-orange-600' },
      { label: 'Domestic', value: Number(((sourceScores.Domestic / total) * 100).toFixed(1)), emoji: '🏠', color: 'from-emerald-500 to-green-600' },
    ];
  }, [formData]);

  const aiContributions = useMemo<InsightItem[]>(() => {
    const stageFactor = Math.min(1.9, Math.max(0.9, (predictedAQI ?? 60) / 130));
    const normalized = [
      { label: 'PM2.5', base: formData.pm25 / 120, emoji: '🌫️', color: 'from-rose-500 to-red-600' },
      { label: 'PM10', base: formData.pm10 / 180, emoji: '💨', color: 'from-orange-500 to-amber-600' },
      { label: 'NO2', base: formData.no2 / 120, emoji: '🚦', color: 'from-yellow-500 to-orange-500' },
      { label: 'SO2', base: formData.so2 / 120, emoji: '🏭', color: 'from-fuchsia-500 to-purple-600' },
      { label: 'O3', base: formData.o3 / 120, emoji: '☀️', color: 'from-cyan-500 to-sky-600' },
      { label: 'CO', base: formData.co / 10, emoji: '🔥', color: 'from-slate-500 to-slate-700' },
    ];

    const scored = normalized.map((item) => ({ ...item, score: Math.max(0.001, item.base * stageFactor) }));
    const totalScore = scored.reduce((sum, item) => sum + item.score, 0);

    return scored
      .map((item) => ({
        label: item.label,
        value: Number(((item.score / totalScore) * 100).toFixed(1)),
        emoji: item.emoji,
        color: item.color,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [formData, predictedAQI]);

  const protectionProducts = useMemo<ProtectionProduct[]>(() => {
    if (!stageInfo) return [];
    const label = stageInfo.label.toLowerCase().trim();

    if (label === 'moderate') {
      return [
        { name: 'Air Purifier', emoji: '🌬️', website: 'Amazon', link: 'https://amzn.in/d/019lb8br' },
        { name: 'Air Mask', emoji: '😷', website: 'Amazon', link: 'https://amzn.in/d/01qnt6yV' },
      ];
    }

    if (label === 'risk') {
      return [
        { name: 'N95 / N99 Mask', emoji: '😷', website: 'Amazon', link: 'https://amzn.in/d/0cEmernB' },
        { name: 'Air Purifier', emoji: '🌬️', website: 'Flipkart', link: 'https://dl.flipkart.com/s/P7CGZsuuuN' },
      ];
    }

    if (label === 'highly risk' || label === 'highly-risk') {
      return [
        { name: 'HEPA Filter', emoji: '🧪', website: 'Amazon', link: 'https://amzn.in/d/07WeyCdi' },
        { name: 'Protective Gear Kit', emoji: '🛡️', website: 'Flipkart', link: 'https://dl.flipkart.com/dl/control-d-pediatric-child-mask-kit-air-tube-medicine-chamber-nebulizer/p/itmf82c2c9e830d5?pid=NEBFJGN24JSCJHNG&lid=LSTNEBFJGN24JSCJHNGVUTQQH&marketplace=FLIPKART&q=air+pollution+protection+kit&store=search.flipkart.com&srno=s_1_1&otracker=search&otracker1=search&fm=Search&iid=en_yanvsAbue508zNPlEilBlZV5EMNvQFcIRZWkss1Yk_nxzQGkmiLSbSOb4hS5IHCSr-w6eX2n_2LlNdqJ9DhL3PUFjCTyOHoHZs-Z5_PS_w0=&ppt=sp&ppn=sp&ssid=ko26ielrcg0000001772346018025&qH=3cacb5a0f44b9572&ov_redirect=true&ov_redirect=true&_refId=&_appId=CL' },
      ];
    }

    return [];
  }, [stageInfo]);

  // Get background based on predicted AQI stage
  const getStageId = (aqiValue: number | null): 'good' | 'safe' | 'moderate' | 'risk' | 'highly-risk' => {
    if (aqiValue === null) return 'good'; // Default
    if (aqiValue <= 50) return 'good';
    if (aqiValue <= 100) return 'safe';
    if (aqiValue <= 200) return 'moderate';
    if (aqiValue <= 300) return 'risk';
    return 'highly-risk';
  };

  const stageAnimations = [
    'save environment.json',
    'Thumbs Up.json',
    'Alert.json',
    'Alert high.json',
    'Incorrect.json',
    'Incorrect.json',
  ];

  const getStageIndex = (aqi: number) => {
    if (aqi <= 50) return 0;
    if (aqi <= 100) return 1;
    if (aqi <= 200) return 2;
    if (aqi <= 300) return 3;
    if (aqi <= 400) return 4;
    return 5;
  };

  const expandableFeatures = stageInfo && predictedAQI !== null
    ? [
        {
          id: 'remedies',
          title: '🏥 Health Recommendations',
          icon: '💊',
          content: stageInfo.recommendations.map((rec) => `✓ ${rec}`).join('\n'),
        },
        {
          id: 'source-estimation',
          title: '🏭 Pollution Sources',
          icon: '📍',
          content: sourceBreakdown.map((item) => `${item.label}: ${item.value}%`).join('\n'),
        },
        {
          id: 'explainable-ai',
          title: '💡 AI Insights',
          icon: '🤖',
          content: aiContributions.map((item) => `${item.label} Contribution: ${item.value}%`).join('\n'),
        },
      ]
    : [];

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 relative">
      <AnimatedBackground stage={getStageId(predictedAQI)} />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-12 text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl font-bold mb-4 flex items-center justify-center gap-4">
            <motion.div 
              className="w-20 h-20 flex-shrink-0 flex items-center justify-center"
              animate={loading ? { 
                scale: [1, 1.15, 1],
                rotate: [0, 5, -5, 0],
                filter: ["brightness(1)", "brightness(1.3)", "brightness(1)"]
              } : { 
                scale: 1, 
                rotate: 0,
                filter: "brightness(1)"
              }}
              transition={{ duration: 0.6, repeat: loading ? Infinity : 0, ease: "easeInOut" }}
            >
              <LottieIcon animationFile="robotic.json" size="lg" />
            </motion.div>
            <span>Predict AQI</span>
          </motion.h1>
          <motion.p variants={itemVariants} className="text-lg text-slate-600 dark:text-slate-400">
            Calculate Air Quality Index (AQI) based on pollutant concentrations (CPCB Standard)
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Form */}
          <motion.form
            onSubmit={handlePredict}
            className="glass rounded-2xl p-8"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <div className="mb-4">
              <AQIInfoModal />
            </div>

            <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/10 dark:bg-slate-800/40">
              <motion.button
                type="button"
                onClick={() => handleModeChange('manual')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                  predictionMode === 'manual'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/20'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                🧪 Manual Prediction
              </motion.button>
              <motion.button
                type="button"
                onClick={() => handleModeChange('location')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                  predictionMode === 'location'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/20'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                📍 Location Based Prediction
              </motion.button>
            </div>

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">
                {predictionMode === 'manual' ? '📋 Pollutant Concentrations' : '🌍 Location Selection'}
              </h2>
            </div>

            <div className="space-y-4">
              {predictionMode === 'location' ? (
                <div className="mb-2">
                  <h3 className="font-semibold mb-3">📍 Country, State, City</h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Country</label>
                      <Select
                        options={countryOptions}
                        value={selectedCountry}
                        onChange={handleCountryChange}
                        isSearchable
                        isClearable
                        placeholder="Search and select country"
                        styles={locationSelectStyles}
                        noOptionsMessage={() => 'No countries found'}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">State</label>
                      <Select
                        options={stateOptions}
                        value={selectedState}
                        onChange={handleStateChange}
                        isSearchable
                        isClearable
                        isDisabled={!selectedCountry}
                        placeholder={selectedCountry ? 'Search and select state' : 'Select country first'}
                        styles={locationSelectStyles}
                        noOptionsMessage={() => (selectedCountry ? 'No states found' : 'Select country first')}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">City</label>
                      <Select
                        options={cityOptions}
                        value={selectedCity}
                        onChange={handleCityChange}
                        isSearchable
                        isClearable
                        isDisabled={!selectedState}
                        placeholder={selectedState ? 'Search and select city' : 'Select state first'}
                        styles={locationSelectStyles}
                        noOptionsMessage={() => (selectedState ? 'No cities found' : 'Select state first')}
                      />
                    </div>
                  </div>

                  {predictedAQI !== null && (
                    <motion.div
                      className="mt-4 rounded-xl border border-cyan-300/30 bg-cyan-500/10 p-4"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                        📌 Fetched values for {selectedCity?.label}, {selectedState?.label}, {selectedCountry?.label}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                        <p className="text-slate-700 dark:text-slate-300">PM2.5: <span className="font-bold">{formData.pm25} μg/m³</span></p>
                        <p className="text-slate-700 dark:text-slate-300">PM10: <span className="font-bold">{formData.pm10} μg/m³</span></p>
                        <p className="text-slate-700 dark:text-slate-300">NO₂: <span className="font-bold">{formData.no2} μg/m³</span></p>
                        <p className="text-slate-700 dark:text-slate-300">SO₂: <span className="font-bold">{formData.so2} μg/m³</span></p>
                        <p className="text-slate-700 dark:text-slate-300">O₃: <span className="font-bold">{formData.o3} μg/m³</span></p>
                        <p className="text-slate-700 dark:text-slate-300">CO: <span className="font-bold">{formData.co} mg/m³</span></p>
                      </div>
                      <p className="text-sm mt-3 text-slate-800 dark:text-slate-200">
                        AQI: <span className="font-bold">{predictedAQI}</span>
                        {openMeteoAQI !== null && (
                          <span className="text-slate-600 dark:text-slate-300"> (Open-Meteo US AQI: {openMeteoAQI})</span>
                        )}
                      </p>
                      {locationSource && (
                        <p className="text-xs mt-1 text-slate-600 dark:text-slate-300">Source: {locationSource}</p>
                      )}
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="">
                {/* <h3 className="font-semibold mb-4">🏭 Pollutant Levels</h3> */}

                {[
                  { key: 'pm25', label: 'PM2.5 - Fine Particles', max: 500, color: 'red', unit: 'μg/m³' },
                  { key: 'pm10', label: 'PM10 - Coarse Particles', max: 600, color: 'orange', unit: 'μg/m³' },
                  { key: 'no2', label: 'NO₂ - Nitrogen Dioxide', max: 500, color: 'yellow', unit: 'μg/m³' },
                  { key: 'so2', label: 'SO₂ - Sulfur Dioxide', max: 500, color: 'purple', unit: 'μg/m³' },
                  { key: 'o3', label: 'O₃ - Ozone', max: 500, color: 'sky', unit: 'μg/m³' },
                  { key: 'co', label: 'CO - Carbon Monoxide', max: 50, color: 'slate', unit: 'mg/m³' },
                ].map((pollutant) => (
                  <div key={pollutant.key} className="mb-3">
                    <label className="block text-sm font-medium mb-1">{pollutant.label}</label>
                    <input
                      type="range"
                      name={pollutant.key}
                      min="0"
                      max={pollutant.max}
                      step={pollutant.key === 'co' ? "0.1" : "1"}
                      value={formData[pollutant.key as keyof typeof formData]}
                      onChange={handleChange}
                      className="w-full cursor-pointer"
                    />
                    <div className="text-right text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
                      {formData[pollutant.key as keyof typeof formData]} {pollutant.unit}
                    </div>
                  </div>
                ))}
                </div>
              )}

              <div className="flex gap-4 mt-6">
                {predictionMode === 'manual' && (
                  <motion.button
                    type="button"
                    onClick={handleRandomize}
                    disabled={loading}
                    className="flex-1 px-6 py-4 rounded-xl font-semibold text-lg border-2 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🎲 Randomize
                  </motion.button>
                )}

                <motion.button
                  type="submit"
                  disabled={loading}
                  className={`${predictionMode === 'manual' ? 'flex-[2]' : 'flex-1'} px-8 py-4 rounded-xl font-semibold text-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg disabled:opacity-50 transition-all`}
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(59, 130, 246, 0.4)' }}
                  whileTap={{ scale: 0.95 }}
                >
                  {loading ? 'Calculating...' : predictionMode === 'manual' ? '🔮 Calculate AQI' : '📍 Predict AQI'}
                </motion.button>
              </div>
            </div>
          </motion.form>

          {/* Result */}
          <motion.div
            className="flex flex-col justify-center"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            {loading ? (
              <motion.div
                className="glass rounded-2xl p-8 text-center h-full flex flex-col items-center justify-center min-h-96"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0],
                  }}
                  transition={{ 
                    duration: 1, 
                    repeat: Infinity,
                    ease: "easeInOut" 
                  }}
                  className="flex items-center justify-center transform scale-150 mb-6"
                >
                  <LottieIcon animationFile="robotic.json" size="lg" />
                </motion.div>
                <p className="text-slate-600 dark:text-slate-400 text-lg font-semibold animate-pulse">
                  Calculating AQI...
                </p>
              </motion.div>
            ) : predictedAQI !== null ? (
              <motion.div
                className="glass rounded-2xl p-8 text-center relative overflow-hidden"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
              >
                <h2 className="text-2xl font-semibold mb-6">📊 AQI Result</h2>
                <AQIGauge aqi={predictedAQI} size="large" />

                {stageInfo && (
                  <motion.div
                    className="mt-8 space-y-4"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <p className="text-xl font-bold" style={{ color: stageInfo.color }}>
                      {stageInfo.icon} {stageInfo.label} (AQI: {predictedAQI})
                    </p>
                    <div className="space-y-2">
                      {stageInfo.recommendations.slice(0, 3).map((rec, i) => (
                        <motion.p
                          key={i}
                          className="text-sm text-slate-600 dark:text-slate-400"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                        >
                          ✓ {rec}
                        </motion.p>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Stage Animation */}
                <div className="absolute bottom-4 right-4 opacity-90 pointer-events-none">
                  <LottieIcon animationFile={stageAnimations[getStageIndex(predictedAQI)]} size="xl" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                className="glass rounded-2xl p-8 text-center h-full flex items-center justify-center min-h-96"
                variants={itemVariants}
              >
                <p className="text-slate-500 dark:text-slate-400 text-lg">
                  {predictionMode === 'manual' ? (
                    <>
                      ⬅️ Adjust parameters and click<br />
                      <span className="font-bold">"Calculate AQI"</span> to see results
                    </>
                  ) : (
                    <>
                      ⬅️ Select location and click<br />
                      <span className="font-bold">"Predict AQI"</span> to fetch Open-Meteo data
                    </>
                  )}
                </p>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Expandable Feature Cards - Show only when prediction is made */}
        <AnimatePresence>
          {predictedAQI !== null && (
            <>
            <motion.div
              className="space-y-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              {expandableFeatures.map((feature) => (
                <motion.div
                  key={feature.id}
                  className="glass rounded-xl overflow-hidden"
                  variants={itemVariants}
                >
                  <motion.button
                    onClick={() =>
                      setExpandedSection(expandedSection === feature.id ? null : feature.id)
                    }
                    className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                    whileHover={{ paddingLeft: 24 }}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{feature.icon}</span>
                      <h3 className="text-xl font-bold text-left">{feature.title}</h3>
                    </div>
                    <motion.div
                      animate={{ rotate: expandedSection === feature.id ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <HiChevronDown className="w-6 h-6" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {expandedSection === feature.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-white/10 px-6 py-4 bg-white/5"
                      >
                        {feature.id === 'remedies' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 border border-emerald-300/30 dark:border-emerald-700/40 transition-all duration-300 hover:from-emerald-400/35 hover:via-teal-400/35 hover:to-cyan-400/35 hover:border-emerald-300/60"
                              whileHover={{
                                scale: 1.02,
                                boxShadow: '0 0 52px rgba(16, 185, 129, 0.55), inset 0 0 38px rgba(16, 185, 129, 0.28)'
                              }}
                            >
                              <motion.span
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl sm:text-3xl pointer-events-none"
                                animate={{ y: [0, -10, 0], rotate: [0, -8, 0] }}
                                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                              >
                                💚
                              </motion.span>
                              <motion.span
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl sm:text-3xl pointer-events-none"
                                animate={{ y: [0, 10, 0], rotate: [0, 8, 0] }}
                                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                              >
                                🌿
                              </motion.span>
                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Health Recommendations</h4>
                              <div className="space-y-2">
                                {feature.content
                                  .split('\n')
                                  .filter((line) => line.trim().length > 0)
                                  .map((line, index) => (
                                    <motion.p
                                      key={`${feature.id}-rec-${index}`}
                                      className="text-slate-700 dark:text-slate-300 font-medium"
                                      initial={{ opacity: 0, y: 6 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: 0.06 * index, duration: 0.25 }}
                                    >
                                      {line}
                                    </motion.p>
                                  ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : feature.id === 'source-estimation' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-sky-500/15 via-indigo-500/15 to-purple-500/15 border border-sky-300/30 dark:border-sky-700/40 transition-all duration-300 hover:from-sky-400/30 hover:via-indigo-400/30 hover:to-purple-400/30"
                              whileHover={{ scale: 1.02, boxShadow: '0 0 48px rgba(59, 130, 246, 0.45), inset 0 0 30px rgba(59, 130, 246, 0.25)' }}
                            >
                              <motion.span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                🏭
                              </motion.span>
                              <motion.span className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                📍
                              </motion.span>

                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Dynamic Source Estimation</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {sourceBreakdown.map((item, index) => (
                                  <motion.div
                                    key={`source-${item.label}`}
                                    className="rounded-xl px-4 py-3 bg-white/20 dark:bg-slate-900/30 border border-white/30"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.06 * index }}
                                    whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(99, 102, 241, 0.35)' }}
                                  >
                                    <p className="font-semibold text-slate-900 dark:text-white">{item.emoji} {item.label}</p>
                                    <p className="text-lg font-extrabold text-blue-600 dark:text-blue-300">{item.value}%</p>
                                  </motion.div>
                                ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : feature.id === 'explainable-ai' ? (
                          <motion.div
                            className="max-w-3xl mx-auto text-center"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35 }}
                          >
                            <motion.div
                              className="relative rounded-2xl px-6 py-5 bg-gradient-to-r from-fuchsia-500/15 via-violet-500/15 to-cyan-500/15 border border-fuchsia-300/30 dark:border-fuchsia-700/40 transition-all duration-300 hover:from-fuchsia-400/30 hover:via-violet-400/30 hover:to-cyan-400/30"
                              whileHover={{ scale: 1.02, boxShadow: '0 0 48px rgba(168, 85, 247, 0.45), inset 0 0 30px rgba(168, 85, 247, 0.25)' }}
                            >
                              <motion.span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                🤖
                              </motion.span>
                              <motion.span className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl" animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                                ✨
                              </motion.span>

                              <h4 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Dynamic AI Insights</h4>
                              <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">Adjusted by AQI stage: <span className="font-bold">{stageInfo?.label}</span></p>
                              <div className="space-y-2">
                                {aiContributions.map((item, index) => (
                                  <motion.div
                                    key={`ai-${item.label}`}
                                    className="rounded-xl px-4 py-3 bg-white/20 dark:bg-slate-900/30 border border-white/30 flex items-center justify-between"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.06 * index }}
                                    whileHover={{ scale: 1.02, boxShadow: '0 0 18px rgba(168, 85, 247, 0.35)' }}
                                  >
                                    <span className="font-semibold text-slate-900 dark:text-white">{item.emoji} {item.label}</span>
                                    <span className="text-lg font-extrabold text-fuchsia-600 dark:text-fuchsia-300">{item.value}%</span>
                                  </motion.div>
                                ))}
                              </div>
                            </motion.div>
                          </motion.div>
                        ) : (
                          <p className="whitespace-pre-line text-slate-700 dark:text-slate-300 leading-relaxed">
                            {feature.content}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>

            {protectionProducts.length > 0 && (
              <motion.section
                className="mt-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div className="text-center mb-6" variants={itemVariants}>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">🛒 Recommended Protection Products</h3>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">Suggested products for <span className="font-semibold">{stageInfo?.label}</span> AQI stage</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                  {protectionProducts.map((product, index) => (
                    <motion.a
                      key={`predict-product-${product.name}`}
                      href={product.link}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative text-center rounded-2xl p-5 glass border border-white/20 dark:border-slate-700/50 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-indigo-500/10"
                      variants={itemVariants}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 * index }}
                      whileHover={{ scale: 1.03, boxShadow: '0 0 36px rgba(59,130,246,0.35)' }}
                    >
                      <motion.span
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl"
                        animate={{ y: [0, -8, 0], rotate: [0, -8, 0] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      >
                        {product.emoji}
                      </motion.span>
                      <motion.span
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-2xl"
                        animate={{ y: [0, 8, 0], rotate: [0, 8, 0] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                      >
                        ✨
                      </motion.span>

                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">{product.name}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Website: {product.website}</p>
                      <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold mt-2">Open Product Link ↗</p>
                    </motion.a>
                  ))}
                </div>
              </motion.section>
            )}
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PredictAQI;
