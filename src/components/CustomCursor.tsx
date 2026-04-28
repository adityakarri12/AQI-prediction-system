import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const CustomCursor: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  
  // Use MotionValues to track mouse position without triggering React re-renders
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  // Smooth spring animation for the main cursor
  const springConfig = { damping: 25, stiffness: 700 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      // Update MotionValues directly - highly performant
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    const onMouseEnter = () => setIsVisible(true);
    const onMouseLeave = () => setIsVisible(false);

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [cursorX, cursorY]);

  // Create trailing dots using springs with increasing delay/lag
  // This creates the trail effect without array state updates
  const trails = [0, 1, 2].map(i => ({
    x: useSpring(cursorX, { damping: 20 + i * 2, stiffness: 150 - i * 10 }),
    y: useSpring(cursorY, { damping: 20 + i * 2, stiffness: 150 - i * 10 }),
    color: i % 2 === 0 ? '#F472B6' : '#FCD34D'
  }));

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `* { cursor: none !important; }`;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <>
      {/* Main cursor */}
      <motion.div
        className={`pointer-events-none fixed z-[9999] transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
          top: 0,
          left: 0,
        }}
      >
        {/* Flower Cursor */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-md">
            <circle cx="12" cy="5" r="4" className="fill-pink-400 dark:fill-pink-500" />
            <circle cx="19" cy="12" r="4" className="fill-pink-400 dark:fill-pink-500" />
            <circle cx="12" cy="19" r="4" className="fill-pink-400 dark:fill-pink-500" />
            <circle cx="5" cy="12" r="4" className="fill-pink-400 dark:fill-pink-500" />
            <circle cx="12" cy="12" r="3" className="fill-yellow-300" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Trailing particles */}
      {trails.map((trail, index) => (
        <motion.div
          key={index}
          className={`pointer-events-none fixed z-[9998] w-2 h-2 rounded-full transition-opacity duration-300 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            x: trail.x,
            y: trail.y,
            translateX: '-50%',
            translateY: '-50%',
            top: 0,
            left: 0,
            backgroundColor: trail.color,
            boxShadow: `0 0 5px ${trail.color}`,
            opacity: 0.6 - (index * 0.1),
          }}
        />
      ))}
    </>
  );
};

export default CustomCursor;
