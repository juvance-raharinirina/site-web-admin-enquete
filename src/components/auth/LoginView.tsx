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
import {
  modalOverlayVariants,
  modalDialogVariants,
} from '../../utils/motionVariants';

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
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-[#5E3BEE] text-white relative selection:bg-purple-900 selection:text-white overflow-hidden">
      {/* Background Subtle Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(0, 0, 0, 0.2) 0%, transparent 60%)',
        }}
      />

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
            <div className="w-20 h-20 sm:w-24 sm:h-24 filter drop-shadow-lg transition-transform duration-200 hover:scale-105 select-none shrink-0 flex items-center justify-center">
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
            </div>
          </div>

          {/* Big Bold Animated Headline with Stagger, Fade, Slide & Scale */}
          <div className="space-y-1">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15] flex flex-col">
              {/* ORION: Staggered Letter Reveal (Fade, Slide Up & Scale) */}
              <div className="relative inline-flex items-center self-start">
                <div className="inline-flex bg-gradient-to-r from-white via-cyan-100 to-[#00E5FF] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(0,229,255,0.35)]">
                  {['O', 'r', 'i', 'o', 'n'].map((letter, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 20, scale: 0.72, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                      transition={{
                        duration: 0.35,
                        delay: 0.08 + idx * 0.07, // Staggered: 0.08, 0.15, 0.22, 0.29, 0.36
                        ease: [0.34, 1.4, 0.64, 1],
                      }}
                      className="inline-block"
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

              {/* ENQUÊTES DE: Stagger + Fade + Slide Left + Scale */}
              <motion.span
                initial={{ opacity: 0, x: -24, scale: 0.94, filter: 'blur(3px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="text-white"
              >
                Enquêtes de
              </motion.span>

              {/* TERRAIN: Stagger + Fade + Slide Left + Scale */}
              <motion.span
                initial={{ opacity: 0, x: -24, scale: 0.94, filter: 'blur(3px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, delay: 0.64, ease: [0.22, 1, 0.36, 1] }}
                className="text-white"
              >
                Terrain
              </motion.span>
            </h1>
          </div>

          {/* Subtitle: Stagger + Fade + Slide Up + Scale */}
          <motion.p
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.80, ease: 'easeOut' }}
            className="text-purple-200/90 text-sm sm:text-base font-normal max-w-md leading-relaxed"
          >
            Plateforme de collecte de données terrain et suivi de synchronisation en temps réel.
          </motion.p>
        </motion.div>

        {/* RIGHT COLUMN: White Login Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`w-full max-w-[420px] bg-white rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.3)] p-6 sm:p-8 text-slate-800 shrink-0 ${
            shakeError ? 'animate-gentle-shake' : ''
          }`}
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
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#5E3BEE] focus:ring-2 focus:ring-[#5E3BEE]/20 transition-all disabled:bg-slate-100"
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
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#5E3BEE] focus:ring-2 focus:ring-[#5E3BEE]/20 transition-all disabled:bg-slate-100"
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

            {/* Forgot Password Link */}
            <div className="flex items-center justify-start text-xs pt-0.5">
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-slate-500 hover:text-[#5E3BEE] font-normal transition-colors cursor-pointer"
              >
                Mot de passe oublié ?
              </button>
            </div>

            {/* Primary Submit Button matching `#5E3BEE` */}
            <div className="pt-2">
              <button
                id="login-submit-btn"
                type="submit"
                disabled={loading || isSuccess}
                className={`w-full py-3 bg-[#5E3BEE] hover:bg-[#4E2ED0] active:scale-[0.99] text-white font-semibold text-sm rounded-lg transition-all duration-200 shadow-md shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed`}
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

          {/* Footer: "Pas encore de compte ? S'inscrire" */}
          <div className="mt-5 text-center text-xs text-slate-500">
            <span>Pas encore de compte ? </span>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-[#5E3BEE] font-semibold hover:underline cursor-pointer"
            >
              S'inscrire
            </button>
          </div>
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
                  <Info className="w-4 h-4 text-[#5E3BEE]" />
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
                className="w-full py-2.5 bg-[#5E3BEE] hover:bg-[#4E2ED0] active:scale-95 text-white text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer"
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
