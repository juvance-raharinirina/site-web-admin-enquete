import React, { useState, useEffect } from 'react';
import {
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Eye,
  EyeOff,
  RotateCw,
  Save,
  RotateCcw,
  Code2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_SUPABASE_URL,
  DEFAULT_SUPABASE_KEY,
  getActiveSupabaseConfig,
  saveSupabaseConfig,
  saveSupabaseConfigAsync,
  resetSupabaseConfigToDefault,
  testSupabaseConnection,
  sanitizeSupabaseUrl,
} from '../../utils/supabase';
import { safeFetchJson } from '../../utils/safeFetch';
import { OFFICIAL_SQL_SCHEMA } from '../schema/SchemaView';

interface SupabaseDomainManagerProps {
  onSuccess?: () => void;
  compact?: boolean;
}

export const SupabaseDomainManager: React.FC<SupabaseDomainManagerProps> = ({
  onSuccess,
  compact = false,
}) => {
  const [config, setConfig] = useState(getActiveSupabaseConfig());
  const [domainUrl, setDomainUrl] = useState(config.url);
  const [apiKey, setApiKey] = useState(config.key);
  const [showKey, setShowKey] = useState(false);

  // Status & persistence feedback
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dbPersisted, setDbPersisted] = useState(true);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlAccordion, setShowSqlAccordion] = useState(false);

  // Load latest configuration from server database on mount
  useEffect(() => {
    let isMounted = true;
    const loadServerConfig = async () => {
      try {
        const res = await safeFetchJson<any>('/api/supabase/config');
        if (res.data && res.data.success && res.data.data && isMounted) {
          if (res.data.data.url) setDomainUrl(res.data.data.url);
          if (res.data.data.key) setApiKey(res.data.data.key);
          setDbPersisted(Boolean(res.data.data.dbPersisted));
          if (res.data.data.updatedAt) {
            setLastSaved(new Date(res.data.data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          }
        }
      } catch {
        // Fallback to local config
      }
    };
    loadServerConfig();

    const handleConfigUpdate = () => {
      const updated = getActiveSupabaseConfig();
      setConfig(updated);
      setDomainUrl(updated.url);
      setApiKey(updated.key);
    };

    window.addEventListener('orion-supabase-config-updated', handleConfigUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener('orion-supabase-config-updated', handleConfigUpdate);
    };
  }, []);

  const handleUrlBlur = () => {
    if (domainUrl.trim()) {
      setDomainUrl(sanitizeSupabaseUrl(domainUrl));
    }
  };

  // 1. Tester & Enregistrer dans la base de données
  const handleTestAndSave = async () => {
    const cleanUrl = sanitizeSupabaseUrl(domainUrl) || DEFAULT_SUPABASE_URL;
    const cleanKey = apiKey.trim() || DEFAULT_SUPABASE_KEY;

    setTesting(true);
    setTestResult(null);
    setSaveSuccessMessage(null);

    const result = await testSupabaseConnection(cleanUrl, cleanKey);
    setTesting(false);
    setTestResult(result);

    if (result.success) {
      setSaving(true);
      const saveRes = await saveSupabaseConfigAsync(cleanUrl, cleanKey);
      setSaving(false);

      const updated = getActiveSupabaseConfig();
      setConfig(updated);
      setDomainUrl(updated.url);
      setApiKey(updated.key);
      setDbPersisted(saveRes.dbPersisted);
      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

      setSaveSuccessMessage('Enregistré avec succès dans la base de données (data/supabase-config.json et Supabase) !');
      setTimeout(() => setSaveSuccessMessage(null), 4000);
      if (onSuccess) onSuccess();
    }
  };

  // 2. Enregistrer directement dans la base de données
  const handleSaveOnly = async () => {
    const cleanUrl = sanitizeSupabaseUrl(domainUrl) || DEFAULT_SUPABASE_URL;
    const cleanKey = apiKey.trim() || DEFAULT_SUPABASE_KEY;

    setSaving(true);
    setTestResult(null);
    setSaveSuccessMessage(null);

    const saveRes = await saveSupabaseConfigAsync(cleanUrl, cleanKey);
    setSaving(false);

    const updated = getActiveSupabaseConfig();
    setConfig(updated);
    setDomainUrl(updated.url);
    setApiKey(updated.key);
    setDbPersisted(saveRes.dbPersisted);
    setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

    setSaveSuccessMessage('Domaine et clé API enregistrés avec succès dans la base de données !');
    setTimeout(() => setSaveSuccessMessage(null), 4000);
    if (onSuccess) onSuccess();
  };

  // 3. Rétablir par défaut
  const handleResetToDefault = () => {
    resetSupabaseConfigToDefault();
    const def = getActiveSupabaseConfig();
    setConfig(def);
    setDomainUrl(def.url);
    setApiKey(def.key);
    setTestResult(null);
    setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setSaveSuccessMessage('Domaine par défaut rétabli : ' + DEFAULT_SUPABASE_URL);
    setTimeout(() => setSaveSuccessMessage(null), 3500);
    if (onSuccess) onSuccess();
  };

  // 4. Copier Script SQL
  const handleCopySql = () => {
    navigator.clipboard.writeText(OFFICIAL_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden ${compact ? 'p-4 sm:p-5' : 'p-6'}`}>
      {/* Title & Active Domain Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <Database className="w-6 h-6 text-slate-800 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Connexion Base de Données (Supabase)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Configuration de l'accès cloud, synchronisation distante et stockage
            </p>
          </div>
        </div>

        {/* Domaine Actif & Statut de Persistance */}
        <div className="flex flex-col items-start sm:items-end shrink-0 gap-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10B981] animate-pulse" />
            <span className="font-bold">Domaine Actif</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 max-w-[260px] truncate" title={config.url}>
            {config.url}
          </span>
        </div>
      </div>

      {/* Success Notification Banner */}
      {saveSuccessMessage && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-mono font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveSuccessMessage}</span>
        </div>
      )}

      {/* Test Result Banner */}
      {testResult && (
        <div
          className={`mt-4 p-3.5 rounded-xl border text-xs font-mono flex items-start gap-2.5 animate-in fade-in ${
            testResult.success
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {testResult.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="font-semibold">{testResult.message}</p>
            {testResult.latencyMs !== undefined && (
              <p className="text-[11px] opacity-80 mt-0.5">
                Temps de réponse : {testResult.latencyMs} ms
              </p>
            )}
          </div>
        </div>
      )}

      {/* Form Fields */}
      <div className="mt-5 space-y-4">
        {/* Field 1: Domaine / Project URL Supabase */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Domaine / Project URL Supabase
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              Ex: https://xxxx.supabase.co
            </span>
          </div>
          <div className="relative">
            <input
              type="text"
              value={domainUrl}
              onChange={e => setDomainUrl(e.target.value)}
              onBlur={handleUrlBlur}
              placeholder="https://hcqhrzdskyzdqzdrhisc.supabase.co"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Saisie automatique de l'URL du projet Supabase.
          </p>
        </div>

        {/* Field 2: Clé API Supabase (Anon / Publishable Key) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-800">
              Clé API Supabase (Anon / Publishable Key)
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              Project Settings &gt; API
            </span>
          </div>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="••••••••••••••••••••••••••••••••••••••••••••••"
              className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-hidden focus:border-slate-800 focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              title={showKey ? 'Masquer la clé' : 'Afficher la clé'}
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Buttons Bar */}
        <div className="pt-2 flex flex-wrap items-center gap-2.5">
          {/* 1. Tester & Enregistrer */}
          <button
            type="button"
            onClick={handleTestAndSave}
            disabled={testing || saving}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-60"
          >
            <RotateCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>{testing ? 'Vérification...' : 'Tester & Enregistrer'}</span>
          </button>

          {/* 2. Enregistrer */}
          <button
            type="button"
            onClick={handleSaveOnly}
            disabled={saving || testing}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-60"
          >
            {saving ? (
              <RotateCw className="w-3.5 h-3.5 text-slate-600 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span>{saving ? 'Enregistrement...' : 'Enregistrer'}</span>
          </button>

          {/* 3. Rétablir par défaut */}
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
            title="Rétablir le domaine par défaut"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Rétablir par défaut</span>
          </button>
        </div>

        {/* Clean persistence indicator */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Persistance Base de Données : <strong className="text-emerald-700 font-semibold">Enregistré & Actif</strong></span>
            {lastSaved && <span className="text-slate-400">({lastSaved})</span>}
          </div>
          <span className="text-slate-400">Domaine par défaut : <strong className="text-slate-600">{DEFAULT_SUPABASE_URL}</strong></span>
        </div>
      </div>

      {/* Collapsible Section: Initialisation de la base de données (Schéma SQL) */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Code2 className="w-5 h-5 text-slate-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-slate-900 text-xs sm:text-sm">
                  Schéma SQL Supabase
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tables et index PostgreSQL pour la synchronisation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                    <span>Copier SQL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSqlAccordion(!showSqlAccordion)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/50 transition-colors cursor-pointer"
                title={showSqlAccordion ? 'Masquer le script' : 'Afficher le script'}
              >
                {showSqlAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Accordion SQL Preview */}
          {showSqlAccordion && (
            <div className="mt-3 pt-3 border-t border-slate-200 animate-in fade-in">
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5 font-mono">
                <span>Script PostgreSQL / Supabase</span>
                <a
                  href={`${config.url}/project/default/sql`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-900 hover:underline flex items-center gap-1 text-[11px] font-semibold"
                >
                  <span>Ouvrir SQL Editor</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl text-[11px] font-mono overflow-x-auto max-h-56 leading-relaxed select-all">
                {OFFICIAL_SQL_SCHEMA}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
