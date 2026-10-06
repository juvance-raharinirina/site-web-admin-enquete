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
} from 'lucide-react';
import {
  DEFAULT_SUPABASE_URL,
  DEFAULT_SUPABASE_KEY,
  getActiveSupabaseConfig,
  saveSupabaseConfig,
  resetSupabaseConfigToDefault,
  testSupabaseConnection,
  sanitizeSupabaseUrl,
} from '../../utils/supabase';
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

  // Status & feedback
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [showSqlAccordion, setShowSqlAccordion] = useState(false);

  useEffect(() => {
    const handleConfigUpdate = () => {
      const updated = getActiveSupabaseConfig();
      setConfig(updated);
      setDomainUrl(updated.url);
      setApiKey(updated.key);
    };

    window.addEventListener('orion-supabase-config-updated', handleConfigUpdate);
    return () => window.removeEventListener('orion-supabase-config-updated', handleConfigUpdate);
  }, []);

  const handleUrlBlur = () => {
    if (domainUrl.trim()) {
      setDomainUrl(sanitizeSupabaseUrl(domainUrl));
    }
  };

  // 1. Tester & Enregistrer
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
      saveSupabaseConfig(cleanUrl, cleanKey);
      const updated = getActiveSupabaseConfig();
      setConfig(updated);
      setDomainUrl(updated.url);
      setSaveSuccessMessage('Configuration enregistrée et connexion établie avec succès !');
      setTimeout(() => setSaveSuccessMessage(null), 4000);
      if (onSuccess) onSuccess();
    }
  };

  // 2. Enregistrer
  const handleSaveOnly = () => {
    const cleanUrl = sanitizeSupabaseUrl(domainUrl) || DEFAULT_SUPABASE_URL;
    const cleanKey = apiKey.trim() || DEFAULT_SUPABASE_KEY;

    saveSupabaseConfig(cleanUrl, cleanKey);
    const updated = getActiveSupabaseConfig();
    setConfig(updated);
    setDomainUrl(updated.url);
    setApiKey(updated.key);

    setTestResult(null);
    setSaveSuccessMessage('Domaine et clé API enregistrés avec succès.');
    setTimeout(() => setSaveSuccessMessage(null), 3500);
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
    <div className={`bg-white dark:bg-[#242526] rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden ${compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'}`}>
      {/* Title & Active Domain Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-stone-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0066FF]/10 text-[#0066FF] flex items-center justify-center shrink-0 shadow-xs border border-[#0066FF]/20">
            <Database className="w-5 h-5 text-[#0066FF]" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base sm:text-lg">
              Connexion & Domaine Supabase
            </h3>
            <p className="text-xs text-stone-500 font-serif italic mt-0.5 leading-relaxed">
              Configuration de l'accès à la base de données cloud et stockage des médias
            </p>
          </div>
        </div>

        {/* Domaine Actif Badge */}
        <div className="flex flex-col items-start sm:items-end shrink-0">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10B981] animate-pulse" />
            <span className="font-bold">Domaine Actif</span>
          </div>
          <span className="text-[11px] font-mono text-stone-600 mt-1 max-w-[260px] truncate" title={config.url}>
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
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-serif font-bold text-stone-800">
              Domaine / Project URL Supabase
            </label>
            <span className="text-[11px] font-mono text-stone-400">
              Ex: https://xxxx.supabase.co
            </span>
          </div>
          <div className="relative">
            <input
              type="text"
              value={domainUrl}
              onChange={e => setDomainUrl(e.target.value)}
              onBlur={handleUrlBlur}
              placeholder="https://rgrrahhlvttqiqigankv.supabase.co"
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-hidden focus:border-[#0066FF] focus:bg-white transition-colors"
            />
          </div>
          <p className="text-[11px] text-stone-500 font-serif italic mt-1">
            Vous pouvez saisir directement le domaine (ex : xyz.supabase.co), https:// sera ajouté automatiquement.
          </p>
        </div>

        {/* Field 2: Clé API Supabase (Anon / Publishable Key) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-serif font-bold text-stone-800">
              Clé API Supabase (Anon / Publishable Key)
            </label>
            <span className="text-[11px] font-mono text-stone-400">
              Project Settings &gt; API
            </span>
          </div>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="••••••••••••••••••••••••••••••••••••••••••••••"
              className="w-full pl-3.5 pr-10 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:outline-hidden focus:border-[#0066FF] focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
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
            disabled={testing}
            className="px-4 py-2.5 bg-[#0066FF] hover:bg-[#0055D4] text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-60"
          >
            <RotateCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>{testing ? 'Vérification de la connexion...' : 'Tester & Enregistrer'}</span>
          </button>

          {/* 2. Enregistrer */}
          <button
            type="button"
            onClick={handleSaveOnly}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-100 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5 text-emerald-400" />
            <span>Enregistrer</span>
          </button>

          {/* 3. Rétablir par défaut */}
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
            title="Rétablir le domaine par défaut"
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
            <span>Rétablir par défaut</span>
          </button>
        </div>

        {/* Default domain indicator */}
        <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-stone-500">
          <span>Domaine par défaut : <strong className="text-stone-700">{DEFAULT_SUPABASE_URL}</strong></span>
        </div>
      </div>

      {/* Collapsible Section: Initialisation de la base de données (Schéma SQL) */}
      <div className="mt-6 pt-5 border-t border-stone-100">
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 mt-0.5 shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-stone-900 text-xs sm:text-sm">
                  Initialisation de la base de données (Schéma SQL)
                </h4>
                <p className="text-[11px] text-stone-600 font-serif italic mt-0.5">
                  Exécutez ce script SQL dans le SQL Editor de Supabase pour créer toutes les tables et politiques nécessaires.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-stone-600" />
                    <span>Copier le script SQL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSqlAccordion(!showSqlAccordion)}
                className="p-1.5 text-stone-500 hover:text-stone-800 rounded-lg hover:bg-stone-200/50 transition-colors cursor-pointer"
                title={showSqlAccordion ? 'Masquer le script' : 'Afficher le script'}
              >
                {showSqlAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Accordion SQL Preview */}
          {showSqlAccordion && (
            <div className="mt-3 pt-3 border-t border-blue-200/60 animate-in fade-in">
              <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1.5 font-mono">
                <span>Script SQL complet (PostgreSQL / Supabase)</span>
                <a
                  href={`${config.url}/project/default/sql`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0066FF] hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span>Ouvrir le SQL Editor</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <pre className="p-3 bg-stone-900 text-stone-100 rounded-xl text-[11px] font-mono overflow-x-auto max-h-56 leading-relaxed select-all">
                {OFFICIAL_SQL_SCHEMA}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
