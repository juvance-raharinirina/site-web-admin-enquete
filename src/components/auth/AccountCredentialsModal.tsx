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
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';

export const AccountCredentialsModal: React.FC = () => {
  const {
    isCredentialsModalOpen,
    setIsCredentialsModalOpen,
    authCredentials,
    updateAuthEmail,
    updateAuthPassword,
    deleteAuthCredentials,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'email' | 'password' | 'delete'>('email');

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

  // Feedback states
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
      setNewEmail(authCredentials.email);
      setEmailCurrentPassword('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setErrorMsg(null);
      setSuccessMsg(null);
      setShowDeleteConfirm(false);
      setDeletePasswordConfirm('');
      setDeleteErrorMsg(null);
    }
  }, [isCredentialsModalOpen, activeTab, authCredentials.email]);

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
  const formatDate = (isoString: string) => {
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

  // Submit email update
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!newEmail.trim()) {
      setErrorMsg('Veuillez renseigner une adresse e-mail valide.');
      return;
    }
    if (!emailCurrentPassword) {
      setErrorMsg('Veuillez saisir votre mot de passe actuel pour autoriser ce changement.');
      return;
    }

    const res = updateAuthEmail(newEmail, emailCurrentPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Erreur lors de la modification de l’adresse email.');
    } else {
      setSuccessMsg('Votre adresse e-mail de connexion a été mise à jour avec succès.');
      setEmailCurrentPassword('');
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  // Submit password update
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setErrorMsg('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('Le nouveau mot de passe doit comporter au moins 6 caractères.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }

    const res = updateAuthPassword(newPassword, currentPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Erreur lors de la modification du mot de passe.');
    } else {
      setSuccessMsg('Votre mot de passe a été modifié avec succès.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  // Execute credentials deletion
  const handleExecuteDelete = () => {
    setDeleteErrorMsg(null);
    if (authCredentials.password && deletePasswordConfirm !== authCredentials.password) {
      setDeleteErrorMsg('Mot de passe incorrect. Impossible de valider la suppression.');
      return;
    }
    deleteAuthCredentials();
  };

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
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[500px] md:w-[540px] bg-white shadow-2xl flex flex-col border-l border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Top Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md shrink-0">
                  <KeyRound className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                    Informations de connexion
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gérez vos identifiants d’accès et la sécurité du compte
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

            {/* Current Summary Pill */}
            <div className="px-6 py-3 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">Compte actif :</span>
                <span className="font-semibold text-slate-900 font-mono">
                  {authCredentials.email || 'Non défini'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Dernière màj : {formatDate(authCredentials.lastUpdated)}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-slate-200 px-6 pt-2 bg-white gap-2 shrink-0">
              <button
                id="drawer-tab-btn-email"
                type="button"
                onClick={() => {
                  setActiveTab('email');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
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
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === 'password'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Mot de passe</span>
              </button>

              <button
                id="drawer-tab-btn-delete"
                type="button"
                onClick={() => {
                  setActiveTab('delete');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === 'delete'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-slate-500 hover:text-rose-600'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Suppression</span>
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
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      L’adresse e-mail est votre identifiant d’accès principal au portail. Pour des raisons
                      de sécurité, votre mot de passe actuel vous est demandé pour confirmer ce changement.
                    </p>
                  </div>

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
                        placeholder="exemple@enquetes.mg"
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
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Enregistrer la nouvelle adresse email</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: MODIFIER MOT DE PASSE */}
              {activeTab === 'password' && (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Pour sécuriser votre compte, confirmez votre mot de passe actuel, puis saisissez
                      le nouveau mot de passe et répétez-le dans le champ de confirmation.
                    </p>
                  </div>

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
                        placeholder="Minimum 6 caractères"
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

                    {/* Password strength meter */}
                    {newPassword && (
                      <div className="mt-1.5 flex gap-1 items-center">
                        <div className={`h-1 flex-1 rounded-full ${passwordStrength.score >= 1 ? passwordStrength.color : 'bg-slate-200'}`} />
                        <div className={`h-1 flex-1 rounded-full ${passwordStrength.score >= 2 ? passwordStrength.color : 'bg-slate-200'}`} />
                        <div className={`h-1 flex-1 rounded-full ${passwordStrength.score >= 3 ? passwordStrength.color : 'bg-slate-200'}`} />
                      </div>
                    )}
                  </div>

                  {/* Confirmation nouveau mot de passe */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Confirmer le nouveau mot de passe
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <input
                        id="drawer-input-confirm-new-password"
                        type={showConfirmNewPassword ? 'text' : 'password'}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Retapez le nouveau mot de passe"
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
                      disabled={!currentPassword || !newPassword || newPassword !== confirmNewPassword}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <span>Confirmer la modification du mot de passe</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: SUPPRESSION DES INFORMATIONS DE CONNEXION */}
              {activeTab === 'delete' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/70 text-xs space-y-2.5">
                    <div className="flex items-center gap-2 font-bold text-rose-900 text-sm">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>Zone de suppression des informations de connexion</span>
                    </div>
                    <p className="text-rose-700 leading-relaxed">
                      Cette option permet d'effacer définitivement les identifiants de connexion (adresse e-mail et mot de passe)
                      enregistrés localement sur ce terminal ou navigateur.
                    </p>
                    <div className="pt-1 text-[11px] text-rose-800 font-mono space-y-1">
                      <p>• Effacement du cache d'authentification local</p>
                      <p>• Révocation immédiate de la session active</p>
                      <p>• Déconnexion automatique et retour à l'écran de connexion</p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                    <p className="font-semibold text-slate-800 mb-1">Impact sur les données d’enquêtes :</p>
                    <p className="text-[11px] leading-relaxed">
                      Vos enquêtes saisies et buffers locaux demeurent sécurisés sur la base. Seuls les accès
                      et informations de session du compte seront supprimés de ce poste de travail.
                    </p>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      id="drawer-trigger-delete-credentials-btn"
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Supprimer les informations de connexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span className="text-[11px] text-slate-400 font-mono">Chiffrement & validation sécurisée</span>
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

          {/* CONFIRMATION DIALOG BEFORE DELETION (Fenêtre de confirmation modale) */}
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
                    <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Confirmation de suppression
                      </h3>
                      <p className="text-xs text-slate-500">
                        Action critique irréversible sur cette session
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    Êtes-vous absolument certain de vouloir supprimer vos informations de connexion mémorisées sur ce terminal ?
                    Votre session sera immédiatement clôturée et vous devrez saisir de nouveaux identifiants valides pour vous reconnecter.
                  </p>

                  {/* Confirmation password input */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Saisissez votre mot de passe actuel pour valider :
                    </label>
                    <div className="relative">
                      <input
                        id="drawer-input-confirm-delete-password"
                        type={showDeletePassword ? 'text' : 'password'}
                        value={deletePasswordConfirm}
                        onChange={(e) => setDeletePasswordConfirm(e.target.value)}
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
                      <span>Oui, supprimer définitivement</span>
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
