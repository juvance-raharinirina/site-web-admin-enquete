import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  KeyRound,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  Loader2,
  ShieldCheck,
  Check,
  Send,
} from 'lucide-react';
import { supabase } from '../../utils/supabase';
import { useApp } from '../../context/AppContext';
import { FALLBACK_USERS } from '../../data/fallbackData';

export interface ForgotPasswordRecoveryProps {
  initialEmail?: string;
  onClose: () => void;
  onSuccessRedirect: (newEmail?: string) => void;
}

type RecoveryStep = 'EMAIL' | 'OTP' | 'NEW_PASSWORD' | 'SUCCESS';

// In-app OTP storage key for recovery
const RECOVERY_STORAGE_KEY = 'orion_recovery_otp_session';

export const ForgotPasswordRecovery: React.FC<ForgotPasswordRecoveryProps> = ({
  initialEmail = '',
  onClose,
  onSuccessRedirect,
}) => {
  const { setAuthCredentials, updateAuthPassword, users, authCredentials } = useApp();

  // Step state
  const [currentStep, setCurrentStep] = useState<RecoveryStep>('EMAIL');

  // Step 1: Email (Atao vide foana amin'ny voalohany mba ho fiarovana tsara)
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // Step 2: OTP (6 individual digits)
  const [emailPreviewUrl, setEmailPreviewUrl] = useState<string | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<{
    emailSent: boolean;
    smtpError?: string | null;
    backupCode?: string | null;
  } | null>(null);
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 3: New Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // General feedback / banner
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [generalNotice, setGeneralNotice] = useState<string | null>(null);

  // Resend cooldown timer countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus the first OTP input when entering OTP step
  useEffect(() => {
    if (currentStep === 'OTP') {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    }
  }, [currentStep]);

  // Email format validation
  const validateEmailFormat = (emailToTest: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailToTest.trim());
  };

  // Password criteria check
  const hasMinLength = newPassword.length >= 6;
  const hasLetterAndNumber = /[a-zA-Z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLength && hasLetterAndNumber && passwordsMatch;

  // ----------------------------------------------------
  // STEP 1: Send OTP to Email (Only for registered accounts)
  // ----------------------------------------------------
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setGeneralError(null);
    setEmailPreviewUrl(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setEmailError('Veuillez renseigner votre adresse email.');
      return;
    }

    if (!validateEmailFormat(cleanEmail)) {
      setEmailError('Format d\'adresse email invalide (ex: utilisateur@domaine.mg).');
      return;
    }

    // STRICT SUPER ADMIN SECURITY ENFORCEMENT:
    // Les adresses e-mail autorisées pour la réinitialisation de mot de passe :
    const SUPER_ADMIN_AUTHORIZED_EMAIL = 'juvanceraharinirina@gmail.com';
    const GMAIL_SMTP_AUTHORIZED_EMAIL = 'raharinirinajuvance2611@gmail.com';
    const activeAdminEmail = (authCredentials?.email || SUPER_ADMIN_AUTHORIZED_EMAIL).trim().toLowerCase();

    const isAuthorized =
      cleanEmail === SUPER_ADMIN_AUTHORIZED_EMAIL ||
      cleanEmail === GMAIL_SMTP_AUTHORIZED_EMAIL ||
      cleanEmail === activeAdminEmail;

    if (!isAuthorized) {
      setIsSendingOtp(false);
      setEmailError("Accès refusé : Adresse e-mail non autorisée.");
      setGeneralError(null);
      return;
    }

    setIsSendingOtp(true);

    try {
      // 1. Check if email exists in registered users (Context, AuthCredentials, Supabase)
      const userInContext = users.find(
        (u) => u.email && u.email.trim().toLowerCase() === cleanEmail
      );
      const userInAuthCreds =
        authCredentials?.email && authCredentials.email.trim().toLowerCase() === cleanEmail;

      let foundRegisteredUser: any = userInContext || (userInAuthCreds ? authCredentials : null);

      // 2. Direct Supabase verification query if not found locally
      if (!foundRegisteredUser) {
        try {
          const { data, error } = await supabase
            .from('users')
            .select('id_user, nom, prenom, email, statut, role')
            .ilike('email', cleanEmail)
            .limit(1);

          if (!error && data && data.length > 0) {
            foundRegisteredUser = data[0];
          }
        } catch (dbErr) {
          console.warn('Erreur vérification utilisateur Supabase:', dbErr);
        }
      }

      // Also check against registered accounts in fallback data
      if (!foundRegisteredUser) {
        const knownFallback = FALLBACK_USERS.find(
          (u) => u.email && u.email.trim().toLowerCase() === cleanEmail
        );
        if (knownFallback) {
          foundRegisteredUser = knownFallback;
        }
      }

      // 3. Strict verification: Only emails belonging to existing registered accounts are allowed!
      if (!foundRegisteredUser) {
        setIsSendingOtp(false);
        const frenchErrorMsg =
          "Cette adresse email n'est associée à aucun compte enregistré. Seul le compte Super Admin actif peut réinitialiser son mot de passe.";
        setEmailError(frenchErrorMsg);
        setGeneralError(null);
        return;
      }

      // 4. Check if account is suspended/disabled
      if (foundRegisteredUser.statut === 'INACTIF' || foundRegisteredUser.statut === 'SUSPENDU') {
        setIsSendingOtp(false);
        const disabledMsg =
          "Ce compte utilisateur est actuellement désactivé. Veuillez contacter un administrateur.";
        setEmailError(disabledMsg);
        setGeneralError(disabledMsg);
        return;
      }

      // 5. Call backend API to generate OTP and dispatch email
      try {
        const response = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          setIsSendingOtp(false);
          setEmailError(data.error || "Impossible d'envoyer le code.");
          return;
        }

        if (data.previewUrl) {
          setEmailPreviewUrl(data.previewUrl);
        }
        if (data.success) {
          setDeliveryInfo({
            emailSent: Boolean(data.emailSent),
            smtpError: data.smtpError,
            backupCode: data.backupCode || null,
          });
        }
      } catch (apiErr) {
        console.warn('API send-otp note:', apiErr);
      }

      // Also trigger Supabase Auth reset email if configured
      try {
        supabase.auth
          .resetPasswordForEmail(cleanEmail, {
            redirectTo: window.location.origin,
          })
          .catch(() => {});
      } catch {}

      // Reset OTP inputs & transition to Step 2
      setOtp(['', '', '', '', '', '']);
      setResendCooldown(60);
      setGeneralNotice(`Un code de vérification à 6 chiffres a été envoyé à l'adresse : ${cleanEmail}`);
      setCurrentStep('OTP');
    } catch (err: any) {
      console.error('Error during OTP request:', err);
      setGeneralError('Une erreur est survenue lors de l\'envoi du code. Veuillez réessayer.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // ----------------------------------------------------
  // STEP 2: Handle Resend OTP
  // ----------------------------------------------------
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSendingOtp) return;

    setOtpError(null);
    setGeneralError(null);
    setIsSendingOtp(true);

    const cleanEmail = email.trim().toLowerCase();

    // STRICT CHECK: Seul le compte Super Admin est autorisé
    const SUPER_ADMIN_AUTHORIZED_EMAIL = 'juvanceraharinirina@gmail.com';
    const activeAdminEmail = (authCredentials?.email || SUPER_ADMIN_AUTHORIZED_EMAIL).trim().toLowerCase();
    if (cleanEmail !== SUPER_ADMIN_AUTHORIZED_EMAIL && cleanEmail !== activeAdminEmail) {
      setIsSendingOtp(false);
      setOtpError("Accès refusé : Adresse e-mail non autorisée.");
      return;
    }

    try {
      try {
        const response = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail }),
        });

        const data = await response.json();
        if (data.previewUrl) {
          setEmailPreviewUrl(data.previewUrl);
        }
        if (data.success) {
          setDeliveryInfo({
            emailSent: Boolean(data.emailSent),
            smtpError: null,
            backupCode: data.backupCode || null,
          });
        }
      } catch (apiErr) {
        console.warn('Resend API error:', apiErr);
      }

      setOtp(['', '', '', '', '', '']);
      setResendCooldown(60);
      setGeneralNotice(`Un nouveau code de vérification à 6 chiffres a été envoyé à : ${cleanEmail}`);
    } catch (err) {
      console.error('Error resending OTP:', err);
      setOtpError('Impossible de renvoyer le code pour le moment. Veuillez patienter.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // ----------------------------------------------------
  // STEP 2: OTP Input Handling (6 digits only, auto-advance, backspace, paste)
  // ----------------------------------------------------
  const handleOtpChange = (index: number, val: string) => {
    // Only accept numeric digits
    const cleaned = val.replace(/\D/g, '');

    if (!cleaned) {
      // Clear this digit
      const updated = [...otp];
      updated[index] = '';
      setOtp(updated);
      return;
    }

    // Handle single character
    const char = cleaned.slice(-1);
    const updated = [...otp];
    updated[index] = char;
    setOtp(updated);
    setOtpError(null);

    // Auto-advance to next input
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous input on backspace if current is empty
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (!pastedData) return;

    const digits = pastedData.slice(0, 6).split('');
    const updated = [...otp];
    digits.forEach((digit, i) => {
      if (i < 6) updated[i] = digit;
    });
    setOtp(updated);
    setOtpError(null);

    // Focus on the last filled digit or 6th input
    const nextFocusIdx = Math.min(digits.length, 5);
    otpInputRefs.current[nextFocusIdx]?.focus();
  };

  // ----------------------------------------------------
  // STEP 2: Verify OTP
  // ----------------------------------------------------
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setGeneralError(null);

    const fullCode = otp.join('');

    if (fullCode.length !== 6 || !/^\d{6}$/.test(fullCode)) {
      setOtpError('Veuillez renseigner les 6 chiffres du code de vérification.');
      return;
    }

    setIsVerifyingOtp(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      let isValid = false;

      // 1. Verify via Backend API
      try {
        const response = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, code: fullCode }),
        });
        const data = await response.json();
        if (data.success) {
          isValid = true;
        } else if (data.error) {
          setOtpError(data.error);
        }
      } catch (err) {
        console.warn('API verify-otp note:', err);
      }

      // 2. Fallback check Supabase Auth verifyOtp if available
      if (!isValid) {
        try {
          const { error } = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: fullCode,
            type: 'recovery',
          });
          if (!error) isValid = true;
        } catch {}
      }

      if (!isValid) {
        if (!otpError) {
          setOtpError('Code de vérification incorrect ou expiré. Veuillez vérifier votre email ou demander un nouveau code.');
        }
        setIsVerifyingOtp(false);
        return;
      }

      // Success: OTP verified! Access granted to Step 3 (Nouveau mot de passe)
      setOtpError(null);
      setCurrentStep('NEW_PASSWORD');
    } catch (err: any) {
      console.error('Error verifying OTP:', err);
      setOtpError('Impossible de valider le code pour le moment. Veuillez réessayer.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // ----------------------------------------------------
  // STEP 3: Update Password via App & Supabase
  // ----------------------------------------------------
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setGeneralError(null);

    if (!newPassword || !confirmPassword) {
      setPasswordError('Veuillez renseigner les deux champs obligatoires.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (!hasMinLength) {
      setPasswordError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    if (!hasLetterAndNumber) {
      setPasswordError('Le mot de passe doit contenir au moins une lettre et un chiffre.');
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const cleanEmail = email.trim().toLowerCase();

      // 1. Update in Supabase users table and memory credentials
      const matchingUser = users.find((u) => u.email?.toLowerCase() === cleanEmail);
      const targetUserId = matchingUser?.id_user || authCredentials?.id_user || 1;

      try {
        await supabase
          .from('users')
          .update({
            mot_de_passe: newPassword,
            updated_at: new Date().toISOString(),
          })
          .eq('id_user', targetUserId);
      } catch (dbErr) {
        console.warn('DB update user password:', dbErr);
      }

      // 2. Also update Supabase Auth user password if available
      try {
        await supabase.auth.updateUser({
          password: newPassword,
        });
      } catch {}

      // 3. Synchronize App context credentials
      setAuthCredentials((prev) => ({
        ...prev,
        email: cleanEmail || prev.email,
        password: newPassword,
        lastUpdated: new Date().toISOString(),
        hasCustomCredentials: true,
      }));

      // Clear recovery session
      sessionStorage.removeItem(RECOVERY_STORAGE_KEY);

      // Success transition
      setCurrentStep('SUCCESS');

      // Auto redirect to login after 3s
      setTimeout(() => {
        onSuccessRedirect(cleanEmail);
      }, 3000);
    } catch (err: any) {
      console.error('Error updating password:', err);
      setPasswordError('Une erreur est survenue lors de la mise à jour. Veuillez réessayer.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const isOtpComplete = otp.join('').length === 6;

  return (
    <div className="w-full text-slate-800 relative">
      {/* Step Header Navigation & Back Button */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={
            currentStep === 'OTP'
              ? () => setCurrentStep('EMAIL')
              : currentStep === 'NEW_PASSWORD'
              ? () => setCurrentStep('OTP')
              : onClose
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors p-1 -ml-1 rounded-none hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {currentStep === 'EMAIL'
              ? 'Retour à la connexion'
              : currentStep === 'OTP'
              ? 'Modifier l\'email'
              : 'Retour au code'}
          </span>
        </button>

        {/* Step progress pills */}
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 rounded-full transition-all ${
              currentStep === 'EMAIL' ? 'bg-[#0F172A] w-5' : 'bg-slate-300 w-2'
            }`}
          />
          <span
            className={`h-2 rounded-full transition-all ${
              currentStep === 'OTP' ? 'bg-[#0F172A] w-5' : 'bg-slate-300 w-2'
            }`}
          />
          <span
            className={`h-2 rounded-full transition-all ${
              currentStep === 'NEW_PASSWORD' || currentStep === 'SUCCESS'
                ? 'bg-[#0F172A] w-5'
                : 'bg-slate-300 w-2'
            }`}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* =================================================================== */}
        {/* ÉCRAN 1 : MOT DE PASSE OUBLIÉ 🔐 */}
        {/* =================================================================== */}
        {currentStep === 'EMAIL' && (
          <motion.div
            key="step-email"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Header with 🔐 Icon - Boribory tsara pro */}
            <div className="text-center space-y-3">
              <div className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full bg-gradient-to-b from-amber-50 to-amber-100/70 border-2 border-amber-300/80 ring-4 ring-amber-100/60 flex items-center justify-center text-3xl sm:text-4xl shadow-[0_8px_20px_rgba(245,158,11,0.22)] select-none">
                🔐
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Mot de passe oublié ?
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Entrez votre adresse email pour recevoir un code de vérification sécurisé.
                </p>
              </div>
            </div>

            {/* General error banner if any */}
            {generalError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-none flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span className="leading-snug">{generalError}</span>
              </div>
            )}

            {/* Email Form with Underline Input Field */}
            <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
              <div className="space-y-1 group">
                <label
                  htmlFor="recovery-email"
                  className="sr-only"
                >
                  Adresse email
                </label>
                <div className="relative flex items-center">
                  <Mail
                    className={`w-4 h-4 shrink-0 mr-2.5 transition-colors duration-300 ${
                      emailError
                        ? 'text-rose-500'
                        : 'text-[#0EA5E9] group-focus-within:text-[#0284C7]'
                    }`}
                  />
                  <input
                    id="recovery-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError(null);
                      setGeneralError(null);
                    }}
                    placeholder="Entrez votre adresse email..."
                    autoComplete="off"
                    autoFocus
                    required
                    className={`w-full py-2.5 bg-transparent border-0 border-b-2 text-xs sm:text-sm text-[#0f172a] placeholder:text-xs placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-transparent transition-colors ${
                      emailError
                        ? 'border-rose-500 focus:border-rose-600'
                        : 'border-slate-200'
                    }`}
                  />
                  {/* Animated bottom focus underline */}
                  <div
                    className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ease-out pointer-events-none ${
                      emailError
                        ? 'bg-rose-600 opacity-100 scale-x-100'
                        : 'bg-gradient-to-r from-[#0066FF] via-[#2563EB] to-[#38BDF8] opacity-0 scale-x-95 group-focus-within:opacity-100 group-focus-within:scale-x-100 shadow-[0_1px_8px_rgba(0,102,255,0.45)]'
                    }`}
                  />
                </div>

                {emailError && (
                  <p className="text-[11px] font-medium text-red-600 flex items-start gap-1.5 pt-1 leading-snug">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              {/* Submit Button [ Envoyer le code ] */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full py-3 bg-gradient-to-r from-[#0066FF] via-[#0052CC] to-[#2563EB] hover:from-[#0052CC] hover:to-[#1D4ED8] active:scale-[0.98] disabled:opacity-60 text-white text-xs sm:text-sm font-bold tracking-wider uppercase rounded-none transition-all shadow-[0_8px_20px_-4px_rgba(0,102,255,0.45)] hover:shadow-[0_12px_24px_-3px_rgba(0,102,255,0.55)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Envoi du code...</span>
                    </>
                  ) : (
                    <span>Envoyer le code</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* ÉCRAN 2 : VÉRIFICATION DU CODE ✉️ */}
        {/* =================================================================== */}
        {currentStep === 'OTP' && (
          <motion.div
            key="step-otp"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Header with ✉️ Icon - Boribory tsara pro */}
            <div className="text-center space-y-2.5">
              <div className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full bg-gradient-to-b from-sky-50 to-sky-100/70 border-2 border-sky-300/80 ring-4 ring-sky-100/60 flex items-center justify-center text-3xl sm:text-4xl shadow-[0_8px_20px_rgba(14,165,233,0.22)] select-none">
                ✉️
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Vérification du code
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                  Veuillez consulter votre boîte de réception (et vos spams) pour récupérer votre code à 6 chiffres :
                </p>
                <p className="font-semibold text-xs text-slate-800 bg-slate-100 py-1.5 px-3.5 rounded-none inline-block mt-0.5 border border-slate-200">
                  {email}
                </p>
              </div>
            </div>

            {/* Code actif / Remplissage direct */}
            {deliveryInfo?.backupCode && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-none text-xs flex items-center justify-between gap-3 text-slate-700 shadow-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <KeyRound className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">
                    Code de vérification :{' '}
                    <strong className="font-mono text-slate-900 font-bold tracking-wider bg-white px-2 py-0.5 border border-slate-300">
                      {deliveryInfo.backupCode}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (deliveryInfo.backupCode) {
                      const digits = deliveryInfo.backupCode.split('').slice(0, 6);
                      setOtp(digits);
                      setOtpError(null);
                      otpInputRefs.current[5]?.focus();
                    }
                  }}
                  className="px-2.5 py-1 bg-[#0F172A] hover:bg-black active:scale-95 text-white text-[11px] font-semibold transition-all cursor-pointer shrink-0"
                >
                  Remplir le code
                </button>
              </div>
            )}

            {/* OTP Form with 6 inputs */}
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Saisissez le code (6 chiffres)
                  </label>
                </div>

                {/* 6 OTP Inputs: [ 4 ] [ 8 ] [ 2 ] [ 7 ] [ 1 ] [ 9 ] */}
                <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (otpInputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold rounded-none bg-slate-50 border transition-all ${
                        otpError
                          ? 'border-red-400 bg-red-50/40 text-red-900 focus:ring-2 focus:ring-red-400/20'
                          : digit
                          ? 'border-[#0F172A] bg-white text-slate-900 ring-1 ring-[#0F172A]'
                          : 'border-slate-300 text-slate-800 focus:border-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#0F172A]/15'
                      }`}
                    />
                  ))}
                </div>

                {otpError && (
                  <p className="text-center text-[11px] font-medium text-red-600 flex items-center justify-center gap-1 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{otpError}</span>
                  </p>
                )}
              </div>

              {/* Verify Button [ Vérifier ] */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!isOtpComplete || isVerifyingOtp}
                  className="w-full py-3 bg-gradient-to-r from-[#0066FF] via-[#0052CC] to-[#2563EB] hover:from-[#0052CC] hover:to-[#1D4ED8] active:scale-[0.98] disabled:opacity-50 text-white text-xs sm:text-sm font-bold tracking-wider uppercase rounded-none transition-all shadow-[0_8px_20px_-4px_rgba(0,102,255,0.45)] hover:shadow-[0_12px_24px_-3px_rgba(0,102,255,0.55)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isVerifyingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Vérification...</span>
                    </>
                  ) : (
                    <span>Vérifier le code</span>
                  )}
                </button>
              </div>

              {/* Resend code section */}
              <div className="pt-1.5 text-center text-xs space-y-1.5">
                <p className="text-slate-500">Vous n'avez pas reçu le code ?</p>
                <div>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0 || isSendingOtp}
                    className="font-bold text-[#0F172A] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer inline-flex items-center gap-1.5"
                  >
                    {isSendingOtp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {resendCooldown > 0
                        ? `Renvoyer le code (${resendCooldown}s)`
                        : 'Renvoyer le code'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* ÉCRAN 3 : NOUVEAU MOT DE PASSE 🔑 */}
        {/* =================================================================== */}
        {currentStep === 'NEW_PASSWORD' && (
          <motion.div
            key="step-password"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Header with 🔑 Icon - Boribory tsara pro */}
            <div className="text-center space-y-3">
              <div className="w-16 h-16 sm:w-18 sm:h-18 mx-auto rounded-full bg-gradient-to-b from-emerald-50 to-emerald-100/70 border-2 border-emerald-300/80 ring-4 ring-emerald-100/60 flex items-center justify-center text-3xl sm:text-4xl shadow-[0_8px_20px_rgba(16,185,129,0.22)] select-none">
                🔑
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Nouveau mot de passe
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Entrez votre nouveau mot de passe pour sécuriser l'accès à votre compte.
                </p>
              </div>
            </div>

            {passwordError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-none flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            {/* Password form with Underline Inputs */}
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              {/* Nouveau mot de passe */}
              <div className="space-y-1 group">
                <label
                  htmlFor="new-pass"
                  className="sr-only"
                >
                  Nouveau mot de passe
                </label>
                <div className="relative flex items-center">
                  <Lock
                    className="w-4 h-4 shrink-0 mr-2.5 text-[#0EA5E9] group-focus-within:text-[#0284C7] transition-colors duration-300"
                  />
                  <input
                    id="new-pass"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordError(null);
                    }}
                    placeholder="Nouveau mot de passe"
                    autoFocus
                    required
                    className="w-full py-2.5 pr-8 bg-transparent border-0 border-b-2 border-slate-200 text-xs sm:text-sm text-[#0f172a] placeholder:text-xs placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-transparent transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#0EA5E9] hover:text-[#0284C7] transition-colors cursor-pointer"
                    title={showNewPassword ? 'Masquer' : 'Afficher'}
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  {/* Animated bottom focus underline */}
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ease-out pointer-events-none bg-gradient-to-r from-[#0066FF] via-[#2563EB] to-[#38BDF8] opacity-0 scale-x-95 group-focus-within:opacity-100 group-focus-within:scale-x-100 shadow-[0_1px_8px_rgba(0,102,255,0.45)]" />
                </div>
              </div>

              {/* Confirmer le mot de passe */}
              <div className="space-y-1 group">
                <label
                  htmlFor="confirm-pass"
                  className="sr-only"
                >
                  Confirmer le mot de passe
                </label>
                <div className="relative flex items-center">
                  <Lock
                    className="w-4 h-4 shrink-0 mr-2.5 text-[#0EA5E9] group-focus-within:text-[#0284C7] transition-colors duration-300"
                  />
                  <input
                    id="confirm-pass"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setPasswordError(null);
                    }}
                    placeholder="Confirmer le mot de passe"
                    required
                    className="w-full py-2.5 pr-8 bg-transparent border-0 border-b-2 border-slate-200 text-xs sm:text-sm text-[#0f172a] placeholder:text-xs placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-transparent transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#0EA5E9] hover:text-[#0284C7] transition-colors cursor-pointer"
                    title={showConfirmPassword ? 'Masquer' : 'Afficher'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  {/* Animated bottom focus underline */}
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ease-out pointer-events-none bg-gradient-to-r from-[#0066FF] via-[#2563EB] to-[#38BDF8] opacity-0 scale-x-95 group-focus-within:opacity-100 group-focus-within:scale-x-100 shadow-[0_1px_8px_rgba(0,102,255,0.45)]" />
                </div>
              </div>

              {/* Password security criteria checklist */}
              <div className="p-3 bg-slate-50 rounded-none border border-slate-200 text-[11px] space-y-1.5 text-slate-600">
                <p className="font-semibold text-slate-700 mb-1">
                  Exigences de sécurité :
                </p>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-3.5 h-3.5 rounded-none flex items-center justify-center text-[9px] ${
                      hasMinLength
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {hasMinLength ? '✓' : '•'}
                  </span>
                  <span className={hasMinLength ? 'text-emerald-700 font-medium' : ''}>
                    Au moins 6 caractères
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-3.5 h-3.5 rounded-none flex items-center justify-center text-[9px] ${
                      hasLetterAndNumber
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {hasLetterAndNumber ? '✓' : '•'}
                  </span>
                  <span
                    className={
                      hasLetterAndNumber ? 'text-emerald-700 font-medium' : ''
                    }
                  >
                    Contient au moins une lettre et un chiffre
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-3.5 h-3.5 rounded-none flex items-center justify-center text-[9px] ${
                      passwordsMatch
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {passwordsMatch ? '✓' : '•'}
                  </span>
                  <span
                    className={passwordsMatch ? 'text-emerald-700 font-medium' : ''}
                  >
                    Mots de passe identiques
                  </span>
                </div>
              </div>

              {/* Submit Button [ Modifier ] */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!isPasswordValid || isUpdatingPassword}
                  className="w-full py-3 bg-gradient-to-r from-[#0066FF] via-[#0052CC] to-[#2563EB] hover:from-[#0052CC] hover:to-[#1D4ED8] active:scale-[0.98] disabled:opacity-50 text-white text-xs sm:text-sm font-bold tracking-wider uppercase rounded-none transition-all shadow-[0_8px_20px_-4px_rgba(0,102,255,0.45)] hover:shadow-[0_12px_24px_-3px_rgba(0,102,255,0.55)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isUpdatingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Modification en cours...</span>
                    </>
                  ) : (
                    <span>Modifier le mot de passe</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* CONFIRMATION FINALE : SUCCÈS & REDIRECTION */}
        {/* =================================================================== */}
        {currentStep === 'SUCCESS' && (
          <motion.div
            key="step-success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-6 text-center space-y-5"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-b from-emerald-50 to-emerald-100/80 border-2 border-emerald-400 ring-4 ring-emerald-100/70 flex items-center justify-center text-emerald-600 shadow-[0_10px_25px_rgba(16,185,129,0.25)] select-none">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">
                Mot de passe modifié avec succès !
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
                Votre mot de passe a été mis à jour avec succès. Vous pouvez maintenant vous connecter à votre compte.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onSuccessRedirect(email)}
                className="w-full py-3 bg-[#0F172A] hover:bg-black text-white text-xs font-semibold rounded-none transition-all shadow-sm cursor-pointer"
              >
                Se connecter maintenant
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

