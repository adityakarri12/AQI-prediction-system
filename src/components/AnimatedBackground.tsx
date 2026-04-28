import React, { useEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiVolumeUp, HiVolumeOff, HiEye, HiEyeOff } from 'react-icons/hi';

interface AnimatedParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  icon: string;
  hoverX: number;
  hoverY: number;
}

export const AnimatedBackground: React.FC<{ stage?: 'good' | 'safe' | 'moderate' | 'risk' | 'highly-risk' }> = ({
  stage = 'good',
}) => {
  const [particles, setParticles] = useState<AnimatedParticle[]>([]);
  const [isMuted, setIsMuted] = useState(true);
  const [showAnimation, setShowAnimation] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Configuration based on stage
  const config = useMemo(() => {
    const baseConfig = {
      count: 15,
      minDuration: 10,
      maxDuration: 20,
      particleOpacity: 0.5,
      animationType: 'standard',
    };

    switch (stage) {
      case 'good':
        return {
          ...baseConfig,
          icons: ['🍃', '🌿', '🌳', '🌱', '🍀', '🌼', '🦋', '🌲'],
          gradient: 'bg-gradient-to-br from-green-600 via-emerald-700 to-teal-800 dark:from-green-950 dark:via-emerald-900 dark:to-teal-950',
          smoke: false,
          overlayColor: 'bg-green-900/10',
          sound: 'https://assets.mixkit.co/active_storage/sfx/2433/2433-preview.mp3'
        };
      case 'safe':
        return {
          ...baseConfig,
          icons: ['✅', '👍', '🌿', '✨', '🆗', '👌', '🌤️', '🐦'],
          gradient: 'bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 dark:from-emerald-800 dark:via-teal-800 dark:to-cyan-900',
          smoke: false,
          overlayColor: 'bg-teal-900/5',
          sound: 'https://assets.mixkit.co/active_storage/sfx/1246/1246-preview.mp3'
        };
      case 'moderate':
        return {
          ...baseConfig,
          icons: ['⚠️', '🏭', '🚗', '💨', '🌫️', '😶‍🌫️', '🚧', '🏙️'],
          gradient: 'bg-gradient-to-br from-yellow-400 via-orange-400 to-stone-400 dark:from-yellow-900 dark:via-orange-900 dark:to-stone-800',
          smoke: true,
          overlayColor: 'bg-orange-900/10',
          sound: 'https://assets.mixkit.co/active_storage/sfx/2006/2006-preview.mp3'
        };
      case 'risk':
        return {
          ...baseConfig,
          icons: ['☢️', '😷', '🌫️', '🏭', '⚠️', '🚫', '🤒', '🏥'],
          gradient: 'bg-gradient-to-br from-orange-600 via-red-600 to-stone-600 dark:from-orange-950 dark:via-red-950 dark:to-stone-900',
          smoke: true,
          overlayColor: 'bg-red-900/20',
          sound: 'https://assets.mixkit.co/active_storage/sfx/994/994-preview.mp3'
        };
      case 'highly-risk':
        return {
          ...baseConfig,
          icons: ['☠️', '☣️', '🔥', '🆘', '😷', '🌫️', '⛈️', '🧟', '📉'],
          gradient: 'bg-gradient-to-br from-red-800 via-rose-900 to-black dark:from-red-950 dark:via-rose-950 dark:to-black',
          smoke: true,
          overlayColor: 'bg-black/30',
          sound: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
        };
      default:
        return {
          ...baseConfig,
          icons: ['🍃'],
          gradient: 'bg-slate-100',
          smoke: false,
          overlayColor: '',
          sound: ''
        };
    }
  }, [stage]);

  useEffect(() => {
    const newParticles = Array.from({ length: config.count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 30 + 20,
      duration: Math.random() * (config.maxDuration - config.minDuration) + config.minDuration,
      delay: Math.random() * 5,
      icon: config.icons[Math.floor(Math.random() * config.icons.length)],
      hoverX: Math.random() * 400 - 200,
      hoverY: Math.random() * 400 - 200,
    }));
    setParticles(newParticles);
  }, [config]);

  // Audio Effect
  useEffect(() => {
    if (!config.sound || isMuted) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    const audio = new Audio(config.sound);
    audio.crossOrigin = "anonymous";
    audio.loop = true;
    audio.volume = 0.4;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Audio playback failed (autoplay policy):", error);
      });
    }
    
    audioRef.current = audio;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [config.sound, isMuted]);

  const getVariants = (particle: AnimatedParticle) => {
    return {
      y: ['110vh', '-10vh'],
      x: [`${particle.x}vw`, `${particle.x + (Math.random() * 20 - 10)}vw`],
      opacity: [0, config.particleOpacity, config.particleOpacity, 0],
      rotate: [0, 360],
      scale: [0.8, 1.2, 0.8],
      transition: {
        duration: particle.duration,
        repeat: Infinity,
        delay: particle.delay,
        ease: "linear"
      }
    };
  };

  return (
    <>
      <div className={`fixed inset-0 -z-10 overflow-hidden transition-all duration-1000 ${config.gradient}`}>
      {/* Overlay for tinting */}
      <div className={`absolute inset-0 ${config.overlayColor} transition-colors duration-1000`} />

      {/* Smoke/Fog Layers */}
      {showAnimation && config.smoke && (
        <>
          <motion.div 
            className="absolute inset-0 bg-slate-200/20 dark:bg-slate-800/30 blur-xl will-change-transform transform-gpu"
            animate={{ 
              opacity: [0.2, 0.4, 0.2], 
              scale: [1, 1.1, 1],
              x: ['-5%', '5%', '-5%']
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute inset-0 bg-gray-400/20 dark:bg-gray-900/30 blur-lg will-change-transform transform-gpu"
            animate={{ 
              opacity: [0.1, 0.2, 0.1], 
              y: ['-5%', '5%', '-5%'],
              rotate: [0, 3, -3, 0]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          />
        </>
      )}

      {/* Particles */}
      <AnimatePresence mode='wait'>
        {showAnimation && (
        <div className="absolute inset-0">
          {particles.map((particle) => (
            <motion.div
              key={`${stage}-${particle.id}`}
              className="absolute pointer-events-auto cursor-pointer select-none will-change-transform backface-hidden"
              initial={{ opacity: 0, scale: 0 }}
              whileHover={{ 
                scale: 0, 
                x: particle.hoverX, 
                y: particle.hoverY, 
                opacity: 0,
                transition: { duration: 0.5 } 
              }}
              animate={getVariants(particle) as any}
              style={{ 
                fontSize: particle.size,
                left: 0,
                top: 0
              }}
            >
              {particle.icon}
            </motion.div>
          ))}
        </div>
        )}
      </AnimatePresence>

      {/* Grid pattern overlay for texture */}
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 49px, #000 49px, #000 50px),
              repeating-linear-gradient(90deg, transparent, transparent 49px, #000 49px, #000 50px)
            `,
          }}
        />
      </div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
        {/* Animation Toggle */}
        <button
          onClick={() => setShowAnimation(!showAnimation)}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/70 hover:text-white hover:bg-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer"
          title={showAnimation ? "Disable Animation" : "Enable Animation"}
        >
          {showAnimation ? <HiEye className="w-6 h-6" /> : <HiEyeOff className="w-6 h-6" />}
        </button>

        {/* Sound Toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/70 hover:text-white hover:bg-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer"
          title={isMuted ? "Unmute Ambient Sound" : "Mute Ambient Sound"}
        >
          {isMuted ? <HiVolumeOff className="w-6 h-6" /> : <HiVolumeUp className="w-6 h-6" />}
        </button>
      </div>
    </>
  );
};

export default AnimatedBackground;
