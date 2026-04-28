import React, { useState, useEffect, useMemo } from 'react';
import Lottie from 'lottie-react';

interface LottieIconProps {
  animationFile: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  loop?: boolean;
  autoplay?: boolean;
}

const animationCache: Record<string, any> = {};

export const LottieIcon: React.FC<LottieIconProps> = React.memo(({ 
  animationFile, 
  size = 'md',
  loop = true,
  autoplay = true 
}) => {
  const [animationData, setAnimationData] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    if (animationCache[animationFile]) {
      setAnimationData(animationCache[animationFile]);
      return;
    }

    let isMounted = true;

    fetch(`/animations/${encodeURI(animationFile)}`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load animation');
        return res.json();
      })
      .then(data => {
        if (isMounted) {
          animationCache[animationFile] = data;
          setAnimationData(data);
        }
      })
      .catch(err => console.error(`Error loading ${animationFile}:`, err));
      
    return () => {
      isMounted = false;
    };
  }, [animationFile]);

  const sizeClass = useMemo(() => ({
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
    xl: 'w-32 h-32',
    full: 'w-full h-full'
  }[size]), [size]);

  return animationData ? (
    <div className={`${sizeClass} flex items-center justify-center`}>
      <Lottie
        animationData={animationData}
        loop={loop}
        autoplay={autoplay}
        style={{ width: '100%', height: '100%' }}
        rendererSettings={{
          preserveAspectRatio: 'xMidYMid slice',
          progressiveLoad: true,
        }}
      />
    </div>
  ) : (
    <div className={`${sizeClass} bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center`} />
  );
});

export default LottieIcon;
