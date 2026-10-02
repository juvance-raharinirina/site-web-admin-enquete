import React from 'react';

interface OrionEmblemProps {
  className?: string;
  gradientId?: string;
  useGradient?: boolean;
}

export const OrionEmblem: React.FC<OrionEmblemProps> = ({
  className = 'w-10 h-8',
  gradientId = 'orionEmblemGrad',
  useGradient = true,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="48 2 144 116"
      className={className}
      fill="currentColor"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      aria-hidden="true"
    >
      {useGradient && (
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#003882" />
            <stop offset="50%" stopColor="#004BB5" />
            <stop offset="100%" stopColor="#002D6E" />
          </linearGradient>
          <linearGradient id={`${gradientId}-star`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0050C7" />
            <stop offset="100%" stopColor="#00337A" />
          </linearGradient>
        </defs>
      )}

      <g
        fill={useGradient ? `url(#${gradientId})` : 'currentColor'}
        stroke={useGradient ? `url(#${gradientId})` : 'currentColor'}
      >
        {/* Central 5-Pointed Royal Navy Star */}
        <polygon
          points="
            120,47
            125.1,60.8
            139.9,61.5
            128.0,70.5
            132.3,84.9
            120,76.2
            107.7,84.9
            112.0,70.5
            100.1,61.5
            114.9,60.8
          "
          fill={useGradient ? `url(#${gradientId}-star)` : 'currentColor'}
          stroke="none"
        />

        {/* Concentric Geometric Rings */}
        <circle
          cx="120"
          cy="68"
          r="32"
          fill="none"
          strokeWidth="4.5"
        />
        <circle
          cx="120"
          cy="68"
          r="41"
          fill="none"
          strokeWidth="3.6"
        />

        {/* Laurel Wreath Foliage (Left & Right) */}
        <g stroke="none">
          {/* Left Laurel Leaves */}
          <path d="M 85 104 C 75 105 68 99 67 92 C 74 93 82 97 85 104 Z" />
          <path d="M 81 99 C 73 97 69 90 70 83 C 77 86 81 92 81 99 Z" />
          <path d="M 72 88 C 62 88 56 81 56 73 C 64 75 70 80 72 88 Z" />
          <path d="M 70 80 C 60 77 56 69 58 61 C 65 65 69 72 70 80 Z" />
          <path d="M 64 67 C 54 65 50 57 52 49 C 60 52 64 59 64 67 Z" />
          <path d="M 66 57 C 58 52 56 44 60 36 C 67 41 68 49 66 57 Z" />
          <path d="M 65 45 C 59 38 60 29 66 22 C 71 29 70 38 65 45 Z" />
          <path d="M 71 36 C 67 28 70 19 78 14 C 81 22 78 30 71 36 Z" />
          <path d="M 80 25 C 78 17 84 10 92 6 C 93 14 88 21 80 25 Z" />
          <path d="M 89 18 C 89 10 97 5 105 3 C 104 11 97 16 89 18 Z" />

          {/* Right Laurel Leaves */}
          <path d="M 155 104 C 165 105 172 99 173 92 C 166 93 158 97 155 104 Z" />
          <path d="M 159 99 C 167 97 171 90 170 83 C 163 86 159 92 159 99 Z" />
          <path d="M 168 88 C 178 88 184 81 184 73 C 176 75 170 80 168 88 Z" />
          <path d="M 170 80 C 180 77 184 69 182 61 C 175 65 171 72 170 80 Z" />
          <path d="M 176 67 C 186 65 190 57 188 49 C 180 52 176 59 176 67 Z" />
          <path d="M 174 57 C 182 52 184 44 180 36 C 173 41 172 49 174 57 Z" />
          <path d="M 175 45 C 181 38 180 29 174 22 C 169 29 170 38 175 45 Z" />
          <path d="M 169 36 C 173 28 170 19 162 14 C 159 22 162 30 169 36 Z" />
          <path d="M 160 25 C 162 17 156 10 148 6 C 147 14 152 21 160 25 Z" />
          <path d="M 151 18 C 151 10 143 5 135 3 C 136 11 143 16 151 18 Z" />
        </g>

        {/* Laurel Base Stem Arc */}
        <path
          d="M 86 104 C 95 112 107 115 120 115 C 133 115 145 112 154 104"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
