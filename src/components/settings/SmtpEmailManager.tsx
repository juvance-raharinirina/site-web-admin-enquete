import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  Send,
  Eye,
  EyeOff,
  Check,
  ExternalLink,
  Copy,
  Key,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SmtpEmailManager: React.FC = () => {
  const { showToast, authCredentials } = useApp();

  const [loadingConfig, setLoadingConfig] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText('https://myaccount.google.com/apppasswords');
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Dedicated Gmail Form State
  const [user, setUser] = useState('raharinirinajuvance2611@gmail.com');
  const [pass, setPass] = useState('');
  const [fromName, setFromName] = useState('Orion SARL');
  const [fromEmail, setFromEmail] = useState('raharinirinajuvance2611@gmail.com');

  // Server state feedback
  const [hasStoredPassword, setHasStoredPassword] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const [testRecipient, setTestRecipient] = useState(
    authCredentials.email || 'raharinirinajuvance2611@gmail.com'
  );
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  // Load active SMTP configuration from backend
  const fetchConfig = async () => {
    try {
      setLoadingConfig(true);
      const res = await fetch('/api/smtp/config');
      const json = await res.json();
      if (json.success && json.data) {
        const d = json.data;
        setUser(d.user || authCredentials.email || 'raharinirinajuvance2611@gmail.com');
        setFromName(d.fromName || 'Orion SARL');
        setFromEmail(d.fromEmail || d.user || authCredentials.email || 'raharinirinajuvance2611@gmail.com');
        setHasStoredPassword(Boolean(d.hasPassword));
        setIsConfigured(Boolean(d.isConfigured));
      }
    } catch (err) {
      console.warn('Erreur chargement config SMTP:', err);
    } finally {
      setLoadingConfig(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  // Save SMTP Settings
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTestResult(null);

    let cleanUser = user.trim().toLowerCase();
    if (cleanUser.endsWith('.comz')) {
      cleanUser = cleanUser.replace(/\.comz$/i, '.com');
      setUser(cleanUser);
    }

    try {
      const payload: any = {
        preset: 'gmail',
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        user: cleanUser,
        fromName: fromName.trim(),
        fromEmail: fromEmail.trim().toLowerCase(),
      };

      if (pass.trim()) {
        payload.pass = pass.trim().replace(/\s+/g, '');
      }

      const res = await fetch('/api/smtp/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setHasStoredPassword(Boolean(json.data?.hasPassword));
        setIsConfigured(Boolean(json.data?.isConfigured));
        setIsConnected(Boolean(json.data?.isConnected));
        setPass(''); // Clear plain password field once safely stored

        if (json.data?.isConnected) {
          showToast({
            type: 'success',
            title: 'Gmail connecté avec succès !',
            message: 'Le serveur d\'e-mails Gmail est 100% opérationnel.',
          });
        } else if (json.data?.verifyError) {
          showToast({
            type: 'warning',
            title: 'Paramètres enregistrés',
            message: json.data.verifyError,
          });
        } else {
          showToast({
            type: 'success',
            title: 'Paramètres enregistrés',
            message: 'Configuration Gmail mise à jour avec succès.',
          });
        }
      } else {
        showToast({
          type: 'error',
          title: 'Erreur',
          message: json.error || 'Impossible d\'enregistrer la configuration.',
        });
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Erreur réseau',
        message: err.message || 'Échec de sauvegarde.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Test SMTP connection by sending a real email
  const handleTestSend = async () => {
    const targetEmail = testRecipient.trim().toLowerCase();
    if (!targetEmail) {
      showToast({
        type: 'error',
        title: 'Email requis',
        message: 'Veuillez saisir une adresse email pour le test.',
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    let cleanUser = user.trim().toLowerCase();
    if (cleanUser.endsWith('.comz')) {
      cleanUser = cleanUser.replace(/\.comz$/i, '.com');
    }

    try {
      const payload: any = {
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        user: cleanUser,
        fromName: fromName.trim(),
        fromEmail: fromEmail.trim().toLowerCase(),
        toEmail: targetEmail,
      };

      if (pass.trim()) {
        payload.pass = pass.trim().replace(/\s+/g, '');
      }

      const res = await fetch('/api/smtp/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setIsConnected(true);
        setTestResult({
          success: true,
          message: json.message || `E-mail de test envoyé à ${targetEmail} !`,
          latencyMs: json.latencyMs,
        });
        showToast({
          type: 'success',
          title: 'E-mail envoyé avec succès !',
          message: `Vérifiez votre boîte de réception ${targetEmail}.`,
        });
      } else {
        setTestResult({
          success: false,
          message: json.error || 'Échec du test Gmail',
          latencyMs: json.latencyMs,
        });
        showToast({
          type: 'error',
          title: 'Erreur d\'envoi Gmail',
          message: json.error || 'Échec d\'envoi.',
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Erreur réseau lors du test.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <Mail className="w-6 h-6 text-slate-800 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 text-base">
                Serveur d'Envoi d'E-mails Gmail (SMTP)
              </h3>
              {hasStoredPassword ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-700" />
                  Opérationnel
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  En attente
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Envoi direct et sécurisé des codes de réinitialisation vers votre boîte Gmail
            </p>
          </div>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Utilisateur / Email Gmail */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Adresse e-mail Gmail
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={user}
                onChange={(e) => {
                  setUser(e.target.value);
                  if (!fromEmail || fromEmail === user) {
                    setFromEmail(e.target.value);
                  }
                }}
                placeholder="raharinirinajuvance2611@gmail.com"
                required
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Mot de passe d'application */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-800">
                Mot de passe d'application (16 lettres)
              </label>
              {hasStoredPassword ? (
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                  <Check className="w-3 h-3" /> Enregistré
                </span>
              ) : null}
            </div>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder={hasStoredPassword ? '•••••••••••••••• (Actif - Saisir pour modifier)' : 'ex: qxux dlqo exbl bziq'}
                className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                title={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Accès direct rapide Google App Passwords */}
        <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Key className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-900">
                  Accès rapide :
                </span>
                <a
                  href="https://myaccount.google.com/apppasswords"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700 bg-white hover:bg-emerald-50 px-2 py-0.5 rounded-md border border-slate-200 hover:border-emerald-300 transition-colors"
                  title="Cliquer pour ouvrir le lien"
                >
                  <span>myaccount.google.com/apppasswords</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
              <p className="text-[11px] text-slate-500">
                Créez ou récupérez ici le mot de passe d'application Google à 16 lettres pour autoriser l'envoi direct des e-mails.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copiedLink ? 'Copié !' : 'Copier le lien'}</span>
            </button>

            <a
              href="https://myaccount.google.com/apppasswords"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs group cursor-pointer"
            >
              <span>Ouvrir Google</span>
              <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-white transition-colors" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Nom de l'expéditeur
            </label>
            <input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Orion SARL"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Adresse e-mail d'expédition (From)
            </label>
            <input
              type="email"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              placeholder="raharinirinajuvance2611@gmail.com"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Buttons Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-60"
          >
            {saving ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Enregistrer la configuration</span>
          </button>

          <span className="text-[11px] text-slate-400 text-center sm:text-right">
            Protocole sécurisé Google Gmail (smtp.gmail.com:465)
          </span>
        </div>
      </form>

      {/* Live Email Test Box */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-2">
          <Send className="w-4 h-4 text-emerald-600" />
          <h4 className="font-semibold text-slate-900 text-xs">
            Tester l'envoi d'un e-mail réel (Vérification de réception)
          </h4>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            value={testRecipient}
            onChange={(e) => setTestRecipient(e.target.value)}
            placeholder="Adresse e-mail de réception pour le test"
            className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-mono bg-slate-50 text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
          />
          <button
            type="button"
            onClick={handleTestSend}
            disabled={testing}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-60 shrink-0"
          >
            {testing ? (
              <>
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                <span>Envoi en cours...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Envoyer un e-mail de test</span>
              </>
            )}
          </button>
        </div>

        {/* Test Result Display */}
        {testResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-1 animate-in fade-in ${
              testResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="font-semibold">{testResult.message}</p>
                {testResult.latencyMs !== undefined && (
                  <p className="text-[10px] opacity-75 font-mono">
                    Temps de réponse : {testResult.latencyMs} ms
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
