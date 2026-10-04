import React from 'react';

interface AdminAvatarProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showOnlineBadge?: boolean;
}

export const AdminAvatar: React.FC<AdminAvatarProps> = ({
  className = 'w-9 h-9',
  showOnlineBadge = false,
}) => {
  return (
    <div className={`relative shrink-0 flex items-center justify-center rounded-full overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          {/* Soft Periwinkle Light Blue Background matching exact screenshot */}
          <linearGradient id="adminAvatarBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A3C5FF" />
            <stop offset="100%" stopColor="#8FB4FE" />
          </linearGradient>

          {/* Bright Royal Blue Body Fill */}
          <linearGradient id="adminBodyBlue" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1C65FF" />
            <stop offset="100%" stopColor="#0B52F3" />
          </linearGradient>

          {/* Dark Navy Head Fill */}
          <linearGradient id="adminHeadNavy" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0B1A4D" />
            <stop offset="100%" stopColor="#051033" />
          </linearGradient>
        </defs>

        {/* 1. Light Blue Circle Background */}
        <circle cx="50" cy="50" r="50" fill="url(#adminAvatarBg)" />

        {/* 2. Vibrant Royal Blue Body / Shoulders Arch at the bottom */}
        <path
          d="M 16 90 C 16 63 31 52.5 50 52.5 C 69 52.5 84 63 84 90 C 84 98 70 100 50 100 C 30 100 16 98 16 90 Z"
          fill="url(#adminBodyBlue)"
        />

        {/* 3. Dark Navy Head Circle */}
        <circle cx="50" cy="35" r="16.5" fill="url(#adminHeadNavy)" />
      </svg>

      {showOnlineBadge && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
      )}
    </div>
  );
};
