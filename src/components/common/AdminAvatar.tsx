import React from 'react';

interface AdminAvatarProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showOnlineBadge?: boolean;
}

export const AdminAvatar: React.FC<AdminAvatarProps> = ({
  className = 'w-9 h-9',
  size = 'md',
  showOnlineBadge = false,
}) => {
  return (
    <div className={`relative shrink-0 flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xs"
      >
        <defs>
          {/* Subtle Outer Glow / Background Gradient */}
          <radialGradient id="adminBgGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#F0F7FF" />
            <stop offset="70%" stopColor="#E0E7FE" />
            <stop offset="100%" stopColor="#C7D2FE" />
          </radialGradient>

          {/* Premium Executive Navy Blazer */}
          <linearGradient id="blazerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#172554" />
            <stop offset="100%" stopColor="#0B1329" />
          </linearGradient>

          {/* Luxury Crimson Tie */}
          <linearGradient id="crimsonTieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>

          {/* Natural Skin Tone Gradient */}
          <linearGradient id="skinToneGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFE0C2" />
            <stop offset="60%" stopColor="#F9C59B" />
            <stop offset="100%" stopColor="#E8A774" />
          </linearGradient>

          {/* Executive Styled Hair */}
          <linearGradient id="executiveHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Titanium Metallic Laptop */}
          <linearGradient id="titaniumLaptopGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          {/* Cyber / Authority Shield Badge */}
          <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          {/* Gold Star Gradient */}
          <linearGradient id="goldStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Circular Outer Badge with Royal Ring */}
        <circle cx="50" cy="50" r="48" fill="url(#adminBgGlow)" stroke="#93C5FD" strokeWidth="2" />

        {/* Back Hair Silhouette */}
        <path
          d="M 50 9 C 35 9 29 17 29 29 C 29 37 32 43 35 47 C 38 54 44 60 50 60 C 56 60 62 54 65 47 C 68 43 71 37 71 29 C 71 17 65 9 50 9 Z"
          fill="url(#executiveHairGrad)"
        />

        {/* Neck with subtle shadow */}
        <path d="M 43 47 L 57 47 L 57 59 L 43 59 Z" fill="#E29C6B" />

        {/* Face Structure */}
        <path
          d="M 50 17 C 40 17 35 23 35 33 C 35 43 40.5 50 50 50 C 59.5 50 65 43 65 33 C 65 23 60 17 50 17 Z"
          fill="url(#skinToneGrad)"
        />

        {/* Hair Front Parting & Style */}
        <path
          d="M 31 28 C 34 17 42 11 52 11 C 63 11 69 16 69 27 C 64 21 57 23 52 24 C 45 25 41 20 36 22 C 33 23 32 25 31 28 Z"
          fill="url(#executiveHairGrad)"
        />

        {/* Facial Details: Eyes, Eyebrows & Confident Professional Smile */}
        {/* Eyebrows */}
        <path d="M 41 28 Q 45 26.5 48 28" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M 52 28 Q 55 26.5 59 28" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" fill="none" />

        {/* Eyes */}
        <circle cx="44.5" cy="33.5" r="2" fill="#0F172A" />
        <circle cx="45.2" cy="32.8" r="0.6" fill="#FFFFFF" />
        <circle cx="55.5" cy="33.5" r="2" fill="#0F172A" />
        <circle cx="56.2" cy="32.8" r="0.6" fill="#FFFFFF" />

        {/* Smile */}
        <path d="M 47 42.5 Q 50 45 53 42.5" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" fill="none" />

        {/* Crisp White Shirt Collar */}
        <path d="M 36 48 L 50 64 L 43 66 L 33 51 Z" fill="#FFFFFF" />
        <path d="M 64 48 L 50 64 L 57 66 L 67 51 Z" fill="#FFFFFF" />

        {/* Executive Navy Suit Jacket / Shoulders */}
        <path
          d="M 14 65 C 14 55 24 49 36 48 L 43 60 L 50 73 L 57 60 L 64 48 C 76 49 86 55 86 65 L 86 96 C 86 97 75 98 50 98 C 25 98 14 97 14 96 Z"
          fill="url(#blazerGrad)"
        />

        {/* Suit Lapel Highlights */}
        <path d="M 36 48 L 43 60 L 41 72 L 32 55 Z" fill="#2563EB" opacity="0.3" />
        <path d="M 64 48 L 57 60 L 59 72 L 68 55 Z" fill="#2563EB" opacity="0.3" />

        {/* Crimson Tie */}
        <path d="M 47.5 50.5 L 52.5 50.5 L 51.5 55.5 L 48.5 55.5 Z" fill="#DC2626" />
        <path d="M 48 56 L 52 56 L 53.8 67 L 50 71 L 46.2 67 Z" fill="url(#crimsonTieGrad)" />

        {/* Laptop Body (Silver Aluminum Finish with border) */}
        <rect
          x="21"
          y="65"
          width="58"
          height="26"
          rx="4"
          fill="url(#titaniumLaptopGrad)"
          stroke="#94A3B8"
          strokeWidth="1.8"
        />

        {/* Laptop Display Top Rim */}
        <line x1="24" y1="67" x2="76" y2="67" stroke="#E2E8F0" strokeWidth="1" strokeLinecap="round" />

        {/* Laptop Base Stand / Keyboard Plate */}
        <path
          d="M 17 91.5 C 17 90.5 19 89.5 21.5 89.5 L 78.5 89.5 C 81 89.5 83 90.5 83 91.5 C 83 93 80.5 94 77.5 94 L 22.5 94 C 19.5 94 17 93 17 91.5 Z"
          fill="#475569"
        />

        {/* Administrator Authority Shield Emblem on Laptop */}
        <g transform="translate(50, 77.5) scale(0.95)">
          {/* Shield Outer */}
          <path
            d="M 0 -8.5 L 7.5 -5 L 7.5 1.5 C 7.5 6.2 3.8 10 0 11.5 C -3.8 10 -7.5 6.2 -7.5 1.5 L -7.5 -5 Z"
            fill="url(#shieldGrad)"
            stroke="#38BDF8"
            strokeWidth="0.9"
          />

          {/* Golden Star at center of shield */}
          <path
            d="M 0 -4.5 L 1.3 -1.2 L 4.5 -1.2 L 2 0.8 L 3 4 L 0 2 L -3 4 L -2 0.8 L -4.5 -1.2 L -1.3 -1.2 Z"
            fill="url(#goldStarGrad)"
          />
        </g>
      </svg>

      {/* Online indicator badge overlay if requested */}
      {showOnlineBadge && (
        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-600/30" />
      )}
    </div>
  );
};
