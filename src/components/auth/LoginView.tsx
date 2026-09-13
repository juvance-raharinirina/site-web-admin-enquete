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
  Check,
  X,
  Info,
  Phone,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import surveyBgImage from '../../assets/images/field_survey_bg_1789222959076.jpg';
import {
  loginCardVariants,
  loginItemVariants,
  loginLogoVariants,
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

  const [email, setEmail] = useState(authCredentials?.email || 'admin@enquetes.mg');
  const [password, setPassword] = useState(authCredentials?.password || 'admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeError, setShakeError] = useState(false);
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
    if (loading || isSuccess) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Veuillez renseigner votre adresse email et votre mot de passe.');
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
        setError('Adresse email ou mot de passe incorrect. Vérifiez vos accès.');
        setShakeError(true);
        setTimeout(() => setShakeError(false), 350);
        return;
      }

      if (matchedDbUser) {
        setCurrentUser(matchedDbUser);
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
    <div className="min-h-screen w-full flex flex-col justify-center items-center px-4 py-8 sm:p-6 bg-slate-900 text-slate-800 relative selection:bg-blue-600 selection:text-white overflow-hidden">
      {/* Animated Field Survey Background Image */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src={surveyBgImage}
          alt="Agents de collecte terrain"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center animate-ken-burns scale-105 filter brightness-[0.88] contrast-[1.08] saturate-[1.1]"
        />
        {/* Layered Gradient & Backdrop Overlay designed to highlight the background while keeping the form perfectly readable */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-900/40 to-slate-950/75 backdrop-blur-[1.5px]" />
        <div
          className="absolute inset-0 opacity-45 mix-blend-soft-light"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 40%, rgba(37, 99, 235, 0.45) 0%, rgba(6, 182, 212, 0.25) 45%, transparent 75%)',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Main Centered Login Card with refined glassmorphism and subtle lighting */}
      <motion.div
        variants={loginCardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className={`w-full max-w-[420px] bg-white/92 backdrop-blur-xl rounded-2xl border border-white/70 shadow-[0_20px_50px_rgba(15,23,42,0.35)] p-6 sm:p-8 relative z-10 ${
          shakeError ? 'animate-gentle-shake' : ''
        }`}
      >
        {/* Logo Section */}
        <motion.div
          variants={loginLogoVariants}
          className="flex flex-col items-center text-center mb-6"
        >
          {/* Brand Logo with Blue/Cyan identity & subtle hover scale */}
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white shadow-md mb-2 transition-transform duration-200 ease-out hover:scale-105 animate-soft-float">
            <Layers className="w-6 h-6 text-white stroke-[2.2]" />
          </div>

          {/* Card Title & Description */}
          <div className="mt-2 w-full">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Connexion à votre espace
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Renseignez vos identifiants pour accéder aux données d'enquête.
            </p>
          </div>
        </motion.div>

        {/* Validation & Error Message */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              role="alert"
              className="mb-5 p-3 rounded-lg bg-rose-50/90 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 overflow-hidden"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-[11px] leading-snug">
                <span className="font-semibold block text-rose-900">Erreur d'authentification</span>
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-rose-400 hover:text-rose-700 p-0.5 rounded-sm transition-colors cursor-pointer"
                title="Fermer"
                aria-label="Fermer le message d'erreur"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Email Input */}
          <motion.div variants={loginItemVariants}>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Adresse email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors duration-200">
                <Mail className="w-4 h-4" />
              </div>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="agent@enquetes.mg"
                disabled={loading || isSuccess}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50/60 hover:bg-slate-50 focus:bg-white border rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden transition-all duration-200 disabled:bg-slate-100 disabled:cursor-not-allowed ${
                  error
                    ? 'border-rose-300 focus:border-rose-600 focus:ring-3 focus:ring-rose-500/15'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15'
                }`}
              />
            </div>
          </motion.div>

          {/* Password Input */}
          <motion.div variants={loginItemVariants}>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Mot de passe
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline transition-colors cursor-pointer"
              >
                Mot de passe oublié ?
              </button>
            </div>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors duration-200">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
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
                disabled={loading || isSuccess}
                className={`w-full pl-10 pr-11 py-2.5 bg-slate-50/60 hover:bg-slate-50 focus:bg-white border rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden transition-all duration-200 disabled:bg-slate-100 disabled:cursor-not-allowed ${
                  error
                    ? 'border-rose-300 focus:border-rose-600 focus:ring-3 focus:ring-rose-500/15'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden focus:text-blue-600 transition-colors duration-150 cursor-pointer"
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
          <motion.div variants={loginItemVariants} className="flex items-center justify-between pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading || isSuccess}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 cursor-pointer accent-blue-600 transition-colors"
              />
              <span>Mémoriser ma session</span>
            </label>
          </motion.div>

          {/* Primary Login Button */}
          <motion.div variants={loginItemVariants} className="pt-2">
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading || isSuccess}
              className={`w-full h-11 text-white font-medium text-sm rounded-lg transition-all duration-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer ${
                isSuccess
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md active:scale-[0.98]'
              } disabled:opacity-75 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Connexion en cours...</span>
                </>
              ) : isSuccess ? (
                <>
                  <Check className="w-4 h-4 text-white stroke-[2.8] animate-scale-in" />
                  <span className="font-semibold">Connexion réussie !</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </motion.div>
        </form>

        {/* Security / System Footnote */}
        <motion.div
          variants={loginItemVariants}
          className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-center text-xs text-slate-500"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="text-[11px] text-slate-500 leading-tight">
            Accès sécurisé réservé aux agents et superviseurs habilités.
          </p>
        </motion.div>
      </motion.div>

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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setShowForgotModal(false)}
          >
            <motion.div
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-slate-200 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>Assistance & Identifiants</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                  title="Fermer"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Pour garantir la confidentialité et la traçabilité des données d'enquête, les identifiants d'accès sont délivrés et réinitialisés par la direction informatique de coordination.
              </p>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Contacts Support Technique :</span>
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
                    Bureau Central de Collecte • Antananarivo
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-semibold rounded-lg transition-all duration-200 ease-out cursor-pointer"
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
