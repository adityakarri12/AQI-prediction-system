import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';

interface LoadingAnimationProps {
  size?: 'sm' | 'md' | 'lg';
  fullscreen?: boolean;
}

export const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ 
  size = 'md', 
  fullscreen = false 
}) => {
  const [animationData, setAnimationData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch('/animations/Sandy Loading.json')
      .then(res => res.json())
      .then(data => setAnimationData(data))
      .catch(err => console.error('Error loading animation:', err));
  }, []);

  const sizeClass = {
    sm: 'w-16 h-16',
    md: 'w-32 h-32',
    lg: 'w-48 h-48'
  }[size];

  if (fullscreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-slate-950 bg-opacity-80 dark:bg-opacity-80 z-50">
        <div className="w-48 h-48">
          {animationData && (
            <Lottie 
              animationData={animationData} 
              loop 
              autoplay
              style={{ width: '100%', height: '100%' }}
            />
          )}
        </div>
      </div>
    );
  }

  return animationData ? (
    <div className={`${sizeClass} flex items-center justify-center`}>
      <Lottie 
        animationData={animationData} 
        loop 
        autoplay
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  ) : null;
};

export default LoadingAnimation;
