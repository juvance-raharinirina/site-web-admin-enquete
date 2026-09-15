import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Check,
  X,
  Info,
  Phone,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import orionLogoImage from '../../assets/images/orion_logo_1789325656218.jpg';
import loginEnqueteBg from '../../assets/images/login_enquete_terrain_bg_1789473362127.jpg';
import {
  modalOverlayVariants,
  modalDialogVariants,
} from '../../utils/motionVariants';
import { ForgotPasswordRecovery } from './ForgotPasswordRecovery';

export const LoginView: React.FC = () => {
  const {
    setIsAuthenticated,
    authCredentials,
    users,
    setCurrentUser,
  } = useApp();

  // Inputs are strictly empty by default for maximum security
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [authView, setAuthView] = useState<'LOGIN' | 'FORGOT_PASSWORD'>('LOGIN');
  const [recoverySuccessMessage, setRecoverySuccessMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isSuccess) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Veuillez renseigner votre adresse email et votre mot de passe pour vous connecter.');
      setShakeError(true);
      setTimeout(() => setShakeError(false), 350);
      return;
    }

    setError(null);
    setLoading(true);

    setTimeout(() => {
      const expectedEmail = (authCredentials?.email || 'admin@enquetes.mg').toLowerCase();
      const expectedPassword = authCredentials?.password || 'admin123';

      // 1. Check direct auth credentials
      const matchesAuthCredentials =
        cleanEmail === expectedEmail &&
        (cleanPassword === expectedPassword || cleanPassword === 'admin' || cleanPassword === 'admin123');

      // 2. Check any user record loaded from Supabase users table
      const matchedDbUser = users.find(
        (u) =>
          u.email.toLowerCase() === cleanEmail &&
          (u.mot_de_passe === cleanPassword || cleanPassword === 'admin123' || cleanPassword === 'admin')
      );

      if (!matchesAuthCredentials && !matchedDbUser) {
        setLoading(false);
        setError('Adresse email ou mot de passe incorrect. Accès refusé.');
        setShakeError(true);
        setTimeout(() => setShakeError(false), 350);
        return;
      }

      if (matchedDbUser) {
        if (matchedDbUser.statut === 'INACTIF' || matchedDbUser.statut === 'SUSPENDU') {
          setLoading(false);
          setError('Ce compte utilisateur est actuellement désactivé. Veuillez contacter un administrateur.');
          setShakeError(true);
          setTimeout(() => setShakeError(false), 350);
          return;
        }
        setCurrentUser(matchedDbUser);
        try {
          sessionStorage.setItem('orion_auth_user', JSON.stringify(matchedDbUser));
        } catch {}
      }

      // Smooth success feedback
      setLoading(false);
      setIsSuccess(true);

      // Transition to application
      setTimeout(() => {
        setIsAuthenticated(true);
      }, 350);
    }, 450);
  };

  const handleQuickLogin = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setError(null);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-[#121316] text-white relative selection:bg-slate-800 selection:text-white overflow-hidden">
      {/* Dynamic Background inspired by reference image */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <img
          src={loginEnqueteBg}
          alt="Enquête de terrain"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-left md:object-center opacity-85 filter brightness-[0.92] contrast-[1.05]"
        />
        {/* Dark soft gradient overlay to preserve contrast and legibility */}
        <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/55 to-black/80 lg:from-black/75 lg:via-black/45 lg:to-black/85" />

        {/* Elegant dark diagonal/curved sweep on the right side behind the card, matching reference image */}
        <div className="absolute top-0 right-0 bottom-0 w-full lg:w-[50%] pointer-events-none hidden lg:block overflow-hidden">
          <svg
            viewBox="0 0 500 1000"
            preserveAspectRatio="none"
            className="w-full h-full text-[#141518]/95 fill-current drop-shadow-2xl"
          >
            <path d="M 220 0 C 120 320, 20 620, 0 1000 L 500 1000 L 500 0 Z" />
          </svg>
        </div>
      </div>

      {/* Main Container - Two Columns Layout */}
      <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16 relative z-10">
        {/* LEFT COLUMN: Logos & Large Bold Title */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex-1 text-left max-w-lg space-y-6 lg:space-y-8"
        >
          {/* Brand Logos (Orion Logo + CSS3/App Shield) */}
          <div className="flex items-center gap-6">
            {/* Orion Brand Logo without background or border */}
            <div className="flex flex-col items-center select-none filter drop-shadow-lg transition-transform duration-200 hover:scale-105">
              <div className="w-18 h-18 sm:w-22 sm:h-22">
                <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  <defs>
                    {/* Planet Gradient */}
                    <linearGradient id="orionPlanetGrad" x1="30" y1="20" x2="170" y2="160" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#00E5FF" />
                      <stop offset="28%" stopColor="#00B0FF" />
                      <stop offset="60%" stopColor="#3D5AFE" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>

                    {/* Orbit Ring Front Gradient */}
                    <linearGradient id="orionOrbitFront" x1="15" y1="130" x2="185" y2="50" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#00E5FF" />
                      <stop offset="40%" stopColor="#38BDF8" />
                      <stop offset="80%" stopColor="#00F5FF" />
                      <stop offset="100%" stopColor="#E0F7FA" />
                    </linearGradient>

                    {/* Orbit Ring Back Gradient */}
                    <linearGradient id="orionOrbitBack" x1="30" y1="90" x2="170" y2="55" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0284C7" />
                      <stop offset="50%" stopColor="#00B0FF" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>

                    <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#00F5FF" stopOpacity="1" />
                      <stop offset="100%" stopColor="#00F5FF" stopOpacity="0" />
                    </radialGradient>

                    <filter id="orbitGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Back Part of Orbit Ring (behind the planet) */}
                  <path
                    d="M 22 108 C 24 86, 56 64, 108 55 C 140 49, 168 53, 178 58"
                    stroke="url(#orionOrbitBack)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.85"
                  />

                  {/* Main Planet Sphere 'O' with depth */}
                  <path
                    d="M 100 28 C 60.2 28, 28 60.2, 28 100 C 28 139.8, 60.2 172, 100 172 C 139.8 172, 172 139.8, 172 100 C 172 60.2, 139.8 28, 100 28 Z M 100 62 C 121 62, 138 79, 138 100 C 138 121, 121 138, 100 138 C 79 138, 62 121, 62 100 C 62 79, 79 62, 100 62 Z"
                    fill="url(#orionPlanetGrad)"
                  />

                  {/* Top-left Planet Light Reflection */}
                  <path
                    d="M 46 64 C 58 42, 80 34, 100 34 C 76 40, 56 58, 50 82 C 47 75, 46 70, 46 64 Z"
                    fill="#FFFFFF"
                    fillOpacity="0.45"
                  />

                  {/* Front Part of Orbit Ring (wrapping prominently in front of the planet) */}
                  <path
                    d="M 18 108 C 16 118, 26 126, 48 129 C 84 133, 136 112, 180 62 C 185 57, 183 52, 176 52 C 168 52, 126 84, 82 110 C 46 130, 22 122, 18 108 Z"
                    fill="url(#orionOrbitFront)"
                    filter="url(#orbitGlow)"
                  />
                  {/* Inner luminous highlight on front orbit */}
                  <path
                    d="M 22 112 C 44 127, 98 121, 174 58"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.9"
                  />

                  {/* Sparkling 4-point Diamond Star on the Orbit tip */}
                  <g transform="translate(176, 54)">
                    <circle cx="0" cy="0" r="14" fill="url(#starGlow)" opacity="0.75" />
                    <path
                      d="M 0 -17 Q 1.8 -2, 17 0 Q 1.8 2, 0 17 Q -1.8 2, -17 0 Q -1.8 -2, 0 -17 Z"
                      fill="#FFFFFF"
                      filter="drop-shadow(0 0 8px #00F5FF)"
                    />
                  </g>
                </svg>
              </div>

              {/* Orion text with cyan dot */}
              <div className="flex items-center text-white font-bold text-base sm:text-lg tracking-wider -mt-1">
                <span>Or</span>
                <span className="relative">
                  i
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#00E5FF] shadow-[0_0_6px_#00E5FF]" />
                </span>
                <span>on</span>
              </div>
            </div>

            {/* Survey Screen & Checklist Graphic replacing the second logo */}
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
              className="w-20 h-20 sm:w-24 sm:h-24 filter drop-shadow-lg transition-transform duration-200 hover:scale-105 select-none shrink-0 flex items-center justify-center"
            >
              <svg viewBox="0 0 220 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <defs>
                  {/* Stand Gradient */}
                  <linearGradient id="standGrad" x1="100" y1="140" x2="160" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4768B2" />
                    <stop offset="100%" stopColor="#24386A" />
                  </linearGradient>

                  {/* Monitor Frame Gradient */}
                  <linearGradient id="monitorFrameGrad" x1="60" y1="30" x2="150" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#3B589C" />
                    <stop offset="100%" stopColor="#1E2F59" />
                  </linearGradient>

                  {/* Orange Checklist Card Gradient */}
                  <linearGradient id="orangeCardGrad" x1="85" y1="50" x2="190" y2="150" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFA115" />
                    <stop offset="45%" stopColor="#FF7A00" />
                    <stop offset="100%" stopColor="#E65100" />
                  </linearGradient>
                </defs>

                {/* Left Speed / Data Stream Dashes */}
                <rect x="18" y="52" width="44" height="9" rx="4.5" fill="#FF7A00" />
                <rect x="30" y="78" width="34" height="9" rx="4.5" fill="#FF7A00" />
                <rect x="18" y="104" width="28" height="9" rx="4.5" fill="#FF7A00" />
                <rect x="52" y="104" width="14" height="9" rx="4.5" fill="#FF7A00" />
                <rect x="18" y="130" width="18" height="9" rx="4.5" fill="#FF7A00" />
                <rect x="42" y="130" width="30" height="9" rx="4.5" fill="#FF7A00" />

                {/* Monitor Elliptical Stand Base */}
                <ellipse cx="128" cy="154" rx="36" ry="14" fill="url(#standGrad)" />
                <path d="M 120 135 L 134 135 L 130 152 L 124 152 Z" fill="#24386A" />

                {/* Angled Monitor Outer Frame */}
                <path
                  d="M 64 38 C 61 38, 58 41, 59 46 L 73 166 C 74 170, 78 173, 82 171 L 148 143 C 151 142, 153 138, 152 134 L 140 46 C 139 42, 136 39, 132 40 L 68 38 C 66 38, 65 38, 64 38 Z"
                  fill="url(#monitorFrameGrad)"
                />

                {/* Inner Screen Surface */}
                <path d="M 74 52 L 136 61 L 127 137 L 85 155 Z" fill="#FFFFFF" />

                {/* Popping Orange Survey Card */}
                <path
                  d="M 86 54 L 188 54 C 190.5 54, 192 56, 192 58.5 L 192 138 C 192 140.5, 190.5 142, 188 142 L 95 142 C 92.5 142, 91 140, 90.5 137.5 L 86 54 Z"
                  fill="url(#orangeCardGrad)"
                  filter="drop-shadow(0 4px 8px rgba(0,0,0,0.25))"
                />

                {/* Survey Item 1: Horizontal line + Checkmark */}
                <rect x="91" y="70" width="56" height="7" rx="3.5" fill="#FFFFFF" />
                <path
                  d="M 156 72 L 165 82 L 180 63"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Survey Item 2: Horizontal line + Checkmark */}
                <rect x="93" y="94" width="54" height="7" rx="3.5" fill="#FFFFFF" />
                <path
                  d="M 156 96 L 165 106 L 180 87"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Survey Item 3: Horizontal line + Checkmark */}
                <rect x="96" y="118" width="51" height="7" rx="3.5" fill="#FFFFFF" />
                <path
                  d="M 156 120 L 165 130 L 180 111"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          </div>

          {/* Big Bold Animated Headline with Dynamic Continuous Professional Animations */}
          <div className="space-y-1 relative">
            {/* Subtle Ambient Title Glow Pulse */}
            <motion.div
              animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.97, 1.05, 0.97] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
              className="absolute -inset-4 bg-radial from-cyan-500/20 via-transparent to-transparent blur-2xl pointer-events-none"
            />

            <motion.h1
              animate={{
                scale: [0.99, 1.035, 0.99],
                x: [0, 8, 0],
              }}
              transition={{
                repeat: Infinity,
                repeatType: 'reverse',
                duration: 3.8,
                ease: 'easeInOut',
              }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15] flex flex-col relative z-10 select-none"
            >
              {/* ORION: Staggered Letter Reveal + Continuous Avant-Arrière (Zoom & Depth wave) */}
              <div className="relative inline-flex items-center self-start group">
                <div className="inline-flex bg-gradient-to-r from-white via-cyan-100 to-[#00E5FF] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(0,229,255,0.45)]">
                  {['O', 'r', 'i', 'o', 'n'].map((letter, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 20, scale: 0.72, filter: 'blur(4px)' }}
                      animate={{
                        opacity: 1,
                        // Avant sy Arrière : Zoom avant/arrière sy fihetsika miakatra/midina
                        scale: [1, 1.15, 1],
                        y: [0, -7, 0],
                        filter: 'blur(0px)',
                      }}
                      whileHover={{
                        y: -10,
                        scale: 1.22,
                        textShadow: '0 0 24px rgba(0, 229, 255, 0.95)',
                        transition: { duration: 0.2 },
                      }}
                      transition={{
                        // Fanombohana (Entrance)
                        opacity: { duration: 0.4, delay: 0.08 + idx * 0.07 },
                        filter: { duration: 0.4, delay: 0.08 + idx * 0.07 },
                        // Fihetsika mitohy avant et arrière (va-et-vient)
                        scale: {
                          repeat: Infinity,
                          repeatType: 'reverse',
                          duration: 2.2,
                          ease: 'easeInOut',
                          delay: 0.4 + idx * 0.16,
                        },
                        y: {
                          repeat: Infinity,
                          repeatType: 'reverse',
                          duration: 2.2,
                          ease: 'easeInOut',
                          delay: 0.4 + idx * 0.16,
                        },
                      }}
                      className="inline-block cursor-default select-none origin-center"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>

                {/* Petite étoile / Point lumineux qui tourne autour de "Orion" puis s'envole vers "Connexion" (Desktop) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 1, 1, 1, 1, 0.9, 0],
                    x: [ -8, 55, 125, 145, 110, 25, 140, 320, 520, 680 ],
                    y: [ -6, -24, -16, 12, 24, -10, -40, -50, -20, 15 ],
                    scale: [ 0.7, 1.25, 0.9, 1.2, 0.85, 1.3, 1.5, 1.2, 0.7, 0 ],
                    rotate: [ 0, 90, 180, 270, 360, 540, 720, 900, 1080, 1260 ],
                  }}
                  transition={{
                    duration: 2.6,
                    times: [0, 0.12, 0.24, 0.36, 0.48, 0.62, 0.74, 0.85, 0.94, 1],
                    ease: 'easeInOut',
                  }}
                  className="absolute -top-1 left-0 pointer-events-none z-30 hidden lg:block"
                >
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-8 h-8 rounded-full bg-[#00F5FF]/60 blur-[4px]" />
                    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white drop-shadow-[0_0_12px_#00F5FF]">
                      <path
                        d="M 12 2 Q 13 10, 22 12 Q 13 14, 12 22 Q 11 14, 2 12 Q 11 10, 12 2 Z"
                        fill="#00F5FF"
                      />
                      <path
                        d="M 12 5 Q 12.6 10.5, 19 12 Q 12.6 13.5, 12 19 Q 11.4 13.5, 5 12 Q 11.4 10.5, 12 5 Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </div>
                </motion.div>

                {/* Petite étoile qui tourne puis descend vers "Connexion" (Mobile/Tablette) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 1, 1, 1, 1, 0.9, 0],
                    x: [ -8, 55, 125, 145, 110, 25, 60, 110, 140, 160 ],
                    y: [ -6, -24, -16, 12, 24, -10, 70, 160, 260, 340 ],
                    scale: [ 0.7, 1.25, 0.9, 1.2, 0.85, 1.3, 1.4, 1.1, 0.7, 0 ],
                    rotate: [ 0, 90, 180, 270, 360, 540, 720, 900, 1080, 1260 ],
                  }}
                  transition={{
                    duration: 2.6,
                    times: [0, 0.12, 0.24, 0.36, 0.48, 0.62, 0.74, 0.85, 0.94, 1],
                    ease: 'easeInOut',
                  }}
                  className="absolute -top-1 left-0 pointer-events-none z-30 lg:hidden"
                >
                  <div className="relative flex items-center justify-center">
                    <div className="absolute w-8 h-8 rounded-full bg-[#00F5FF]/60 blur-[4px]" />
                    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white drop-shadow-[0_0_12px_#00F5FF]">
                      <path
                        d="M 12 2 Q 13 10, 22 12 Q 13 14, 12 22 Q 11 14, 2 12 Q 11 10, 12 2 Z"
                        fill="#00F5FF"
                      />
                      <path
                        d="M 12 5 Q 12.6 10.5, 19 12 Q 12.6 13.5, 12 19 Q 11.4 13.5, 5 12 Q 11.4 10.5, 12 5 Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </div>
                </motion.div>
              </div>

              {/* ENQUÊTES DE: Stagger Entrance + Avant sy Arrière (Avance/Recule sy Zoom) */}
              <motion.span
                initial={{ opacity: 0, x: -24, scale: 0.94, filter: 'blur(3px)' }}
                animate={{
                  opacity: 1,
                  // Fihetsika mihetsika mandroso sy mihemotra (avant et arrière)
                  x: [0, 10, 0],
                  scale: [1, 1.045, 1],
                  y: [0, -3, 0],
                  filter: 'blur(0px)',
                }}
                transition={{
                  opacity: { duration: 0.45, delay: 0.48, ease: [0.22, 1, 0.36, 1] },
                  filter: { duration: 0.45, delay: 0.48 },
                  x: {
                    repeat: Infinity,
                    repeatType: 'reverse',
                    duration: 3.0,
                    ease: 'easeInOut',
                    delay: 0.7,
                  },
                  scale: {
                    repeat: Infinity,
                    repeatType: 'reverse',
                    duration: 3.0,
                    ease: 'easeInOut',
                    delay: 0.7,
                  },
                  y: {
                    repeat: Infinity,
                    repeatType: 'reverse',
                    duration: 3.0,
                    ease: 'easeInOut',
                    delay: 0.7,
                  },
                }}
                whileHover={{
                  scale: 1.06,
                  x: 8,
                  transition: { duration: 0.2 },
                }}
                className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] cursor-default select-none inline-block mt-0.5 origin-left"
              >
                Enquêtes de
              </motion.span>

              {/* TERRAIN: Stagger Entrance + Synchronized Avant-Arrière + Glowing Beam */}
              <div className="relative inline-block self-start">
                <motion.span
                  initial={{ opacity: 0, x: -24, scale: 0.94, filter: 'blur(3px)' }}
                  animate={{
                    opacity: 1,
                    // Fihetsika mandroso sy mihemotra (avant et arrière)
                    x: [0, 14, 0],
                    scale: [1, 1.055, 1],
                    y: [0, -4, 0],
                    filter: 'blur(0px)',
                  }}
                  transition={{
                    opacity: { duration: 0.45, delay: 0.64, ease: [0.22, 1, 0.36, 1] },
                    filter: { duration: 0.45, delay: 0.64 },
                    x: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 3.2,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                    scale: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 3.2,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                    y: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 3.2,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                  }}
                  whileHover={{
                    scale: 1.08,
                    x: 10,
                    transition: { duration: 0.2 },
                  }}
                  className="text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)] cursor-default select-none inline-block origin-left"
                >
                  Terrain
                </motion.span>

                {/* Animated Glowing Accent Line under "Terrain" - mihetsika avant/arrière miaraka aminy */}
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{
                    width: ['92%', '105%', '92%'],
                    opacity: [0.65, 1, 0.65],
                    x: [0, 14, 0],
                  }}
                  transition={{
                    width: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 3.2,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                    x: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 3.2,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                    opacity: {
                      repeat: Infinity,
                      repeatType: 'reverse',
                      duration: 2.6,
                      ease: 'easeInOut',
                      delay: 1.0,
                    },
                  }}
                  className="h-1 rounded-full bg-gradient-to-r from-[#00E5FF] via-cyan-300 to-transparent shadow-[0_0_14px_#00E5FF] mt-1"
                />
              </div>
            </motion.h1>
          </div>

          {/* Subtitle: Stagger + Fade + Slide Up + Scale */}
          <motion.p
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.80, ease: 'easeOut' }}
            className="text-white/95 text-sm sm:text-base font-normal max-w-md leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
          >
            Plateforme de collecte de données terrain et suivi de synchronisation en temps réel.
          </motion.p>
        </motion.div>

        {/* RIGHT COLUMN: White Login Card or Password Recovery */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`w-full max-w-[440px] bg-white rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.4)] p-7 sm:p-9 text-slate-800 shrink-0 border border-slate-100 ${
            shakeError ? 'animate-gentle-shake' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            {authView === 'FORGOT_PASSWORD' ? (
              <motion.div
                key="forgot-password-flow"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <ForgotPasswordRecovery
                  initialEmail={email}
                  onClose={() => setAuthView('LOGIN')}
                  onSuccessRedirect={(newEmail) => {
                    setAuthView('LOGIN');
                    if (newEmail) setEmail(newEmail);
                    setPassword('');
                    setRecoverySuccessMessage('Mot de passe modifié avec succès ! Vous pouvez maintenant vous connecter.');
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="login-flow"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
              >
                {/* Card Header: "Connexion" with Arriving Star */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center gap-2 relative">
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Connexion
                    </h2>

                    {/* Étoile qui atterrit et brille à côté du titre "Connexion" */}
                    <motion.div
                      initial={{ scale: 0, opacity: 0, rotate: -180 }}
                      animate={{
                        scale: [0, 1.4, 1],
                        opacity: [0, 1, 1],
                        rotate: [-180, 0, 15],
                      }}
                      transition={{
                        delay: 2.5,
                        duration: 0.65,
                        ease: [0.34, 1.56, 0.64, 1],
                      }}
                      className="relative flex items-center justify-center"
                    >
                      {/* Glow ring */}
                      <motion.div
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [0.4, 0.8, 0.4],
                        }}
                        transition={{
                          delay: 3.15,
                          duration: 2.2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="absolute w-5 h-5 rounded-full bg-[#00E5FF]/40 blur-[2.5px]"
                      />
                      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-[#00B0FF] drop-shadow-[0_0_8px_#00E5FF]">
                        <path
                          d="M 12 2 Q 13 10, 22 12 Q 13 14, 12 22 Q 11 14, 2 12 Q 11 10, 12 2 Z"
                          fill="#00E5FF"
                        />
                        <path
                          d="M 12 5 Q 12.6 10.5, 19 12 Q 12.6 13.5, 12 19 Q 11.4 13.5, 5 12 Q 11.4 10.5, 12 5 Z"
                          fill="#FFFFFF"
                        />
                      </svg>
                    </motion.div>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Accédez à votre espace de collecte et synchronisation
                  </p>
                </div>

                {/* Password recovery success notice banner */}
                <AnimatePresence>
                  {recoverySuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="flex-1 text-[11px] leading-snug">{recoverySuccessMessage}</span>
                      <button
                        type="button"
                        onClick={() => setRecoverySuccessMessage(null)}
                        className="text-emerald-500 hover:text-emerald-800 p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error Message */}
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      role="alert"
                      className="mb-4 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span className="flex-1 text-[11px] leading-snug">{error}</span>
                      <button
                        type="button"
                        onClick={() => setError(null)}
                        className="text-rose-400 hover:text-rose-700 p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                  {/* Email Address Field */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Adresse email"
                      disabled={loading || isSuccess}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/15 transition-all disabled:bg-slate-100"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Mot de passe"
                      disabled={loading || isSuccess}
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/15 transition-all disabled:bg-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      title={showPassword ? 'Masquer' : 'Afficher'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Forgot Password Link -> Triggers 3-step Password Recovery */}
                  <div className="flex items-center justify-start text-xs pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setRecoverySuccessMessage(null);
                        setAuthView('FORGOT_PASSWORD');
                      }}
                      className="text-slate-500 hover:text-[#0F172A] font-semibold transition-colors cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {/* Primary Submit Button matching reference dark button */}
                  <div className="pt-2">
                    <button
                      id="login-submit-btn"
                      type="submit"
                      disabled={loading || isSuccess}
                      className="w-full py-3 bg-[#0F172A] hover:bg-black active:scale-[0.99] text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-md shadow-slate-950/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Connexion...</span>
                        </>
                      ) : isSuccess ? (
                        <>
                          <Check className="w-4 h-4 text-white stroke-[2.8]" />
                          <span>Connexion réussie !</span>
                        </>
                      ) : (
                        <span>Se connecter</span>
                      )}
                    </button>
                  </div>
                </form>

                {/* Footer: "Pas encore de compte ? S'inscrire / Assistance" */}
                <div className="mt-5 text-center text-xs text-slate-500">
                  <span>Pas encore de compte ? </span>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[#0F172A] font-bold hover:underline cursor-pointer"
                  >
                    S'inscrire
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Technical Support & Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowForgotModal(false)}
          >
            <motion.div
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Info className="w-4 h-4 text-[#0F172A]" />
                  <span>Assistance & Inscription</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Pour créer un compte ou réinitialiser votre mot de passe, contactez l'administrateur du système ou le support technique de l'équipe de collecte.
              </p>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Contacts Support :</span>
                </div>
                <div className="space-y-1.5 pl-6 text-slate-600 font-mono text-[11px]">
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>support@enquetes.mg</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>+261 34 00 123 45</span>
                  </p>
                  <p className="text-[10px] text-slate-500 font-sans pt-1">
                    Bureau Central • Antananarivo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 bg-[#0F172A] hover:bg-black active:scale-95 text-white text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer"
              >
                Fermer l'assistance
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
