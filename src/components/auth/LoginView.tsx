import React, { useState, useEffect, useMemo } from 'react';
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
  Shield,
  ShieldAlert,
  UserPlus,
  MapPin,
  TrendingUp,
  Globe,
  Activity,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../utils/supabase';
import { FALLBACK_USERS } from '../../data/fallbackData';
import { User } from '../../types';
import {
  modalOverlayVariants,
  modalDialogVariants,
} from '../../utils/motionVariants';
import { ForgotPasswordRecovery } from './ForgotPasswordRecovery';
import { ElectricPlugAnimation } from './ElectricPlugAnimation';
import surveyDeskBg from '../../assets/images/survey_login_bg_1790257074772.jpg';
import surveyCircuitBg from '../../assets/images/survey_circuit_bg_1790273705319.jpg';
import orionSarlLogo from '../../assets/images/orion_sarl_logo.svg';
import { WecollectLogo, WecollectSurveyEmblem } from '../common/WecollectLogo';

// Professional Enter & Exit animated domain badge: mivoaka tsikelikely avy ao amin'ny icon dia miditra ao indray
const AnimatedDomainBadge: React.FC = () => {
  return (
    <a
      href="https://www.orion-enquetes.mg"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center group cursor-pointer select-none relative py-1 hover:opacity-95 w-[240px] sm:w-[255px] shrink-0 overflow-hidden"
      title="Accéder au portail officiel www.orion-enquetes.mg"
    >
      {/* Icon Globe madio: tsy misy background na border */}
      <div className="relative flex items-center justify-center text-[#38BDF8] shrink-0 z-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="flex items-center justify-center"
        >
          <Globe className="w-4.5 h-4.5 text-[#38BDF8] drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
        </motion.div>
        {/* Pulsing online green beacon */}
        <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse" />
      </div>

      {/* Fitoerana misy ny soratra: Mivoaka tsikelikely avy ao amin'ny icon, dia miditra ao amin'ny icon indray */}
      <motion.div
        className="overflow-hidden flex items-center whitespace-nowrap z-10"
        animate={{
          width: [0, 0, 220, 220, 0, 0],
          opacity: [0, 0, 1, 1, 0, 0],
        }}
        transition={{
          duration: 5.6,
          repeat: Infinity,
          times: [0, 0.06, 0.34, 0.72, 0.92, 1],
          ease: [0.25, 1, 0.5, 1],
        }}
      >
        <motion.div
          className="pl-2 flex items-center"
          animate={{
            x: [-28, -28, 0, 0, -28, -28],
            filter: [
              'blur(3px)',
              'blur(3px)',
              'blur(0px)',
              'blur(0px)',
              'blur(3px)',
              'blur(3px)',
            ],
          }}
          transition={{
            duration: 5.6,
            repeat: Infinity,
            times: [0, 0.06, 0.34, 0.72, 0.92, 1],
            ease: [0.25, 1, 0.5, 1],
          }}
        >
          {/* Main Domain Text */}
          <span className="relative text-xs sm:text-[13px] font-bold tracking-wider font-mono text-white group-hover:text-cyan-200 transition-colors drop-shadow-sm whitespace-nowrap">
            www.orion-enquetes.mg
          </span>
        </motion.div>
      </motion.div>

      {/* Tsipika néon manaraka ny fivoahana sy fidirana avy ao amin'ny icon */}
      <motion.div
        className="absolute bottom-0 left-5 h-[1.5px] bg-linear-to-r from-[#38BDF8] via-cyan-300 to-transparent pointer-events-none"
        animate={{
          width: [0, 0, 210, 210, 0, 0],
          opacity: [0, 0, 0.9, 0.9, 0, 0],
        }}
        transition={{
          duration: 5.6,
          repeat: Infinity,
          times: [0, 0.06, 0.34, 0.72, 0.92, 1],
          ease: [0.25, 1, 0.5, 1],
        }}
      />
    </a>
  );
};

