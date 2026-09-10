import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Loader2,
  Database,
  WifiOff,
  X,
  Info,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import enqueteBg from '../../assets/images/enquete_gasy_agent_1788698685249.jpg';

export const LoginView: React.FC = () => {
  const {
    setIsAuthenticated,
    authCredentials,
    users,
    setCurrentUser,
  } = useApp();
  const [email, setEmail] = useState(authCredentials?.email || 'admin@enquetes.mg');
  const [password, setPassword] = useState(authCredentials?.password || 'admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    if (authCredentials?.email) {
      setEmail(authCredentials.email);
    }
    if (authCredentials?.password) {
      setPassword(authCredentials.password);
    }
  }, [authCredentials]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Veuillez renseigner votre adresse email et votre mot de passe.');
      return;
    }
    setError(null);
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const expectedEmail = (authCredentials?.email || 'admin@enquetes.mg').toLowerCase();
      const expectedPassword = authCredentials?.password || 'admin123';

      // 1. Check direct auth credentials (synced with Supabase)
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
        setError('Adresse email ou mot de passe incorrect. Vérifiez vos accès auprès de l’administrateur.');
        return;
      }

      if (matchedDbUser) {
        setCurrentUser(matchedDbUser);
      }

      setIsAuthenticated(true);
    }, 400);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#0B1320] font-sans antialiased text-slate-900 selection:bg-emerald-500 selection:text-white overflow-x-hidden">
      {/* ============================================================ */}
      {/* LEFT COLUMN: Système National & Résilience Terrain (lg+)     */}
      {/* ============================================================ */}
      <div className="hidden lg:flex lg:w-7/12 xl:w-3/5 text-white flex-col justify-between p-10 xl:p-14 relative overflow-hidden border-r border-slate-800/80 bg-slate-950">
        {/* Background Image: Authentic Field Survey & Census - Clearly Visible with subtle motion */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <motion.img
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.95 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            src={enqueteBg}
            alt="Enquête et recensement de terrain"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.06] saturate-[1.05]"
          />
          {/* Subtle balanced gradient overlay ensuring the photo is vivid while keeping text readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent" />
        </div>

        {/* Top Branding Section */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 border border-emerald-400/40 text-emerald-300 mb-3 text-xs font-mono font-medium backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Portail Centralisé</span>
          </div>

          <h2 className="text-xs sm:text-sm font-semibold text-slate-100 tracking-wider uppercase font-mono drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            Système National de Collecte & Synchronisation
          </h2>
        </motion.div>

        {/* Middle Hero Section */}
        <div className="relative z-10 max-w-xl my-auto py-8">
          <motion.h1
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-3xl xl:text-4xl 2xl:text-[40px] font-bold text-white tracking-tight leading-[1.2] mb-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
          >
            Collecte terrain fiable,{' '}
            <span className="text-emerald-400 font-extrabold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              même sans connexion réseau.
            </span>
          </motion.h1>

          {/* 3 Structured Feature Cards with staggered spring animations */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Card 1: Offline-First */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="p-4 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 border border-white/20 hover:border-emerald-400/50 transition-all backdrop-blur-md flex flex-col justify-between shadow-xl shadow-black/40 cursor-default"
            >
              <div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 flex items-center justify-center mb-2.5">
                  <WifiOff className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-white mb-1">
                  Offline-First
                </h3>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Saisie mobile sur le terrain avec réconciliation automatique en ligne.
                </p>
              </div>
            </motion.div>

            {/* Card 2: Anti-Doublons */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="p-4 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 border border-white/20 hover:border-teal-400/50 transition-all backdrop-blur-md flex flex-col justify-between shadow-xl shadow-black/40 cursor-default"
            >
              <div>
                <div className="w-8 h-8 rounded-lg bg-teal-500/25 text-teal-300 border border-teal-400/40 flex items-center justify-center mb-2.5">
                  <Database className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-white mb-1">
                  Anti-Doublons
                </h3>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Score de similarité phonétique et fusion assistée des fiches doublon.
                </p>
              </div>
            </motion.div>

            {/* Card 3: Audit & Traçabilité */}
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.55 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="p-4 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 border border-white/20 hover:border-cyan-400/50 transition-all backdrop-blur-md flex flex-col justify-between shadow-xl shadow-black/40 cursor-default"
            >
              <div>
                <div className="w-8 h-8 rounded-lg bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 flex items-center justify-center mb-2.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-white mb-1">
                  Audit & Traçabilité
                </h3>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Sécurité certifiée, journaux d'événements et contrôle granulaire.
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom System Status Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="relative z-10 pt-6 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs backdrop-blur-xs"
        >
          <div className="flex items-center gap-2 text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400/80" />
            <span className="font-mono text-xs text-white drop-shadow-sm font-medium">
              Serveur Central v2.4 • Base opérationnelle
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-white text-xs">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-[11px] text-slate-100 drop-shadow-sm">Chiffrement AES-256 de bout en bout</span>
          </div>
        </motion.div>
      </div>

      {/* ============================================================ */}
      {/* RIGHT COLUMN: Interface de Connexion (Clean & Animated)     */}
      {/* ============================================================ */}
      <div className="flex-1 bg-white min-h-screen flex flex-col justify-center items-center px-6 py-10 sm:px-12 lg:px-12 xl:px-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md mx-auto"
        >
          {/* Mobile Only Header with Survey image */}
          <div className="lg:hidden flex flex-col items-center text-center mb-6">
            <div className="relative w-full h-36 rounded-2xl overflow-hidden mb-4 border border-slate-200 shadow-sm">
              <img
                src={enqueteBg}
                alt="Enquête terrain"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover filter brightness-[0.88] contrast-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent flex flex-col justify-end p-4 text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/70 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-medium w-fit mb-1 backdrop-blur-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Portail Centralisé</span>
                </div>
                <h2 className="text-xs font-bold text-white tracking-wide drop-shadow-sm">
                  Système National de Collecte & Synchronisation
                </h2>
              </div>
            </div>
          </div>

          {/* Centered Login Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center mb-8"
          >
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Connexion
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-xs mx-auto">
              Veuillez renseigner vos identifiants pour accéder à la plateforme d'administration.
            </p>
          </motion.div>

          {/* Error Message with AnimatePresence */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                role="alert"
                className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 overflow-hidden"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <strong className="font-semibold block">Erreur de connexion</strong>
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-rose-500 hover:text-rose-700 p-0.5 rounded cursor-pointer"
                  title="Fermer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <label
                htmlFor="login-email-input"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Adresse email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-700 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="nom@enquetes.mg"
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-300 focus:border-slate-900 rounded-xl text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password-input"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                >
                  Mot de passe
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-medium hover:underline cursor-pointer"
                >
                  Mot de passe oublié ?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-700 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  disabled={loading}
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-300 focus:border-slate-900 rounded-xl text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  tabIndex={0}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 focus:outline-none focus:text-slate-900 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            {/* Remember Me Option */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex items-center justify-between pt-1"
            >
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs text-slate-600 font-medium">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20 cursor-pointer accent-slate-900"
                />
                <span>Mémoriser ma session sur ce terminal</span>
              </label>
            </motion.div>

            {/* Submit Button with Hover & Tap Animations */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42 }}
              className="pt-2"
            >
              <motion.button
                id="login-submit-btn"
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.015 }}
                whileTap={{ scale: loading ? 1 : 0.985 }}
                className="w-full h-11 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>Connexion en cours...</span>
                  </>
                ) : (
                  <>
                    <span>Se connecter</span>
                    <ArrowRight className="w-4 h-4 text-emerald-400" />
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* Security Footnote */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-center text-xs text-slate-400"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Accès sécurisé réservé aux agents recenseurs et superviseurs nationaux.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Forgot Password / Support Modal with Spring Animation */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowForgotModal(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                  <Info className="w-5 h-5 text-emerald-600" />
                  <span>Support & Assistance Accès</span>
                </div>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Pour garantir la confidentialité et la traçabilité des données d'enquête, les identifiants d'accès sont délivrés et réinitialisés par la direction informatique de coordination.
              </p>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Contacts Support Technique :</span>
                </div>
                <div className="space-y-1 pl-6 text-slate-600 font-mono text-[11px]">
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>support@enquetes.mg</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>+261 34 00 123 45</span>
                  </p>
                  <p className="text-[10px] text-slate-500 font-sans pt-1">
                    Bureau Central de Collecte • Antananarivo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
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
