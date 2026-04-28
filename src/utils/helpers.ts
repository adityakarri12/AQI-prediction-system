// Animation variants for Framer Motion
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

export const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5 },
  },
};

export const slideInVariants = (direction: 'left' | 'right' | 'up' | 'down') => {
  const directionValues = {
    left: { x: -50 },
    right: { x: 50 },
    up: { y: 50 },
    down: { y: -50 },
  };

  return {
    hidden: {
      ...directionValues[direction],
      opacity: 0,
    },
    visible: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
      },
    },
  };
};

export const scaleInVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export const pageTransitionVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

// Mock data for testing
export const mockAQIData = {
  aqi: 87,
  pm25: 24.5,
  pm10: 45.2,
  no2: 32.1,
  so2: 8.5,
  o3: 28.9,
  co: 250,
  temperature: 28,
  humidity: 65,
  windSpeed: 12,
};

export const mockPollutants = {
  pm25: 24.5,
  pm10: 45.2,
  no2: 32.1,
  so2: 8.5,
  o3: 28.9,
  co: 250,
};

export const mockSourceData = [
  { name: 'Traffic', value: 40, color: '#0EA5E9' },
  { name: 'Industry', value: 30, color: '#A855F7' },
  { name: 'Construction', value: 20, color: '#F97316' },
  { name: 'Domestic', value: 10, color: '#10B981' },
];

// Pollutant colors
export const pollutantColors: Record<string, string> = {
  'PM2.5': '#EF4444',
  'PM10': '#F97316',
  'NO2': '#F59E0B',
  'SO2': '#FBBF24',
  'O3': '#10B981',
  'CO': '#06B6D4',
};

// Format number with decimals
export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toFixed(decimals);
};

// Format date
export const formatDate = (date: Date = new Date()): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Format time
export const formatTime = (date: Date = new Date()): string => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Generate random pollutant data
export const generateRandomAQI = (): number => {
  return Math.floor(Math.random() * 400);
};

// Check if AQI is severe
export const isSevereAQI = (aqi: number): boolean => {
  return aqi > 200;
};

// Get weather icon
export const getWeatherIcon = (temp: number): string => {
  if (temp > 30) return '☀️';
  if (temp > 20) return '⛅';
  if (temp > 10) return '🌤️';
  return '❄️';
};

// Request notification permission
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// Send notification
export const sendNotification = (title: string, options?: NotificationOptions) => {
  if (Notification.permission === 'granted') {
    new Notification(title, options);
  }
};

// Download data as JSON
export const downloadJSON = (data: unknown, filename: string = 'data.json') => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