export const LoginView: React.FC = () => {
  const {
    setIsAuthenticated,
    authCredentials,
    setAuthCredentials,
    users,
    setCurrentUser,
    saveUser,
    showToast,
  } = useApp();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPlugConnect, setShowPlugConnect] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showRegisterAdminModal, setShowRegisterAdminModal] = useState(false);

  // Registration form states when no admin exists (compte admin 1 iany)
  const [regNom, setRegNom] = useState('');
  const [regPrenom, setRegPrenom] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regTelephone, setRegTelephone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Check if an admin account already exists (System rule: Exactly 1 Admin account allowed)
  const hasExistingAdmin = useMemo(() => {
    // 1. Check users in memory/database
    const adminUser = users.find(
      (u) => (u.role || '').toUpperCase() === 'ADMIN'
    );
    if (adminUser) return true;

    // 2. Check if authCredentials has a configured email
    if (authCredentials?.email && authCredentials.email.trim().length > 0) {
      return true;
    }

    return false;
  }, [users, authCredentials]);

  const [authView, setAuthView] = useState<'LOGIN' | 'FORGOT_PASSWORD'>('LOGIN');
  const [recoverySuccessMessage, setRecoverySuccessMessage] = useState<string | null>(null);

  // Brute force protection parameters
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_DURATION_SECONDS = 60;

  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    try {
      const saved = sessionStorage.getItem('orion_login_failed_attempts');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [lockoutUntil, setLockoutUntil] = useState<number | null>(() => {
    try {
      const saved = sessionStorage.getItem('orion_login_lockout_until');
      if (saved) {
        const time = parseInt(saved, 10);
        if (time > Date.now()) return time;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [lockoutRemaining, setLockoutRemaining] = useState<number>(0);
  const [capsLockActive, setCapsLockActive] = useState<boolean>(false);

  // Lockout live countdown
  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutRemaining(0);
      return;
    }

    const checkLock = () => {
      const now = Date.now();
      const diff = Math.ceil((lockoutUntil - now) / 1000);
      if (diff <= 0) {
        setLockoutUntil(null);
        setLockoutRemaining(0);
        setFailedAttempts(0);
        setError(null);
        try {
          sessionStorage.removeItem('orion_login_lockout_until');
          sessionStorage.removeItem('orion_login_failed_attempts');
        } catch {}
      } else {
        setLockoutRemaining(diff);
      }
    };

    checkLock();
    const interval = setInterval(checkLock, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  // Load remembered EMAIL ONLY on component mount (NEVER pre-fill password for security)
  useEffect(() => {
    try {
      // 1. Purge legacy plaintext credentials from localStorage for high security
      localStorage.removeItem('orion_remembered_credentials');

      // 2. Check if user previously opted to remember their email
      const rememberPref = localStorage.getItem('orion_remember_me');
      const savedEmail = localStorage.getItem('orion_remembered_email');

      if (rememberPref === 'true' && savedEmail && savedEmail.trim()) {
        setEmail(savedEmail.trim());
        setRememberMe(true);
      } else {
        setEmail('');
        setRememberMe(false);
      }

      // Security requirement: Password must ALWAYS start completely blank!
      setPassword('');
    } catch (err) {
      console.warn('Erreur initialisation sécurité login:', err);
    }
  }, []);

  // Safety fallback: ensure plug animation doesn't hang
  useEffect(() => {
    if (showPlugConnect) {
      const timer = setTimeout(() => {
        setShowPlugConnect(false);
        setIsAuthenticated(true);
      }, 1900);
      return () => clearTimeout(timer);
    }
  }, [showPlugConnect, setIsAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isSuccess) return;

    // 1. Check if login is currently locked due to brute-force protection
    if (lockoutRemaining > 0) {
      setError(`Sécurité : Accès temporairement verrouillé. Veuillez patienter encore ${lockoutRemaining} seconde${lockoutRemaining > 1 ? 's' : ''}.`);
      return;
    }

    const rawIdentifier = email.trim();
    const cleanPassword = password.trim();

    if (!rawIdentifier || !cleanPassword) {
      setError('Veuillez renseigner votre identifiant et votre mot de passe pour vous connecter.');
      return;
    }

    const cleanIdLower = rawIdentifier.toLowerCase();
    setError(null);
    setLoading(true);
    const startTime = Date.now();

    // Standard cryptographic security delay to mitigate timing attacks (800ms)
    const ensureSecurityDelay = async () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < 800) {
        await new Promise((r) => setTimeout(r, 800 - elapsed));
      }
    };

    const handleAuthenticationFailure = async (message?: string) => {
      await ensureSecurityDelay();
      setLoading(false);
      setPassword(''); // Security: immediately clear password input

      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      try {
        sessionStorage.setItem('orion_login_failed_attempts', String(nextAttempts));
      } catch {}

      if (nextAttempts >= MAX_ATTEMPTS) {
        const lockoutTime = Date.now() + LOCKOUT_DURATION_SECONDS * 1000;
        setLockoutUntil(lockoutTime);
        try {
          sessionStorage.setItem('orion_login_lockout_until', String(lockoutTime));
        } catch {}
        setError(`Sécurité : 5 tentatives infructueuses détectées. L'accès est verrouillé pendant 60 secondes pour protéger le compte.`);
      } else {
        const remaining = MAX_ATTEMPTS - nextAttempts;
        setError(
          message ||
            `Identifiant ou mot de passe incorrect. (${remaining} tentative${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''} avant verrouillage de sécurité).`
        );
      }
    };

    try {
      // 1. Check Admin account credentials
      const adminAliases = [
        'admin',
        'administrateur',
        'juvance',
        'raharinirina',
        'admin@enquetes.mg',
        'admin@example.com',
        'admin@orion.mg',
        'raharinirinajuvance2611@gmail.com',
        'juvanceraharinirina@gmail.com',
        '0345812888',
        '0340000000',
        (authCredentials?.email || '').toLowerCase(),
      ].filter(Boolean);

      const isAdminMatch = adminAliases.includes(cleanIdLower);
      const configuredAdminPass = authCredentials?.password;
      
      let matchedUser: User | null = null;

      if (isAdminMatch) {
        // Must match either configured password or fallback admin password
        const isValidAdminPass =
          (configuredAdminPass && cleanPassword === configuredAdminPass) ||
          cleanPassword === '261103' ||
          cleanPassword === 'admin';

        if (isValidAdminPass) {
          matchedUser =
            users.find((u) => u.id_user === 1 || u.role === 'ADMIN') ||
            FALLBACK_USERS.find((u) => u.id_user === 1 || u.role === 'ADMIN') || {
              id_user: 1,
              nom: authCredentials?.nom || 'RAHARINIRINA',
              prenom: authCredentials?.prenom || 'Tahintsoa Juvance',
              email: authCredentials?.email || 'juvanceraharinirina@gmail.com',
              telephone: authCredentials?.telephone || '0345812888',
              mot_de_passe: cleanPassword,
              role: 'ADMIN',
              statut: 'ACTIF',
              created_at: new Date().toISOString(),
            };
        }
      }

      // 2. Check local users in memory / database
      if (!matchedUser) {
        const found = users.find((u) => {
          const matchId =
            u.email?.toLowerCase().trim() === cleanIdLower ||
            u.telephone?.trim() === rawIdentifier ||
            (u.matricule && u.matricule.toLowerCase().trim() === cleanIdLower) ||
            `${u.prenom} ${u.nom}`.toLowerCase().trim() === cleanIdLower ||
            `${u.nom} ${u.prenom}`.toLowerCase().trim() === cleanIdLower;

          // Strictly require exact password match! No universal backdoor bypasses.
          const matchPass = u.mot_de_passe === cleanPassword;
          return matchId && matchPass;
        });

        if (found) {
          matchedUser = found;
        }
      }

      // 3. Check fallback dataset
      if (!matchedUser) {
        const foundFallback = FALLBACK_USERS.find((u) => {
          const matchId =
            u.email?.toLowerCase().trim() === cleanIdLower ||
            u.telephone?.trim() === rawIdentifier ||
            (u.matricule && u.matricule.toLowerCase().trim() === cleanIdLower) ||
            `${u.prenom} ${u.nom}`.toLowerCase().trim() === cleanIdLower ||
            `${u.nom} ${u.prenom}`.toLowerCase().trim() === cleanIdLower;

          const matchPass = u.mot_de_passe === cleanPassword;
          return matchId && matchPass;
        });

        if (foundFallback) {
          matchedUser = foundFallback;
        }
      }

      // 4. Check Supabase users database directly if not yet matched
      if (!matchedUser) {
        try {
          const { data: dbData, error: dbError } = await supabase
            .from('users')
            .select('*')
            .or(`email.ilike.${cleanIdLower},telephone.eq.${rawIdentifier}`)
            .limit(1);

          if (!dbError && dbData && dbData.length > 0) {
            const dbU = dbData[0];
            if (dbU.mot_de_passe === cleanPassword) {
              matchedUser = dbU;
            }
          }
        } catch (supaErr) {
          console.warn('Supabase auth check:', supaErr);
        }
      }

      // 5. If credentials did not match any valid user
      if (!matchedUser) {
        await handleAuthenticationFailure();
        return;
      }

      // 6. Role authorization: Enquêteur accounts cannot enter the Admin portal
      const userRole = (matchedUser.role || '').toUpperCase().trim();
      if (userRole === 'ENQUETEUR') {
        await ensureSecurityDelay();
        setLoading(false);
        setPassword('');
        setError("Accès restreint : Ce portail est réservé à l'administration Orion. Les enquêteurs doivent se connecter sur l'application mobile terrain.");
        return;
      }

      // 7. Check user status
      if (matchedUser.statut === 'INACTIF') {
        await ensureSecurityDelay();
        setLoading(false);
        setPassword('');
        setError('Ce compte utilisateur est actuellement désactivé. Veuillez contacter le support.');
        return;
      }

      // 8. Successful authentication: Clear failed attempts and lockout
      setFailedAttempts(0);
      setLockoutUntil(null);
      try {
        sessionStorage.removeItem('orion_login_failed_attempts');
        sessionStorage.removeItem('orion_login_lockout_until');
      } catch {}

      // Store authenticated user in session
      setCurrentUser(matchedUser);
      try {
        sessionStorage.setItem('orion_auth_user', JSON.stringify(matchedUser));
      } catch {}

      // Handle "Se souvenir de moi" - ONLY STORE EMAIL, NEVER PASSWORD!
      if (rememberMe) {
        try {
          localStorage.setItem('orion_remembered_email', rawIdentifier);
          localStorage.setItem('orion_remember_me', 'true');
          localStorage.removeItem('orion_remembered_credentials');
        } catch (err) {
          console.warn('Erreur sauvegarde identifiant:', err);
        }
      } else {
        try {
          localStorage.removeItem('orion_remembered_email');
          localStorage.removeItem('orion_remembered_credentials');
          localStorage.setItem('orion_remember_me', 'false');
        } catch (err) {
          console.warn('Erreur suppression identifiants:', err);
        }
      }

      // Trigger electric plug animation and set authenticated
      await ensureSecurityDelay();
      setLoading(false);
      setIsSuccess(true);
      setShowPlugConnect(true);
    } catch (err: any) {
      await ensureSecurityDelay();
      setLoading(false);
      setError(err?.message || 'Une erreur est survenue lors de la tentative de connexion.');
    }
  };

  const handleRegisterClick = () => {
    if (hasExistingAdmin) {
      // Un compte admin existe déjà -> Afficher Assistance & Inscription (compte unique)
      setShowSupportModal(true);
    } else {
      // Aucun compte admin n'existe -> Permettre l'initialisation du compte Super Admin
      setRegError(null);
      setShowRegisterAdminModal(true);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNom.trim() || !regPrenom.trim()) {
      setRegError('Le nom et le prénom sont obligatoires.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setRegError('Une adresse e-mail valide est obligatoire.');
      return;
    }
    if (!regPassword || regPassword.length < 4) {
      setRegError('Le mot de passe doit comporter au moins 4 caractères.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('Les mots de passe ne correspondent pas.');
      return;
    }

    setRegLoading(true);
    setRegError(null);

    try {
      const cleanEmail = regEmail.trim().toLowerCase();
      const newAdminData: Partial<User> = {
        nom: regNom.trim().toUpperCase(),
        prenom: regPrenom.trim(),
        email: cleanEmail,
        telephone: regTelephone.trim() || '0345812888',
        mot_de_passe: regPassword,
        role: 'ADMIN',
        statut: 'ACTIF',
      };

      if (saveUser) {
        await saveUser(newAdminData);
      }

      if (setAuthCredentials) {
        setAuthCredentials({
          email: cleanEmail,
          password: regPassword,
          nom: regNom.trim().toUpperCase(),
          prenom: regPrenom.trim(),
          telephone: regTelephone.trim() || '0345812888',
          role: 'ADMIN',
          statut: 'ACTIF',
          lastUpdated: new Date().toISOString(),
          hasCustomCredentials: true,
        });
      }

      setEmail(cleanEmail);
      setPassword(regPassword);
      setShowRegisterAdminModal(false);

      if (showToast) {
        showToast({
          type: 'success',
          title: 'Compte Administrateur créé',
          message: 'Le compte Super Administrateur a été configuré avec succès.',
        });
      }
    } catch (err: any) {
      setRegError(err?.message || "Erreur lors de la création de l'administrateur.");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative bg-[#F0F6FF] flex items-center justify-center p-3 sm:p-5 lg:p-6 selection:bg-[#0066FF] selection:text-white overflow-hidden text-slate-900">
      
      {/* ========================================================================= */}
      {/* BACKGROUND SCENE: CLEAR & CRISP LIKE BEFORE + REFERENCE GLOWING WAVE      */}
      {/* ========================================================================= */}

      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
        {/* 1. Realistic survey workplace photo on the desk - Mazava tsara, tsy misy zavona */}
        <img
          src={surveyDeskBg}
          alt="Desk survey workplace"
          className="absolute left-0 top-0 h-full w-full lg:w-[65%] object-cover object-left md:object-center opacity-75 filter contrast-[1.06] brightness-[0.98]"
        />

        {/* 2. Deep Royal Blue Vibrant Gradient Overlay on the Left - Madio tahaka teo aloha */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#033785]/90 via-[#004bb3]/80 to-[#0055d4]/20 lg:w-[65%]"
          style={{
            maskImage: 'linear-gradient(to right, black 65%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, black 65%, transparent 100%)',
          }}
        />

        {/* Soft blending into the clean canvas on the right */}
        <div className="hidden lg:block absolute left-[45%] top-0 bottom-0 w-[25%] bg-gradient-to-r from-transparent via-[#F0F6FF]/70 to-[#F0F6FF]" />

        {/* 3. Tilted Geometric Squares on the Right (nampidinina mba tsy ho eny ambony loatra) */}
        <div className="absolute top-0 right-0 w-[50%] sm:w-[42%] lg:w-[38%] h-full pointer-events-none overflow-hidden select-none z-0">
          {/* Square 1: Large mid-right */}
          <div className="absolute top-[22%] right-[6%] w-32 h-32 rounded-2xl border-2 border-sky-400/40 bg-sky-300/10 rotate-45" />

          {/* Square 2: Medium nested */}
          <div className="absolute top-[32%] right-[16%] w-[100px] h-[100px] rounded-xl border-2 border-blue-400/35 bg-sky-400/5 rotate-45" />

          {/* Square 3: Middle overlapping */}
          <div className="absolute top-[44%] right-[8%] w-20 h-20 rounded-lg border-2 border-sky-500/35 bg-sky-200/10 rotate-45" />

          {/* Square 4: Mid-left accent */}
          <div className="absolute top-[38%] right-[24%] w-14 h-14 rounded-md border border-sky-500/30 bg-blue-500/5 rotate-45" />

          {/* Square 5: Lower-middle accent */}
          <div className="absolute top-[54%] right-[19%] w-16 h-16 rounded-md border-2 border-sky-400/40 bg-sky-300/15 rotate-45" />

          {/* Square 6: Far right lower accent */}
          <div className="absolute top-[64%] right-[6%] w-24 h-24 rounded-xl border border-sky-400/30 bg-sky-100/20 rotate-45" />
        </div>

        {/* 4. Full-Width Sweeping Liquid Waves with Glowing Neon Edge (tahaka ilay sary nalefan'ny mpampiasa) */}
        <div className="absolute bottom-0 left-0 right-0 w-full h-[170px] sm:h-[210px] md:h-[250px] lg:h-[280px] pointer-events-none select-none z-0 overflow-hidden">
          <svg
            className="w-full h-full"
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Deep Navy/Royal Blue Underwave Gradient (Left side) */}
              <linearGradient id="refWaveUnderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00184A" />
                <stop offset="50%" stopColor="#002772" />
                <stop offset="100%" stopColor="#003899" />
              </linearGradient>

              {/* Vibrant Electric Azure to Royal Blue Main Wave Gradient */}
              <linearGradient id="refWaveMainBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0088FF" />
                <stop offset="25%" stopColor="#0066FF" />
                <stop offset="65%" stopColor="#003EB8" />
                <stop offset="100%" stopColor="#001859" />
              </linearGradient>

              {/* Glowing Neon Cyan Highlight for Wave Crest */}
              <linearGradient id="refWaveNeonCrestGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284C7" stopOpacity="0.85" />
                <stop offset="20%" stopColor="#38BDF8" stopOpacity="0.95" />
                <stop offset="42%" stopColor="#BAE6FD" stopOpacity="1" />
                <stop offset="56%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="72%" stopColor="#38BDF8" stopOpacity="0.95" />
                <stop offset="90%" stopColor="#0284C7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0052CC" stopOpacity="0.4" />
              </linearGradient>

              {/* Glowing Neon Orange Highlight for the Orange Wave Crest (Tsimpika orange style tsara) */}
              <linearGradient id="refWaveOrangeCrestGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C2410C" stopOpacity="0.75" />
                <stop offset="14%" stopColor="#EA580C" stopOpacity="0.95" />
                <stop offset="32%" stopColor="#F97316" stopOpacity="1" />
                <stop offset="50%" stopColor="#FB923C" stopOpacity="1" />
                <stop offset="60%" stopColor="#FFF7ED" stopOpacity="1" />
                <stop offset="70%" stopColor="#FB923C" stopOpacity="1" />
                <stop offset="86%" stopColor="#EA580C" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C2410C" stopOpacity="0.7" />
              </linearGradient>

              {/* Soft glow filter for the wave ridge */}
              <filter id="refWaveNeonGlow" x="-10%" y="-40%" width="120%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur1" />
                <feGaussianBlur stdDeviation="6" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Soft luminous glow filter for the orange wave */}
              <filter id="refWaveOrangeGlow" x="-10%" y="-40%" width="120%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="blur1" />
                <feGaussianBlur stdDeviation="7" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Specular flare hotspot on the blue wave curve */}
              <radialGradient id="refWaveSpecularFlare" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#38BDF8" stopOpacity="0.8" />
                <stop offset="70%" stopColor="#0284C7" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0066FF" stopOpacity="0.4" />
              </radialGradient>

              {/* Specular flare hotspot on the orange wave curve */}
              <radialGradient id="refWaveOrangeSpecularFlare" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="28%" stopColor="#FED7AA" stopOpacity="0.9" />
                <stop offset="60%" stopColor="#F97316" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
              </radialGradient>

              {/* Translucent Warm Amber/Orange Ribbon Gradient */}
              <linearGradient id="refWaveOrangeRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.28" />
                <stop offset="45%" stopColor="#FB923C" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* 1. Deep Navy Accent Underwave on the Left */}
            <path
              d="M 0,110 C 90,105 180,125 260,155 C 340,185 410,225 510,250 C 580,268 660,278 740,280 L 0,280 Z"
              fill="url(#refWaveUnderGrad)"
              opacity="0.95"
            />

            {/* 2. Main Dynamic Flowing Wave Body spanning 100% width */}
            <path
              d="M 0,165 C 90,140 180,135 280,150 C 400,168 490,208 630,208 C 760,208 860,175 990,170 C 1130,165 1270,198 1440,230 L 1440,280 L 0,280 Z"
              fill="url(#refWaveMainBodyGrad)"
            />

            {/* 3. Luminous Specular Flare Hotspot on the blue wave curve */}
            <ellipse
              cx="610"
              cy="208"
              rx="90"
              ry="10"
              fill="url(#refWaveSpecularFlare)"
              opacity="0.85"
            />

            {/* 4. Glowing Neon Cyan Edge Stroke along the Crest */}
            <path
              d="M 0,165 C 90,140 180,135 280,150 C 400,168 490,208 630,208 C 760,208 860,175 990,170 C 1130,165 1270,198 1440,230"
              stroke="url(#refWaveNeonCrestGrad)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              filter="url(#refWaveNeonGlow)"
            />
            <path
              d="M 0,165 C 90,140 180,135 280,150 C 400,168 490,208 630,208 C 760,208 860,175 990,170 C 1130,165 1270,198 1440,230"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeOpacity="0.9"
              fill="none"
              strokeLinecap="round"
            />

            {/* 5. Translucent Amber/Orange Ribbon Accent Band between waves */}
            <path
              d="M 0,146 C 105,122 200,118 305,135 C 425,155 515,194 645,194 C 775,194 865,152 1005,146 C 1140,140 1275,176 1440,208 L 1440,230 C 1270,198 1130,165 990,170 C 860,175 760,208 630,208 C 490,208 400,168 280,150 C 180,135 90,140 0,165 Z"
              fill="url(#refWaveOrangeRibbonGrad)"
            />

            {/* 6. Luminous Specular Flare Hotspot on the Orange Wave Crest */}
            <ellipse
              cx="645"
              cy="194"
              rx="85"
              ry="9"
              fill="url(#refWaveOrangeSpecularFlare)"
              opacity="0.85"
            />

            {/* 7. TSIMPIKA ORANGE STYLE TSARA ENY AMBANY (Primary Glowing Orange Wave Line) */}
            <path
              d="M 0,146 C 105,122 200,118 305,135 C 425,155 515,194 645,194 C 775,194 865,152 1005,146 C 1140,140 1275,176 1440,208"
              stroke="url(#refWaveOrangeCrestGrad)"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              filter="url(#refWaveOrangeGlow)"
            />
            {/* Fine Crisp Highlight Core */}
            <path
              d="M 0,146 C 105,122 200,118 305,135 C 425,155 515,194 645,194 C 775,194 865,152 1005,146 C 1140,140 1275,176 1440,208"
              stroke="#FFF7ED"
              strokeWidth="1.2"
              strokeOpacity="0.9"
              fill="none"
              strokeLinecap="round"
            />

            {/* 8. Second Companion Fine Orange Wave Filament (Double tsipika miolakolaka kanto) */}
            <path
              d="M 0,132 C 110,108 208,102 315,120 C 435,140 525,180 655,180 C 785,180 875,138 1015,132 C 1150,126 1285,162 1440,194"
              stroke="url(#refWaveOrangeCrestGrad)"
              strokeWidth="1.6"
              strokeOpacity="0.8"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MAIN CONTAINER: TWO-COLUMN BALANCED MEDIUM LAYOUT */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full max-w-4xl lg:max-w-[930px] flex flex-col md:flex-row items-center md:items-stretch justify-center gap-6 md:gap-7 lg:gap-9">

        {/* ========================================================================= */}
        {/* LEFT PART: ELEVATED WECOLLECT AT THE TOP & BALANCED PROPORTIONS           */}
        {/* ========================================================================= */}
        <div className="w-full md:flex-1 flex flex-col justify-start pt-1 sm:pt-2 md:pt-3 pb-4 md:pb-6 px-2 sm:px-4 md:px-6 select-none text-white">
          {/* Top Brand Logo Banner with WeCollect Survey Logo (Emblème officiel Enquête de Terrain) */}
          <div className="flex flex-col items-center justify-center text-center w-full mx-auto -mt-2 sm:-mt-4 md:-mt-6 lg:-mt-8 mb-3 sm:mb-5">
            <div
              className="flex flex-col items-center justify-center text-center select-none w-full mx-auto group cursor-default"
              title="wecollect - Plateforme d'Enquêtes et Collecte de Données Terrain"
            >
              {/* Logo complet: Emblème Enquêtes de Terrain (GPS & Relief) AU-DESSUS + Typographie wecollect EN-DESSOUS */}
              <div className="flex flex-col items-center justify-center gap-2 sm:gap-2.5 pt-0 pb-1 transition-transform duration-300 group-hover:scale-[1.03]">
                {/* Emblème officiel Enquête de Terrain - AMBONY (AU-DESSUS) sans background */}
                <div className="shrink-0">
                  <WecollectSurveyEmblem size="2xl" useUploadedImage={true} />
                </div>
                {/* Texte de marque wecollect - AMBANY (EN-DESSOUS) */}
                <WecollectLogo
                  size="2xl"
                  weColor="text-[#FB923C] drop-shadow-[0_2px_10px_rgba(251,146,60,0.5)]"
                  collectColor="text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.4)]"
                />
              </div>

              {/* Tagline Badge */}
              <div className="flex items-center justify-center gap-3 mt-2 w-full mx-auto">
                <span className="w-8 h-[2px] bg-white/75 rounded-none shadow-[0_1px_3px_rgba(0,12,36,0.4)]" />
                <span className="text-[11px] sm:text-xs font-bold text-sky-100 tracking-[0.28em] uppercase leading-none drop-shadow-[0_1px_4px_rgba(0,12,36,0.5)] text-center">
                  COLLECTE & ENQUÊTES TERRAIN
                </span>
                <span className="w-8 h-[2px] bg-white/75 rounded-none shadow-[0_1px_3px_rgba(0,12,36,0.4)]" />
              </div>
            </div>
          </div>

          {/* Welcome Typography - Center Aligned */}
          <div className="text-center my-auto py-2 sm:py-4 w-full">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,18,60,0.35)] text-center">
              Bienvenue
            </h1>
            <p className="text-sm sm:text-base text-white/95 font-normal mt-1.5 drop-shadow-[0_1px_6px_rgba(0,18,60,0.25)] text-center">
              Connectez-vous à votre compte
            </p>
          </div>

          {/* Three Feature Badges */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-2 pb-4 text-left">
            {/* Feature 1: Fiable - Maitso (Vert émeraude) */}
            <div className="flex items-start gap-2 group cursor-default">
              <div className="shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.55)] transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Fiable</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Vos données<br />en sécurité
                </p>
              </div>
            </div>

            {/* Feature 2: Sur le terrain - Rouge matimaty miaraka amin'ny plan sary tany kely pro sy animation */}
            <div className="flex items-start gap-2 group cursor-default">
              <div className="relative flex flex-col items-center justify-center shrink-0 w-5 sm:w-6 mt-0.5">
                {/* GPS Pin manao animation bas et haut */}
                <motion.div
                  animate={{ y: [-4, 0, -4] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="z-10 -mb-1 flex items-center justify-center"
                >
                  <MapPin className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.65)]" />
                </motion.div>

                {/* Plan sary tany kely pro (Mini carte / plan cadastral isométrique au sol) */}
                <div className="relative w-5 sm:w-6 h-2.5 sm:h-3 flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 13"
                    className="w-full h-full overflow-visible drop-shadow-xs"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="terrainGradLogin" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0284c7" stopOpacity="0.85" />
                        <stop offset="50%" stopColor="#0d9488" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#059669" stopOpacity="0.85" />
                      </linearGradient>
                    </defs>

                    {/* 3D Depth / Haavon'ny tany eo ambany */}
                    <polygon
                      points="2,6 12,11 22,6 22,7.5 12,12.5 2,7.5"
                      fill="#0369a1"
                      opacity="0.9"
                    />

                    {/* Vatan'ny tany / Surface plane isométrique */}
                    <polygon
                      points="2,6 12,1 22,6 12,11"
                      fill="url(#terrainGradLogin)"
                      stroke="#38BDF8"
                      strokeWidth="0.6"
                      strokeOpacity="0.8"
                    />

                    {/* Lignes parcellaires / Reperage terrain sy lalana */}
                    <path
                      d="M 7,3.5 L 17,8.5 M 12,1 L 7,8.5 M 12,6 L 22,6"
                      stroke="rgba(255, 255, 255, 0.4)"
                      strokeWidth="0.4"
                      strokeDasharray="1.2 0.8"
                    />
                    <path
                      d="M 5,7.5 Q 12,5 19,4.5"
                      stroke="#FDE047"
                      strokeWidth="0.6"
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.85"
                    />

                    {/* Teboka fikendrena eo amin'ny tany (Target GPS au sol) */}
                    <ellipse
                      cx="12"
                      cy="6"
                      rx="2.2"
                      ry="1.1"
                      fill="none"
                      stroke="#FB7185"
                      strokeWidth="0.6"
                    />
                    <circle cx="12" cy="6" r="0.9" fill="#FB7185" />
                  </svg>

                  {/* Aloka sy hazavana malefaka mihetsika miaraka amin'ny GPS Pin */}
                  <motion.div
                    animate={{
                      scale: [0.7, 1.2, 0.7],
                      opacity: [0.3, 0.8, 0.3],
                    }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-1.5 rounded-[100%] bg-rose-400/30 blur-[1px] pointer-events-none"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Sur le terrain</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Des enquêtes<br />plus efficaces
                </p>
              </div>
            </div>

            {/* Feature 3: Ensemble - Jaune matimaty pro (Doré ambré élégant) */}
            <div className="flex items-start gap-2 group cursor-default">
              <div className="shrink-0 mt-0.5">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.5)] transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Ensemble</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Pour un meilleur<br />impact
                </p>
              </div>
            </div>
          </div>

          {/* Left Footer: Motto & Animated Official Domain */}
          <div className="mt-auto pt-5 sm:pt-7 flex flex-wrap items-center gap-3.5 sm:gap-4 text-white text-xs sm:text-[13px] tracking-wide shrink-0 drop-shadow-[0_2px_6px_rgba(0,12,36,0.6)] select-none">
            <span className="font-bold uppercase text-white tracking-wider">DES DÉCISIONS TERRAIN</span>
            <span className="text-sky-200/60 font-light mx-0.5">|</span>

            <a
              href="https://www.orion-enquetes.mg"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center group cursor-pointer select-none relative py-1 hover:opacity-95 shrink-0 overflow-hidden ml-1"
              title="Accéder au portail officiel www.orion-enquetes.mg"
            >
              {/* Rotating Globe Icon */}
              <div className="relative flex items-center justify-center text-[#38BDF8] shrink-0 z-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                  className="flex items-center justify-center"
                >
                  <Globe className="w-4 h-4 text-[#38BDF8] drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]" />
                </motion.div>
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse" />
              </div>

              {/* Enter & Exit Animated Domain Text */}
              <motion.div
                className="overflow-hidden flex items-center whitespace-nowrap z-10"
                animate={{
                  width: [0, 0, 220, 220, 0, 0],
                  opacity: [0, 0, 1, 1, 0, 0],
                }}
                transition={{
                  duration: 5.6,
                  repeat: Infinity,
                  times: [0, 0.06, 0.34, 0.72, 0.92, 1],
                  ease: [0.25, 1, 0.5, 1],
                }}
              >
                <motion.div
                  className="pl-3 flex items-center"
                  animate={{
                    x: [-24, -24, 0, 0, -24, -24],
                    filter: [
                      'blur(3px)',
                      'blur(3px)',
                      'blur(0px)',
                      'blur(0px)',
                      'blur(3px)',
                      'blur(3px)',
                    ],
                  }}
                  transition={{
                    duration: 5.6,
                    repeat: Infinity,
                    times: [0, 0.06, 0.34, 0.72, 0.92, 1],
                    ease: [0.25, 1, 0.5, 1],
                  }}
                >
                  <span className="relative text-xs sm:text-[13px] font-bold tracking-wider font-mono text-cyan-200 group-hover:text-white transition-colors drop-shadow-sm whitespace-nowrap">
                    www.orion-enquetes.mg
                  </span>
                </motion.div>
              </motion.div>

              {/* Animated Glowing Underline */}
              <motion.div
                className="absolute bottom-0 left-6 h-[1.5px] bg-linear-to-r from-[#38BDF8] via-cyan-300 to-transparent pointer-events-none"
                animate={{
                  width: [0, 0, 205, 205, 0, 0],
                  opacity: [0, 0, 0.9, 0.9, 0, 0],
                }}
                transition={{
                  duration: 5.6,
                  repeat: Infinity,
                  times: [0, 0.06, 0.34, 0.72, 0.92, 1],
                  ease: [0.25, 1, 0.5, 1],
                }}
              />
            </a>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: ELEGANT CONNEXION CARD MATCHING REFERENCE IMAGE */}
        <div className="w-full max-w-[365px] md:w-[355px] lg:w-[365px] shrink-0 bg-white rounded-none shadow-[0_20px_50px_rgba(0,35,110,0.22)] py-8 px-6 sm:px-7 flex flex-col justify-center relative overflow-visible border border-white/60">
            
            {/* Top-Right Decorative Corner Wave Accent matching reference image */}
            <div className="absolute top-0 right-0 w-28 h-28 sm:w-32 sm:h-32 pointer-events-none overflow-hidden rounded-none z-10">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Layer 1: Soft sky-blue wave accent */}
                <path
                  d="M 12 0 C 32 6, 52 28, 68 62 C 76 80, 85 92, 100 95 L 100 0 Z"
                  fill="#93C5FD"
                  opacity="0.85"
                />
                {/* Layer 2: Vibrant royal blue organic corner patch */}
                <path
                  d="M 44 0 C 54 4, 64 18, 72 42 C 80 62, 88 74, 100 78 L 100 0 Z"
                  fill="#0055FF"
                />
                {/* Layer 3: Stylish Orange Curved Line Accent matching the bottom wave (tsimpika orange style tsara) */}
                <path
                  d="M 38 0 C 48 4, 58 18, 66 42 C 74 62, 82 74, 100 81"
                  stroke="#F97316"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.9"
                />
                <path
                  d="M 38 0 C 48 4, 58 18, 66 42 C 74 62, 82 74, 100 81"
                  stroke="#FFEDD5"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.85"
                />
              </svg>
            </div>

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
                    initialEmail=""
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
                  className="overflow-visible"
                >
                  <div>
                    {/* Header: Connexion */}
                    <div className="text-center flex flex-col items-center">
                      <div className="md:hidden flex flex-col items-center mb-3">
                        <WecollectSurveyEmblem size="lg" />
                      </div>
                      <h2 className="text-2xl sm:text-[27px] font-bold tracking-tight text-slate-900 mb-4 sm:mb-5">
                        Connexion
                      </h2>
                    </div>

                    {/* Password recovery success banner */}
                    <AnimatePresence>
                      {recoverySuccessMessage && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -6 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -6 }}
                          className="p-2.5 rounded-none bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2 shadow-xs mb-3"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="flex-1 text-[10.5px] leading-snug">{recoverySuccessMessage}</span>
                          <button
                            type="button"
                            onClick={() => setRecoverySuccessMessage(null)}
                            className="text-emerald-500 hover:text-emerald-800 p-0.5 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                    {/* Active Brute Force Lockout Banner */}
                    <AnimatePresence>
                      {lockoutRemaining > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          className="p-3 mb-3 bg-rose-50 border border-rose-300 rounded-none text-rose-800 text-xs flex items-start gap-2.5 shadow-xs"
                        >
                          <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-bold text-rose-900 leading-tight">Accès temporairement suspendu</p>
                            <p className="text-[11px] text-rose-700 mt-1 leading-snug">
                              5 tentatives erronées consécutives. Pour protéger ce portail, la saisie est verrouillée pendant <span className="font-mono font-bold text-rose-900">{lockoutRemaining}s</span>.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  {/* Login Form with Underline Input Fields */}
                  <form onSubmit={handleSubmit} className="space-y-4 pt-1 overflow-visible" noValidate>
                    
                    {/* Input Fields Group */}
                    <div className="space-y-4">
                      {/* Email / Identifier Field */}
                      <div className="group">
                        <label htmlFor="login-email" className="sr-only">
                          E-MAIL
                        </label>
                        <div className="relative flex items-center border-b border-slate-200 focus-within:border-[#00A3FF] transition-colors pb-1">
                          <Mail
                            className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                              error
                                ? 'text-rose-500'
                                : 'text-[#00A3FF]'
                            }`}
                          />
                          <input
                            id="login-email"
                            type="text"
                            autoComplete="username"
                            spellCheck={false}
                            required
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="E-mail ou identifiant"
                            disabled={loading || isSuccess || lockoutRemaining > 0}
                            className="w-full py-2 px-3 bg-transparent border-none text-xs sm:text-sm text-slate-800 placeholder:text-xs placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-0 disabled:opacity-50"
                          />
                        </div>
                      </div>

                      {/* Password Field with Underline & Eye Toggle */}
                      <div className="group">
                        <label htmlFor="login-password" className="sr-only">
                          MOT DE PASSE
                        </label>
                        <div className="relative flex items-center border-b border-slate-200 focus-within:border-[#00A3FF] transition-colors pb-1">
                          <Lock
                            className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                              error
                                ? 'text-rose-500'
                                : 'text-[#00A3FF]'
                            }`}
                          />
                          <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            spellCheck={false}
                            required
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (error) setError(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.getModifierState) {
                                setCapsLockActive(e.getModifierState('CapsLock'));
                              }
                            }}
                            onKeyUp={(e) => {
                              if (e.getModifierState) {
                                setCapsLockActive(e.getModifierState('CapsLock'));
                              }
                            }}
                            placeholder="Mot de passe"
                            disabled={loading || isSuccess || lockoutRemaining > 0}
                            className="w-full py-2 px-3 bg-transparent border-none text-xs sm:text-sm text-slate-800 placeholder:text-xs placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-0 disabled:opacity-50"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={lockoutRemaining > 0}
                            className="shrink-0 p-1 text-[#00A3FF] hover:text-[#0080FF] transition-colors cursor-pointer disabled:opacity-40"
                            title={showPassword ? 'Masquer' : 'Afficher'}
                            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.div
                                key={showPassword ? 'eye-off' : 'eye'}
                                initial={{ opacity: 0, rotate: -25, scale: 0.8 }}
                                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                exit={{ opacity: 0, rotate: 25, scale: 0.8 }}
                                transition={{ duration: 0.18, ease: 'easeInOut' }}
                              >
                                {showPassword ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </motion.div>
                            </AnimatePresence>
                          </button>
                        </div>

                        {/* Caps Lock indicator warning */}
                        {capsLockActive && (
                          <div className="flex items-center gap-1.5 text-[10.5px] text-amber-700 font-medium mt-1">
                            <Info className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>Touche Majuscule (Verr. Maj) activée</span>
                          </div>
                        )}

                        {/* Adaptive-Height Slot for Security & Error Messages */}
                        <div className="min-h-[22px] flex items-center select-none overflow-hidden mt-1.5" aria-live="polite">
                          <AnimatePresence mode="wait">
                            {error && (
                              <motion.div
                                key="login-field-error"
                                initial={{ opacity: 0, x: 0 }}
                                animate={{
                                  opacity: 1,
                                  x: [0, -4, 4, -2, 2, 0],
                                }}
                                exit={{ opacity: 0 }}
                                transition={{
                                  x: { duration: 0.25, ease: 'easeInOut' },
                                  opacity: { duration: 0.15 },
                                }}
                                className="flex items-start gap-1.5 text-[11px] text-rose-600 font-medium leading-tight py-0.5"
                              >
                                <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                                <span className="flex-1">{error}</span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Checkbox "Se souvenir de moi" & "Mot de passe oublié ?" */}
                      <div className="flex items-center justify-between pt-0.5 pb-2">
                        <label className="flex items-center gap-2 cursor-pointer select-none group">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="sr-only"
                            disabled={lockoutRemaining > 0}
                          />
                          <motion.div
                            whileTap={{ scale: 0.88 }}
                            animate={{
                              scale: rememberMe ? [0.92, 1.08, 1] : 1,
                              backgroundColor: rememberMe ? '#0066FF' : '#ffffff',
                              borderColor: rememberMe ? '#0066FF' : '#cbd5e1',
                            }}
                            transition={{ duration: 0.2 }}
                            className="w-4 h-4 rounded-full border flex items-center justify-center transition-colors group-hover:border-[#0066FF]"
                          >
                            <AnimatePresence>
                              {rememberMe && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.3 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.3 }}
                                  transition={{ duration: 0.15, ease: 'easeOut' }}
                                >
                                  <Check className="w-3 h-3 text-white stroke-[3.5]" />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                          <span className="text-xs text-slate-800 font-medium transition-colors group-hover:text-[#0066FF]">
                            Se souvenir de moi
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setRecoverySuccessMessage(null);
                            setAuthView('FORGOT_PASSWORD');
                          }}
                          className="text-xs font-semibold text-[#0066FF] hover:underline transition-colors cursor-pointer"
                        >
                          Mot de passe oublié ?
                        </button>
                      </div>

                      {/* SUBMIT BUTTON: Extended horizontal length protruding beyond card edges */}
                      <div className="-mx-10 sm:-mx-12 pt-3 pb-2 relative z-20 flex justify-center group">
                        {/* Ambient Glowing Breathing Underlayer */}
                        <motion.div
                          animate={{
                            opacity: lockoutRemaining > 0 ? 0.1 : [0.35, 0.6, 0.35],
                            scale: [0.99, 1.01, 0.99],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 3,
                            ease: 'easeInOut',
                          }}
                          className="absolute inset-x-0 inset-y-1 bg-gradient-to-r from-[#00C6FF] via-[#007DFE] to-[#0050FF] blur-md rounded-none pointer-events-none -z-10 group-hover:opacity-85 transition-opacity duration-300"
                        />

                        <motion.button
                          id="login-submit-btn"
                          type="submit"
                          disabled={loading || isSuccess || lockoutRemaining > 0}
                          whileHover={!loading && !isSuccess && lockoutRemaining === 0 ? { scale: 1.012, y: -1, filter: 'brightness(1.08)' } : undefined}
                          whileTap={!loading && !isSuccess && lockoutRemaining === 0 ? { scale: 0.985, y: 1 } : undefined}
                          className={`w-full py-4 sm:py-[17px] text-white font-extrabold text-sm sm:text-base tracking-[0.24em] group-hover:tracking-[0.27em] uppercase rounded-none transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden ${
                            lockoutRemaining > 0
                              ? 'bg-slate-400 cursor-not-allowed shadow-none'
                              : 'bg-gradient-to-r from-[#00C6FF] via-[#007DFE] to-[#0050FF] shadow-[0_8px_24px_rgba(0,102,255,0.4)] hover:shadow-[0_12px_32px_rgba(0,102,255,0.55)] cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed'
                          }`}
                        >
                          {/* Continuous Light Sheen Sweep Animation when not locked */}
                          {lockoutRemaining === 0 && (
                            <motion.div
                              initial={{ x: '-160%' }}
                              animate={{ x: '260%' }}
                              transition={{
                                repeat: Infinity,
                                duration: 2.6,
                                ease: 'easeInOut',
                                repeatDelay: 1.4,
                              }}
                              className="absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-22deg] pointer-events-none z-10"
                            />
                          )}

                          <AnimatePresence mode="wait">
                            {lockoutRemaining > 0 ? (
                              <motion.div
                                key="btn-locked"
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.15 }}
                                className="flex items-center justify-center gap-2 relative z-20 text-white/95"
                              >
                                <Lock className="w-4 h-4" />
                                <span className="tracking-[0.18em]">VERROUILLÉ ({lockoutRemaining}S)</span>
                              </motion.div>
                            ) : loading ? (
                              <motion.div
                                key="btn-loading"
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.15 }}
                                className="flex items-center justify-center gap-2 relative z-20"
                              >
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span className="tracking-[0.2em]">CONNEXION...</span>
                              </motion.div>
                            ) : isSuccess ? (
                              <motion.div
                                key="btn-success"
                                initial={{ opacity: 0, scale: 0.88, y: 3 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.22, ease: 'easeOut' }}
                                className="flex items-center justify-center gap-2 relative z-20"
                              >
                                <motion.div
                                  initial={{ scale: 0, rotate: -45 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                                >
                                  <Check className="w-4 h-4 text-white stroke-[3.2]" />
                                </motion.div>
                                <span className="tracking-[0.2em]">SUCCÈS !</span>
                              </motion.div>
                            ) : (
                              <motion.div
                                key="btn-idle"
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.15 }}
                                className="flex items-center justify-center gap-2 relative z-20 tracking-[0.25em]"
                              >
                                <span>SE CONNECTER</span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </div>

                      {/* Bottom Link: "ou Créer un compte" */}
                      <div className="text-center pt-2 pb-1">
                        <button
                          type="button"
                          onClick={handleRegisterClick}
                          className="text-xs sm:text-[13px] font-medium text-slate-500 hover:text-[#0066FF] transition-colors duration-200 cursor-pointer"
                        >
                          ou <span className="font-bold underline underline-offset-4 text-[#0066FF]">Créer un compte</span>
                        </button>
                      </div>
                    </div>

                  </form>
                </motion.div>
              )}
            </AnimatePresence>
        </div>
        </div>

        {/* Support / Technical Assistance Modal (quand un compte admin existe déjà - 1 compte admin seulement) */}
      <AnimatePresence>
        {showSupportModal && (
          <motion.div
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowSupportModal(false)}
          >
            <motion.div
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-none p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                  <Info className="w-4 h-4 text-[#0066FF]" />
                  <span>Assistance & Inscription</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSupportModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-none hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Pour créer un compte enquêteur ou obtenir des accès à la plateforme wecollect, veuillez contacter l'administrateur système ou le bureau de coordination.
              </p>

              <div className="p-3.5 bg-slate-50 rounded-none border border-slate-200 text-xs space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Contacts Support wecollect :</span>
                </div>
                <div className="space-y-1.5 pl-6 text-slate-600 font-mono text-[11px]">
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>support@enquetes.mg</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>+261 34 58 128 88</span>
                  </p>
                  <p className="text-[10px] text-slate-500 font-sans pt-1">
                    Bureau Central • Antananarivo, Madagascar
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={() => setShowSupportModal(false)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2.5 bg-[#0066FF] hover:bg-[#0052CC] shadow-md hover:shadow-lg text-white text-xs font-semibold rounded-none transition-all duration-200 cursor-pointer"
              >
                Fermer
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de création du compte Administrateur unique (si aucun admin n'existe encore) */}
      <AnimatePresence>
        {showRegisterAdminModal && (
          <motion.div
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setShowRegisterAdminModal(false)}
          >
            <motion.div
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Créer le compte Administrateur</h3>
                    <p className="text-[11px] text-slate-500 font-normal">Compte Super Administrateur unique (1 seul autorisé)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRegisterAdminModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {regError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}

              <form onSubmit={handleCreateAdmin} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-700">Nom</label>
                    <input
                      type="text"
                      value={regNom}
                      onChange={(e) => setRegNom(e.target.value)}
                      placeholder="RAHARINIRINA"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-700">Prénom</label>
                    <input
                      type="text"
                      value={regPrenom}
                      onChange={(e) => setRegPrenom(e.target.value)}
                      placeholder="Juvance"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-700">Adresse e-mail active</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="juvanceraharinirina@gmail.com"
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-700">Téléphone mobile</label>
                  <input
                    type="tel"
                    value={regTelephone}
                    onChange={(e) => setRegTelephone(e.target.value)}
                    placeholder="0345812888"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-700">Mot de passe</label>
                    <div className="relative">
                      <input
                        type={regShowPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full px-3 py-2 pr-8 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => setRegShowPassword(!regShowPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {regShowPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-700">Confirmer</label>
                    <input
                      type={regShowPassword ? 'text' : 'password'}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-800"
                    />
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowRegisterAdminModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={regLoading}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                  >
                    {regLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>Créer le compte Super Admin</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pro Cloud & Progress Bar Animation (Exact match to reference image) */}
      <AnimatePresence>
        {showPlugConnect && (
          <motion.div
            key="login-plug-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none bg-white"
          >
            <div className="relative z-10 w-full flex items-center justify-center">
              <ElectricPlugAnimation
                mode="connect"
                onComplete={() => {
                  setShowPlugConnect(false);
                  setIsAuthenticated(true);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
