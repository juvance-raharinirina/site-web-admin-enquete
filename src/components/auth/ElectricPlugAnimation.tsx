import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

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
      {/* Central Orion SARL Emblem & Loading Bar Pro Animation */}
      <div className="flex flex-col items-center justify-center space-y-5">
        
        {/* Orion Emblem Graphic with subtle floating/breathing animation */}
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
          className="relative flex items-center justify-center"
        >
          {/* Subtle soft royal-blue glow aura behind logo */}
          <div className="absolute inset-0 -m-4 bg-gradient-to-r from-blue-600/20 via-indigo-500/25 to-sky-500/20 blur-2xl rounded-full pointer-events-none" />

          {/* Precision SVG Vector Emblem for ORION SARL matching the uploaded image */}
          <svg
            viewBox="0 0 240 180"
            className="w-32 sm:w-36 md:w-40 h-auto relative z-10 drop-shadow-[0_6px_16px_rgba(30,58,138,0.28)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="orionAnimBlue" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1E40AF" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>

              <linearGradient id="orionStarShine" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
            </defs>

            <g fill="url(#orionAnimBlue)" stroke="url(#orionAnimBlue)">
              {/* Central 5-Pointed Star */}
              <polygon
                points="
                  120,48
                  125.8,63.5
                  142,64.2
                  129.3,74.5
                  133.7,90
                  120,80.8
                  106.3,90
                  110.7,74.5
                  98,64.2
                  114.2,63.5
                "
                fill="url(#orionStarShine)"
                stroke="none"
              />

              {/* Inner Concentric Circle */}
              <circle
                cx="120"
                cy="70"
                r="33"
                fill="none"
                stroke="url(#orionAnimBlue)"
                strokeWidth="4.5"
              />

              {/* Outer Concentric Circle */}
              <circle
                cx="120"
                cy="70"
                r="41"
                fill="none"
                stroke="url(#orionAnimBlue)"
                strokeWidth="3.5"
              />

              {/* Laurel Wreath Foliage (Left & Right) */}
              <g stroke="none" fill="url(#orionAnimBlue)">
                {/* Left Laurel Leaves */}
                <path d="M 85 106 C 75 107 68 101 67 94 C 74 95 82 99 85 106 Z" />
                <path d="M 81 101 C 73 99 69 92 70 85 C 77 88 81 94 81 101 Z" />
                <path d="M 72 90 C 62 90 56 83 56 75 C 64 77 70 82 72 90 Z" />
                <path d="M 70 82 C 60 79 56 71 58 63 C 65 67 69 74 70 82 Z" />
                <path d="M 64 69 C 54 67 50 59 52 51 C 60 54 64 61 64 69 Z" />
                <path d="M 66 59 C 58 54 56 46 60 38 C 67 43 68 51 66 59 Z" />
                <path d="M 65 47 C 59 40 60 31 66 24 C 71 31 70 40 65 47 Z" />
                <path d="M 71 38 C 67 30 70 21 78 16 C 81 24 78 32 71 38 Z" />
                <path d="M 80 27 C 78 19 84 12 92 8 C 93 16 88 23 80 27 Z" />
                <path d="M 89 20 C 89 12 97 7 105 5 C 104 13 97 18 89 20 Z" />

                {/* Right Laurel Leaves */}
                <path d="M 155 106 C 165 107 172 101 173 94 C 166 95 158 99 155 106 Z" />
                <path d="M 159 101 C 167 99 171 92 170 85 C 163 88 159 94 159 101 Z" />
                <path d="M 168 90 C 178 90 184 83 184 75 C 176 77 170 82 168 90 Z" />
                <path d="M 170 82 C 180 79 184 71 182 63 C 175 67 171 74 170 82 Z" />
                <path d="M 176 69 C 186 67 190 59 188 51 C 180 54 176 61 176 69 Z" />
                <path d="M 174 59 C 182 54 184 46 180 38 C 173 43 172 51 174 59 Z" />
                <path d="M 175 47 C 181 40 180 31 174 24 C 169 31 170 40 175 47 Z" />
                <path d="M 169 38 C 173 30 170 21 162 16 C 159 24 162 32 169 38 Z" />
                <path d="M 160 27 C 162 19 156 12 148 8 C 147 16 152 23 160 27 Z" />
                <path d="M 151 20 C 151 12 143 7 135 5 C 136 13 143 18 151 20 Z" />

                {/* Laurel Branch Base Stem */}
                <path
                  d="M 87 106 C 96 113 107 116 120 116 C 133 116 144 113 153 106"
                  fill="none"
                  stroke="url(#orionAnimBlue)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Typography: ORION SARL */}
              <text
                x="120"
                y="152"
                fill="url(#orionAnimBlue)"
                stroke="none"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontSize="21"
                fontWeight="900"
                letterSpacing="3.5"
                textAnchor="middle"
              >
                ORION SARL
              </text>
            </g>
          </svg>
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
