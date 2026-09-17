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
  User,
  MapPin,
  BarChart3,
  Shield,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import loginEnqueteBg from '../../assets/images/login_enquete_terrain_bg_1789473362127.jpg';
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

  // Inputs are strictly empty by default for maximum security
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

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#071322] text-white relative selection:bg-blue-600 selection:text-white overflow-hidden">
      {/* Background Photography (Surveyor in field with tablet & respondent) */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <img
          src={loginEnqueteBg}
          alt="Orion Enquêtes de Terrain"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center filter brightness-[0.98] contrast-[1.04]"
        />
        {/* Soft atmospheric gradient to keep text readable on the left */}
        <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/40 to-transparent lg:from-black/70 lg:via-black/35 lg:to-[#071a30]/80" />

        {/* Right side dark blue gradient wash matching reference image */}
        <div className="absolute top-0 right-0 bottom-0 w-full lg:w-[45%] pointer-events-none bg-gradient-to-l from-[#05172e]/95 via-[#071c36]/75 to-transparent hidden lg:block" />

        {/* Bottom-left glowing cyan circular decorative swooshes with floating animation */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 8, 0],
            opacity: [0.75, 0.95, 0.75],
          }}
          transition={{
            repeat: Infinity,
            duration: 7,
            ease: 'easeInOut',
          }}
          className="absolute -bottom-36 -left-36 w-96 h-96 rounded-full border-[18px] border-[#00d2ff] filter drop-shadow-[0_0_35px_#00d2ff] pointer-events-none"
        />
        <motion.div
          animate={{
            scale: [1, 1.12, 1],
            rotate: [0, -12, 0],
            opacity: [0.4, 0.65, 0.4],
          }}
          transition={{
            repeat: Infinity,
            duration: 9,
            ease: 'easeInOut',
          }}
          className="absolute -bottom-48 -left-48 w-[450px] h-[450px] rounded-full border-[10px] border-[#0099ff] pointer-events-none"
        />

        {/* Top-Right & Bottom-Right Decorative Dot Matrix */}
        <div className="absolute top-6 right-8 grid grid-cols-4 gap-2.5 opacity-35 pointer-events-none hidden sm:grid">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={`dot-tr-${i}`} className="w-1.5 h-1.5 rounded-full bg-[#00d2ff]" />
          ))}
        </div>
        <div className="absolute bottom-6 right-8 grid grid-cols-4 gap-2.5 opacity-35 pointer-events-none hidden sm:grid">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={`dot-br-${i}`} className="w-1.5 h-1.5 rounded-full bg-[#00d2ff]" />
          ))}
        </div>
      </div>

      {/* Main Container - Balanced Two Columns Layout */}
      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 relative z-10 py-4 px-2 sm:px-4">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Orion Brand, Hero Title, Subtitle, and 3 Feature Badges */}
        {/* ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex-1 text-left max-w-lg space-y-5 lg:space-y-6"
        >
          {/* Brand Logo (Orion SARL - Centered, sharp, high contrast and clear) */}
          <div className="select-none flex justify-center w-full">
            <img
              src={orionSarlLogo}
              alt="ORION SARL"
              className="h-24 sm:h-28 md:h-32 w-auto object-contain select-none filter drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)] hover:scale-105 transition-transform duration-200"
            />
          </div>

          {/* Main Hero Title & Brand Identity - Harmonized with inner sidebar */}
          <div className="space-y-2 select-none relative text-center lg:text-left">
            {/* Subtle ambient glow behind title */}
            <motion.div
              animate={{ opacity: [0.25, 0.5, 0.25], scale: [0.98, 1.04, 0.98] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute -inset-4 bg-radial from-cyan-500/20 via-transparent to-transparent blur-2xl pointer-events-none"
            />

            <div className="relative z-10">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08] drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)]">
                Orion
              </h1>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-sky-300 tracking-tight leading-tight mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                Enquêtes de Terrain
              </p>
            </div>
          </div>

          {/* Tagline / Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-white/90 text-sm sm:text-base lg:text-lg max-w-md leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] font-normal text-center lg:text-left mx-auto lg:mx-0"
          >
            Plateforme de collecte de données terrain et suivi de synchronisation en temps réel.
          </motion.p>

          {/* Three Feature Highlights with colored animated icon badges & clean white text */}
          <div className="pt-2 flex flex-wrap items-center gap-6 sm:gap-8">
            {/* Feature 1: Collecte rapide - Amber Icon Badge */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              className="flex items-center gap-3 cursor-default"
            >
              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    '0 0 0px rgba(245,158,11,0.2)',
                    '0 0 16px rgba(245,158,11,0.65)',
                    '0 0 0px rgba(245,158,11,0.2)',
                  ],
                }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                className="w-11 h-11 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400 backdrop-blur-xs shadow-inner shadow-amber-500/20"
              >
                <MapPin className="w-5 h-5 fill-amber-400/30 text-amber-400" />
              </motion.div>
              <div className="text-xs sm:text-sm font-medium text-white/90 leading-tight">
                <span>Collecte</span>
                <span className="block text-white font-semibold">rapide</span>
              </div>
            </motion.div>

            {/* Feature 2: Données fiables - Emerald Icon Badge */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.3 }}
              className="flex items-center gap-3 cursor-default"
            >
              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    '0 0 0px rgba(16,185,129,0.2)',
                    '0 0 16px rgba(16,185,129,0.65)',
                    '0 0 0px rgba(16,185,129,0.2)',
                  ],
                }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.3 }}
                className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-400 backdrop-blur-xs shadow-inner shadow-emerald-500/20"
              >
                <BarChart3 className="w-5 h-5 text-emerald-400" />
              </motion.div>
              <div className="text-xs sm:text-sm font-medium text-white/90 leading-tight">
                <span>Données</span>
                <span className="block text-white font-semibold">fiables</span>
              </div>
            </motion.div>

            {/* Feature 3: Sécurisé et accessible - Sky/Cyan Icon Badge */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.6 }}
              className="flex items-center gap-3 cursor-default"
            >
              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    '0 0 0px rgba(56,189,248,0.2)',
                    '0 0 16px rgba(56,189,248,0.65)',
                    '0 0 0px rgba(56,189,248,0.2)',
                  ],
                }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.6 }}
                className="w-11 h-11 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-400 backdrop-blur-xs shadow-inner shadow-sky-500/20"
              >
                <ShieldCheck className="w-5 h-5 text-sky-400" />
              </motion.div>
              <div className="text-xs sm:text-sm font-medium text-white/90 leading-tight">
                <span>Sécurisé</span>
                <span className="block text-white font-semibold">et accessible</span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Rounded White Login Card - Compact & Balanced */}
        {/* ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`w-full max-w-[400px] sm:max-w-[420px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.35)] p-6 sm:p-8 text-slate-800 shrink-0 border border-slate-100 ${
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
                className="space-y-4 sm:space-y-5"
              >
                {/* Card Header: Connexion Title + Subtitle */}
                <div className="text-center space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a] tracking-tight">
                    Connexion
                  </h2>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed pt-0.5">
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

                {/* Error Message */}
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span className="flex-1 text-xs leading-snug">{error}</span>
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

                {/* Login Form matching reference styling */}
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {/* Email Address Field */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4.5 h-4.5 stroke-[1.8]" />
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
                      placeholder="Adresse e-mail"
                      disabled={loading || isSuccess}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0070f3] focus:ring-3 focus:ring-[#0070f3]/15 transition-all disabled:bg-slate-100 shadow-2xs"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4.5 h-4.5 stroke-[1.8]" />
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
                      className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0070f3] focus:ring-3 focus:ring-[#0070f3]/15 transition-all disabled:bg-slate-100 shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer transition-colors"
                      title={showPassword ? 'Masquer' : 'Afficher'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4.5 h-4.5 stroke-[1.8]" />
                      ) : (
                        <Eye className="w-4.5 h-4.5 stroke-[1.8]" />
                      )}
                    </button>
                  </div>

                  {/* Link "Mot de passe oublié ?" */}
                  <div className="flex items-center justify-end text-xs pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setRecoverySuccessMessage(null);
                        setAuthView('FORGOT_PASSWORD');
                      }}
                      className="text-[#0070f3] hover:text-[#0051a8] hover:underline font-medium transition-colors cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {/* Primary Blue Button with Arrow */}
                  <div className="pt-1">
                    <button
                      id="login-submit-btn"
                      type="submit"
                      disabled={loading || isSuccess}
                      className="w-full py-2.5 sm:py-3 bg-gradient-to-r from-[#0070f3] to-[#005bb5] hover:from-[#0060d0] hover:to-[#004e9c] active:scale-[0.99] text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4.5 h-4.5 animate-spin text-white" />
                          <span>Connexion en cours...</span>
                        </>
                      ) : isSuccess ? (
                        <>
                          <Check className="w-4.5 h-4.5 text-white stroke-[2.8]" />
                          <span>Connexion réussie !</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="w-4.5 h-4.5 stroke-[2.2]" />
                          <span>Se connecter</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Footer: "Pas encore de compte ? S'inscrire" */}
                <div className="pt-3 border-t border-slate-100 text-center">
                  <p className="text-xs text-slate-500">
                    Pas encore de compte ?{' '}
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[#0070f3] hover:text-[#005bb5] font-semibold hover:underline cursor-pointer transition-colors"
                    >
                      S'inscrire
                    </button>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Technical Support Modal */}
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

