import React from 'react';

interface WecollectSurveyEmblemProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

/**
 * High-fidelity Vector Emblem for WeCollect Enquêtes de Terrain:
 * - Geolocation GPS Survey Pin (Cyan to Royal Blue gradient)
 * - Topographical Relief & Terrain Contour lines
 * - Surveyor 4-point precision compass navigation star
 * - Real-time wireless survey broadcast waves in signature WeCollect Orange (#FB923C / #F97316)
 */
export const WecollectSurveyEmblem: React.FC<WecollectSurveyEmblemProps> = ({
  className = '',
  size = 'lg',
}) => {
  const sizeClasses = {
    xs: 'w-6 h-5',
    sm: 'w-8 h-7',
    md: 'w-10 h-8',
    lg: 'w-12 h-10',
    xl: 'w-14 h-12',
    '2xl': 'w-16 h-13 sm:w-20 sm:h-16',
  }[size] || 'w-12 h-10';

  return (
    <svg
      viewBox="0 0 68 56"
      className={`${sizeClasses} shrink-0 select-none ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Main Pin Body Gradient: Royal Blue to Vibrant Electric Cyan */}
        <linearGradient id="wecollectPinGrad" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="45%" stopColor="#0066FF" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        {/* Real-time Field Survey Signal Broadcast Waves: Signature Tangerine Orange */}
        <linearGradient id="wecollectSignalOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="40%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        {/* Inner Compass Globe Background */}
        <radialGradient id="wecollectGlobeGrad" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="70%" stopColor="#0A192F" />
          <stop offset="100%" stopColor="#020817" />
        </radialGradient>

        {/* Glow Filter for the Live Signal */}
        <filter id="wecollectSignalGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* ======================================================== */}
      {/* 1. RADIATING LIVE SIGNAL BROADCAST WAVES (TOP-RIGHT)    */}
      {/* ======================================================== */}
      <g filter="url(#wecollectSignalGlow)">
        {/* Arc 1 (Inner signal arc) */}
        <path
          d="M 43 15 A 17 17 0 0 1 54 26"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Arc 2 (Middle signal arc) */}
        <path
          d="M 48 9 A 25 25 0 0 1 62 23"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Arc 3 (Outer signal arc) */}
        <path
          d="M 53 3 A 33 33 0 0 1 67 17"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>

      {/* ======================================================== */}
      {/* 2. MAIN GPS SURVEY LOCATION PIN BODY                     */}
      {/* ======================================================== */}
      <path
        d="M 28 6 C 17.5 6 9 14.5 9 25 C 9 36 25.5 50.2 27.2 51.7 C 27.7 52.1 28.3 52.1 28.8 51.7 C 30.5 50.2 47 36 47 25 C 47 14.5 38.5 6 28 6 Z"
        fill="url(#wecollectPinGrad)"
        stroke="rgba(255, 255, 255, 0.75)"
        strokeWidth="1.2"
        className="drop-shadow-[0_4px_10px_rgba(0,102,255,0.4)]"
      />

      {/* ======================================================== */}
      {/* 3. INNER COMPASS & RELIEF SURVEY DISC                    */}
      {/* ======================================================== */}
      <circle
        cx="28"
        cy="23"
        r="12.5"
        fill="url(#wecollectGlobeGrad)"
        stroke="#38BDF8"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />

      {/* ======================================================== */}
      {/* 4. SURVEYOR 4-POINT NAVIGATION COMPASS STAR             */}
      {/* ======================================================== */}
      {/* North needle */}
      <polygon points="28,12 29.8,22 28,20.5" fill="#FFFFFF" />
      <polygon points="28,12 26.2,22 28,20.5" fill="#93C5FD" />

      {/* South needle */}
      <polygon points="28,31 29.8,24 28,25.5" fill="#38BDF8" />
      <polygon points="28,31 26.2,24 28,25.5" fill="#1D4ED8" />

      {/* East needle */}
      <polygon points="37,23 28,24.8 29.5,23" fill="#FFFFFF" />
      <polygon points="37,23 28,21.2 29.5,23" fill="#93C5FD" />

      {/* West needle */}
      <polygon points="19,23 28,24.8 26.5,23" fill="#38BDF8" />
      <polygon points="19,23 28,21.2 26.5,23" fill="#1D4ED8" />

      {/* Center Orange Radar Core */}
      <circle cx="28" cy="23" r="2.2" fill="#FB923C" stroke="#FFFFFF" strokeWidth="0.8" />

      {/* ======================================================== */}
      {/* 5. TOPOGRAPHICAL TERRAIN CONTOUR LINES (ENQUÊTES TERRAIN)*/}
      {/* ======================================================== */}
      <path
        d="M 17 32 C 22 36, 34 36, 39 32"
        stroke="rgba(255, 255, 255, 0.75)"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 20 37.5 C 24 41, 32 41, 36 37.5"
        stroke="rgba(255, 255, 255, 0.65)"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 23 43 C 25.5 45.8, 30.5 45.8, 33 43"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />
      {/* Ground survey target point (Apex) in signature orange */}
      <circle cx="28" cy="48" r="1.3" fill="#FB923C" />
    </svg>
  );
};

export interface WecollectLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  weColor?: string;
  collectColor?: string;
  showIcon?: boolean;
  iconPosition?: 'left' | 'top';
  iconSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const WecollectLogo: React.FC<WecollectLogoProps> = ({
  className = '',
  size = 'lg',
  weColor,
  collectColor,
  showIcon = false,
  iconPosition = 'left',
  iconSize,
}) => {
  const sizeClasses = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-[28px] sm:text-[31px]',
    xl: 'text-3xl sm:text-4xl',
    '2xl': 'text-4xl sm:text-5xl md:text-[54px]',
  }[size] || 'text-[28px] sm:text-[31px]';

  const defaultWeColor = 'text-[#F27116] dark:text-[#FB923C]';
  const defaultCollectColor = 'text-[#2A2969] dark:text-slate-100';

  const resolvedIconSize = iconSize || (size === '2xl' ? 'xl' : size === 'xl' ? 'lg' : size === 'lg' ? 'md' : 'sm');

  return (
    <div
      className={`inline-flex ${
        iconPosition === 'top' ? 'flex-col items-center gap-1.5' : 'items-center gap-2.5 sm:gap-3'
      } justify-center text-center select-none whitespace-nowrap bg-transparent leading-none ${className}`}
      aria-label="wecollect - Enquêtes de terrain"
    >
      {showIcon && <WecollectSurveyEmblem size={resolvedIconSize} />}
      <div className="inline-flex items-baseline justify-center text-center leading-none">
        <span
          style={{
            fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
            letterSpacing: '-0.04em',
          }}
          className={`font-black italic ${sizeClasses} ${weColor || defaultWeColor} leading-none transition-colors`}
        >
          we
        </span>
        <span
          style={{
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
            letterSpacing: '-0.035em',
          }}
          className={`font-black italic ${sizeClasses} ${collectColor || defaultCollectColor} leading-none transition-colors ml-[1px]`}
        >
          collect
        </span>
      </div>
    </div>
  );
};
