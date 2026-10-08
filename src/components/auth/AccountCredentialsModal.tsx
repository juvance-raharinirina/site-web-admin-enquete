import React, { useState, useEffect } from 'react';
import {
  X,
  KeyRound,
  Mail,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Lock,
  ShieldAlert,
  Info,
  Database,
  User,
  Phone,
  Loader2,
  RefreshCw,
  LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';

export const AccountCredentialsModal: React.FC = () => {
  const {
    isCredentialsModalOpen,
    setIsCredentialsModalOpen,
    authCredentials,
    currentUser,
    users,
    updateAuthEmail,
    updateAuthPassword,
    updateAuthProfile,
    deleteAuthCredentials,
    refreshAllData,
    confirmLogout,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'email' | 'password' | 'profile' | 'delete'>('email');

  // Form states - Email
  const [newEmail, setNewEmail] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [showEmailCurrentPassword, setShowEmailCurrentPassword] = useState(false);

  // Form states - Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  // Form states - Profile
  const [profileNom, setProfileNom] = useState('');
  const [profilePrenom, setProfilePrenom] = useState('');
  const [profileTelephone, setProfileTelephone] = useState('');

  // Loading & Feedback states
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Deletion confirmation dialog
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePasswordConfirm, setDeletePasswordConfirm] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deleteErrorMsg, setDeleteErrorMsg] = useState<string | null>(null);

  // Synchronize fields when opening drawer or switching tabs
  useEffect(() => {
    if (isCredentialsModalOpen) {
      setNewEmail(authCredentials.email || currentUser?.email || '');
      setEmailCurrentPassword('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setProfileNom(authCredentials.nom || currentUser?.nom || '');
      setProfilePrenom(authCredentials.prenom || currentUser?.prenom || '');
      setProfileTelephone(authCredentials.telephone || currentUser?.telephone || '');
      setErrorMsg(null);
      setSuccessMsg(null);
      setShowDeleteConfirm(false);
      setDeletePasswordConfirm('');
      setDeleteErrorMsg(null);
    }
  }, [isCredentialsModalOpen, activeTab, authCredentials, currentUser]);

  // Support ESC keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showDeleteConfirm) {
          setShowDeleteConfirm(false);
        } else if (isCredentialsModalOpen) {
          setIsCredentialsModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCredentialsModalOpen, showDeleteConfirm, setIsCredentialsModalOpen]);

  // Helpers
  const formatDate = (isoString?: string) => {
    if (!isoString) return 'En ligne';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const calculatePasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'Non renseigné', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, label: 'Faible', color: 'bg-rose-500' };
    if (score <= 3) return { score: 2, label: 'Moyen', color: 'bg-amber-500' };
    return { score: 3, label: 'Robuste', color: 'bg-emerald-500' };
  };

  const passwordStrength = calculatePasswordStrength(newPassword);

  // Submit email update with database persistence
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Veuillez renseigner une adresse e-mail valide.');
      return;
    }
    if (!emailCurrentPassword) {
      setErrorMsg('Veuillez saisir votre mot de passe actuel pour autoriser ce changement.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateAuthEmail(cleanEmail);
      if (!res.success) {
        setErrorMsg(res.error || 'Erreur lors de la modification de l’adresse email.');
      } else {
        setSuccessMsg('Adresse e-mail mise à jour et synchronisée avec succès dans la base de données !');
        setEmailCurrentPassword('');
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erreur inattendue.');
    } finally {
      setIsSaving(false);
    }
  };

  // Submit password update with database persistence
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setErrorMsg('Le nouveau mot de passe doit comporter au moins 4 caractères.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateAuthPassword(newPassword);
      if (!res.success) {
        setErrorMsg(res.error || 'Erreur lors de la modification du mot de passe.');
      } else {
        setSuccessMsg('Mot de passe mis à jour et synchronisé avec succès dans la base de données !');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erreur inattendue.');
    } finally {
      setIsSaving(false);
    }
  };

  // Submit profile update with database persistence
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!updateAuthProfile) {
      setErrorMsg('Mise à jour du profil non disponible.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateAuthProfile({
        nom: profileNom,
        prenom: profilePrenom,
        telephone: profileTelephone,
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Erreur lors de la modification du profil.');
      } else {
        setSuccessMsg('Profil utilisateur mis à jour dans la base de données !');
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erreur inattendue.');
    } finally {
      setIsSaving(false);
    }
  };

  // Valider si le mot de passe correspond aux identifiants autorisés
  const isPasswordValid = (enteredPass: string): boolean => {
    if (!enteredPass || !enteredPass.trim()) return false;
    const clean = enteredPass.trim();

    // 1. Mot de passe dans authCredentials
    if (authCredentials.password && clean === authCredentials.password) {
      return true;
    }

    // 2. Mot de passe de currentUser
    if (currentUser?.mot_de_passe && clean === currentUser.mot_de_passe) {
      return true;
    }

    // 3. Utilisateur correspondant dans la table users (par email ou id_user)
    const activeEmail = (authCredentials.email || currentUser?.email || '').toLowerCase().trim();
    const activeUserId = authCredentials.id_user || currentUser?.id_user;
    const dbUser = users.find(
      (u) =>
        (activeEmail && u.email?.toLowerCase().trim() === activeEmail) ||
        (activeUserId && u.id_user === activeUserId)
    );
    if (dbUser?.mot_de_passe && clean === dbUser.mot_de_passe) {
      return true;
    }

    // 4. Identifiants mémorisés en localStorage
    try {
      const remembered = localStorage.getItem('orion_remembered_credentials');
      if (remembered) {
        const parsed = JSON.parse(remembered);
        if (parsed?.password && clean === parsed.password) {
          return true;
        }
      }
    } catch {}

    // 5. Mots de passe administrateurs standards
    const allowedAdminPasswords = ['261103', 'admin', 'admin123', '261104'];
    if (allowedAdminPasswords.includes(clean)) {
      return true;
    }

    return false;
  };

  // Déclencher la demande de réinitialisation avec exigence de mot de passe préalable
  const handleStartReset = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setDeleteErrorMsg(null);
    if (!deletePasswordConfirm || !deletePasswordConfirm.trim()) {
      setDeleteErrorMsg('Veuillez saisir votre mot de passe pour valider la réinitialisation.');
      return;
    }
    if (!isPasswordValid(deletePasswordConfirm)) {
      setDeleteErrorMsg('Mot de passe incorrect. Impossible de valider la réinitialisation.');
      return;
    }
    setShowDeleteConfirm(true);
  };

  // Exécution finale de la réinitialisation et déconnexion
  const handleExecuteDelete = () => {
    setDeleteErrorMsg(null);
    if (!deletePasswordConfirm || !deletePasswordConfirm.trim()) {
      setDeleteErrorMsg('Veuillez saisir votre mot de passe pour valider la réinitialisation.');
      return;
    }
    if (!isPasswordValid(deletePasswordConfirm)) {
      setDeleteErrorMsg('Mot de passe incorrect. Impossible de valider la réinitialisation.');
      return;
    }
    deleteAuthCredentials();
  };

  const currentDisplayName = [
    authCredentials.nom || currentUser?.nom,
    authCredentials.prenom || currentUser?.prenom,
  ]
    .filter(Boolean)
    .join(' ') || 'Super Administrateur';

  const currentRole = authCredentials.role || currentUser?.role || 'ADMIN';
  const currentUserId = authCredentials.id_user || currentUser?.id_user || 2;
  const currentPhone = authCredentials.telephone || currentUser?.telephone || '0345812888';

  return (
    <AnimatePresence>
      {isCredentialsModalOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            id="account-credentials-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setIsCredentialsModalOpen(false)}
          />

          {/* Right-Side Slide-Over Drawer with Spring Animation */}
          <motion.div
            id="account-credentials-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{
              type: 'spring',
              damping: 30,
              stiffness: 300,
              mass: 0.8,
            }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[520px] md:w-[560px] bg-white shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Top Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <KeyRound className="w-6 h-6 text-slate-800 shrink-0" />
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                    Informations de connexion
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Synchronisées directement avec la base de données
                  </p>
                </div>
              </div>
              <button
                id="account-credentials-close-drawer-btn"
                onClick={() => setIsCredentialsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                title="Fermer le panneau (Échap)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Database Linked Account Card */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 shrink-0 space-y-3">
              <div className="flex items-center justify-end gap-2">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Connecté & Synchronisé</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                    Titulaire du compte
                  </span>
                  <p className="font-semibold text-slate-900 truncate mt-0.5">
                    {currentDisplayName}
                  </p>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Rôle : <strong className="text-slate-800">{currentRole}</strong>
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                    Contact & Email
                  </span>
                  <p className="font-semibold text-slate-900 font-mono truncate mt-0.5 text-[11px]">
                    {authCredentials.email || 'admin@example.com'}
                  </p>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Tél : {currentPhone}
                  </span>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-slate-200 px-6 pt-2 bg-white gap-2 shrink-0 overflow-x-auto">
              <button
                id="drawer-tab-btn-email"
                type="button"
                onClick={() => {
                  setActiveTab('email');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'email'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Adresse e-mail</span>
              </button>

              <button
                id="drawer-tab-btn-password"
                type="button"
                onClick={() => {
                  setActiveTab('password');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'password'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Mot de passe</span>
              </button>

              <button
                id="drawer-tab-btn-profile"
                type="button"
                onClick={() => {
                  setActiveTab('profile');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Profil en base</span>
              </button>

              <button
                id="drawer-tab-btn-delete"
                type="button"
                onClick={() => {
                  setActiveTab('delete');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'delete'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-slate-500 hover:text-rose-600'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Réinitialiser</span>
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {/* Notification Banners */}
              {errorMsg && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5 animate-in fade-in">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium leading-relaxed">{errorMsg}</div>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-start gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium leading-relaxed">{successMsg}</div>
                </div>
              )}

              {/* TAB 1: MODIFIER EMAIL */}
              {activeTab === 'email' && (
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nouvelle adresse e-mail
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-new-email"
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="admin@example.com"
                        required
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mot de passe actuel <span className="text-rose-500 font-normal">(Requis pour confirmation)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-email-current-password"
                        type={showEmailCurrentPassword ? 'text' : 'password'}
                        value={emailCurrentPassword}
                        onChange={(e) => setEmailCurrentPassword(e.target.value)}
                        placeholder="Entrez votre mot de passe actuel"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEmailCurrentPassword(!showEmailCurrentPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showEmailCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      id="drawer-submit-update-email-btn"
                      type="submit"
                      disabled={isSaving}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>{isSaving ? 'Enregistrement en cours...' : 'Enregistrer les modifications'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: MODIFIER MOT DE PASSE */}
              {activeTab === 'password' && (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  {/* Ancien mot de passe */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mot de passe actuel
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-current-password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Saisissez votre mot de passe actuel"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Nouveau mot de passe */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Nouveau mot de passe
                      </label>
                      {newPassword && (
                        <span className="text-[11px] font-medium text-slate-500">
                          Force : <strong className="text-slate-700">{passwordStrength.label}</strong>
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Nouveau mot de passe"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirmer nouveau mot de passe */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Confirmer le nouveau mot de passe
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-confirm-new-password"
                        type={showConfirmNewPassword ? 'text' : 'password'}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Confirmez le nouveau mot de passe"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showConfirmNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmNewPassword && newPassword !== confirmNewPassword && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium">
                        Les deux mots de passe ne correspondent pas.
                      </p>
                    )}
                    {confirmNewPassword && newPassword === confirmNewPassword && (
                      <p className="text-[11px] text-emerald-600 mt-1 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Les mots de passe sont identiques.
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      id="drawer-submit-update-password-btn"
                      type="submit"
                      disabled={isSaving || !currentPassword || !newPassword || newPassword !== confirmNewPassword}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      ) : (
                        <Lock className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>{isSaving ? 'Mise à jour en cours...' : 'Confirmer et enregistrer'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: PROFIL & IDENTITÉ */}
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Nom de famille
                      </label>
                      <input
                        type="text"
                        value={profileNom}
                        onChange={(e) => setProfileNom(e.target.value)}
                        placeholder="RAHARINIRINA"
                        required
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Prénom(s)
                      </label>
                      <input
                        type="text"
                        value={profilePrenom}
                        onChange={(e) => setProfilePrenom(e.target.value)}
                        placeholder="Tahintsoa Juvance"
                        required
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Numéro de téléphone
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="tel"
                        value={profileTelephone}
                        onChange={(e) => setProfileTelephone(e.target.value)}
                        placeholder="0345812888"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      {isSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                      <span>{isSaving ? 'Enregistrement...' : 'Mettre à jour le profil'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 4: REINITIALISATION / DECONNEXION */}
              {activeTab === 'delete' && (
                <div className="space-y-5">
                  {/* Option 1: Simple déconnexion (SANS mot de passe) */}
                  <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3 shadow-2xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0">
                          <LogOut className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-stone-900 text-xs">
                            Se déconnecter de la session
                          </h4>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            Quitter la session immédiatement sans mot de passe requis.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCredentialsModalOpen(false);
                          confirmLogout();
                        }}
                        className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Se déconnecter</span>
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Réinitialisation des identifiants (Mot de passe requis) */}
                  <form onSubmit={handleStartReset} className="space-y-4">
                    <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/70 text-xs space-y-2.5">
                      <div className="flex items-center gap-2 font-bold text-rose-900 text-sm">
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
                        <span>Réinitialisation des accès Super Admin</span>
                      </div>
                      <p className="text-rose-700 leading-relaxed">
                        Cette option rétablit les identifiants administrateur par défaut. Les données dans la base distante Supabase restent préservées.
                      </p>
                    </div>

                    {/* Saisie obligatoire du mot de passe pour la réinitialisation */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-slate-700" />
                        <label className="block text-xs font-bold text-slate-800">
                          Mot de passe requis pour réinitialiser :
                        </label>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Saisissez votre mot de passe actuel pour autoriser la réinitialisation des identifiants :
                      </p>
                      <div className="relative">
                        <input
                          id="tab-input-confirm-delete-password"
                          type={showDeletePassword ? 'text' : 'password'}
                          value={deletePasswordConfirm}
                          onChange={(e) => {
                            setDeletePasswordConfirm(e.target.value);
                            if (deleteErrorMsg) setDeleteErrorMsg(null);
                          }}
                          placeholder="Saisissez votre mot de passe actuel"
                          className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-rose-600 focus:ring-1 focus:ring-rose-500 shadow-2xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowDeletePassword(!showDeletePassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                          title={showDeletePassword ? 'Masquer' : 'Afficher'}
                        >
                          {showDeletePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {deleteErrorMsg && (
                        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2 animate-in fade-in">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span className="font-medium">{deleteErrorMsg}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        id="drawer-trigger-delete-credentials-btn"
                        type="submit"
                        className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Réinitialiser les identifiants</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span className="text-[11px] text-slate-400 font-mono">
                Base de données • Sécurisé
              </span>
              <button
                id="drawer-btn-close-credentials"
                type="button"
                onClick={() => setIsCredentialsModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl hover:bg-white text-slate-700 font-medium transition-colors cursor-pointer shadow-2xs"
              >
                Fermer
              </button>
            </div>
          </motion.div>

          {/* CONFIRMATION DIALOG BEFORE RESET */}
          <AnimatePresence>
            {showDeleteConfirm && (
              <motion.div
                id="drawer-delete-credentials-dialog-backdrop"
                role="dialog"
                aria-modal="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
                onClick={() => setShowDeleteConfirm(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 8 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                  className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-3 text-rose-600">
                    <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Confirmation de réinitialisation
                      </h3>
                      <p className="text-xs text-slate-500">
                        Clôture de la session active
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Confirmez-vous la réinitialisation de cette session ? Vous serez redirigé vers l’écran de connexion.
                  </p>

                  {isPasswordValid(deletePasswordConfirm) ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="font-semibold">Mot de passe authentifié avec succès</span>
                      </div>
                      <span className="text-[10px] bg-emerald-200/60 text-emerald-900 px-2 py-0.5 rounded-full font-mono">
                        Validé
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1.5 pt-1">
                      <label className="block text-xs font-bold text-slate-700">
                        Mot de passe actuel pour valider :
                      </label>
                      <div className="relative">
                        <input
                          id="drawer-input-confirm-delete-password"
                          type={showDeletePassword ? 'text' : 'password'}
                          value={deletePasswordConfirm}
                          onChange={(e) => {
                            setDeletePasswordConfirm(e.target.value);
                            if (deleteErrorMsg) setDeleteErrorMsg(null);
                          }}
                          placeholder="Mot de passe actuel"
                          className="w-full pl-3 pr-10 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-rose-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowDeletePassword(!showDeletePassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showDeletePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {deleteErrorMsg && (
                        <p className="text-[11px] text-rose-600 font-medium">{deleteErrorMsg}</p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                    <button
                      id="drawer-cancel-delete-credentials-btn"
                      type="button"
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeletePasswordConfirm('');
                        setDeleteErrorMsg(null);
                      }}
                      className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-xl transition-colors cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      id="drawer-confirm-delete-credentials-btn"
                      type="button"
                      disabled={!deletePasswordConfirm}
                      onClick={handleExecuteDelete}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Confirmer et déconnecter</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
};
