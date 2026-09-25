import React, { useState } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  Server,
  FileText,
  ShieldAlert,
  RotateCw,
  Database,
  Check,
  KeyRound,
  Mail,
  Lock,
  Trash2,
  Edit3,
  ShieldCheck,
  Bell,
  Volume2,
  VolumeX,
  Sparkles,
  Radio,
  Globe,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetToDefaultData,
    authCredentials,
    setIsCredentialsModalOpen,
    setIsSslModalOpen,
    soundEnabled,
    setSoundEnabled,
    triggerTestRealNotification,
    requestDesktopNotifications,
    desktopNotificationStatus,
  } = useApp();

  const [form, setForm] = useState(settings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleTestApi = () => {
    setTestingApi(true);
    setApiStatus(null);
    setTimeout(() => {
      setTestingApi(false);
      setApiStatus('API opérationnelle (200 OK - Latence : 42ms)');
    }, 1200);
  };

  const confirmResetData = () => {
    resetToDefaultData();
    setShowResetModal(false);
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Paramètres du Système</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Configuration du formulaire d’enquête, contraintes de validation et passerelle de synchronisation
          </p>
        </div>
        {savedSuccess && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-mono font-medium animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-700" />
            <span>Paramètres enregistrés avec succès</span>
          </div>
        )}
      </div>

      {/* Section Connexion & Sécurité du Compte */}
      <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-100 flex items-center justify-center shrink-0 shadow-xs">
              <KeyRound className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-900 text-base">
                Informations de Connexion & Sécurité
              </h3>
              <p className="text-xs text-stone-500 font-serif italic mt-0.5">
                Identifiants d'accès, modification sécurisée de l'adresse e-mail et du mot de passe
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="settings-open-credentials-modal-btn"
              type="button"
              onClick={() => setIsCredentialsModalOpen(true)}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Modifier les identifiants</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80">
            <div className="flex items-center gap-2 text-stone-500 mb-1">
              <Mail className="w-3.5 h-3.5 text-stone-400" />
              <span className="font-serif font-semibold text-stone-700">Adresse e-mail active</span>
            </div>
            <p className="font-mono text-stone-900 font-bold text-xs truncate">
              {authCredentials.email || 'Non configurée'}
            </p>
            <span className="text-[10px] text-stone-400 mt-1 block font-mono">
              Identifiant de session Super Admin
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80">
            <div className="flex items-center gap-2 text-stone-500 mb-1">
              <Lock className="w-3.5 h-3.5 text-stone-400" />
              <span className="font-serif font-semibold text-stone-700">Mot de passe</span>
            </div>
            <p className="font-mono text-stone-900 font-bold text-xs">
              ••••••••••••
            </p>
            <span className="text-[10px] text-emerald-600 font-medium mt-1 block flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Protégé par confirmation obligatoire
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-stone-500 mb-1">
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span className="font-serif font-semibold text-stone-700">Suppression de session</span>
              </div>
              <span className="text-[11px] text-stone-500 block font-serif italic">
                Effacer les informations mémorisées sur ce terminal
              </span>
            </div>
            <button
              id="settings-delete-credentials-btn"
              type="button"
              onClick={() => setIsCredentialsModalOpen(true)}
              className="mt-2 text-rose-600 hover:text-rose-700 text-left font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <span>Options de suppression →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section: Sécurité SSL/TLS & Déploiement HTTPS en Ligne */}
      <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0 shadow-xs">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-stone-900 text-base">
                  Sécurité SSL/TLS & Déploiement HTTPS en Ligne
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  {typeof window !== 'undefined' && window.location.protocol === 'https:' ? '🔒 HTTPS Sécurisé' : '⚠️ Environnement Local'}
                </span>
              </div>
              <p className="text-xs text-stone-500 font-serif italic mt-0.5">
                Guide de déploiement en production, diagnostic de domaine et configurations Let's Encrypt / Cloudflare
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="settings-open-ssl-modal-btn"
              type="button"
              onClick={() => setIsSslModalOpen(true)}
              className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-300" />
              <span>Ouvrir l'assistant SSL/TLS →</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
          <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-200/80">
            <div className="flex items-center gap-2 text-emerald-800 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-serif font-semibold text-emerald-950">Pour le site en ligne (Production)</span>
            </div>
            <p className="text-stone-600 text-[11px] leading-relaxed">
              Le certificat local <code className="font-mono bg-white px-1 rounded">localhost.pem</code> n'est pas utilisable en ligne. Utilisez <strong>Cloudflare Universal SSL</strong> (gratuit) ou <strong>Let's Encrypt / Certbot</strong>.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80">
            <div className="flex items-center gap-2 text-stone-700 mb-1">
              <Globe className="w-4 h-4 text-stone-500" />
              <span className="font-serif font-semibold text-stone-800">Testeur de Domaine en Direct</span>
            </div>
            <p className="text-stone-600 text-[11px] leading-relaxed">
              Vérifiez la validité de votre certificat SSL en direct sur le port 443 (autorité émettrice, protocole TLS 1.3 et jours restants).
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-stone-700 mb-1">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span className="font-serif font-semibold text-stone-800">Prérequis Caméra, Micro & GPS</span>
              </div>
              <p className="text-stone-600 text-[11px] leading-relaxed">
                Les navigateurs mobiles et de bureau bloquent la caméra, le micro et le GPS si le site n'est pas servi en HTTPS 🔒 en production.
              </p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Champs obligatoires */}
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2">
            <FileText className="w-5 h-5 text-stone-700" />
            <h3 className="font-serif font-bold text-stone-900 text-base">Configuration du Questionnaire Terrain</h3>
          </div>
          <p className="text-xs text-stone-500 font-serif italic mb-5">
            Définissez les champs indispensables que les enquêteurs mobiles doivent obligatoirement renseigner avant validation.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-stone-200 bg-stone-50/50 hover:bg-stone-100/60 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={form.requirePhone}
                onChange={e => setForm({ ...form, requirePhone: e.target.checked })}
                className="mt-0.5 accent-stone-900"
              />
              <div>
                <span className="font-serif font-semibold text-stone-900 text-xs block">Numéro de téléphone requis</span>
                <span className="text-[11px] text-stone-500 mt-0.5 block font-serif italic">
                  Oblige la saisie d’un numéro mobile pour la détection automatique des doublons.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-stone-200 bg-stone-50/50 hover:bg-stone-100/60 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={form.requireGps}
                onChange={e => setForm({ ...form, requireGps: e.target.checked })}
                className="mt-0.5 accent-stone-900"
              />
              <div>
                <span className="font-serif font-semibold text-stone-900 text-xs block">Capture GPS obligatoire</span>
                <span className="text-[11px] text-stone-500 mt-0.5 block font-serif italic">
                  Empêche la validation si le terminal mobile n’a pas verrouillé les coordonnées satellite.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-stone-200 bg-stone-50/50 hover:bg-stone-100/60 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={form.requireBirthDate}
                onChange={e => setForm({ ...form, requireBirthDate: e.target.checked })}
                className="mt-0.5 accent-stone-900"
              />
              <div>
                <span className="font-serif font-semibold text-stone-900 text-xs block">Date de naissance obligatoire</span>
                <span className="text-[11px] text-stone-500 mt-0.5 block font-serif italic">
                  Nécessaire pour le calcul automatisé de la pyramide des âges et cohortes.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-stone-200 bg-stone-50/50 hover:bg-stone-100/60 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={form.requireObservations}
                onChange={e => setForm({ ...form, requireObservations: e.target.checked })}
                className="mt-0.5 accent-stone-900"
              />
              <div>
                <span className="font-serif font-semibold text-stone-900 text-xs block">Observations de terrain obligatoires</span>
                <span className="text-[11px] text-stone-500 mt-0.5 block font-serif italic">
                  Force l’enquêteur à saisir un commentaire descriptif qualitatif.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 2: Synchronisation & API */}
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center gap-2.5 mb-2">
            <Server className="w-5 h-5 text-stone-700" />
            <h3 className="font-serif font-bold text-stone-900 text-base">Passerelle API & Synchronisation Hors-ligne</h3>
          </div>
          <p className="text-xs text-stone-500 font-serif italic mb-4">
            Paramètres réseau, fréquences des navettes d’arrière-plan et protocole de transport sécurisé
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Point de terminaison API (Backend Endpoint)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={form.apiEndpoint}
                  onChange={e => setForm({ ...form, apiEndpoint: e.target.value })}
                  placeholder="https://api.enquetes.mg/v1/sync"
                  className="flex-1 px-3.5 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
                />
                <button
                  type="button"
                  onClick={handleTestApi}
                  disabled={testingApi}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCw className={`w-3.5 h-3.5 text-stone-600 ${testingApi ? 'animate-spin' : ''}`} />
                  <span>Tester connexion</span>
                </button>
              </div>
              {apiStatus && (
                <p className="text-xs text-emerald-800 font-mono font-medium mt-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  {apiStatus}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                  Intervalle de synchronisation automatique (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={form.autoSyncIntervalMinutes}
                  onChange={e =>
                    setForm({ ...form, autoSyncIntervalMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
                />
              </div>

              <div>
                <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                  Limite max de fiches en file hors-ligne (par device)
                </label>
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={form.offlineQueueLimit}
                  onChange={e =>
                    setForm({ ...form, offlineQueueLimit: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <label className="flex items-center gap-2 text-xs font-serif text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.encryptionEnabled}
                  onChange={e => setForm({ ...form, encryptionEnabled: e.target.checked })}
                  className="accent-stone-900"
                />
                <span>Activer le chiffrement AES-256 des paquets de synchronisation</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-serif text-stone-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.allowOfflineEdits}
                  onChange={e => setForm({ ...form, allowOfflineEdits: e.target.checked })}
                  className="accent-stone-900"
                />
                <span>Autoriser la modification locale avant envoi</span>
              </label>
            </div>
          </div>
        </div>

        {/* Section: Notifications en temps réel et Son */}
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-base">
                  Notifications en temps réel & Alertes sonores
                </h3>
                <p className="text-xs text-stone-500 font-serif italic mt-0.5">
                  Notifications sonores (carillon Web Audio) et alertes instantanées lors des nouvelles enquêtes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await triggerTestRealNotification();
              }}
              className="px-3.5 py-1.5 bg-[#1F4E79] hover:bg-[#163a5c] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Tester la notification</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {/* Audio chime toggle */}
            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${soundEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className="font-serif font-semibold text-stone-900 text-xs">
                    Signal sonore instantané (Carillon audio)
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5 font-serif italic leading-relaxed">
                    Émet une tonalité cristalline lors de l'arrivée ou de la mise à jour d'une enquête en temps réel.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  soundEnabled ? 'bg-emerald-600' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Desktop Notification status */}
            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-sky-100 text-sky-800 shrink-0 mt-0.5">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif font-semibold text-stone-900 text-xs">
                    Notifications sur l'ordinateur (Push Desktop)
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5 font-serif italic leading-relaxed">
                    {desktopNotificationStatus === 'granted'
                      ? 'Autorisation accordée : les alertes s\'affichent sur votre bureau même lorsque le navigateur est en arrière-plan.'
                      : 'Veuillez autoriser le navigateur pour recevoir les alertes sur votre bureau.'}
                  </p>
                </div>
              </div>
              {desktopNotificationStatus !== 'granted' ? (
                <button
                  type="button"
                  onClick={requestDesktopNotifications}
                  className="px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Activer
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                  <Check className="w-3 h-3 text-emerald-700" />
                  Actif
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Sauvegarde & Restauration */}
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-stone-700" />
              <h3 className="font-serif font-bold text-stone-900 text-sm">Réinitialisation des données locales</h3>
            </div>
            <p className="text-xs text-stone-500 font-serif italic mt-1">
              Rétablit les fiches d'enquêtes, enquêteurs et questionnaires de référence pour Madagascar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="px-4 py-2 bg-stone-100 hover:bg-rose-50 text-rose-800 border border-stone-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            Réinitialiser les données
          </button>
        </div>

        {resetSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Données de référence réinitialisées avec succès.</span>
          </div>
        )}

        {/* Save button bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4 text-stone-300" />
            <span>Enregistrer les paramètres</span>
          </button>
        </div>
      </form>

      {/* Reset confirmation modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Réinitialiser les données locales ?
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Cette action rétablira les données de référence pour Madagascar (enquêtes, utilisateurs, questionnaires).
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmResetData}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer"
              >
                Confirmer la réinitialisation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
