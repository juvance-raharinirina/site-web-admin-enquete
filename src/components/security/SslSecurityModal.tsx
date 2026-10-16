import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Globe,
  Server,
  Terminal,
  Copy,
  Check,
  RefreshCw,
  AlertTriangle,
  Zap,
  CheckCircle2,
  FileCode,
  Layers,
  Info,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { safeFetchJson } from '../../utils/safeFetch';

interface SslDiagnosticResult {
  domain: string;
  hasSsl: boolean;
  authorized: boolean;
  issuer?: string;
  subject?: string;
  validFrom?: string;
  validTo?: string;
  daysRemaining?: number;
  protocol?: string;
  cipher?: string;
  error?: string;
  grade?: string;
  recommendations: string[];
}

export const SslSecurityModal: React.FC = () => {
  const { isSslModalOpen, setIsSslModalOpen, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'methods' | 'checker' | 'generator' | 'diagram'>('methods');
  const [testDomain, setTestDomain] = useState<string>('');
  const [testingSsl, setTestingSsl] = useState<boolean>(false);
  const [diagResult, setDiagResult] = useState<SslDiagnosticResult | null>(null);

  // Domaine personnalisé pour le générateur
  const [customDomain, setCustomDomain] = useState<string>('enquetes.orion.mg');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Détection de l'environnement navigateur actuel
  const isCurrentHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const currentHost = typeof window !== 'undefined' ? window.location.host : 'localhost';

  useEffect(() => {
    if (isSslModalOpen && !testDomain) {
      setTestDomain(currentHost.split(':')[0]);
    }
  }, [isSslModalOpen, currentHost, testDomain]);

  if (!isSslModalOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast({
      type: 'success',
      title: 'Copié !',
      message: 'Code copié avec succès dans le presse-papier.',
      duration: 2500,
    });
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleRunDiagnostic = async (domainToTest?: string) => {
    const target = (domainToTest || testDomain || '').trim();
    if (!target) return;

    setTestingSsl(true);
    setDiagResult(null);

    try {
      const res = await safeFetchJson<any>(`/api/ssl/diagnose?domain=${encodeURIComponent(target)}`);
      if (res.data && res.data.success && res.data.data) {
        setDiagResult(res.data.data);
      } else {
        setDiagResult({
          domain: target,
          hasSsl: false,
          authorized: false,
          error: res.data?.error || res.error || 'Échec du diagnostic SSL.',
          recommendations: ['Veuillez vérifier le nom de domaine saisi et réessayez.'],
        });
      }
    } catch (err: any) {
      setDiagResult({
        domain: target,
        hasSsl: false,
        authorized: false,
        error: err?.message || 'Impossible de joindre le service de diagnostic SSL.',
        recommendations: ['Vérifiez votre connexion réseau et réessayez.'],
      });
    } finally {
      setTestingSsl(false);
    }
  };

  // Modèle de configuration Nginx
  const nginxConfig = `# Fichier de configuration Nginx pour ${customDomain || 'mondomaine.com'}
# Emplacement recommandé : /etc/nginx/sites-available/${customDomain || 'mondomaine.com'}

server {
    listen 80;
    server_name ${customDomain || 'mondomaine.com'} www.${customDomain || 'mondomaine.com'};

    # Redirection automatique et permanente de HTTP vers HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${customDomain || 'mondomaine.com'} www.${customDomain || 'mondomaine.com'};

    # Chemins des certificats SSL Let's Encrypt (générés par Certbot)
    ssl_certificate /etc/letsencrypt/live/${customDomain || 'mondomaine.com'}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${customDomain || 'mondomaine.com'}/privkey.pem;

    # Configuration moderne des protocoles TLS et suites de chiffrement
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # En-têtes de sécurité renforcée (HSTS, protection contre le clickjacking)
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;

    # Proxy vers l'application Node.js / React (Port 3000)
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_cache_bypass $http_upgrade;
    }
}`;

  // Commandes bash Certbot
  const certbotCommands = `# 1. Installer Certbot et le plugin Nginx sur Ubuntu / Debian
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# 2. Obtenir et déployer automatiquement le certificat SSL gratuit Let's Encrypt
sudo certbot --nginx -d ${customDomain || 'mondomaine.com'} -d www.${customDomain || 'mondomaine.com'}

# 3. Tester le renouvellement automatique (cron / systemd timer)
sudo certbot renew --dry-run`;

  // Configuration Caddy
  const caddyConfig = `# Fichier Caddyfile (Obtention et renouvellement 100% automatiques de SSL)
${customDomain || 'mondomaine.com'} {
    reverse_proxy localhost:3000
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-4xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-stone-900 text-stone-100 flex items-start justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-serif font-bold text-white tracking-tight">
                  Sécurité SSL/TLS & Déploiement HTTPS en Ligne
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Production 🔒
                </span>
              </div>
              <p className="text-xs text-stone-400 font-serif italic mt-1">
                Guide complet, testeur en direct et configurations pour activer le cadenas vert et le protocole HTTPS sur votre site en production.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSslModalOpen(false)}
            className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors cursor-pointer shrink-0"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Status Bar */}
        <div className="px-6 py-3 bg-stone-100/90 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-stone-500 font-serif font-medium">Statut de la session en cours :</span>
            {isCurrentHttps ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 font-mono font-semibold border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                HTTPS Sécurisé 🔒 ({window.location.protocol}//{window.location.hostname})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-100 text-amber-900 font-mono font-semibold border border-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                HTTP Développement (Non sécurisé en production)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-stone-600">
            <span>En-tête HSTS :</span>
            <span className="text-emerald-700 font-bold">Actif (max-age=31536000)</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-stone-200 bg-white flex gap-1 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('methods')}
            className={`px-4 py-3 text-xs font-serif font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'methods'
                ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
                : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <Zap className="w-4 h-4 text-emerald-600" />
            <span>Les 4 Solutions Gratuites</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('diagram')}
            className={`px-4 py-3 text-xs font-serif font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'diagram'
                ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
                : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Différence Localhost vs En Ligne</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('checker')}
            className={`px-4 py-3 text-xs font-serif font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'checker'
                ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
                : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <RefreshCw className="w-4 h-4 text-emerald-600" />
            <span>Testeur de Domaine en Direct</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-3 text-xs font-serif font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'generator'
                ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
                : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-50'
            }`}
          >
            <FileCode className="w-4 h-4 text-emerald-600" />
            <span>Générateur Nginx & Certbot</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-stone-800 text-xs flex-1">
          {/* TAB 1: 4 PRODUCTION METHODS */}
          {activeTab === 'methods' && (
            <div className="space-y-6">
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-emerald-950 text-sm">
                      Comment obtenir le cadenas 🔒 SSL/TLS sur un site React en ligne ?
                    </h3>
                    <p className="text-emerald-900/90 text-xs mt-1 leading-relaxed">
                      En développement local (localhost:5173), vous utilisez un certificat auto-généré <code className="bg-emerald-200/60 px-1 py-0.5 rounded font-mono">localhost.pem</code>.
                      Mais une fois votre application <strong>déployée en ligne sur Internet</strong>, ce fichier n'est pas reconnu par les navigateurs publics.
                      Il est nécessaire d'obtenir un certificat validé par une Autorité de Certification (CA) reconnue mondialement.
                      Voici les <strong>4 méthodes gratuites et standards de l'industrie</strong> :
                    </p>
                  </div>
                </div>
              </div>

              {/* Méthode 1: Cloudflare */}
              <div className="p-5 rounded-xl border border-stone-200 bg-white hover:border-emerald-300 transition-all shadow-xs">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center justify-center font-bold font-mono text-sm shrink-0">
                      #1
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-stone-900 text-sm">
                          Cloudflare Universal SSL (Solution la plus rapide & 100% Gratuite)
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-100 text-emerald-800 font-semibold">
                          Recommandé ⭐
                        </span>
                      </div>
                      <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                        Aucune modification de code ni configuration complexe de serveur n'est nécessaire.
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md">
                    Délai : 5 minutes
                  </span>
                </div>

                <div className="mt-4 pl-13 space-y-2.5 text-stone-700">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-800 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                      1
                    </span>
                    <p>
                      Créez un compte gratuit sur <strong className="text-stone-900">cloudflare.com</strong> et ajoutez votre nom de domaine (par exemple : <code className="bg-stone-100 px-1 rounded">enquetes.mg</code> ou <code className="bg-stone-100 px-1 rounded">monsite.com</code>).
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-800 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                      2
                    </span>
                    <p>
                      Chez votre bureau d'enregistrement (Registrar : Nic.mg, OVH, Namecheap, Hostinger, GoDaddy...), modifiez les <strong>serveurs de noms DNS (Nameservers)</strong> pour indiquer ceux fournis par Cloudflare.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-800 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                      3
                    </span>
                    <p>
                      Dans le tableau de bord Cloudflare &gt; <strong>SSL/TLS</strong>, activez le mode <strong>"Full"</strong> ou <strong>"Full (Strict)"</strong>, puis cochez l'option <strong>"Always Use HTTPS"</strong>.
                    </p>
                  </div>
                  <div className="p-3 bg-stone-50 rounded-lg text-stone-600 border border-stone-200 mt-2">
                    <strong>Résultat immédiat :</strong> Votre site bénéficie instantanément du cadenas 🔒 vert, d'une protection contre les attaques DDoS et d'un CDN mondial haute vitesse.
                  </div>
                </div>
              </div>

              {/* Méthode 2: Cloud PaaS */}
              <div className="p-5 rounded-xl border border-stone-200 bg-white hover:border-emerald-300 transition-all shadow-xs">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 flex items-center justify-center font-bold font-mono text-sm shrink-0">
                      #2
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-stone-900 text-sm">
                          Hébergeurs Cloud Automatiques (Vercel, Netlify, Cloud Run, Firebase)
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-100 text-blue-800 font-semibold">
                          Zero-Config SSL
                        </span>
                      </div>
                      <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                        Ces plateformes délivrent et renouvellent les certificats Let's Encrypt de manière entièrement transparente.
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md">
                    Délai : 2 minutes
                  </span>
                </div>

                <div className="mt-4 pl-13 space-y-2.5 text-stone-700">
                  <p>
                    Si vous déployez sur <strong>Vercel</strong>, <strong>Netlify</strong> ou <strong>Google Cloud Run</strong> :
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      Générez les fichiers de production : <code className="bg-stone-100 px-1 rounded font-mono">npm run build</code>
                    </li>
                    <li>
                      Rendez-vous dans la section <strong>Custom Domains</strong> du projet.
                    </li>
                    <li>
                      Associez votre domaine en configurant l'enregistrement <strong>CNAME</strong> ou <strong>A</strong> selon les indications de la plateforme.
                    </li>
                    <li>
                      La plateforme génère et renouvelle automatiquement le certificat SSL tous les 90 jours sans aucune action manuelle de votre part.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Méthode 3: VPS + Nginx + Certbot */}
              <div className="p-5 rounded-xl border border-stone-200 bg-white hover:border-emerald-300 transition-all shadow-xs">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 border border-purple-500/20 flex items-center justify-center font-bold font-mono text-sm shrink-0">
                      #3
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-stone-900 text-sm">
                          Serveur VPS Linux (Ubuntu / Debian) avec Nginx & Certbot
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-100 text-purple-800 font-semibold">
                          Serveur Dédié / VPS
                        </span>
                      </div>
                      <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                        Pour les hébergements sur serveur virtuel privé (OVH, DigitalOcean, Hetzner, AWS EC2, Linode...).
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md">
                    Délai : 10 minutes
                  </span>
                </div>

                <div className="mt-4 pl-13 space-y-2.5 text-stone-700">
                  <p>
                    Sur votre serveur VPS, Nginx joue le rôle de <strong>Reverse Proxy</strong> en amont de Node.js (Port 3000), tandis que <strong>Certbot</strong> gère le certificat officiel Let's Encrypt :
                  </p>
                  <div className="bg-stone-900 text-emerald-400 p-3 rounded-lg font-mono text-[11px] space-y-1">
                    <div className="text-stone-400"># 1. Installation de Certbot et du connecteur Nginx</div>
                    <div>sudo apt install -y certbot python3-certbot-nginx</div>
                    <div className="text-stone-400 mt-2"># 2. Création et déploiement automatique du certificat SSL</div>
                    <div>sudo certbot --nginx -d votre-domaine.com</div>
                  </div>
                  <p className="text-stone-600 mt-1">
                    👉 Consultez l'onglet <strong>"Générateur Nginx & Certbot"</strong> pour générer votre fichier de configuration complet sur mesure.
                  </p>
                </div>
              </div>

              {/* Méthode 4: Caddy */}
              <div className="p-5 rounded-xl border border-stone-200 bg-white hover:border-emerald-300 transition-all shadow-xs">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center font-bold font-mono text-sm shrink-0">
                      #4
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-stone-900 text-sm">
                          Serveur Web Caddy (HTTPS automatique natif sans Certbot)
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-100 text-emerald-800 font-semibold">
                          Le plus simple sur serveur
                        </span>
                      </div>
                      <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                        Serveur moderne écrit en Go qui négocie et renouvelle les certificats SSL de manière autonome.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pl-13 space-y-2 text-stone-700">
                  <p>
                    Deux lignes dans votre fichier <code className="bg-stone-100 px-1 rounded font-mono">Caddyfile</code> suffisent pour activer le HTTPS :
                  </p>
                  <pre className="bg-stone-900 text-stone-200 p-3 rounded-lg font-mono text-[11px] overflow-x-auto">
{`mondomaine.com {
    reverse_proxy localhost:3000
}`}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DIAGRAM COMPARISON */}
          {activeTab === 'diagram' && (
            <div className="space-y-6">
              <div className="p-4 bg-stone-900 text-stone-100 rounded-xl">
                <h3 className="font-serif font-bold text-white text-sm mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  Pourquoi la méthode localhost.pem ne fonctionne-t-elle pas en production ?
                </h3>
                <p className="text-stone-300 text-xs leading-relaxed">
                  Voici l'explication technique détaillée illustrant la différence entre votre schéma de développement local et l'architecture requise sur Internet :
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Boîte Développement Local */}
                <div className="p-5 rounded-xl border-2 border-stone-300 bg-stone-50/70 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                    <span className="font-serif font-bold text-stone-900 text-sm">
                      1. ENVIRONNEMENT DE DÉVELOPPEMENT
                    </span>
                    <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 text-[10px] font-mono">
                      Localhost
                    </span>
                  </div>

                  <div className="font-mono text-[11px] bg-white p-3 rounded-lg border border-stone-200 space-y-1 text-stone-700 leading-tight">
                    <div>React + TypeScript</div>
                    <div className="text-stone-400">│</div>
                    <div>▼</div>
                    <div>Vite (vite.config.ts)</div>
                    <div className="text-stone-400">│</div>
                    <div>▼</div>
                    <div className="text-amber-700 font-bold">cert/ (localhost.pem, localhost-key)</div>
                    <div className="text-stone-400">│</div>
                    <div>▼</div>
                    <div className="text-stone-900 font-bold">https://localhost:5173 🔒</div>
                  </div>

                  <div className="space-y-2 text-stone-600">
                    <p className="font-serif font-semibold text-stone-800">Fonctionnement en local :</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Certificat <strong>auto-signé</strong> (généré localement avec mkcert ou openssl).</li>
                      <li>Le certificat racine (Root CA) n'est installé que sur <strong>votre ordinateur personnel</strong>.</li>
                      <li><strong>Conséquence en ligne :</strong> Les smartphones et ordinateurs des visiteurs externes ne possèdent pas votre clé racine et afficheront immédiatement une alerte rouge de sécurité <em>« Connexion non privée »</em>.</li>
                    </ul>
                  </div>
                </div>

                {/* Boîte Production en Ligne */}
                <div className="p-5 rounded-xl border-2 border-emerald-500 bg-emerald-50/40 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                    <span className="font-serif font-bold text-emerald-950 text-sm flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-emerald-600" />
                      2. ENVIRONNEMENT DE PRODUCTION
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 text-[10px] font-mono font-bold">
                      Objectif en Ligne 🎯
                    </span>
                  </div>

                  <div className="font-mono text-[11px] bg-white p-3 rounded-lg border border-emerald-200 space-y-1 text-stone-700 leading-tight">
                    <div>Navigateurs publics (Chrome, Safari, Firefox, Edge...)</div>
                    <div className="text-emerald-500">│</div>
                    <div>▼</div>
                    <div>Nom de Domaine (ex: mondomaine.com)</div>
                    <div className="text-emerald-500">│</div>
                    <div>▼</div>
                    <div className="text-emerald-700 font-bold">Autorité Reconnue (Let's Encrypt / Cloudflare)</div>
                    <div className="text-emerald-500">│</div>
                    <div>▼</div>
                    <div className="text-emerald-900 font-bold">https://mondomaine.com 🔒 (TLS 1.3)</div>
                  </div>

                  <div className="space-y-2 text-stone-600">
                    <p className="font-serif font-semibold text-emerald-950">Exigences en ligne :</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Un <strong>Nom de domaine officiel</strong> (.com, .org, .mg, .net...).</li>
                      <li>Un certificat délivré par une <strong>Autorité de Certification (CA)</strong> reconnue mondialement.</li>
                      <li><strong>Résultat :</strong> Cadenas 🔒 vert certifié sur tous les terminaux de vos utilisateurs dans le monde entier.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Avertissement Capteurs Terrain */}
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/60 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-serif font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Importance critique du HTTPS pour l'application d'enquête terrain
                </div>
                <p className="text-amber-950 text-xs leading-relaxed">
                  Les normes de sécurité Web actuelles <strong>interdisent formellement l'accès à la Caméra, au Microphone et aux coordonnées GPS (Géolocalisation)</strong> si l'application n'est pas distribuée via une connexion HTTPS chiffrée.
                  Le protocole SSL/TLS est donc obligatoire en ligne pour permettre aux enquêteurs de photographier les pièces justificatives, d'enregistrer les audios témoins et de géolocaliser les fiches d'enquêtes.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: LIVE SSL TESTER */}
          {activeTab === 'checker' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-sm">
                  Testeur de Certificat SSL/TLS en Direct (Port 443)
                </h3>
                <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                  Saisissez votre nom de domaine pour inspecter en temps réel la validité de son certificat SSL, l'autorité émettrice et la version du protocole TLS.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Globe className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={testDomain}
                    onChange={(e) => setTestDomain(e.target.value)}
                    placeholder="Exemple : google.com, cloudflare.com, votredomaine.com"
                    className="w-full pl-9 pr-4 py-2.5 border border-stone-300 rounded-xl font-mono text-xs text-stone-900 bg-white focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRunDiagnostic();
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRunDiagnostic()}
                  disabled={testingSsl || !testDomain.trim()}
                  className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-stone-50 rounded-xl font-serif font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${testingSsl ? 'animate-spin' : ''}`} />
                  <span>{testingSsl ? 'Vérification en cours...' : 'Tester le domaine'}</span>
                </button>
              </div>

              {/* Boutons d'exemples rapides */}
              <div className="flex flex-wrap items-center gap-2 text-stone-500 text-[11px]">
                <span className="font-serif">Exemples rapides :</span>
                {['google.com', 'cloudflare.com', 'supabase.com', currentHost.split(':')[0]].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setTestDomain(d);
                      handleRunDiagnostic(d);
                    }}
                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-md font-mono text-[10px] transition-colors cursor-pointer"
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Bloc de résultats */}
              {diagResult && (
                <div className="p-5 rounded-xl border border-stone-200 bg-stone-50/60 space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200">
                    <div className="flex items-center gap-2.5">
                      {diagResult.hasSsl ? (
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-serif font-bold text-stone-900 text-sm">
                          {diagResult.domain}
                        </h4>
                        <span className="text-[11px] font-mono text-stone-500">
                          {diagResult.hasSsl ? 'Certificat SSL/TLS Valide' : 'Aucun certificat SSL valide détecté'}
                        </span>
                      </div>
                    </div>

                    {diagResult.grade && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-serif text-stone-500">Note de sécurité :</span>
                        <span
                          className={`px-3 py-1 rounded-lg font-mono font-bold text-sm ${
                            diagResult.grade === 'A+' || diagResult.grade === 'A'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : diagResult.grade === 'B'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-rose-100 text-rose-900 border border-rose-300'
                          }`}
                        >
                          Grade {diagResult.grade}
                        </span>
                      </div>
                    )}
                  </div>

                  {diagResult.error && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                      <strong>Détail :</strong> {diagResult.error}
                    </div>
                  )}

                  {/* Grille des caractéristiques du certificat */}
                  {diagResult.hasSsl && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 bg-white rounded-lg border border-stone-200">
                        <span className="text-stone-400 block font-serif text-[11px]">Autorité Émettrice (CA)</span>
                        <span className="font-mono font-bold text-stone-800 mt-0.5 block truncate">
                          {diagResult.issuer || 'Inconnu'}
                        </span>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-stone-200">
                        <span className="text-stone-400 block font-serif text-[11px]">Protocole & Chiffrement</span>
                        <span className="font-mono font-bold text-stone-800 mt-0.5 block truncate">
                          {diagResult.protocol || 'TLS'}
                        </span>
                      </div>

                      <div className="p-3 bg-white rounded-lg border border-stone-200">
                        <span className="text-stone-400 block font-serif text-[11px]">Période de validité</span>
                        <span className="font-mono font-bold text-emerald-700 mt-0.5 block">
                          {diagResult.daysRemaining} jours restants ({diagResult.validTo ? new Date(diagResult.validTo).toLocaleDateString('fr-FR') : 'N/A'})
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Recommandations */}
                  {diagResult.recommendations && diagResult.recommendations.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <span className="font-serif font-semibold text-stone-700 text-xs block">
                        Recommandations & Observations :
                      </span>
                      <ul className="space-y-1">
                        {diagResult.recommendations.map((r, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-stone-600 text-xs">
                            <span className="text-emerald-600 font-bold">•</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONFIG GENERATOR */}
          {activeTab === 'generator' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-sm">
                  Générateur de Fichiers de Configuration Nginx & Certbot
                </h3>
                <p className="text-stone-500 font-serif italic text-xs mt-0.5">
                  Indiquez votre nom de domaine pour générer automatiquement les commandes terminal et le bloc de configuration Nginx prêt à l'emploi.
                </p>
              </div>

              {/* Saisie du domaine */}
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                    Nom de domaine cible :
                  </label>
                  <input
                    type="text"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    placeholder="Exemple : enquete.mondomaine.com"
                    className="w-full px-3.5 py-2 border border-stone-300 rounded-lg font-mono text-xs bg-white text-stone-900 focus:outline-hidden focus:border-emerald-600"
                  />
                </div>
                <div className="text-xs text-stone-500 font-serif italic sm:max-w-xs">
                  Port d'écoute du serveur Node.js / React : <strong>Port 3000</strong>.
                </div>
              </div>

              {/* Bloc 1: Commandes Certbot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-stone-800 text-xs flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-stone-600" />
                    Commandes Terminal Certbot (Let's Encrypt sur Ubuntu / Debian) :
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(certbotCommands, 'certbot')}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-md text-[11px] font-mono font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    {copiedKey === 'certbot' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-stone-500" />
                        <span>Copier les commandes</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-stone-900 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed border border-stone-800">
                  {certbotCommands}
                </pre>
              </div>

              {/* Bloc 2: Configuration Nginx */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-stone-800 text-xs flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-stone-600" />
                    Fichier de configuration Nginx (<code className="font-mono text-stone-600">/etc/nginx/sites-available/{customDomain || 'mondomaine.com'}</code>) :
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(nginxConfig, 'nginx')}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-md text-[11px] font-mono font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    {copiedKey === 'nginx' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-stone-500" />
                        <span>Copier la configuration</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-stone-900 text-stone-200 font-mono text-[11px] overflow-x-auto leading-relaxed border border-stone-800 max-h-72">
                  {nginxConfig}
                </pre>
              </div>

              {/* Bloc 3: Alternative Caddyfile */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-stone-800 text-xs flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-stone-600" />
                    Alternative Caddyfile (Configuration simplifiée en 3 lignes) :
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(caddyConfig, 'caddy')}
                    className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-md text-[11px] font-mono font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    {copiedKey === 'caddy' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-stone-500" />
                        <span>Copier Caddyfile</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-stone-900 text-stone-200 font-mono text-[11px] overflow-x-auto border border-stone-800">
                  {caddyConfig}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-stone-100 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-stone-500 font-serif italic">
            <Info className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Cette application intègre nativement la redirection HTTPS et la politique de sécurité HSTS.</span>
          </div>
          <button
            type="button"
            onClick={() => setIsSslModalOpen(false)}
            className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-xl font-serif font-semibold text-xs transition-colors cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
