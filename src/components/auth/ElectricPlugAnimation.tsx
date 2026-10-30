import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { WecollectLogo, WecollectSurveyEmblem } from '../common/WecollectLogo';

interface ElectricPlugAnimationProps {
  mode?: 'connect' | 'disconnect' | 'sync' | 'loading';
  onComplete?: () => void;
  autoPlay?: boolean;
  statusText?: string;
}

export const ElectricPlugAnimation: React.FC<ElectricPlugAnimationProps> = ({
  mode = 'connect',
  onComplete,
  autoPlay = true,
  statusText,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;

    // Smooth progress simulation from 0% to 100%
    const duration = mode === 'disconnect' ? 2200 : 1800;
    const interval = 25;
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(prev + step, 100);
      });
    }, interval);

    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, duration + 150);

    return () => {
      clearInterval(timer);
      clearTimeout(completeTimer);
    };
  }, [mode, autoPlay, onComplete]);

  return (
    <div className="relative w-full min-h-[240px] flex flex-col items-center justify-center select-none pointer-events-none">
      {/* Central wecollect Emblem & Loading Bar Animation */}
      <div className="flex flex-col items-center justify-center space-y-5">
        
        {/* Wecollect Emblem & Logo Graphic with subtle floating animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [0, -3, 0],
          }}
          transition={{
            opacity: { duration: 0.35, ease: 'easeOut' },
            scale: { duration: 0.4, ease: 'easeOut' },
            y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="relative flex flex-col items-center justify-center p-4"
        >
          {/* Subtle soft glow aura behind logo */}
          <div className="absolute inset-0 -m-4 bg-gradient-to-r from-cyan-500/20 via-blue-600/25 to-orange-500/20 blur-2xl rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center gap-2">
            <WecollectSurveyEmblem size="lg" className="drop-shadow-[0_4px_12px_rgba(0,102,255,0.28)]" />
            <WecollectLogo size="lg" showIcon={false} />
            <span className="text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.2em] text-[#1E3A8A] dark:text-sky-300 uppercase mt-0.5">
              ENQUÊTES DE TERRAIN
            </span>
          </div>
        </motion.div>

        {/* Modern Minimalist Horizontal Loading Bar Underneath */}
        <div className="w-36 sm:w-44 md:w-48 h-[4px] bg-[#E2E8F0] rounded-full overflow-hidden relative shadow-inner">
          {/* Animated Light Beam */}
          <motion.div
            className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-600 shadow-[0_0_10px_rgba(37,99,235,0.85)]"
            initial={{ left: '-40%', width: '40%' }}
            animate={{
              left: ['-40%', '100%'],
              width: ['40%', '55%', '40%'],
            }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              ease: [0.4, 0, 0.2, 1],
            }}
          />

          {/* Progressive Fill Bar */}
          <motion.div
            className="h-full bg-blue-600/30 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Optional status text */}
        {statusText && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            className="text-[11px] font-mono font-medium text-slate-500 tracking-wide pt-1"
          >
            {statusText}
          </motion.p>
        )}
      </div>
    </div>
  );
};
