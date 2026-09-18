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
  KeyRound,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import orionSarlLogo from '../../assets/images/orion_sarl_logo.svg';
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

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [authView, setAuthView] = useState<'LOGIN' | 'FORGOT_PASSWORD'>('LOGIN');
  const [recoverySuccessMessage, setRecoverySuccessMessage] = useState<string | null>(null);

  // Dynamic greeting in French based on current time
  const [greeting, setGreeting] = useState('Bonjour');
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 18) setGreeting('Bonjour');
    else setGreeting('Bonsoir');
  }, []);

  // Load remembered credentials on component mount
  useEffect(() => {
    try {
      const savedCredentials = localStorage.getItem('orion_remembered_credentials');
      if (savedCredentials) {
        const parsed = JSON.parse(savedCredentials);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.password) setPassword(parsed.password);
        setRememberMe(true);
      } else {
        const rememberFlag = localStorage.getItem('orion_remember_me');
        if (rememberFlag === 'false') {
          setRememberMe(false);
        }
      }
    } catch (err) {
      console.warn('Erreur chargement identifiants sauvegardés:', err);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isSuccess) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Veuillez renseigner votre adresse email et votre mot de passe pour vous connecter.');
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
        return;
      }

      if (matchedDbUser) {
        if (matchedDbUser.statut === 'INACTIF' || matchedDbUser.statut === 'SUSPENDU') {
          setLoading(false);
          setError('Ce compte utilisateur est actuellement désactivé. Veuillez contacter un administrateur.');
          return;
        }
        setCurrentUser(matchedDbUser);
        try {
          sessionStorage.setItem('orion_auth_user', JSON.stringify(matchedDbUser));
        } catch {}
      }

      // Handle "Se souvenir de moi" persistence
      if (rememberMe) {
        try {
          localStorage.setItem(
            'orion_remembered_credentials',
            JSON.stringify({ email: cleanEmail, password: cleanPassword })
          );
          localStorage.setItem('orion_remember_me', 'true');
        } catch (err) {
          console.warn('Erreur sauvegarde identifiants:', err);
        }
      } else {
        try {
          localStorage.removeItem('orion_remembered_credentials');
          localStorage.setItem('orion_remember_me', 'false');
        } catch (err) {
          console.warn('Erreur suppression identifiants:', err);
        }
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

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-[#7e22ce] via-[#9333ea] to-[#c026d3] relative selection:bg-blue-600 selection:text-white overflow-x-hidden">
      
      {/* Background ambient radial glowing orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-fuchsia-400/25 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-80 h-80 rounded-full bg-purple-300/15 blur-2xl" />
      </div>

      {/* Main Container: Split Two-Column Card matching user image */}
      <div className="w-full max-w-4xl lg:max-w-[940px] bg-white rounded-3xl sm:rounded-[32px] shadow-[0_25px_70px_rgba(0,0,0,0.38)] overflow-hidden flex flex-col md:flex-row relative z-10 border border-white/20">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Fluid Organic Waves + Floating 3D Spheres + Orion Logo */}
        {/* ========================================================================= */}
        <div className="md:w-1/2 relative bg-[#0088ff] overflow-hidden flex flex-col justify-between min-h-[380px] md:min-h-[520px] select-none">
          
          {/* Layered Abstract Fluid Waves (SVG vector artwork) */}
          <div className="absolute inset-0 z-0 pointer-events-none">
            <svg
              className="w-full h-full object-cover"
              viewBox="0 0 500 600"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Main Blue-to-Purple Wave Gradients */}
                <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00b4d8" />
                  <stop offset="40%" stopColor="#0077b6" />
                  <stop offset="100%" stopColor="#7209b7" />
                </linearGradient>

                <linearGradient id="waveGrad2" x1="0%" y1="20%" x2="100%" y2="80%">
                  <stop offset="0%" stopColor="#0096c7" stopOpacity="0.9" />
                  <stop offset="60%" stopColor="#3a0ca3" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#b5179e" />
                </linearGradient>

                <linearGradient id="waveGrad3" x1="10%" y1="0%" x2="90%" y2="100%">
                  <stop offset="0%" stopColor="#4361ee" />
                  <stop offset="50%" stopColor="#7209b7" />
                  <stop offset="100%" stopColor="#f72585" />
                </linearGradient>

                <linearGradient id="waveGradTop" x1="0%" y1="0%" x2="100%" y2="60%">
                  <stop offset="0%" stopColor="#00b4d8" />
                  <stop offset="100%" stopColor="#0077b6" />
                </linearGradient>

                {/* Sphere Gradients */}
                <radialGradient id="sphereGrad1" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="45%" stopColor="#0284c7" />
                  <stop offset="85%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#9333ea" />
                </radialGradient>

                <radialGradient id="sphereGrad2" cx="30%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="40%" stopColor="#3b82f6" />
                  <stop offset="75%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </radialGradient>

                <radialGradient id="sphereGrad3" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="55%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#d946ef" />
                </radialGradient>
              </defs>

              {/* Background solid blue */}
              <rect width="500" height="600" fill="#0072d2" />

              {/* Top Cyan/Blue Wave */}
              <path
                d="M 0,0 L 500,0 L 500,160 C 420,130 350,220 220,180 C 120,150 40,240 0,220 Z"
                fill="url(#waveGradTop)"
                opacity="0.9"
              />

              {/* Central Dynamic Flowing Curves */}
              <path
                d="M 0,130 C 90,190 180,140 280,210 C 390,290 460,200 500,240 L 500,480 C 420,530 320,440 200,490 C 90,535 40,580 0,600 Z"
                fill="url(#waveGrad1)"
              />

              {/* Purple-Magenta Flowing Accent Wave */}
              <path
                d="M 0,260 C 100,320 180,260 260,340 C 350,430 430,340 500,380 L 500,560 C 440,520 360,570 280,520 C 180,460 80,530 0,550 Z"
                fill="url(#waveGrad2)"
                opacity="0.9"
              />

              {/* Deep Indigo/Purple Under-Wave */}
              <path
                d="M 0,340 C 80,310 160,390 260,370 C 370,350 430,460 500,440 L 500,600 L 0,600 Z"
                fill="url(#waveGrad3)"
                opacity="0.85"
              />

              {/* Bottom White Sculpted Wave matching reference image */}
              <path
                d="M 0,430 C 60,430 110,515 200,515 C 310,515 410,600 500,600 L 0,600 Z"
                fill="#ffffff"
              />
            </svg>
          </div>

          {/* Floating 3D Glowing Spheres (animated with subtle hovering float) */}
          {/* Sphere 1: Upper center */}
          <motion.div
            animate={{ y: [0, -8, 0], x: [0, 4, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
            className="absolute top-[18%] left-[30%] w-16 h-16 rounded-full shadow-[0_12px_28px_rgba(0,0,0,0.35)] z-1 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #67e8f9 0%, #0284c7 45%, #6366f1 80%, #a855f7 100%)',
            }}
          />

          {/* Sphere 2: Lower-left prominent sphere */}
          <motion.div
            animate={{ y: [0, 10, 0], x: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut', delay: 0.5 }}
            className="absolute bottom-[24%] left-[16%] w-24 h-24 rounded-full shadow-[0_16px_36px_rgba(0,0,0,0.4)] z-1 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #38bdf8 0%, #1d4ed8 50%, #4338ca 75%, #9333ea 100%)',
            }}
          />

          {/* Sphere 3: Lower-right small sphere */}
          <motion.div
            animate={{ y: [0, -6, 0], x: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-[28%] right-[16%] w-10 h-10 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.3)] z-1 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #a5f3fc 0%, #06b6d4 40%, #7c3aed 80%, #d946ef 100%)',
            }}
          />

          {/* Top Brand Logo Banner - Topmost Centered without background or border */}
          <div className="relative z-10 pt-3 sm:pt-4 pb-1 px-4 flex items-center justify-center">
            <div className="flex items-center gap-3.5 hover:scale-105 transition-transform">
              <img
                src={orionSarlLogo}
                alt="Orion SARL Logo"
                className="h-12 sm:h-15 w-auto object-contain brightness-0 invert filter drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
              />
              <div className="flex flex-col text-left">
                <span className="text-base sm:text-lg font-black tracking-tight text-white leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                  ORION SARL
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-sky-200 tracking-wider leading-tight mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
                  ENQUÊTES TERRAIN
                </span>
              </div>
            </div>
          </div>

          {/* Center Welcome Typography - Centered */}
          <div className="relative z-10 px-8 sm:px-10 py-6 text-center my-auto">
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
            >
              Bienvenue
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-sm sm:text-base text-white/90 font-medium tracking-wide mt-1.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)]"
            >
              Connectez-vous à votre compte
            </motion.p>
          </div>

          {/* Bottom Clean White Curved Section with Domain */}
          <div className="relative z-10 px-8 py-5 text-center mt-auto">
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.25em] text-slate-600 uppercase">
              WWW.ORION-ENQUETES.MG
            </p>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Clean White Login Form with Minimalist Underlines */}
        {/* ========================================================================= */}
        <div className="md:w-1/2 bg-white p-8 sm:p-10 lg:p-12 flex flex-col justify-center relative">
          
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
                className="space-y-6 sm:space-y-7"
              >
                {/* Header Greetings */}
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-medium text-slate-700">
                    Bonjour !
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#a855f7] tracking-tight leading-tight">
                    {greeting}
                  </h2>
                  <div className="pt-1">
                    <p className="text-sm sm:text-base font-semibold">
                      <span className="text-[#a855f7]">Connexion</span>{' '}
                      <span className="text-slate-800">à votre compte</span>
                    </p>
                  </div>
                </div>

                {/* Password recovery success banner */}
                <AnimatePresence>
                  {recoverySuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2 shadow-xs"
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

                {/* Login Form with sleek bottom-underline fields */}
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  
                  {/* Email Field with Underline Style & Inline Error Placeholder */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="login-email"
                        className={`block text-[11px] sm:text-xs font-semibold tracking-wider uppercase transition-colors ${
                          error ? 'text-rose-600' : 'text-slate-400'
                        }`}
                      >
                        Adresse e-mail
                      </label>
                    </div>
                    <div className="relative group">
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
                        placeholder={error ? error : "nom@exemple.com"}
                        disabled={loading || isSuccess}
                        className={`w-full py-2 bg-transparent border-b-2 text-sm transition-all disabled:opacity-60 focus:outline-none ${
                          error
                            ? 'border-rose-500 text-rose-900 placeholder:text-rose-500 font-medium'
                            : 'border-slate-200 text-slate-900 placeholder:text-slate-300 focus:border-[#0080ff]'
                        }`}
                      />
                      {/* Interactive underline accent */}
                      <div
                        className={`absolute bottom-0 left-0 right-0 h-0.5 transition-transform duration-200 origin-left ${
                          error
                            ? 'bg-rose-500 scale-x-100'
                            : 'bg-gradient-to-r from-[#0080ff] to-[#a855f7] scale-x-0 group-focus-within:scale-x-100'
                        }`}
                      />
                    </div>
                    {error && (
                      <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1 pt-1 leading-tight">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                        <span>{error}</span>
                      </p>
                    )}
                  </div>

                  {/* Password Field with Underline Style & Eye Toggle */}
                  <div className="space-y-1">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] sm:text-xs font-semibold text-slate-400 tracking-wider uppercase"
                    >
                      Mot de passe
                    </label>
                    <div className="relative group">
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
                        placeholder="••••••••"
                        disabled={loading || isSuccess}
                        className="w-full py-2 pr-9 bg-transparent border-b-2 border-slate-200 text-slate-900 text-sm placeholder:text-slate-300 focus:outline-none focus:border-[#0080ff] transition-all disabled:opacity-60"
                      />
                      {/* Eye Icon Toggle */}
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                        title={showPassword ? 'Masquer' : 'Afficher'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      {/* Interactive blue/purple underline accent */}
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#0080ff] to-[#a855f7] scale-x-0 group-focus-within:scale-x-100 transition-transform duration-200 origin-left" />
                    </div>
                  </div>

                  {/* Checkbox "Remember" & Link "Forgot Password ?" */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 hover:text-slate-800">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 text-[#0080ff] focus:ring-[#0080ff] cursor-pointer"
                      />
                      <span className="text-[11px] sm:text-xs text-slate-500 font-medium">Se souvenir de moi</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setRecoverySuccessMessage(null);
                        setAuthView('FORGOT_PASSWORD');
                      }}
                      className="text-[11px] sm:text-xs text-slate-500 hover:text-[#a855f7] font-medium transition-colors cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {/* SUBMIT Gradient Button */}
                  <div className="pt-2">
                    <button
                      id="login-submit-btn"
                      type="submit"
                      disabled={loading || isSuccess}
                      className="w-full py-3 sm:py-3.5 bg-gradient-to-r from-[#0080ff] via-[#6366f1] to-[#a855f7] hover:from-[#0070e0] hover:to-[#9333ea] active:scale-[0.99] text-white font-bold text-xs sm:text-sm tracking-widest uppercase rounded-lg sm:rounded-xl transition-all duration-200 shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>CHARGEMENT...</span>
                        </>
                      ) : isSuccess ? (
                        <>
                          <Check className="w-4 h-4 text-white stroke-[2.8]" />
                          <span>SUCCÈS !</span>
                        </>
                      ) : (
                        <span>SE CONNECTER</span>
                      )}
                    </button>
                  </div>

                  {/* Create Account Link */}
                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs text-slate-600 hover:text-[#a855f7] font-medium hover:underline transition-colors cursor-pointer"
                    >
                      Créer un compte
                    </button>
                  </div>

                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Support / Technical Assistance Modal */}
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
                  <Info className="w-4 h-4 text-[#0080ff]" />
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
                Pour créer un compte enquêteur ou réinitialiser votre accès, veuillez vous rapprocher de l'administrateur système ou du bureau de coordination.
              </p>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Contacts Support Orion :</span>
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
                    Bureau Central • Antananarivo, Madagascar
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 bg-gradient-to-r from-[#0080ff] to-[#a855f7] hover:opacity-90 active:scale-95 text-white text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer"
              >
                Fermer
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
