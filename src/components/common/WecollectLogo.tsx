import React from 'react';

/**
 * Ultra-Pro Native Vector SVG Logo Emblem for WeCollect Enquêtes de Terrain:
 * - Executive 3D Clipboard with Metallic Blue Clip & Checkboxes
 * - High-Contrast 3D GPS Location Pin with Specular Highlight Arc
 * - Crisp Respondent Silhouettes (3 People) with Rim Contrast
 * - Dual Luminous Orbit Swooshes (Electric Blue & Emerald Green)
 */
export const WecollectSurveyClipboardSvgLogo: React.FC<{
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}> = ({ className = '', size = '2xl' }) => {
  const sizeClasses = {
    xs: 'w-8 h-7',
    sm: 'w-12 h-9',
    md: 'w-16 h-12',
    lg: 'w-24 h-18',
    xl: 'w-32 h-24',
    '2xl': 'w-36 h-28 sm:w-44 sm:h-34 md:w-52 md:h-40',
  }[size] || 'w-36 h-28';

  return (
    <svg
      viewBox="0 0 120 90"
      className={`${sizeClasses} shrink-0 select-none overflow-visible transition-transform duration-300 hover:scale-[1.04] ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="WeCollect Enquêtes Logo"
    >
      <defs>
        {/* Clipboard Frame Gradient */}
        <linearGradient id="proClipboardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0066FF" />
          <stop offset="60%" stopColor="#0048C6" />
          <stop offset="100%" stopColor="#002D88" />
        </linearGradient>

        {/* Paper Gradient */}
        <linearGradient id="proPaperGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F2F7FC" />
        </linearGradient>

        {/* Checkbox Glow Gradient (Blue) */}
        <linearGradient id="proCheckGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0080FF" />
          <stop offset="100%" stopColor="#0050D8" />
        </linearGradient>

        {/* Checkbox Glow Gradient (Signature WeCollect Orange) */}
        <linearGradient id="proCheckOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        {/* Pin Gradient */}
        <linearGradient id="proPinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="40%" stopColor="#0066FF" />
          <stop offset="100%" stopColor="#0038B8" />
        </linearGradient>

        {/* Blue Orbit Swoosh */}
        <linearGradient id="proOrbitBlue" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0052FF" />
          <stop offset="60%" stopColor="#0099FF" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>

        {/* Green Orbit Swoosh */}
        <linearGradient id="proOrbitGreen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>

        {/* People Navy Gradient */}
        <linearGradient id="proPeopleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>

        {/* Ultra Drop Shadow Filter */}
        <filter id="proEmblemFilter" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#0044FF" floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter="url(#proEmblemFilter)">
        {/* 0. RADIATING ORANGE SIGNAL BROADCAST WAVES (TOP RIGHT GPS PIN) */}
        <path
          d="M 92 18 A 12 12 0 0 1 103 29"
          stroke="url(#proCheckOrangeGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 96 13 A 18 18 0 0 1 110 27"
          stroke="url(#proCheckOrangeGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* 1. ELECTRIC BLUE ORBIT SWOOSH (Bottom Left) */}
        <path
          d="M 8 50 C 6 68, 28 82, 58 78 C 34 80, 14 73, 12 55 Z"
          fill="url(#proOrbitBlue)"
        />

        {/* 2. EMERALD GREEN ORBIT SWOOSH (Bottom Right) */}
        <path
          d="M 100 30 C 114 48, 106 74, 40 88 C 68 80, 104 66, 94 34 Z"
          fill="url(#proOrbitGreen)"
        />

        {/* 3. CLIPBOARD BASE FRAME */}
        <rect
          x="24"
          y="17"
          width="48"
          height="58"
          rx="7"
          fill="url(#proClipboardGrad)"
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="1"
        />

        {/* 4. CLIPBOARD INNER PAPER */}
        <rect x="28" y="22" width="40" height="49" rx="3.5" fill="url(#proPaperGrad)" />

        {/* 5. TOP METALLIC CLIP HANDLE WITH ORANGE BRAND ACCENT */}
        <rect x="36" y="9" width="24" height="13" rx="4.5" fill="#002B70" />
        <rect x="38" y="11" width="20" height="4" rx="2" fill="url(#proCheckOrangeGrad)" />
        <circle cx="48" cy="13.5" r="2.3" fill="#FFFFFF" />

        {/* 6. CHECKBOX 1 (Top Checked - Blue) */}
        <rect x="32" y="27" width="9.5" height="9.5" rx="2" fill="url(#proCheckGrad)" />
        <path
          d="M 34.5 31.8 L 36.2 33.5 L 39.2 29.8"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Text Lines 1 */}
        <rect x="44" y="29" width="19" height="2.2" rx="1.1" fill="#60A5FA" />
        <rect x="44" y="32.8" width="13" height="2.2" rx="1.1" fill="#93C5FD" />

        {/* 7. CHECKBOX 2 (Middle Checked - Signature WeCollect Orange) */}
        <rect x="32" y="40.5" width="9.5" height="9.5" rx="2" fill="url(#proCheckOrangeGrad)" />
        <path
          d="M 34.5 45.3 L 36.2 47 L 39.2 43.3"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Text Lines 2 */}
        <rect x="44" y="42.5" width="21" height="2.2" rx="1.1" fill="#FB923C" />
        <rect x="44" y="46.3" width="15" height="2.2" rx="1.1" fill="#A8CDFB" />

        {/* 8. CHECKBOX 3 (Bottom Outline) */}
        <rect
          x="32"
          y="54"
          width="9.5"
          height="9.5"
          rx="2"
          fill="#FFFFFF"
          stroke="#0066FF"
          strokeWidth="1.6"
        />
        {/* Text Lines 3 */}
        <rect x="44" y="56.5" width="17" height="2.2" rx="1.1" fill="#93C5FD" />

        {/* 9. 3D GPS LOCATION PIN WITH ORANGE RADAR CORE */}
        <path
          d="M 81 20 C 70.8 20, 62.5 28.3, 62.5 38.5 C 62.5 49, 81 65, 81 65 C 81 65, 99.5 49, 99.5 38.5 C 99.5 28.3, 91.2 20, 81 20 Z"
          fill="url(#proPinGrad)"
        />
        {/* Specular Highlight Curve on Pin */}
        <path
          d="M 67 30 A 15 15 0 0 1 81 22"
          stroke="rgba(255, 255, 255, 0.65)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Pin Inner Lens Disc */}
        <circle cx="81" cy="35.5" r="6.8" fill="#FFFFFF" />
        <circle cx="81" cy="35.5" r="4.2" fill="#F0F7FF" />
        <circle cx="81" cy="35.5" r="2.2" fill="url(#proCheckOrangeGrad)" />

        {/* 10. RESPONDENT SILHOUETTES (3 PEOPLE WITH CONTRAST RIM) */}
        {/* Center Leader Person */}
        <circle cx="70" cy="56" r="5.2" fill="url(#proPeopleGrad)" stroke="#FFFFFF" strokeWidth="0.8" />
        <path
          d="M 59 73 C 59 64, 63.5 61.5, 70 61.5 C 76.5 61.5, 81 64, 81 73 Z"
          fill="url(#proPeopleGrad)"
          stroke="#FFFFFF"
          strokeWidth="0.8"
        />

        {/* Left Respondent */}
        <circle cx="59.5" cy="60.5" r="4" fill="url(#proPeopleGrad)" stroke="#FFFFFF" strokeWidth="0.7" />
        <path
          d="M 51 73 C 51 66, 54.5 64, 59.5 64 C 64.5 64, 68 66, 68 73 Z"
          fill="url(#proPeopleGrad)"
          stroke="#FFFFFF"
          strokeWidth="0.7"
        />

        {/* Right Respondent */}
        <circle cx="80.5" cy="60.5" r="4" fill="url(#proPeopleGrad)" stroke="#FFFFFF" strokeWidth="0.7" />
        <path
          d="M 72 73 C 72 66, 75.5 64, 80.5 64 C 85.5 64, 89 66, 89 73 Z"
          fill="url(#proPeopleGrad)"
          stroke="#FFFFFF"
          strokeWidth="0.7"
        />
      </g>
    </svg>
  );
};

interface WecollectSurveyEmblemProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  useUploadedImage?: boolean;
}

/**
 * Official Emblem for WeCollect Enquêtes de Terrain:
 * Supports Vector GPS Pin Emblem and Pro Native Clipboard SVG Logo.
 */
export const WecollectSurveyEmblem: React.FC<WecollectSurveyEmblemProps> = ({
  className = '',
  size = 'lg',
  useUploadedImage = false,
}) => {
  if (useUploadedImage) {
    return <WecollectSurveyClipboardSvgLogo className={className} size={size} />;
  }

  const svgSizeClasses = {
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
      className={`${svgSizeClasses} shrink-0 select-none ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wecollectPinGrad" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="45%" stopColor="#0066FF" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id="wecollectSignalOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="40%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        <radialGradient id="wecollectGlobeGrad" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="70%" stopColor="#0A192F" />
          <stop offset="100%" stopColor="#020817" />
        </radialGradient>

        <filter id="wecollectSignalGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <g filter="url(#wecollectSignalGlow)">
        <path
          d="M 43 15 A 17 17 0 0 1 54 26"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 48 9 A 25 25 0 0 1 62 23"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 53 3 A 33 33 0 0 1 67 17"
          stroke="url(#wecollectSignalOrange)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M 28 6 C 17.5 6 9 14.5 9 25 C 9 36 25.5 50.2 27.2 51.7 C 27.7 52.1 28.3 52.1 28.8 51.7 C 30.5 50.2 47 36 47 25 C 47 14.5 38.5 6 28 6 Z"
        fill="url(#wecollectPinGrad)"
        stroke="rgba(255, 255, 255, 0.75)"
        strokeWidth="1.2"
        className="drop-shadow-[0_4px_10px_rgba(0,102,255,0.4)]"
      />

      <circle
        cx="28"
        cy="23"
        r="12.5"
        fill="url(#wecollectGlobeGrad)"
        stroke="#38BDF8"
        strokeWidth="1.2"
        strokeOpacity="0.85"
      />

      <polygon points="28,12 29.8,22 28,20.5" fill="#FFFFFF" />
      <polygon points="28,12 26.2,22 28,20.5" fill="#93C5FD" />
      <polygon points="28,31 29.8,24 28,25.5" fill="#38BDF8" />
      <polygon points="28,31 26.2,24 28,25.5" fill="#1D4ED8" />
      <polygon points="37,23 28,24.8 29.5,23" fill="#FFFFFF" />
      <polygon points="37,23 28,21.2 29.5,23" fill="#93C5FD" />
      <polygon points="19,23 28,24.8 26.5,23" fill="#38BDF8" />
      <polygon points="19,23 28,21.2 26.5,23" fill="#1D4ED8" />
      <circle cx="28" cy="23" r="2.2" fill="#FB923C" stroke="#FFFFFF" strokeWidth="0.8" />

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
  useUploadedImage?: boolean;
}

export const WecollectLogo: React.FC<WecollectLogoProps> = ({
  className = '',
  size = 'lg',
  weColor,
  collectColor,
  showIcon = false,
  iconPosition = 'left',
  iconSize,
  useUploadedImage = false,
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
      {showIcon && <WecollectSurveyEmblem size={resolvedIconSize} useUploadedImage={useUploadedImage} />}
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
