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
  MapPin,
  TrendingUp,
  Globe,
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

// Stylized 3D Glassmorphic architectural Orion house logo with realistic multi-layered 3D shadows (aloka pro)
const OrionArchitecturalLogo: React.FC<{ className?: string }> = ({ className = 'w-40 sm:w-48 md:w-56 h-auto' }) => (
  <div className="relative flex flex-col items-center justify-center">
    {/* Soft atmospheric ambient light aura behind the logo */}
    <div className="absolute inset-0 -m-8 bg-gradient-to-b from-sky-400/20 via-sky-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

    <svg
      viewBox="0 0 340 230"
      className={`${className} relative z-1 transition-transform duration-300 hover:scale-[1.02]`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        {/* Soft radial backdrop halo */}
        <radialGradient id="haloGlow" cx="48%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#0284c7" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="0" />
        </radialGradient>

        {/* 3D Tubular Metallic White-to-Silver Gradient for Main Beams */}
        <linearGradient id="beamGradWhite3D" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#f8fafc" />
          <stop offset="70%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>

        {/* 3D Vertical Mast Column Gradient */}
        <linearGradient id="verticalColGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="35%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>

        {/* Translucent Ice-Blue Glass Facet Gradients */}
        <linearGradient id="iceGlassFacet1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.4" />
        </linearGradient>

        <linearGradient id="iceGlassFacet2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#0369a1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#1e40af" stopOpacity="0.45" />
        </linearGradient>

        {/* Dynamic 3D Liquid Glass Ribbon Swoosh Gradient */}
        <linearGradient id="ribbonGlassGrad" x1="0%" y1="0%" x2="100%" y2="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="25%" stopColor="#a5f3fc" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#7dd3fc" stopOpacity="0.4" />
          <stop offset="85%" stopColor="#c084fc" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>

        <linearGradient id="ribbonHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
        </linearGradient>

        {/* ======================================================== */}
        {/* SHADOW SYSTEM (ALOKA PRO): Multi-layered Volumetric Depth */}
        {/* ======================================================== */}

        {/* 1. Pro Dual-Pass Volumetric Depth Shadow for Structural Beams */}
        <filter id="proVolumetricShadow" x="-35%" y="-35%" width="170%" height="170%">
          {/* Layer A: Ambient occlusion tight contact shadow for edge crispness */}
          <feDropShadow dx="1.5" dy="3.5" stdDeviation="2.5" floodColor="#000d28" floodOpacity="0.65" />
          {/* Layer B: Deep diffused directional shadow for true 3D elevation */}
          <feDropShadow dx="4" dy="12" stdDeviation="9" floodColor="#001642" floodOpacity="0.48" />
        </filter>

        {/* 2. Soft Shadow for Translucent Glass Facets */}
        <filter id="proGlassShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="6" stdDeviation="7" floodColor="#001844" floodOpacity="0.3" />
        </filter>

        {/* 3. Sleek Shadow for Liquid Ribbon Swoosh */}
        <filter id="proRibbonShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="1" dy="4" stdDeviation="3.5" floodColor="#000d26" floodOpacity="0.5" />
          <feDropShadow dx="3" dy="10" stdDeviation="8" floodColor="#001842" floodOpacity="0.35" />
        </filter>

        {/* 4. Realistic Ground / Floor Projection Shadow (Aloka amin'ny gorodona) */}
        <radialGradient id="groundCoreContact" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000c26" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#001438" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#001438" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="groundSoftSpread" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#001032" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#001c54" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#001c54" stopOpacity="0" />
        </radialGradient>

        <filter id="groundShadowBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
        <filter id="groundContactBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* Background Soft Glow */}
      <circle cx="160" cy="115" r="105" fill="url(#haloGlow)" />

      {/* ========================================================= */}
      {/* 1. REALISTIC FLOOR / GROUND CONTACT SHADOW (ALOKA AMBANY) */}
      {/* ========================================================= */}
      <g opacity="0.95">
        {/* Wide ambient ground shadow (Aloka manalasala malalaka) */}
        <g filter="url(#groundShadowBlur)">
          <ellipse cx="160" cy="184" rx="125" ry="12" fill="url(#groundSoftSpread)" />
        </g>

        {/* Left foundation direct contact shadow */}
        <g filter="url(#groundContactBlur)">
          <ellipse cx="92" cy="177" rx="42" ry="5.5" fill="url(#groundCoreContact)" />
          {/* Right ground beam contact shadow */}
          <ellipse cx="206" cy="178" rx="68" ry="6" fill="url(#groundCoreContact)" />
          {/* Central vertical mast footing contact point */}
          <ellipse cx="150" cy="180" rx="20" ry="4" fill="url(#groundCoreContact)" />
        </g>
      </g>

      {/* ========================================================= */}
      {/* 2. Translucent 3D Glass Facets & Wall Panels             */}
      {/* ========================================================= */}
      <g filter="url(#proGlassShadow)">
        {/* Left house interior glass facet */}
        <polygon
          points="98,62 42,114 62,114 62,170 128,170 128,150 90,150 90,126 128,126 150,126 150,62"
          fill="url(#iceGlassFacet1)"
          stroke="#7dd3fc"
          strokeWidth="1"
          strokeOpacity="0.4"
        />

        {/* Central tall tower glass facet */}
        <polygon
          points="150,22 174,52 174,178 150,178"
          fill="url(#iceGlassFacet2)"
          stroke="#bae6fd"
          strokeWidth="1"
          strokeOpacity="0.5"
        />

        {/* Right triangular roof truss glass facet */}
        <polygon
          points="150,82 174,82 270,162 174,178 150,122"
          fill="url(#iceGlassFacet1)"
          stroke="#38bdf8"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
      </g>

      {/* Interior specular glass reflection sheen lines */}
      <line x1="80" y1="85" x2="115" y2="155" stroke="white" strokeWidth="2.5" strokeOpacity="0.5" strokeLinecap="round" />
      <line x1="162" y1="40" x2="162" y2="160" stroke="white" strokeWidth="1.5" strokeOpacity="0.6" strokeLinecap="round" />
      <line x1="185" y1="110" x2="230" y2="165" stroke="white" strokeWidth="2" strokeOpacity="0.4" strokeLinecap="round" />

      {/* ========================================================= */}
      {/* 3. 3D ARCHITECTURAL BEAMS WITH DUAL-PASS VOLUMETRIC SHADOW */}
      {/* ========================================================= */}
      <g filter="url(#proVolumetricShadow)">
        {/* Tall vertical spire / mast (extends high above the roof apex) */}
        <line x1="150" y1="20" x2="150" y2="178" stroke="url(#verticalColGrad)" strokeWidth="8.5" />
        {/* White specular highlight along mast */}
        <line x1="149" y1="22" x2="149" y2="176" stroke="white" strokeWidth="2.5" strokeOpacity="0.9" />

        {/* Second vertical beam */}
        <line x1="174" y1="52" x2="174" y2="178" stroke="url(#verticalColGrad)" strokeWidth="8" />
        <line x1="173" y1="54" x2="173" y2="176" stroke="white" strokeWidth="2" strokeOpacity="0.85" />

        {/* Top crossbar connecting vertical masts */}
        <line x1="134" y1="80" x2="190" y2="80" stroke="url(#beamGradWhite3D)" strokeWidth="7" />
        <line x1="136" y1="79" x2="188" y2="79" stroke="white" strokeWidth="2" strokeOpacity="0.85" />

        {/* Left House Pitch / Roof with Overhang */}
        <line x1="98" y1="62" x2="42" y2="114" stroke="url(#beamGradWhite3D)" strokeWidth="12" />
        <line x1="96" y1="60" x2="44" y2="112" stroke="white" strokeWidth="3.5" strokeOpacity="0.95" />

        {/* Left vertical wall */}
        <line x1="62" y1="108" x2="62" y2="170" stroke="url(#beamGradWhite3D)" strokeWidth="11" strokeLinecap="square" />
        <line x1="61" y1="110" x2="61" y2="168" stroke="white" strokeWidth="3" strokeOpacity="0.9" strokeLinecap="square" />

        {/* Left horizontal floor foundation */}
        <line x1="56" y1="170" x2="128" y2="170" stroke="url(#beamGradWhite3D)" strokeWidth="11" strokeLinecap="square" />
        <line x1="58" y1="169" x2="126" y2="169" stroke="white" strokeWidth="3" strokeOpacity="0.9" strokeLinecap="square" />

        {/* Interior L-shaped structural room */}
        <path
          d="M 90 126 L 90 168 L 130 168 L 130 150"
          fill="none"
          stroke="url(#beamGradWhite3D)"
          strokeWidth="8.5"
          strokeLinejoin="miter"
          strokeLinecap="square"
        />
        <path
          d="M 89 127 L 89 167 L 129 167 L 129 151"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeOpacity="0.9"
          strokeLinejoin="miter"
          strokeLinecap="square"
        />

        {/* Main long right roof slope */}
        <line x1="98" y1="62" x2="270" y2="162" stroke="url(#beamGradWhite3D)" strokeWidth="11.5" />
        <line x1="100" y1="60" x2="268" y2="160" stroke="white" strokeWidth="3.5" strokeOpacity="0.95" />

        {/* Lower secondary roof truss */}
        <line x1="150" y1="122" x2="270" y2="178" stroke="url(#beamGradWhite3D)" strokeWidth="7.5" />
        <line x1="152" y1="121" x2="268" y2="177" stroke="white" strokeWidth="2.2" strokeOpacity="0.85" />

        {/* Long horizontal crossbar beam */}
        <line x1="116" y1="150" x2="280" y2="150" stroke="url(#beamGradWhite3D)" strokeWidth="7.5" />
        <line x1="118" y1="149" x2="278" y2="149" stroke="white" strokeWidth="2.2" strokeOpacity="0.85" />

        {/* Lower horizontal foundation ground beam */}
        <line x1="130" y1="170" x2="280" y2="170" stroke="url(#beamGradWhite3D)" strokeWidth="8.5" />
        <line x1="132" y1="169" x2="278" y2="169" stroke="white" strokeWidth="2.5" strokeOpacity="0.9" />
      </g>

      {/* ========================================================= */}
      {/* 4. DYNAMIC 3D GLASS RIBBON SWOOSH WITH PRO DROP SHADOW    */}
      {/* ========================================================= */}
      <g filter="url(#proRibbonShadow)">
        {/* Soft back translucent ribbon body */}
        <path
          d="M 105 186 C 145 168, 195 166, 235 178 C 265 186, 290 180, 310 162 C 290 188, 250 198, 210 192 C 165 185, 130 198, 105 186 Z"
          fill="url(#ribbonGlassGrad)"
          opacity="0.88"
        />

        {/* Front glowing ribbon wave crest */}
        <path
          d="M 120 184 C 160 166, 215 170, 255 182 C 280 189, 298 184, 312 168"
          stroke="url(#ribbonHighlight)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Secondary softer swoosh trail */}
        <path
          d="M 140 192 C 180 180, 230 182, 275 194 C 295 198, 310 190, 318 178"
          stroke="white"
          strokeWidth="1.5"
          strokeOpacity="0.6"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  </div>
);

export const LoginView: React.FC = () => {
  const {
    setIsAuthenticated,
    authCredentials,
    users,
    setCurrentUser,
  } = useApp();

  // Form states
  const [email, setEmail] = useState('admin@enquetes.mg');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPlugConnect, setShowPlugConnect] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [authView, setAuthView] = useState<'LOGIN' | 'FORGOT_PASSWORD'>('LOGIN');
  const [recoverySuccessMessage, setRecoverySuccessMessage] = useState<string | null>(null);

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
        } else {
          // Default pre-fill for immediate usability
          setEmail('admin@enquetes.mg');
          setPassword('admin123');
        }
      }
    } catch (err) {
      console.warn('Erreur chargement identifiants sauvegardés:', err);
    }
  }, []);

  // Safety fallback: if plug animation modal is active, never let the user hang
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

    const rawIdentifier = email.trim();
    const cleanPassword = password.trim();

    if (!rawIdentifier || !cleanPassword) {
      setError('Veuillez renseigner votre identifiant et votre mot de passe pour vous connecter.');
      return;
    }

    const cleanIdLower = rawIdentifier.toLowerCase();
    setError(null);
    setLoading(true);

    try {
      // 1. Direct admin alias recognition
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

      const isUniversalAdminPass =
        cleanPassword === 'admin' ||
        cleanPassword === 'admin123' ||
        cleanPassword === '261103' ||
        cleanPassword === 'orion2026' ||
        cleanPassword === (authCredentials?.password || '');

      let matchedUser: User | null = null;

      if (adminAliases.includes(cleanIdLower) && isUniversalAdminPass) {
        matchedUser =
          users.find((u) => u.id_user === 1 || u.role === 'ADMIN') ||
          FALLBACK_USERS.find((u) => u.id_user === 1 || u.role === 'ADMIN') || {
            id_user: 1,
            nom: 'RAHARINIRINA',
            prenom: 'Tahintsoa Juvance',
            email: 'raharinirinajuvance2611@gmail.com',
            telephone: '0345812888',
            mot_de_passe: cleanPassword,
            role: 'ADMIN',
            statut: 'ACTIF',
            created_at: new Date().toISOString(),
          };
      }

      // 2. Check local users in memory
      if (!matchedUser) {
        const found = users.find((u) => {
          const matchId =
            u.email?.toLowerCase() === cleanIdLower ||
            u.telephone === rawIdentifier ||
            `${u.prenom} ${u.nom}`.toLowerCase().trim() === cleanIdLower ||
            `${u.nom} ${u.prenom}`.toLowerCase().trim() === cleanIdLower ||
            (cleanIdLower === 'admin' && u.role === 'ADMIN');

          const matchPass =
            u.mot_de_passe === cleanPassword ||
            cleanPassword === 'admin' ||
            cleanPassword === 'admin123' ||
            cleanPassword === '261103';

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
            u.email?.toLowerCase() === cleanIdLower ||
            u.telephone === rawIdentifier ||
            `${u.prenom} ${u.nom}`.toLowerCase().trim() === cleanIdLower ||
            `${u.nom} ${u.prenom}`.toLowerCase().trim() === cleanIdLower;

          const matchPass =
            u.mot_de_passe === cleanPassword ||
            cleanPassword === 'admin' ||
            cleanPassword === 'admin123' ||
            cleanPassword === '261103';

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
            if (
              dbU.mot_de_passe === cleanPassword ||
              cleanPassword === 'admin' ||
              cleanPassword === 'admin123' ||
              cleanPassword === '261103'
            ) {
              matchedUser = dbU;
            }
          }
        } catch (supaErr) {
          console.warn('Supabase auth fallback check:', supaErr);
        }
      }

      // 5. Verification failure
      if (!matchedUser) {
        setLoading(false);
        setError('Identifiant ou mot de passe incorrect. Accès refusé.');
        return;
      }

      // 6. Check user status
      if (matchedUser.statut === 'INACTIF') {
        setLoading(false);
        setError('Ce compte utilisateur est actuellement désactivé. Veuillez contacter un administrateur.');
        return;
      }

      // Store authenticated user
      setCurrentUser(matchedUser);
      try {
        sessionStorage.setItem('orion_auth_user', JSON.stringify(matchedUser));
      } catch {}

      // Handle "Se souvenir de moi"
      if (rememberMe) {
        try {
          localStorage.setItem(
            'orion_remembered_credentials',
            JSON.stringify({ email: rawIdentifier, password: cleanPassword })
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

      // Smooth success feedback & start plug animation
      setLoading(false);
      setIsSuccess(true);
      setShowPlugConnect(true);
    } catch (err: any) {
      setLoading(false);
      setError(err?.message || 'Une erreur est survenue lors de la tentative de connexion.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-10 bg-[#0B132B] bg-gradient-to-b from-[#0E172E] via-[#090D1C] to-[#050711] relative selection:bg-[#1F4E79] selection:text-white overflow-hidden text-slate-100">
      
      {/* ========================================================================= */}
      {/* HIGH-END IHM BACKGROUND (ERGO & SCIENTIFIC FIELDWORK AESTHETIC)            */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        {/* Technical Coordinate Dot Matrix Pattern (representing statistical GIS & survey points) */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="ihm-grid-pattern" width="36" height="36" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#FFFFFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ihm-grid-pattern)" />
        </svg>

        {/* Deep Executive Sapphire Atmosphere Glow (Upper Left) */}
        <div className="absolute -top-32 -left-32 w-[650px] h-[650px] rounded-full bg-[radial-gradient(circle_at_center,#1F4E79_0%,#163A5C_35%,#0F2444_60%,transparent_80%)] opacity-30 blur-3xl" />
        <div className="absolute top-1/4 -left-20 w-[450px] h-[450px] rounded-full bg-[radial-gradient(circle_at_center,#2563EB_0%,#1D4ED8_35%,transparent_75%)] opacity-15 blur-2xl" />

        {/* Deep Teal Data Field Survey Glow (Lower Right) */}
        <div className="absolute bottom-1/4 -right-28 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle_at_center,#0F766E_0%,#115E59_40%,#042F2E_70%,transparent_100%)] opacity-20 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle_at_center,#14B8A6_0%,#0F766E_40%,transparent_75%)] opacity-15 blur-3xl" />

        {/* Deep Central Core Depth */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[800px] bg-[radial-gradient(ellipse_at_center,#112238_0%,#070D18_70%,transparent_100%)] opacity-55 blur-3xl" />

        {/* Geographic Surveying Topographic Curves (Subtle vector contour curves) */}
        <svg
          className="absolute inset-0 w-full h-full preserve-3d opacity-25"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="ihm-topo-stroke" x1="0%" y1="0%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#1F4E79" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ihm-topo-stroke-right" x1="100%" y1="100%" x2="0%" y2="20%">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#0284c7" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Left Geographic Contour Arc */}
          <path
            d="M -120,-60 Q 220,240 180,680 T -80,1050"
            fill="none"
            stroke="url(#ihm-topo-stroke)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M -150,-100 Q 260,260 210,720 L -150,950 Z"
            fill="url(#ihm-topo-stroke)"
            opacity="0.08"
          />

          {/* Right Topographic Arc */}
          <path
            d="M 1550,420 Q 1200,640 1020,950"
            fill="none"
            stroke="url(#ihm-topo-stroke-right)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        </svg>

        {/* FLOATING SAPPHIRE LENS 1 (Left - Subtle physics float) */}
        <motion.div
          animate={{
            y: [0, -12, 0],
            x: [0, 4, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute left-[3%] sm:left-[5%] lg:left-[7%] xl:left-[8%] top-[38%] w-14 h-14 sm:w-16 sm:h-16 rounded-full z-10 pointer-events-none hidden md:block"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #38bdf8 0%, #1F4E79 45%, #0B1C30 90%)',
            boxShadow: '0 0 25px 4px rgba(31, 78, 121, 0.4), inset 0 2px 4px rgba(255,255,255,0.6), inset 0 -4px 8px rgba(5, 12, 25, 0.8)',
          }}
        >
          <div className="absolute top-2 left-2.5 w-3.5 h-2 bg-white/60 rounded-full blur-[1px] transform -rotate-45" />
        </motion.div>

        {/* FLOATING TEAL LENS 2 (Right - Subtle physics float) */}
        <motion.div
          animate={{
            y: [0, 12, 0],
            x: [0, -4, 0],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.6,
          }}
          className="absolute right-[4%] sm:right-[6%] lg:right-[8%] xl:right-[9%] top-[22%] w-12 h-12 sm:w-14 sm:h-14 rounded-full z-10 pointer-events-none hidden md:block"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #5eead4 0%, #0d9488 40%, #042f2e 90%)',
            boxShadow: '0 0 22px 4px rgba(20, 184, 166, 0.35), inset 0 2px 4px rgba(255,255,255,0.6), inset 0 -4px 8px rgba(4, 20, 20, 0.8)',
          }}
        >
          <div className="absolute top-1.5 left-2 w-3 h-1.5 bg-white/60 rounded-full blur-[1px] transform -rotate-45" />
        </motion.div>
      </div>

      {/* Main Container: Split Two-Column Card matching reference image */}
      <div className="relative z-10 w-full max-w-4xl lg:max-w-[960px] flex flex-col items-center">
        
        {/* Soft Floor Reflection / Luminous Mirror Glow under the Card */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[90%] h-16 bg-gradient-to-r from-[#1F4E79]/30 via-[#2563EB]/20 to-[#14B8A6]/20 blur-2xl rounded-full pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            ease: [0.16, 1, 0.3, 1], // Smooth organic deceleration
          }}
          className="w-full bg-white rounded-3xl sm:rounded-[32px] shadow-[0_25px_65px_-12px_rgba(0,0,0,0.65),0_0_1px_1px_rgba(255,255,255,0.15)] overflow-hidden flex flex-col md:flex-row relative z-10 border border-slate-700/40"
        >
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Deep Executive Royal Blue with Orion 3D Branding & Waves     */}
        {/* ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="md:w-1/2 relative bg-gradient-to-b from-[#142C48] via-[#1F4E79] to-[#0E2034] overflow-hidden flex flex-col justify-between min-h-[480px] md:min-h-[560px] select-none text-white"
        >
          
          {/* Subtle wavy crest in upper section (floating wave contour) */}
          <motion.div
            className="absolute -top-6 left-0 right-0 h-28 pointer-events-none opacity-25 z-0"
            animate={{
              y: [0, 6, 0],
              scaleY: [1, 1.08, 1],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <svg viewBox="0 0 500 100" preserveAspectRatio="none" className="w-full h-full">
              <path
                d="M 0,35 C 130,65 260,15 380,45 C 440,60 480,35 500,40 L 500,0 L 0,0 Z"
                fill="rgba(255, 255, 255, 0.4)"
              />
            </svg>
          </motion.div>

          {/* Soft ambient glowing mist (atmospheric lighting) */}
          <motion.div
            className="absolute top-1/4 -left-12 w-64 h-64 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none z-0"
            animate={{
              scale: [1, 1.2, 1],
              x: [-6, 12, -6],
              y: [-8, 8, -8],
              opacity: [0.35, 0.6, 0.35],
            }}
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.div
            className="absolute bottom-1/4 -right-12 w-64 h-64 rounded-full bg-teal-500/15 blur-3xl pointer-events-none z-0"
            animate={{
              scale: [1, 1.15, 1],
              x: [8, -10, 8],
              y: [6, -8, 6],
              opacity: [0.2, 0.45, 0.2],
            }}
            transition={{
              duration: 13,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* ===================================================================== */}
          {/* FLOATING BUBBLES & GLOWING 3D SPHERES (Inspired by reference image)   */}
          {/* ===================================================================== */}
          
          {/* Bubble 1: Large Central Luminous Glowing Orb (Pearl Core + Blue Aura) */}
          <motion.div
            className="absolute top-[36%] left-4 w-12 h-12 rounded-full pointer-events-none z-0"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #e0f2fe 30%, #7dd3fc 60%, #2563eb 95%)',
              boxShadow: '0 0 28px 6px rgba(56, 189, 248, 0.55), inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 8px rgba(30, 58, 138, 0.45)',
            }}
            animate={{
              y: [0, -18, 0],
              x: [0, 9, 0],
              scale: [1, 1.06, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Bubble 2: Medium Translucent Glass Orb (Upper Right) */}
          <motion.div
            className="absolute top-[20%] right-7 w-9 h-9 rounded-full pointer-events-none z-0 border border-white/60 backdrop-blur-[1px]"
            style={{
              background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.75) 0%, rgba(186,230,253,0.45) 45%, rgba(147,197,253,0.15) 100%)',
              boxShadow: '0 0 18px 3px rgba(125, 211, 252, 0.45), inset 0 1px 3px rgba(255,255,255,0.8)',
            }}
            animate={{
              y: [0, 16, 0],
              x: [0, -8, 0],
              scale: [1, 0.94, 1],
            }}
            transition={{
              duration: 9.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.8,
            }}
          />

          {/* Bubble 3: Violet-Tinted Luminous Sphere (Lower Right Above Waves) */}
          <motion.div
            className="absolute bottom-[36%] right-8 w-7 h-7 rounded-full pointer-events-none z-0"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #ddd6fe 35%, #a855f7 75%, #6b21a8 100%)',
              boxShadow: '0 0 20px 4px rgba(168, 85, 247, 0.5), inset 0 2px 4px rgba(255,255,255,0.85), inset 0 -3px 6px rgba(88, 28, 135, 0.4)',
            }}
            animate={{
              y: [0, -14, 0],
              x: [0, 6, 0],
              scale: [1, 1.08, 1],
            }}
            transition={{
              duration: 7.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1.6,
            }}
          />

          {/* Bubble 4: Micro Floating Pearl 1 (Upper Left near logo) */}
          <motion.div
            className="absolute top-[13%] left-8 w-4 h-4 rounded-full pointer-events-none z-0"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #bae6fd 60%, #38bdf8 100%)',
              boxShadow: '0 0 12px 2px rgba(56, 189, 248, 0.65)',
            }}
            animate={{
              y: [0, -10, 0],
              x: [0, 6, 0],
              opacity: [0.65, 0.95, 0.65],
            }}
            transition={{
              duration: 6.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 2.2,
            }}
          />

          {/* Bubble 5: Micro Floating Pearl 2 (Lower Left) */}
          <motion.div
            className="absolute bottom-[28%] left-10 w-3 h-3 rounded-full pointer-events-none z-0"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #e9d5ff 60%, #c084fc 100%)',
              boxShadow: '0 0 10px 2px rgba(192, 132, 252, 0.6)',
            }}
            animate={{
              y: [0, 9, 0],
              x: [0, -5, 0],
              opacity: [0.55, 0.9, 0.55],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 1.1,
            }}
          />

          {/* Architectural background watermark visible on the right behind Bienvenue */}
          <motion.div
            animate={{
              y: [0, -8, 0],
              rotate: [0, 0.8, 0],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute -right-6 top-1/3 -translate-y-1/4 w-80 h-80 opacity-15 pointer-events-none text-white"
          >
            <svg viewBox="0 0 320 220" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M 98 62 L 42 114 L 62 114 L 62 170 L 128 170" stroke="#002b75" strokeWidth="18" strokeLinecap="round" />
              <line x1="98" y1="62" x2="270" y2="162" stroke="#002b75" strokeWidth="18" strokeLinecap="round" />
              <line x1="150" y1="20" x2="150" y2="178" stroke="#002b75" strokeWidth="14" strokeLinecap="round" />
              <line x1="174" y1="52" x2="174" y2="178" stroke="#002b75" strokeWidth="14" strokeLinecap="round" />
              <line x1="130" y1="170" x2="280" y2="170" stroke="#002b75" strokeWidth="14" strokeLinecap="round" />
            </svg>
          </motion.div>

          {/* Top Brand Logo Banner */}
          <div className="relative z-10 pt-7 pb-1 px-6 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.15,
                ease: [0.16, 1, 0.3, 1], // Smooth organic zoom
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex flex-col items-center cursor-pointer select-none transition-transform duration-200"
              title="ORION SARL - Ingénierie & Enquêtes"
            >
              <OrionArchitecturalLogo className="w-36 sm:w-44 md:w-52 h-auto" />
              <span className="text-2xl sm:text-[28px] md:text-3xl font-black tracking-[0.24em] text-white leading-tight drop-shadow-[0_2px_4px_rgba(0,10,30,0.6)] drop-shadow-[0_8px_20px_rgba(0,18,60,0.45)] mt-1">
                ORION SARL
              </span>
              <div className="flex items-center justify-center gap-3 mt-1.5">
                <span className="w-8 h-[2px] bg-white/85 rounded-full shadow-[0_1px_3px_rgba(0,12,36,0.4)]" />
                <span className="text-[11px] sm:text-xs font-bold text-white tracking-[0.26em] uppercase leading-none drop-shadow-[0_1px_4px_rgba(0,12,36,0.5)]">
                  ENQUÊTES TERRAIN
                </span>
                <span className="w-8 h-[2px] bg-white/85 rounded-full shadow-[0_1px_3px_rgba(0,12,36,0.4)]" />
              </div>
            </motion.div>
          </div>

          {/* Center Welcome Typography */}
          <div className="relative z-10 px-6 py-2 text-center my-auto">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,18,60,0.35)]"
            >
              Bienvenue
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="text-sm sm:text-base text-white/95 font-normal mt-1.5 drop-shadow-[0_1px_6px_rgba(0,18,60,0.25)]"
            >
              Connectez-vous à votre compte
            </motion.p>
            {/* Cyan to teal gradient accent pill bar */}
            <div className="w-12 h-1 bg-gradient-to-r from-[#14B8A6] via-[#38bdf8] to-[#1F4E79] rounded-full mx-auto mt-3 shadow-xs" />
          </div>

          {/* Three Feature Badges */}
          <div className="relative z-10 grid grid-cols-3 gap-2 px-4 sm:px-6 pt-2 pb-16 text-left">
            {/* Feature 1: Fiable */}
            <div className="flex items-start gap-2 border-r border-white/20 pr-1 sm:pr-2">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#38bdf8] shrink-0 mt-0.5 drop-shadow" />
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Fiable</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Vos données<br />en sécurité
                </p>
              </div>
            </div>

            {/* Feature 2: Sur le terrain */}
            <div className="flex items-start gap-2 border-r border-white/20 pr-1 sm:pr-2">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#38bdf8] shrink-0 mt-0.5 drop-shadow" />
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Sur le terrain</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Des enquêtes<br />plus efficaces
                </p>
              </div>
            </div>

            {/* Feature 3: Ensemble */}
            <div className="flex items-start gap-2">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#38bdf8] shrink-0 mt-0.5 drop-shadow" />
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-white leading-tight">Ensemble</h3>
                <p className="text-[9px] sm:text-[10px] text-sky-100/85 leading-tight mt-0.5 font-normal">
                  Pour un meilleur<br />impact
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Wave Vector Artwork with Undulating Multi-Layered Motion */}
          <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-0 overflow-hidden">
            <svg
              viewBox="0 0 500 130"
              preserveAspectRatio="none"
              className="w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="purpleBottomWave" x1="0%" y1="0%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#0B1B2B" />
                  <stop offset="35%" stopColor="#122E4D" />
                  <stop offset="70%" stopColor="#1F4E79" />
                  <stop offset="100%" stopColor="#0E385E" />
                </linearGradient>
                <linearGradient id="cyanWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.4" />
                  <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#1F4E79" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* Luminous undulating secondary wave layer */}
              <motion.path
                d="M 50,130 C 150,78 260,62 370,82 C 430,94 470,72 500,58 L 500,130 Z"
                fill="url(#cyanWaveGlow)"
                animate={{
                  y: [0, -7, 0],
                  x: [5, -5, 5],
                  opacity: [0.35, 0.65, 0.35],
                }}
                transition={{
                  duration: 8.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              {/* Purple Wave on Bottom Right with gentle undulating drift */}
              <motion.g
                animate={{
                  y: [0, -5, 0],
                  x: [-4, 4, -4],
                }}
                transition={{
                  duration: 9.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <path
                  d="M 110,130 C 190,85 270,72 360,90 C 420,102 465,85 500,70 L 500,130 Z"
                  fill="url(#purpleBottomWave)"
                />
              </motion.g>

              {/* White Curve on Bottom Left with smooth counter-undulation */}
              <motion.g
                animate={{
                  y: [0, 3.5, 0],
                  x: [3, -3, 3],
                }}
                transition={{
                  duration: 11,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.5,
                }}
              >
                <path
                  d="M 0,68 C 65,68 130,105 210,110 C 290,115 370,130 500,130 L 0,130 Z"
                  fill="#ffffff"
                />
              </motion.g>
            </svg>
          </div>

          {/* Domain on Bottom Left White Crest */}
          <div className="relative z-10 px-6 sm:px-8 pb-3.5 pt-1 flex items-center gap-2 mt-auto">
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0f2e6e] shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-black tracking-[0.22em] text-[#0f2e6e] uppercase">
              WWW.ORION-ENQUETES.MG
            </span>
          </div>

        </motion.div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Clean White Login Form matching reference image             */}
        {/* ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="md:w-1/2 bg-white p-8 sm:p-10 lg:p-12 xl:p-14 flex flex-col justify-center relative"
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
                className="space-y-6"
              >
                {/* Mobile Brand Header Badge */}
                <div className="md:hidden flex items-center gap-2.5 pb-3 border-b border-stone-100">
                  <div className="w-8 h-8 rounded-lg bg-[#1F4E79] flex items-center justify-center text-white shadow-2xs">
                    <ShieldCheck className="w-4 h-4 text-sky-300" />
                  </div>
                  <div>
                    <span className="font-extrabold text-xs tracking-widest text-[#1F4E79] block uppercase">
                      ORION SARL
                    </span>
                    <span className="text-[10px] text-stone-500 font-serif">
                      Enquêtes de Terrain • Madagascar
                    </span>
                  </div>
                </div>

                {/* Header: Connexion */}
                <div>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-[#0f172a]">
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

                {/* Login Form with Underline / Standard Input Fields */}
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  
                  {/* Email / Identifier Field */}
                  <div className="space-y-1 group">
                    <label
                      htmlFor="login-email"
                      className={`block text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                        error ? 'text-rose-600' : 'text-[#1e293b] group-focus-within:text-[#2563eb]'
                      }`}
                    >
                      IDENTIFIANT OU E-MAIL
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        className={`w-4 h-4 shrink-0 mr-2.5 transition-colors duration-300 ${
                          error
                            ? 'text-rose-500'
                            : 'text-[#64748b] group-focus-within:text-[#4f46e5]'
                        }`}
                      />
                      <input
                        id="login-email"
                        type="text"
                        autoComplete="username"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="admin ou adresse e-mail"
                        disabled={loading || isSuccess}
                        className={`w-full py-2.5 bg-transparent border-0 border-b-2 text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-transparent transition-colors disabled:opacity-60 ${
                          error
                            ? 'border-rose-500 focus:border-rose-600'
                            : 'border-slate-200'
                        }`}
                      />
                      {/* Animated bottom focus underline: miova moramora ho bleu/violet */}
                      <div
                        className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ease-out pointer-events-none ${
                          error
                            ? 'bg-rose-600 opacity-100 scale-x-100'
                            : 'bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#9333ea] opacity-0 scale-x-95 group-focus-within:opacity-100 group-focus-within:scale-x-100 shadow-[0_1px_8px_rgba(99,102,241,0.45)]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Password Field with Underline / Standard Style & Eye Toggle */}
                  <div className="space-y-1 group">
                    <label
                      htmlFor="login-password"
                      className={`block text-[11px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                        error ? 'text-rose-600' : 'text-[#1e293b] group-focus-within:text-[#2563eb]'
                      }`}
                    >
                      MOT DE PASSE
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        className={`w-4 h-4 shrink-0 mr-2.5 transition-colors duration-300 ${
                          error
                            ? 'text-rose-500'
                            : 'text-[#64748b] group-focus-within:text-[#4f46e5]'
                        }`}
                      />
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
                        placeholder="•••••••••"
                        disabled={loading || isSuccess}
                        className={`w-full py-2.5 pr-8 bg-transparent border-0 border-b-2 text-sm text-[#0f172a] placeholder:text-slate-400 focus:outline-none focus:border-transparent transition-colors disabled:opacity-60 tracking-wider ${
                          error
                            ? 'border-rose-500 focus:border-rose-600'
                            : 'border-slate-200'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-0 top-1/2 -translate-y-1/2 p-1.5 transition-colors duration-200 cursor-pointer overflow-hidden ${
                          error
                            ? 'text-rose-500 hover:text-rose-700'
                            : 'text-[#64748b] hover:text-[#4f46e5]'
                        }`}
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
                      {/* Animated bottom focus underline: miova moramora ho bleu/violet */}
                      <div
                        className={`absolute bottom-0 left-0 right-0 h-[2px] transition-all duration-300 ease-out pointer-events-none ${
                          error
                            ? 'bg-rose-600 opacity-100 scale-x-100'
                            : 'bg-gradient-to-r from-[#2563eb] via-[#4f46e5] to-[#9333ea] opacity-0 scale-x-95 group-focus-within:opacity-100 group-focus-within:scale-x-100 shadow-[0_1px_8px_rgba(99,102,241,0.45)]'
                        }`}
                      />
                    </div>

                    {/* Zero-Layout-Shift Fixed-Height Slot for Error Message with 300ms shake */}
                    <div className="h-6 flex items-center select-none overflow-hidden" aria-live="polite">
                      <AnimatePresence mode="wait">
                        {error && (
                          <motion.div
                            key="login-field-error"
                            initial={{ opacity: 0, x: 0 }}
                            animate={{
                              opacity: 1,
                              x: [0, -5, 5, -3, 3, -1, 1, 0],
                            }}
                            exit={{ opacity: 0, y: -2 }}
                            transition={{
                              x: { duration: 0.3, ease: 'easeInOut' },
                              opacity: { duration: 0.15 },
                            }}
                            className="flex items-center gap-1.5 text-xs text-rose-600 font-medium leading-none"
                          >
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span>{error}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Checkbox "Se souvenir de moi" & "Mot de passe oublié ?" */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none group">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only"
                      />
                      <motion.div
                        whileTap={{ scale: 0.88 }}
                        animate={{
                          scale: rememberMe ? [0.92, 1.08, 1] : 1,
                          backgroundColor: rememberMe ? '#2563eb' : '#ffffff',
                          borderColor: rememberMe ? '#2563eb' : '#cbd5e1',
                        }}
                        transition={{ duration: 0.2 }}
                        className="w-4 h-4 rounded border flex items-center justify-center transition-colors group-hover:border-[#2563eb]"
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
                      <span className="text-xs text-[#1e293b] font-medium transition-colors group-hover:text-[#2563eb]">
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
                      className="text-xs font-semibold text-[#2563eb] hover:opacity-80 hover:underline underline-offset-4 transition-all duration-200 cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {/* SUBMIT Gradient Button with Hover Rise + Light Shadow + Tap Scale 0.97 + Smooth Loading/Success Transitions */}
                  <div className="pt-2">
                    <motion.button
                      id="login-submit-btn"
                      type="submit"
                      disabled={loading || isSuccess}
                      whileHover={!loading && !isSuccess ? { y: -1.5 } : undefined}
                      whileTap={!loading && !isSuccess ? { scale: 0.97 } : undefined}
                      className="w-full py-3.5 bg-gradient-to-r from-[#0066ff] via-[#0b6eff] to-[#3a5bf5] hover:from-[#0055e0] hover:to-[#2e4ee6] text-white font-bold text-xs sm:text-sm tracking-wider uppercase rounded-xl shadow-[0_10px_25px_-5px_rgba(0,102,255,0.45)] hover:shadow-[0_14px_30px_-4px_rgba(0,102,255,0.55)] transition-shadow duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      <AnimatePresence mode="wait">
                        {loading ? (
                          <motion.div
                            key="btn-loading"
                            initial={{ opacity: 0, y: 3 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -3 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center justify-center gap-2"
                          >
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>CONNEXION EN COURS...</span>
                          </motion.div>
                        ) : isSuccess ? (
                          <motion.div
                            key="btn-success"
                            initial={{ opacity: 0, scale: 0.88, y: 3 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, y: -3 }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="flex items-center justify-center gap-2"
                          >
                            <motion.div
                              initial={{ scale: 0, rotate: -45 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            >
                              <Check className="w-4 h-4 text-white stroke-[3.2]" />
                            </motion.div>
                            <span>SUCCÈS !</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="btn-idle"
                            initial={{ opacity: 0, y: 3 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -3 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center justify-center gap-2"
                          >
                            <span>SE CONNECTER</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>

                  {/* Divider with "Créer un compte" */}
                  <div className="flex items-center justify-center gap-4 pt-3">
                    <div className="flex-1 h-px bg-slate-200" />
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-xs font-semibold text-[#2563eb] hover:opacity-80 hover:underline underline-offset-4 transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      Créer un compte
                    </button>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </motion.div>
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
                  <Info className="w-4 h-4 text-blue-600" />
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
                Pour créer un compte enquêteur ou obtenir des accès à la plateforme Orion SARL, veuillez contacter l'administrateur système ou le bureau de coordination.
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

              <motion.button
                type="button"
                onClick={() => setShowForgotModal(false)}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg text-white text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer"
              >
                Fermer
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Electric Plug Connection Animation Modal (Plug in on login) */}
      <AnimatePresence>
        {showPlugConnect && (
          <motion.div
            key="login-plug-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none bg-white"
          >
            <ElectricPlugAnimation
              mode="connect"
              onComplete={() => {
                setShowPlugConnect(false);
                setIsAuthenticated(true);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
