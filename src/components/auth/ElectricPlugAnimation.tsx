import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface ElectricPlugAnimationProps {
  mode: 'connect' | 'disconnect';
  onComplete?: () => void;
  autoPlay?: boolean;
}

export const ElectricPlugAnimation: React.FC<ElectricPlugAnimationProps> = ({
  mode,
  onComplete,
  autoPlay = true,
}) => {
  // Phase of animation:
  // For 'connect': 0: apart -> 1: moving in -> 2: plugged in -> 3: complete
  // For 'disconnect': 0: plugged in -> 1: pulling apart -> 2: apart (as in image) -> 3: complete
  const [phase, setPhase] = useState<number>(0);

  useEffect(() => {
    if (!autoPlay) return;

    if (mode === 'connect') {
      // Connect sequence
      setPhase(0); // initial apart (like in image)
      const t1 = setTimeout(() => {
        setPhase(1); // gliding together
      }, 180);

      const t2 = setTimeout(() => {
        setPhase(2); // plugged together tightly
      }, 700);

      const t3 = setTimeout(() => {
        setPhase(3); // complete
      }, 1250);

      const t4 = setTimeout(() => {
        onComplete?.();
      }, 1600);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    } else {
      // Disconnect sequence (3 seconds total)
      setPhase(0); // initially connected
      const t1 = setTimeout(() => {
        setPhase(1); // pulling apart
      }, 350);

      const t2 = setTimeout(() => {
        setPhase(2); // snap unplugged apart (exact position in image)
      }, 1400);

      const t3 = setTimeout(() => {
        setPhase(3); // complete
      }, 2400);

      const t4 = setTimeout(() => {
        onComplete?.();
      }, 3000);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    }
  }, [mode, autoPlay, onComplete]);

  // Angle theta = 39 degrees (matching the angle in the user image)
  const cosA = 0.7771;
  const sinA = 0.6293;

  // connectProgress: 0 = apart (as in image), 1 = plugged in
  const connectProgress =
    mode === 'connect'
      ? phase === 0
        ? 0
        : phase === 1
        ? 0.75
        : 1
      : phase === 0
      ? 1
      : phase === 1
      ? 0.6
      : 0;

  // Center connection point at (460, 240)
  // When connected: faces touch (maleDist = -18, femaleDist = 18)
  // When disconnected: gap opens by 34px on each side (exact gap in user's image)
  const maleDist = -18 - (1 - connectProgress) * 34;
  const femaleDist = 18 + (1 - connectProgress) * 34;

  const maleX = 460 + maleDist * cosA;
  const maleY = 240 + maleDist * sinA;

  const femaleX = 460 + femaleDist * cosA;
  const femaleY = 240 + femaleDist * sinA;

  // Dynamic SVG Cable Paths with natural elastic curves matching the image
  // Left cable attaches to male plug rear at local x = -34
  const leftPlugBackX = maleX - 34 * cosA;
  const leftPlugBackY = maleY - 34 * sinA;

  // S-curves for left cable: exits at left edge (0, 240), dips slightly, climbs up into high loop, curves down into plug
  const leftCablePath = `
    M 0 240
    C 80 240, 130 265, 175 265
    C 220 265, 235 125, 280 108
    C 315 95, 345 125, 370 155
    C 385 175, ${leftPlugBackX - 18 * cosA - 12 * sinA} ${leftPlugBackY - 18 * sinA + 12 * cosA}, ${leftPlugBackX} ${leftPlugBackY}
  `;

  // Right cable attaches to female socket rear at local x = +34
  const rightPlugBackX = femaleX + 34 * cosA;
  const rightPlugBackY = femaleY + 34 * sinA;

  // S-curves for right cable: loops down-right, curves up into gentle crest, exits at right edge (920, 240)
  const rightCablePath = `
    M ${rightPlugBackX} ${rightPlugBackY}
    C ${rightPlugBackX + 22 * cosA + 12 * sinA} ${rightPlugBackY + 22 * sinA - 12 * cosA}, 545 325, 585 365
    C 625 405, 670 385, 700 315
    C 730 235, 760 190, 810 190
    C 855 190, 885 240, 920 240
  `;

  return (
    <div className="relative w-full max-w-4xl mx-auto flex items-center justify-center p-0 select-none pointer-events-none">
      <svg
        viewBox="0 0 920 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-h-[70vh] overflow-visible"
      >
        {/* Left Wavy Cable (pure solid black line) */}
        <motion.path
          d={leftCablePath}
          stroke="#000000"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          transition={{ type: 'spring', damping: 20, stiffness: 140 }}
        />

        {/* Right Wavy Cable (pure solid black line) */}
        <motion.path
          d={rightCablePath}
          stroke="#000000"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          transition={{ type: 'spring', damping: 20, stiffness: 140 }}
        />

        {/* ========================================================================= */}
        {/* MALE PLUG (Left silhouette, Angled at 39° pointing towards socket)        */}
        {/* ========================================================================= */}
        <motion.g
          animate={{
            x: maleX,
            y: maleY,
            rotate: 39,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 150 }}
          style={{ originX: '0px', originY: '0px' }}
        >
          {/* Segmented strain relief ribs at wire junction */}
          <rect x="-34" y="-3.5" width="4" height="7" rx="1.5" fill="#000000" />
          <rect x="-30" y="-5" width="4.5" height="10" rx="1.8" fill="#000000" />
          <rect x="-25.5" y="-6.5" width="5.5" height="13" rx="2" fill="#000000" />

          {/* Main Rounded Male Plug Body with characteristic side grip wings */}
          <path
            d="M -20 -11
               C -20 -14, -16 -16, -11 -16
               C -6 -16, -4 -13, -2 -13
               C 0 -13, 2 -18, 7 -18
               C 12 -18, 14 -13, 16 -11
               L 16 11
               C 14 13, 12 18, 7 18
               C 2 18, 0 13, -2 13
               C -4 13, -6 16, -11 16
               C -16 16, -20 14, -20 11
               Z"
            fill="#000000"
          />

          {/* Front plug collar / shoulder */}
          <path
            d="M 15 -13.5 C 15 -15, 17 -16, 19 -16 L 20 -16 C 22 -16, 23.5 -14, 23.5 -12 L 23.5 12 C 23.5 14, 22 16, 20 16 L 19 16 C 17 16, 15 15, 15 13.5 Z"
            fill="#000000"
          />

          {/* Top Metal Prong (solid black) */}
          <rect x="23" y="-8" width="20" height="4.5" rx="2.25" fill="#000000" />

          {/* Bottom Metal Prong (solid black) */}
          <rect x="23" y="3.5" width="20" height="4.5" rx="2.25" fill="#000000" />
        </motion.g>

        {/* ========================================================================= */}
        {/* FEMALE SOCKET (Right silhouette, Angled at 39° facing male prongs)        */}
        {/* ========================================================================= */}
        <motion.g
          animate={{
            x: femaleX,
            y: femaleY,
            rotate: 39,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 150 }}
          style={{ originX: '0px', originY: '0px' }}
        >
          {/* Segmented strain relief ribs at wire junction */}
          <rect x="30" y="-3.5" width="4" height="7" rx="1.5" fill="#000000" />
          <rect x="25.5" y="-5" width="4.5" height="10" rx="1.8" fill="#000000" />
          <rect x="20" y="-6.5" width="5.5" height="13" rx="2" fill="#000000" />

          {/* Main Female Socket Body with grip wings */}
          <path
            d="M 20 -11
               C 20 -14, 16 -16, 11 -16
               C 6 -16, 4 -13, 2 -13
               C 0 -13, -2 -18, -7 -18
               C -12 -18, -14 -13, -16 -11
               L -16 11
               C -14 13, -12 18, -7 18
               C -2 18, 0 13, 2 13
               C 4 13, 6 16, 11 16
               C 16 16, 20 14, 20 11
               Z"
            fill="#000000"
          />

          {/* Front socket face collar */}
          <path
            d="M -15 -14 C -15 -16, -17 -17, -19.5 -17 L -21 -17 C -23 -17, -24.5 -15, -24.5 -13 L -24.5 13 C -24.5 15, -23 17, -21 17 L -19.5 17 C -17 17, -15 16, -15 14 Z"
            fill="#000000"
          />
        </motion.g>

        {/* Electric Energy Burst Glow when connected */}
        {connectProgress > 0.8 && (
          <motion.g
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.9, 0.4], scale: [0.4, 1.4, 1] }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            transform="translate(460, 240)"
          >
            <circle cx="0" cy="0" r="28" fill="#0EA5E9" opacity="0.35" filter="blur(6px)" />
            <circle cx="0" cy="0" r="14" fill="#38BDF8" opacity="0.6" filter="blur(3px)" />
            <circle cx="0" cy="0" r="6" fill="#FFFFFF" opacity="0.9" />
          </motion.g>
        )}
      </svg>
    </div>
  );
};
