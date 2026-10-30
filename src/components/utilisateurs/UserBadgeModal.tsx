import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas';
import {
  X,
  Printer,
  Download,
  RotateCw,
  ShieldCheck,
  CreditCard,
  QrCode,
  Sparkles,
  Check,
  Award,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Upload,
  FileText,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import { User } from '../../types';
import { useApp } from '../../context/AppContext';
import { AdminAvatar } from '../common/AdminAvatar';
import { modalOverlayVariants, modalDialogVariants } from '../../utils/motionVariants';
import { resolveUserMatricule } from '../../utils/userMatricule';

export const DEFAULT_BADGE_RULES = [
  "Ce badge officiel délivré par WECOLLECT est strictement personnel et incessible.",
  "Il certifie l'habilitation officielle pour la réalisation des enquêtes et sondages de terrain à Madagascar.",
  "En fin de mission ou en cas de résiliation de mandat, ce badge doit obligatoirement être restitué.",
  "En cas de perte ou d'urgence : contacter contact@wecollect.mg.",
];

interface UserBadgeModalProps {
  user: User;
  usersList?: User[];
  isOpen: boolean;
  onClose: () => void;
  onSelectUser?: (user: User) => void;
}

export const UserBadgeModal: React.FC<UserBadgeModalProps> = ({
  user,
  usersList = [],
  isOpen,
  onClose,
  onSelectUser,
}) => {
  const { sidebarCollapsed, users: contextUsers, enquetes } = useApp();
  const [activeSide, setActiveSide] = useState<'both' | 'recto' | 'verso'>('both');
  const [displayMode, setDisplayMode] = useState<'lanyard' | 'flat'>('lanyard');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isPleinEcran, setIsPleinEcran] = useState(false);
  const [zoomFactor, setZoomFactor] = useState<number>(1);
  const [showSettings, setShowSettings] = useState(true);
  const showDimensions = false;

  const [stageBackground, setStageBackground] = useState<'transparent' | 'reference' | 'dark'>('transparent');

  // Editable badge fields for customization (WeCollect 86mm x 54mm)
  const [badgeId, setBadgeId] = useState(() => resolveUserMatricule(user, usersList));
  const [badgeTitle, setBadgeTitle] = useState('WECOLLECT');
  const [backBadgeTitle, setBackBadgeTitle] = useState("CARTE D'ACCRÉDITATION");
  const [backBadgeSubtitle, setBackBadgeSubtitle] = useState('WORK PERMIT');
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null);
  const [fonction, setFonction] = useState(
    user?.role === 'ADMIN' ? 'SUPERVISEUR / CHEF DE MISSION (ADMIN)' : 'ENQUÊTEUR DE TERRAIN'
  );
  const [regionAffectation, setRegionAffectation] = useState(user?.region || 'Analamanga');
  const [department, setDepartment] = useState(
    user?.role === 'ADMIN' ? 'Direction & Supervision' : 'Collecte & Terrain'
  );
  const [emergencyPhone, setEmergencyPhone] = useState(user?.telephone || '+261 34 00 000 00');
  const [issueYear, setIssueYear] = useState('2026');
  const [validityDate, setValidityDate] = useState('31/12/2027');
  const [rulesText, setRulesText] = useState(DEFAULT_BADGE_RULES.join('\n'));

  // Generated QR code data URLs
  const [frontQrDataUrl, setFrontQrDataUrl] = useState<string>('');
  const [backQrDataUrl, setBackQrDataUrl] = useState<string>('');

  const frontBadgeRef = useRef<HTMLDivElement>(null);
  const backBadgeRef = useRef<HTMLDivElement>(null);
  const captureFrontRef = useRef<HTMLDivElement>(null);
  const captureBackRef = useRef<HTMLDivElement>(null);

  // Dynamic regions: ONLY include regions that already exist in the system data (users, surveys, etc.)
  const availableRegions = useMemo(() => {
    const regionSet = new Set<string>();
    if (user?.region && user.region.trim()) regionSet.add(user.region.trim());
    (usersList || []).forEach((u) => {
      if (u.region && u.region.trim()) regionSet.add(u.region.trim());
    });
    (contextUsers || []).forEach((u) => {
      if (u.region && u.region.trim()) regionSet.add(u.region.trim());
    });
    (enquetes || []).forEach((e) => {
      if (e.region && e.region.trim()) regionSet.add(e.region.trim());
    });
    if (regionAffectation && regionAffectation.trim()) {
      regionSet.add(regionAffectation.trim());
    }
    if (regionSet.size === 0) {
      regionSet.add('Analamanga');
    }
    return Array.from(regionSet).sort((a, b) => a.localeCompare(b));
  }, [user, usersList, contextUsers, enquetes, regionAffectation]);

  // Parsed list of rules for verso
  const rulesList = useMemo(() => {
    const lines = rulesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return lines.length > 0 ? lines : DEFAULT_BADGE_RULES;
  }, [rulesText]);

  // Handle logo upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Initialize customizable fields when user changes
  useEffect(() => {
    if (user) {
      const resolvedMatricule = resolveUserMatricule(user, usersList);
      setBadgeId(resolvedMatricule);
      setFonction(user.role === 'ADMIN' ? 'SUPERVISEUR / CHEF DE MISSION (ADMIN)' : 'ENQUÊTEUR DE TERRAIN');
      setRegionAffectation(user.region || availableRegions[0] || 'Analamanga');
      setDepartment(user.role === 'ADMIN' ? 'Direction & Supervision' : 'Collecte & Terrain');
      setEmergencyPhone(user.telephone || '+261 34 00 000 00');
    }
  }, [user, usersList, availableRegions]);

  // Generate QR codes for the badge
  useEffect(() => {
    if (!user) return;

    const verificationPayload = JSON.stringify({
      org: badgeTitle || 'WECOLLECT',
      format: '86x54mm',
      matricule: badgeId,
      nom: `${user.nom} ${user.prenom}`,
      fonction: fonction,
      region: regionAffectation,
      statut: 'ACCREDITE_OFFICIEL',
      valideJusqua: validityDate,
    });

    QRCode.toDataURL(
      badgeId,
      {
        width: 220,
        margin: 0,
        color: {
          dark: '#0F294A',
          light: '#00000000',
        },
      },
      (err, url) => {
        if (!err && url) setFrontQrDataUrl(url);
      }
    );

    QRCode.toDataURL(
      verificationPayload,
      {
        width: 240,
        margin: 0,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F294A',
          light: '#00000000',
        },
      },
      (err, url) => {
        if (!err && url) setBackQrDataUrl(url);
      }
    );
  }, [user, badgeId, fonction, regionAffectation, validityDate, badgeTitle]);

  if (!user) return null;

  const roleDisplay = user.role === 'ADMIN' ? 'Chef de Mission / Admin' : 'Enquêteur de Terrain';
  const fullName = `${user.nom || ''} ${user.prenom || ''}`.trim() || 'RAHARINIRINA Juvance';

  // Handle direct print
  const handlePrint = () => {
    window.print();
  };

  // High-fidelity image capture helper that preserves 100% of the on-screen badge design
  const captureCard = async (node: HTMLElement): Promise<string> => {
    // 1. Ensure all child images are loaded
    const imgs = Array.from(node.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      })
    );

    // Give browser layout engine a brief moment
    await new Promise((r) => setTimeout(r, 60));

    // Try toPng first: produces true vector-rasterized DOM replication including SVG patterns, CSS gradients, typography
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 3, // 300+ DPI razor-sharp print quality
        cacheBust: true,
        skipFonts: true, // Prevents SecurityError on cross-origin Google Fonts stylesheets
        fontEmbedCSS: '',
        backgroundColor: '#FFFFFF',
        quality: 1.0,
      });
      if (dataUrl && dataUrl.length > 500 && dataUrl.startsWith('data:image/png')) {
        return dataUrl;
      }
    } catch (err) {
      console.warn('toPng failed, attempting html2canvas fallback:', err);
    }

    // High quality html2canvas fallback
    const canvas = await html2canvas(node, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#FFFFFF',
      logging: false,
    });
    return canvas.toDataURL('image/png', 1.0);
  };

  // Download PDF strictly preserving 100% of the badge's actual visual appearance (CR-80 or A4)
  const handleDownloadPdf = async (formatMode: 'cr80' | 'a4' = 'cr80') => {
    setIsExporting(true);
    try {
      const frontNode = captureFrontRef.current || frontBadgeRef.current;
      const backNode = captureBackRef.current || backBadgeRef.current;
      if (!frontNode || !backNode) {
        throw new Error('Badge elements not found');
      }

      // Exact pixel-perfect render capture
      const [frontImg, backImg] = await Promise.all([
        captureCard(frontNode),
        captureCard(backNode),
      ]);

      if (formatMode === 'cr80') {
        // EXACT CR-80 CARD FORMAT (86 x 54 mm) - TENA TAHAKA ILAY BADGE EO AMIN'NY EFIJERY
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: [86, 54],
        });

        if (activeSide === 'recto') {
          doc.addImage(frontImg, 'PNG', 0, 0, 86, 54, undefined, 'FAST');
        } else if (activeSide === 'verso') {
          doc.addImage(backImg, 'PNG', 0, 0, 86, 54, undefined, 'FAST');
        } else {
          // Page 1 = Recto, Page 2 = Verso
          doc.addImage(frontImg, 'PNG', 0, 0, 86, 54, undefined, 'FAST');
          doc.addPage([86, 54], 'landscape');
          doc.addImage(backImg, 'PNG', 0, 0, 86, 54, undefined, 'FAST');
        }

        doc.save(`Badge_CR80_${user.nom}_${user.prenom}_${badgeId}.pdf`);
      } else {
        // A4 PLANCHE FORMAT - Centered on A4 (297 x 210 mm)
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });

        const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
        const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
        const cardW = 86;
        const cardH = 54;

        // Crop marks & physical measurement annotations helper
        const drawPhysicalMeasurements = (cx: number, cy: number, label: string) => {
          const m = 4;
          const gap = 1;
          doc.setDrawColor(148, 163, 184);
          doc.setLineWidth(0.25);

          // Top-left crop mark
          doc.line(cx - gap - m, cy, cx - gap, cy);
          doc.line(cx, cy - gap - m, cx, cy - gap);
          // Top-right crop mark
          doc.line(cx + cardW + gap, cy, cx + cardW + gap + m, cy);
          doc.line(cx + cardW, cy - gap - m, cx + cardW, cy - gap);
          // Bottom-left crop mark
          doc.line(cx - gap - m, cy + cardH, cx - gap, cy + cardH);
          doc.line(cx, cy + cardH + gap, cx, cy + cardH + gap + m);
          // Bottom-right crop mark
          doc.line(cx + cardW + gap, cy + cardH, cx + cardW + gap + m, cy + cardH);
          doc.line(cx + cardW, cy + cardH + gap, cx + cardW, cy + cardH + gap + m);

          // Top Dimension (86.0 mm)
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(4);
          doc.setTextColor(71, 85, 105);
          doc.text(`⟵ 86.0 mm (${label}) ⟶`, cx + cardW / 2, cy - 2, { align: 'center' });

          // Side Dimension (54.0 mm)
          doc.text("54.0 mm", cx - 2, cy + cardH / 2, { align: 'right' });
        };

        if (activeSide === 'both') {
          const gap = 16;
          const totalWidth = cardW * 2 + gap;
          const startX = (pageWidth - totalWidth) / 2;
          const startY = (pageHeight - cardH) / 2 - 6;

          doc.addImage(frontImg, 'PNG', startX, startY, cardW, cardH);
          drawPhysicalMeasurements(startX, startY, 'Face Recto');

          doc.addImage(backImg, 'PNG', startX + cardW + gap, startY, cardW, cardH);
          drawPhysicalMeasurements(startX + cardW + gap, startY, 'Face Verso');
        } else if (activeSide === 'recto') {
          const startX = (pageWidth - cardW) / 2;
          const startY = (pageHeight - cardH) / 2 - 6;
          doc.addImage(frontImg, 'PNG', startX, startY, cardW, cardH);
          drawPhysicalMeasurements(startX, startY, 'Face Recto');
        } else {
          const startX = (pageWidth - cardW) / 2;
          const startY = (pageHeight - cardH) / 2 - 6;
          doc.addImage(backImg, 'PNG', startX, startY, cardW, cardH);
          drawPhysicalMeasurements(startX, startY, 'Face Verso');
        }

        // Header Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        doc.text("PLANCHE D'IMPRESSION BADGE PROFESSIONNEL CR-80 (86 × 54 mm)", pageWidth / 2, 16, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(4.5);
        doc.setTextColor(100, 116, 139);
        doc.text("Format standard international ISO/IEC 7810 ID-1 • Découper selon les repères extérieurs", pageWidth / 2, 21, { align: 'center' });

        // Calibration scale bar (50 mm) at bottom
        const calW = 50;
        const calX = (pageWidth - calW) / 2;
        const calY = pageHeight - 22;
        doc.setFillColor(15, 41, 74);
        doc.rect(calX, calY, calW, 2, 'F');
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.2);
        for (let i = 0; i <= calW; i += 5) {
          const isMajor = i % 10 === 0;
          doc.line(calX + i, calY, calX + i, calY + (isMajor ? 2 : 1.2));
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(4.5);
        doc.setTextColor(15, 23, 42);
        doc.text("RÈGLE DE CONTRÔLE D'ÉCHELLE 1:1 (50 mm = 5 cm)", calX + calW / 2, calY - 3, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(3.6);
        doc.setTextColor(100, 116, 139);
        doc.text("Vérifiez après impression avec une règle : ce repère doit mesurer exactement 5 cm (Imprimer à l'échelle 100% / Taille réelle).", calX + calW / 2, calY + 6.5, { align: 'center' });

        doc.save(`Badge_PlancheA4_${user.nom}_${user.prenom}_${badgeId}.pdf`);
      }
    } catch (e) {
      console.error('Error generating badge PDF:', e);
    } finally {
      setIsExporting(false);
    }
  };

  // Download High-Resolution PNG (300 DPI) identical to on-screen badge
  const handleDownloadPng = async (side: 'recto' | 'verso' | 'both') => {
    setIsExporting(true);
    try {
      const frontNode = captureFrontRef.current || frontBadgeRef.current;
      const backNode = captureBackRef.current || backBadgeRef.current;
      if (!frontNode || !backNode) return;

      if (side === 'recto') {
        const frontImg = await captureCard(frontNode);
        const a = document.createElement('a');
        a.href = frontImg;
        a.download = `Badge_Recto_${user.nom}_${user.prenom}_${badgeId}.png`;
        a.click();
      } else if (side === 'verso') {
        const backImg = await captureCard(backNode);
        const a = document.createElement('a');
        a.href = backImg;
        a.download = `Badge_Verso_${user.nom}_${user.prenom}_${badgeId}.png`;
        a.click();
      } else {
        // Both faces side by side
        const [frontImg, backImg] = await Promise.all([
          captureCard(frontNode),
          captureCard(backNode),
        ]);
        const imgF = new Image();
        const imgB = new Image();
        await Promise.all([
          new Promise((res) => { imgF.onload = res; imgF.src = frontImg; }),
          new Promise((res) => { imgB.onload = res; imgB.src = backImg; }),
        ]);
        const canvas = document.createElement('canvas');
        const gap = 48;
        canvas.width = imgF.width + imgB.width + gap;
        canvas.height = Math.max(imgF.height, imgB.height);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(imgF, 0, 0);
          ctx.drawImage(imgB, imgF.width + gap, 0);
          const combinedUrl = canvas.toDataURL('image/png', 1.0);
          const a = document.createElement('a');
          a.href = combinedUrl;
          a.download = `Badge_Recto_Verso_${user.nom}_${user.prenom}_${badgeId}.png`;
          a.click();
        }
      }
    } catch (err) {
      console.error('Error exporting PNG badge:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const copyBadgeVerificationUrl = () => {
    const url = `${window.location.origin}/#verify?badge=${badgeId}&user=${user.id_user || user.id}`;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <motion.div
      key="badge-drawer-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end items-stretch bg-stone-950/65 backdrop-blur-xs overflow-hidden transition-all duration-300"
    >
      <motion.div
        key="badge-drawer-panel"
        initial={{ x: '100%', opacity: 0.75 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{
          type: 'spring',
          damping: 32,
          stiffness: 320,
          mass: 0.85,
        }}
        onClick={(e) => e.stopPropagation()}
        className={`overflow-hidden flex flex-col h-full shadow-2xl transition-all duration-300 ${
          isPleinEcran
            ? 'w-full rounded-none border-0 shadow-none bg-stone-100/95 dark:bg-[#121316]/98 backdrop-blur-md'
            : 'w-full max-w-5xl rounded-none border-l border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1E2024]'
        }`}
      >
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/90 dark:bg-stone-900/70 print:hidden shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-orange-500 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-base sm:text-lg leading-tight">
                  Badge
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">




              <button
                type="button"
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors cursor-pointer"
                title="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Layout: Centered Showcase */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 bg-[#F8FAFC] dark:bg-[#151719]">
            {/* 1. Center Preview Stage */}
            <div className="w-full flex flex-col items-center justify-center space-y-3">
              {/* Toolbar controls for view mode (Centered) */}
              <div className="w-full max-w-4xl flex items-center justify-between flex-wrap gap-2 px-1 print:hidden">
                {/* Lanyard / Flat Switch */}
                <div className="flex items-center gap-1 p-1 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 shadow-2xs text-xs font-serif">
                  <button
                    type="button"
                    onClick={() => setDisplayMode('lanyard')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                      displayMode === 'lanyard'
                        ? 'bg-blue-600 text-white shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    Avec Cordon
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisplayMode('flat')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                      displayMode === 'flat'
                        ? 'bg-blue-600 text-white shadow-xs font-semibold'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    Cartes à plat
                  </button>
                </div>

                {/* Flip 3D and Side Selectors */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    className="px-3 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-700 rounded-xl text-xs font-serif font-medium text-stone-700 dark:text-stone-300 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    title="Retourner le badge"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-blue-600" />
                    <span className="hidden sm:inline">Retourner (3D)</span>
                  </button>

                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-serif shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setActiveSide('both')}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                        activeSide === 'both'
                          ? 'bg-blue-100 text-blue-900 font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      Les Deux
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSide('recto');
                        setIsFlipped(false);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                        activeSide === 'recto'
                          ? 'bg-blue-100 text-blue-900 font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      Recto
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSide('verso');
                        setIsFlipped(true);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                        activeSide === 'verso'
                          ? 'bg-blue-100 text-blue-900 font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      Verso
                    </button>
                  </div>


                  {/* Stage Background selector (Pure, No Box Border) */}
                  <div className="hidden sm:flex items-center gap-1 p-1 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-serif shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setStageBackground('transparent')}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer ${
                        stageBackground === 'transparent'
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Affichage direct sans aucun fond ni bordure"
                    >
                      Sans Fond
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageBackground('reference')}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer ${
                        stageBackground === 'reference'
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Fond Studio dégradé Bleu-Orange (comme dans l'image de référence)"
                    >
                      Studio Pro
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageBackground('dark')}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium transition-colors cursor-pointer ${
                        stageBackground === 'dark'
                          ? 'bg-stone-900 text-white font-bold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                      title="Fond studio sombre"
                    >
                      Sombre
                    </button>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1 p-1 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-serif shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setZoomFactor((prev) => Math.max(0.68, Number((prev - 0.15).toFixed(2))))}
                      className="p-1 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-md text-stone-600 dark:text-stone-300 transition-colors cursor-pointer"
                      title="Zoom arrière"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomFactor(0.68)}
                      className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                        zoomFactor === 0.68
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 font-bold'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                      title="Échelle physique 1:1 réelle (86 mm × 54 mm - taille exacte d'une vraie carte)"
                    >
                      1:1 Réel
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomFactor(1)}
                      className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                        zoomFactor === 1
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                      title="Taille standard 100%"
                    >
                      100%
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomFactor(1.18)}
                      className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                        zoomFactor === 1.18
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                      title="Grand Format 120%"
                    >
                      120%
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomFactor((prev) => Math.min(1.5, Number((prev + 0.15).toFixed(2))))}
                      className="p-1 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-md text-stone-600 dark:text-stone-300 transition-colors cursor-pointer"
                      title="Zoom avant"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Toggle Settings Visibility Button */}
                  <button
                    type="button"
                    onClick={() => setShowSettings((prev) => !prev)}
                    className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-700 rounded-xl text-xs font-serif text-stone-600 dark:text-stone-300 transition-colors cursor-pointer shadow-2xs"
                    title={showSettings ? 'Masquer les réglages pour vue épurée' : 'Afficher les options et personnalisations'}
                  >
                    <span>{showSettings ? 'Vue pure' : 'Réglages'}</span>
                  </button>
                </div>
              </div>

              {/* CARD PREVIEW STAGE - Completely free of background border box */}
              <div
                id="badge-print-area"
                className={`w-full flex items-center justify-center py-6 px-2 overflow-x-auto transition-all duration-300 border-0 ring-0 shadow-none outline-none ${
                  stageBackground === 'reference'
                    ? 'rounded-3xl bg-gradient-to-tr from-[#1E40AF] via-[#2563EB] to-[#EA580C] shadow-lg py-10'
                    : stageBackground === 'dark'
                    ? 'rounded-3xl bg-[#0B0F19] shadow-lg py-10'
                    : 'bg-transparent py-4'
                } ${
                  isPleinEcran ? 'min-h-[520px] lg:min-h-[640px]' : 'min-h-[390px]'
                }`}
              >
                <div
                  className="transition-transform duration-300 origin-center flex items-center justify-center my-auto"
                  style={{
                    transform: `scale(${zoomFactor})`,
                    transformOrigin: 'center center',
                  }}
                >
                {activeSide === 'both' ? (
                  /* BOTH SIDES SIDE-BY-SIDE HORIZONTAL */
                  <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-10">
                    {/* FRONT SIDE */}
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-bold mb-2 print:hidden">
                        Face Recto (Avant)
                      </span>
                      <BadgeDimensionGuides showDimensions={showDimensions} hasSlot={displayMode === 'lanyard'}>
                        {displayMode === 'lanyard' ? (
                          <HorizontalLanyardMockup>
                            <HorizontalFrontBadge
                              ref={frontBadgeRef}
                              user={user}
                              fullName={fullName}
                              fonction={fonction}
                              badgeId={badgeId}
                              regionAffectation={regionAffectation}
                              department={department}
                              emergencyPhone={emergencyPhone}
                              qrDataUrl={frontQrDataUrl}
                              badgeTitle={badgeTitle}
                              customLogoUrl={customLogoUrl}
                            />
                          </HorizontalLanyardMockup>
                        ) : (
                          <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                            <HorizontalFrontBadge
                              ref={frontBadgeRef}
                              user={user}
                              fullName={fullName}
                              fonction={fonction}
                              badgeId={badgeId}
                              regionAffectation={regionAffectation}
                              department={department}
                              emergencyPhone={emergencyPhone}
                              qrDataUrl={frontQrDataUrl}
                              badgeTitle={badgeTitle}
                              customLogoUrl={customLogoUrl}
                            />
                          </div>
                        )}
                      </BadgeDimensionGuides>
                    </div>

                    {/* BACK SIDE */}
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-bold mb-2 print:hidden">
                        Face Verso (Arrière)
                      </span>
                      <BadgeDimensionGuides showDimensions={showDimensions} hasSlot={displayMode === 'lanyard'}>
                        {displayMode === 'lanyard' ? (
                          <HorizontalLanyardMockup>
                            <HorizontalBackBadge
                              ref={backBadgeRef}
                              user={user}
                              issueYear={issueYear}
                              validityDate={validityDate}
                              qrDataUrl={backQrDataUrl}
                              badgeTitle={badgeTitle}
                              backBadgeTitle={backBadgeTitle}
                              backBadgeSubtitle={backBadgeSubtitle}
                              rulesList={rulesList}
                              customLogoUrl={customLogoUrl}
                            />
                          </HorizontalLanyardMockup>
                        ) : (
                          <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                            <HorizontalBackBadge
                              ref={backBadgeRef}
                              user={user}
                              issueYear={issueYear}
                              validityDate={validityDate}
                              qrDataUrl={backQrDataUrl}
                              badgeTitle={badgeTitle}
                              backBadgeTitle={backBadgeTitle}
                              backBadgeSubtitle={backBadgeSubtitle}
                              rulesList={rulesList}
                              customLogoUrl={customLogoUrl}
                            />
                          </div>
                        )}
                      </BadgeDimensionGuides>
                    </div>
                  </div>
                ) : (
                  /* SINGLE SIDE WITH 3D FLIP EFFECT */
                  <div
                    className="perspective-1000 cursor-pointer"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    title="Cliquer pour retourner le badge"
                  >
                    <motion.div
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative"
                    >
                      {/* FRONT FACE */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className={isFlipped ? 'pointer-events-none' : ''}
                      >
                        <BadgeDimensionGuides showDimensions={showDimensions} hasSlot={displayMode === 'lanyard'}>
                          {displayMode === 'lanyard' ? (
                            <HorizontalLanyardMockup>
                              <HorizontalFrontBadge
                                ref={frontBadgeRef}
                                user={user}
                                fullName={fullName}
                                fonction={fonction}
                                badgeId={badgeId}
                                regionAffectation={regionAffectation}
                                department={department}
                                emergencyPhone={emergencyPhone}
                                qrDataUrl={frontQrDataUrl}
                                badgeTitle={badgeTitle}
                                customLogoUrl={customLogoUrl}
                              />
                            </HorizontalLanyardMockup>
                          ) : (
                            <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                              <HorizontalFrontBadge
                                ref={frontBadgeRef}
                                user={user}
                                fullName={fullName}
                                fonction={fonction}
                                badgeId={badgeId}
                                regionAffectation={regionAffectation}
                                department={department}
                                emergencyPhone={emergencyPhone}
                                qrDataUrl={frontQrDataUrl}
                                badgeTitle={badgeTitle}
                                customLogoUrl={customLogoUrl}
                              />
                            </div>
                          )}
                        </BadgeDimensionGuides>
                      </div>

                      {/* BACK FACE */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                        className={`absolute inset-0 ${!isFlipped ? 'pointer-events-none' : ''}`}
                      >
                        <BadgeDimensionGuides showDimensions={showDimensions} hasSlot={displayMode === 'lanyard'}>
                          {displayMode === 'lanyard' ? (
                            <HorizontalLanyardMockup>
                              <HorizontalBackBadge
                                ref={backBadgeRef}
                                user={user}
                                issueYear={issueYear}
                                validityDate={validityDate}
                                qrDataUrl={backQrDataUrl}
                                badgeTitle={badgeTitle}
                                backBadgeTitle={backBadgeTitle}
                                backBadgeSubtitle={backBadgeSubtitle}
                                rulesList={rulesList}
                                customLogoUrl={customLogoUrl}
                              />
                            </HorizontalLanyardMockup>
                          ) : (
                            <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                              <HorizontalBackBadge
                                ref={backBadgeRef}
                                user={user}
                                issueYear={issueYear}
                                validityDate={validityDate}
                                qrDataUrl={backQrDataUrl}
                                badgeTitle={badgeTitle}
                                backBadgeTitle={backBadgeTitle}
                                backBadgeSubtitle={backBadgeSubtitle}
                                rulesList={rulesList}
                                customLogoUrl={customLogoUrl}
                              />
                            </div>
                          )}
                        </BadgeDimensionGuides>
                      </div>
                    </motion.div>
                  </div>
                )}
                </div>
              </div>

            </div>


            {/* 2. Centered Controls Grid (2 balanced columns: Export & Personnalisation) */}
            {showSettings && (
              <div className="w-full max-w-5xl mx-auto space-y-4 print:hidden animate-in fade-in duration-200">
                {/* 1. Actions d'Export & Impression */}
                <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-stone-200 dark:border-stone-700 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">
                        Impression & Téléchargement Horizontal (CR-80)
                      </h4>
                    </div>
                    <span className="text-[10px] text-stone-500 font-mono">Format 86 × 54 mm</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="px-3 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white rounded-xl text-xs font-serif font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-98"
                      title="Imprimer directement le badge sans altération"
                    >
                      <Printer className="w-4 h-4 text-amber-300" />
                      <span>Imprimer</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPdf('cr80')}
                      className="px-3 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 hover:opacity-95 text-white rounded-xl text-xs font-serif font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-98 disabled:opacity-50"
                      title="PDF standard CR-80 (86 × 54 mm) strictement identique au badge affiché à l'écran (300 DPI)"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isExporting ? 'Génération...' : 'PDF Carte (86×54)'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPdf('a4')}
                      className="px-3 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-serif font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title="PDF planche A4 avec les badges centrés aux dimensions exactes"
                    >
                      <Download className="w-4 h-4 text-stone-500" />
                      <span>PDF Planche A4</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPng('recto')}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-serif font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title="Télécharger l'image PNG haute définition de la face Recto"
                    >
                      <Download className="w-3.5 h-3.5 text-stone-500" />
                      <span>PNG Recto</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPng('verso')}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-serif font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title="Télécharger l'image PNG haute définition de la face Verso"
                    >
                      <Download className="w-3.5 h-3.5 text-stone-500" />
                      <span>PNG Verso</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPng('both')}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-xs font-serif font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title="Télécharger les 2 faces côte à côte en un seul fichier PNG haute définition"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                      <span>PNG 2 Faces</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 text-[11px] text-blue-900 dark:text-blue-200">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      <strong>Fidélité visuelle 100% (300 DPI) :</strong> Les exports PDF et PNG reproduisent exactement le badge tel qu'affiché à l'écran, sans aucune modification de couleurs, de motifs ni de police.
                    </span>
                  </div>

                  <div className="pt-2 border-t border-stone-100 dark:border-stone-700/60 flex items-center justify-between text-xs">
                    <span className="text-stone-500 font-serif">Lien de vérification en ligne :</span>
                    <button
                      type="button"
                      onClick={copyBadgeVerificationUrl}
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copié !</span>
                        </>
                      ) : (
                        <>
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Copier lien QR</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 2. Colonnes de Personnalisation : Mentions & Règlement */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Colonne Gauche : Identité, Titre, Logo & Mentions */}
                  <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-stone-200 dark:border-stone-700 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-700/60">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-blue-600" />
                        <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider">
                          Titre, Logo & Mentions
                        </h4>
                      </div>
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono font-semibold">
                        Aperçu instantané
                      </span>
                    </div>

                    <div className="space-y-3 text-xs">
                      {/* Titre & Logo Uploader */}
                      <div className="p-3 bg-stone-50/80 dark:bg-stone-900/60 rounded-xl border border-stone-200/80 dark:border-stone-700/70 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-bold text-stone-800 dark:text-stone-200 text-xs">
                            Logo & Titre du Badge
                          </span>
                          {customLogoUrl && (
                            <button
                              type="button"
                              onClick={() => setCustomLogoUrl(null)}
                              className="text-[10px] text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                            >
                              Rétablir logo par défaut
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                          {/* Logo File Selector */}
                          <div className="sm:col-span-1">
                            <label className="block text-[10px] font-mono text-stone-500 mb-1">
                              Logo
                            </label>
                            <label className="flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-dashed border-stone-300 dark:border-stone-600 hover:border-blue-500 rounded-xl cursor-pointer transition-colors">
                              <div className="w-6 h-6 rounded-md bg-stone-100 dark:bg-stone-700 flex items-center justify-center shrink-0 overflow-hidden">
                                {customLogoUrl ? (
                                  <img src={customLogoUrl} alt="Logo" className="w-full h-full object-contain" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5 text-stone-500" />
                                )}
                              </div>
                              <span className="text-[11px] font-serif text-stone-700 dark:text-stone-300 truncate">
                                {customLogoUrl ? 'Changer' : 'Importer'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleLogoUpload}
                                className="hidden"
                              />
                            </label>
                          </div>

                          {/* Titre Recto */}
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-mono text-stone-500 mb-1">
                              Titre Principal (ex: WECOLLECT)
                            </label>
                            <input
                              type="text"
                              value={badgeTitle}
                              onChange={(e) => setBadgeTitle(e.target.value)}
                              placeholder="WECOLLECT"
                              className="w-full px-3 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-serif text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:border-blue-500 uppercase tracking-wide"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Matricule & Fonction */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Matricule Officiel
                          </label>
                          <input
                            type="text"
                            value={badgeId}
                            onChange={(e) => setBadgeId(e.target.value)}
                            placeholder={resolveUserMatricule(user, usersList)}
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Fonction
                          </label>
                          <input
                            type="text"
                            value={fonction}
                            onChange={(e) => setFonction(e.target.value)}
                            placeholder="ENQUÊTEUR DE TERRAIN"
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-serif text-stone-900 dark:text-stone-100 font-semibold focus:outline-hidden focus:border-blue-500 uppercase"
                          />
                        </div>
                      </div>

                      {/* Région d'affectation (izay region efa ao iany no aseho ao) */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-stone-600 dark:text-stone-300 font-serif font-medium">
                            Région d'affectation
                          </label>
                          <span className="text-[10px] font-mono text-stone-400">
                            {availableRegions.length} région{availableRegions.length > 1 ? 's existantes' : ' existante'}
                          </span>
                        </div>
                        <select
                          value={regionAffectation}
                          onChange={(e) => setRegionAffectation(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-serif text-stone-900 dark:text-stone-100 font-medium focus:outline-hidden focus:border-blue-500"
                        >
                          {availableRegions.map((reg) => (
                            <option key={reg} value={reg}>
                              {reg}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Date de Validité (ex: 31/12/2027) & Téléphone */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Date de Validité
                          </label>
                          <input
                            type="text"
                            value={validityDate}
                            onChange={(e) => setValidityDate(e.target.value)}
                            placeholder="ex: 31/12/2027"
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Téléphone de Contact
                          </label>
                          <input
                            type="text"
                            value={emergencyPhone}
                            onChange={(e) => setEmergencyPhone(e.target.value)}
                            placeholder="+261 34 00 000 00"
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Colonne Droite : Règlement & Conditions d'Usage (Verso) */}
                  <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-stone-200 dark:border-stone-700 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-stone-100 dark:border-stone-700/60">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-orange-500" />
                        <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider">
                          Règlement & Conditions (Verso)
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRulesText(DEFAULT_BADGE_RULES.join('\n'));
                          setBackBadgeTitle("CARTE D'ACCRÉDITATION");
                          setBackBadgeSubtitle('WORK PERMIT');
                        }}
                        className="text-[10px] text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 font-semibold cursor-pointer"
                      >
                        Rétablir par défaut
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      {/* Titres de la carte Verso */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Titre Verso
                          </label>
                          <input
                            type="text"
                            value={backBadgeTitle}
                            onChange={(e) => setBackBadgeTitle(e.target.value)}
                            placeholder="CARTE D'ACCRÉDITATION"
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-serif text-stone-900 dark:text-stone-100 font-bold focus:outline-hidden focus:border-blue-500 uppercase"
                          />
                        </div>

                        <div>
                          <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                            Sous-titre Verso
                          </label>
                          <input
                            type="text"
                            value={backBadgeSubtitle}
                            onChange={(e) => setBackBadgeSubtitle(e.target.value)}
                            placeholder="WORK PERMIT"
                            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500 uppercase"
                          />
                        </div>
                      </div>

                      {/* Textarea for Rules */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-stone-600 dark:text-stone-300 font-serif font-medium">
                            Articles du Règlement & Conditions
                          </label>
                          <span className="text-[10px] font-mono text-stone-400">
                            1 ligne = 1 règle (max 4)
                          </span>
                        </div>
                        <textarea
                          rows={5}
                          value={rulesText}
                          onChange={(e) => setRulesText(e.target.value)}
                          placeholder="Saisissez ici les règlements et conditions..."
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-sans text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500 leading-relaxed resize-none"
                        />
                      </div>

                      <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-[10.5px] text-amber-800 dark:text-amber-300 space-y-1">
                        <span className="font-bold block">Application immédiate :</span>
                        <p>
                          Ces conditions apparaissent sur la face verso (arrière) sous la numérotation 1.), 2.), 3.), 4.) et sont automatiquement incluses dans les exports PDF et PNG.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hidden offscreen container: ALWAYS renders unscaled, un-rotated, pure cards for 100% faithful PDF and PNG export */}
          <div
            style={{
              position: 'fixed',
              left: '-9999px',
              top: '-9999px',
              width: '1200px',
              height: '1200px',
              pointerEvents: 'none',
              opacity: 1,
              zIndex: -1,
            }}
            aria-hidden="true"
          >
            <div ref={captureFrontRef} className="p-0 m-0">
              <HorizontalFrontBadge
                user={user}
                fullName={fullName}
                fonction={fonction}
                badgeId={badgeId}
                regionAffectation={regionAffectation}
                department={department}
                emergencyPhone={emergencyPhone}
                qrDataUrl={frontQrDataUrl}
                badgeTitle={badgeTitle}
                customLogoUrl={customLogoUrl}
                idPrefix="cap-front-"
              />
            </div>
            <div ref={captureBackRef} className="p-0 m-0">
              <HorizontalBackBadge
                user={user}
                issueYear={issueYear}
                validityDate={validityDate}
                qrDataUrl={backQrDataUrl}
                badgeTitle={badgeTitle}
                backBadgeTitle={backBadgeTitle}
                backBadgeSubtitle={backBadgeSubtitle}
                rulesList={rulesList}
                customLogoUrl={customLogoUrl}
                idPrefix="cap-back-"
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
  );
};

// =========================================================================
interface BadgeDimensionGuidesProps {
  children: React.ReactNode;
  showDimensions?: boolean;
  hasSlot?: boolean;
}

const BadgeDimensionGuides: React.FC<BadgeDimensionGuidesProps> = ({ children }) => {
  return <>{children}</>;
};

// =========================================================================
// REALISTIC HORIZONTAL LANYARD MOCKUP (Ribbon Strap + Chrome Swivel Clasp)
// =========================================================================
interface HorizontalLanyardMockupProps {
  children: React.ReactNode;
}

const HorizontalLanyardMockup: React.FC<HorizontalLanyardMockupProps> = ({ children }) => {
  return (
    <div className="flex flex-col items-center select-none group">
      {/* Top White Woven Neck Lanyard Strap - Hidden in Print */}
      <div className="flex flex-col items-center z-10 -mb-3 print:hidden">
        {/* White Ribbed Fabric Lanyard Ribbon */}
        <div
          className="w-8 h-14 bg-gradient-to-b from-stone-200 via-white to-stone-200 rounded-t-sm shadow-md border-x border-stone-300 relative overflow-hidden"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 2px, transparent 2px, transparent 4px)',
          }}
        />

        {/* Silver Chrome Ring */}
        <div className="w-7 h-5 rounded-full border-3 border-stone-400 bg-transparent -mt-1 shadow-xs flex items-center justify-center">
          <div className="w-5 h-3 rounded-full border border-stone-300" />
        </div>

        {/* Metallic Lobster Claw Swivel Clip */}
        <div className="flex flex-col items-center -mt-1">
          <div className="w-3.5 h-6 bg-gradient-to-b from-stone-100 via-stone-300 to-stone-400 rounded-xs shadow-md border border-stone-400 flex items-center justify-center">
            <div className="w-1.5 h-3 bg-stone-500 rounded-full" />
          </div>
          {/* Swivel clasp hook clip */}
          <div className="w-2.5 h-3.5 border-2 border-stone-500 rounded-b-md bg-stone-300 -mt-0.5 shadow-xs" />
        </div>
      </div>

      {/* Horizontal Card Wrapper - CR-80 rounded corners */}
      <div className="relative rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.25)] border-0 ring-0">
        {children}
      </div>
    </div>
  );
};

// =========================================================================
// HORIZONTAL FRONT BADGE (CR-80: 86mm x 54mm, ORION Enquêtes)
// =========================================================================
interface HorizontalFrontBadgeProps {
  user: User;
  fullName: string;
  fonction: string;
  badgeId: string;
  regionAffectation: string;
  department: string;
  emergencyPhone: string;
  qrDataUrl: string;
  badgeTitle?: string;
  customLogoUrl?: string | null;
  idPrefix?: string;
}

const HorizontalFrontBadge = React.forwardRef<HTMLDivElement, HorizontalFrontBadgeProps>(
  (
    {
      user,
      fullName,
      fonction,
      badgeId,
      regionAffectation,
      department,
      emergencyPhone,
      qrDataUrl,
      badgeTitle = 'WECOLLECT',
      customLogoUrl,
      idPrefix = 'front-',
    },
    ref
  ) => {
    const userPhoto = user.photo || user.photo_url;
    const patternId = `${idPrefix}lattice-pattern`;

    return (
      <div
        ref={ref}
        className="badge-cr80-card relative w-[480px] h-[301px] bg-white overflow-hidden flex flex-col justify-between text-stone-900 select-none font-sans rounded-2xl"
        style={{
          aspectRatio: '86 / 54',
          width: '480px',
          height: '301px',
        }}
      >
        {/* TOP SECTION: VIBRANT HORIZONTAL GRADIENT */}
        <div className="relative w-full h-[126px] bg-gradient-to-r from-[#0F294A] via-[#1D4ED8] via-[#6366F1] to-[#EA580C] overflow-hidden shrink-0">
          {/* Geometric ornamental lattice watermark overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern id={patternId} width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="10" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
                <path d="M0,15 L30,15 M15,0 L15,30" stroke="#FFFFFF" strokeWidth="0.6" />
                <rect x="7.5" y="7.5" width="15" height="15" fill="none" stroke="#FFFFFF" strokeWidth="0.5" transform="rotate(45 15 15)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>

          {/* Top Center Punched Slot Hole (Standard Lanyard Cutout) */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-9 h-2.5 rounded-full bg-slate-900/40 border border-white/30 shadow-inner z-20" />

          {/* Top subtle card spec label: 86 mm x 54 mm */}
          <div className="absolute top-2.5 right-3 z-10 flex items-center gap-1.5 opacity-90 text-[8px] font-mono text-white/80">
            <span className="px-1.5 py-0.5 rounded-xs bg-black/25 backdrop-blur-xs font-semibold">
              CR-80 • 86 × 54 mm
            </span>
          </div>
        </div>

        {/* SARY AN'ILAY ENQUÊTEUR + ANARANA SY FANAMPIN'ANARANA (Overlaps top banner) */}
        <div className="absolute top-[28px] left-[20px] z-20 flex flex-col items-center">
          {/* Photo Frame (Rounded frame) */}
          <div className="w-[116px] h-[140px] rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#0F294A] to-[#EA580C] p-1 shadow-lg border-2 border-white overflow-hidden">
            <div className="w-full h-full rounded-lg overflow-hidden bg-white flex items-center justify-center relative">
              {userPhoto ? (
                <img
                  src={userPhoto}
                  alt={fullName}
                  className="w-full h-full object-cover object-top"
                  crossOrigin="anonymous"
                />
              ) : user.role === 'ADMIN' ? (
                <AdminAvatar className="w-full h-full" />
              ) : (
                <div className="w-full h-full bg-[#0A192F] flex flex-col items-center justify-center text-white">
                  <span className="text-2xl font-bold font-serif mb-1 text-cyan-300">WCOL</span>
                  <span className="text-[9.5px] font-mono tracking-wider text-slate-300">WECOLLECT</span>
                </div>
              )}
            </div>
          </div>

          {/* Anarana sy fanampin'anarana beneath photo */}
          <div className="text-center mt-2 w-[138px]">
            <h3 className="text-[12px] font-black text-stone-900 uppercase leading-snug tracking-tight line-clamp-2" title={fullName}>
              {fullName}
            </h3>
            {user.role === 'ADMIN' && (
              <span className="inline-block mt-0.5 px-2 py-0.5 bg-cyan-50 border border-cyan-200/80 rounded-md text-[8px] font-mono font-bold text-cyan-900 uppercase tracking-wider">
                ADMINISTRATEUR (ADMIN)
              </span>
            )}
          </div>
        </div>

        {/* RIGHT CONTENT SECTION: LOGO WECOLLECT + REQUESTED UNDERLINED FIELDS + QR CODE */}
        <div className="relative flex-1 bg-white pl-[158px] pr-3.5 pt-2 pb-2.5 flex flex-col justify-between">
          {/* Logo WECOLLECT Header */}
          <div className="pb-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Logo Emblem (Custom or Official SVG) */}
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1D4ED8] to-[#EA580C] border border-orange-400/40 p-0.5 flex items-center justify-center shadow-xs overflow-hidden">
                {customLogoUrl ? (
                  <img src={customLogoUrl} alt="Logo" className="w-full h-full object-contain rounded-md" crossOrigin="anonymous" />
                ) : (
                  <svg viewBox="0 0 40 40" className="w-full h-full p-0.5" fill="none">
                    <polygon
                      points="20,4 23,16 35,20 23,24 20,36 17,24 5,20 17,16"
                      fill="#F59E0B"
                    />
                    <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
                  </svg>
                )}
              </div>

              <div>
                <span className="font-extrabold text-[15px] tracking-wider bg-gradient-to-r from-[#1D4ED8] via-[#6366F1] to-[#EA580C] bg-clip-text text-transparent font-serif truncate max-w-[170px] block">
                  {badgeTitle || 'WECOLLECT'}
                </span>
                <span className="block text-[7.5px] text-[#003882] font-mono font-bold tracking-tight">
                  DIRECTION DES ENQUÊTES DE TERRAIN
                </span>
              </div>
            </div>
          </div>

          {/* Key-Value Fields & QR Code Side-by-Side (exact reference match) */}
          <div className="flex items-center justify-between gap-2.5 my-0.5">
            <div className="flex-1 space-y-1 text-[10px]">
              {/* 1. Fonction */}
              <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
                <span className="w-16 font-bold text-stone-500 font-mono uppercase text-[8.5px] shrink-0">
                  Fonction
                </span>
                <span className="text-stone-300 mr-1">:</span>
                <span className="font-extrabold text-[#0A192F] uppercase text-[9.5px] tracking-wide truncate">
                  {fonction || 'ENQUÊTEUR DE TERRAIN'}
                </span>
              </div>

              {/* 2. Matricule */}
              <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
                <span className="w-16 font-bold text-stone-500 font-mono uppercase text-[8.5px] shrink-0">
                  Matricule
                </span>
                <span className="text-stone-300 mr-1">:</span>
                <span className="font-mono font-black text-blue-600 text-[10px] tracking-wider truncate">
                  {badgeId || resolveUserMatricule(user)}
                </span>
              </div>

              {/* 3. Région d'affectation */}
              <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
                <span className="w-16 font-bold text-stone-500 font-mono uppercase text-[8.5px] shrink-0">
                  Région
                </span>
                <span className="text-stone-300 mr-1">:</span>
                <span className="font-bold text-stone-800 text-[9.5px] truncate">
                  {regionAffectation || 'Analamanga'}
                </span>
              </div>

              {/* 4. Contact */}
              <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
                <span className="w-16 font-bold text-stone-500 font-mono uppercase text-[8.5px] shrink-0">
                  Contact
                </span>
                <span className="text-stone-300 mr-1">:</span>
                <span className="font-mono text-[9px] font-semibold text-stone-700 truncate">
                  {emergencyPhone || '+261 34 00 000 00'}
                </span>
              </div>
            </div>

            {/* QR Code on Right */}
            {qrDataUrl && (
              <div className="w-[66px] h-[66px] p-1 bg-white border border-stone-200 rounded-lg shadow-2xs shrink-0 flex items-center justify-center">
                <img
                  src={qrDataUrl}
                  alt="QR"
                  className="w-full h-full object-contain"
                  crossOrigin="anonymous"
                />
              </div>
            )}
          </div>

          {/* Bottom Row: Official Accreditation Info */}
          <div className="flex items-end justify-between pt-0.5">
            <div className="text-[7.5px] text-stone-500 font-mono leading-tight">
              <span className="font-bold text-[#0A192F]">{badgeTitle || 'WECOLLECT'} • ENQUÊTES DE TERRAIN</span>
              <span className="block text-[7px] text-stone-400">Accréditation nationale • Collecte agréée</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
HorizontalFrontBadge.displayName = 'HorizontalFrontBadge';

// =========================================================================
// HORIZONTAL BACK BADGE (CR-80: 86mm x 54mm, ORION Enquêtes)
// =========================================================================
interface HorizontalBackBadgeProps {
  user: User;
  issueYear: string;
  validityDate: string;
  qrDataUrl: string;
  badgeTitle?: string;
  backBadgeTitle?: string;
  backBadgeSubtitle?: string;
  rulesList?: string[];
  customLogoUrl?: string | null;
  idPrefix?: string;
}

const HorizontalBackBadge = React.forwardRef<HTMLDivElement, HorizontalBackBadgeProps>(
  (
    {
      user,
      issueYear,
      validityDate,
      qrDataUrl,
      badgeTitle = 'WECOLLECT',
      backBadgeTitle = "CARTE D'ACCRÉDITATION",
      backBadgeSubtitle = 'WORK PERMIT',
      rulesList = DEFAULT_BADGE_RULES,
      customLogoUrl,
      idPrefix = 'back-',
    },
    ref
  ) => {
    const patternBackId = `${idPrefix}lattice-back`;

    return (
      <div
        ref={ref}
        className="badge-cr80-card relative w-[480px] h-[301px] bg-white overflow-hidden flex flex-col justify-between text-stone-900 select-none font-sans rounded-2xl"
        style={{
          aspectRatio: '86 / 54',
          width: '480px',
          height: '301px',
        }}
      >
        {/* UPPER WHITE SECTION: WORK PERMIT TITLE & RULES */}
        <div className="relative w-full h-[166px] p-4 flex flex-col justify-between shrink-0">
          {/* Top Center Punched Slot Hole */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-9 h-2.5 rounded-full bg-slate-900/40 border border-stone-300 shadow-inner z-20" />

          {/* Header Row: Title & Mentions */}
          <div className="grid grid-cols-12 gap-3 pt-2">
            {/* Left Title: CARTE D'ACCRÉDITATION / WORK PERMIT */}
            <div className="col-span-5 flex flex-col justify-center border-r border-stone-200 pr-2">
              <h2 className="text-[15px] font-black text-[#0F294A] font-serif leading-tight tracking-tight uppercase line-clamp-2">
                {backBadgeTitle || "CARTE D'ACCRÉDITATION"}
              </h2>
              <div className="flex items-center gap-1.5 my-1.5">
                <div className="h-0.5 w-5 bg-amber-500" />
                <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-stone-600 truncate">
                  {backBadgeSubtitle || 'WORK PERMIT'}
                </span>
                <div className="h-0.5 flex-1 bg-amber-500" />
              </div>
              <span className="text-[7.5px] text-stone-500 font-mono font-semibold truncate">
                {(badgeTitle || 'WECOLLECT').toUpperCase()} MADAGASCAR
              </span>
            </div>

            {/* Right Rules: 《RÈGLEMENT & MENTIONS》 */}
            <div className="col-span-7 pl-1">
              <span className="block text-[8.5px] font-bold text-stone-800 text-center mb-1">
                《RÈGLEMENT & CONDITIONS D'USAGE》
              </span>
              <ul className="text-[7.2px] text-stone-600 space-y-1 leading-snug">
                {(rulesList && rulesList.length > 0 ? rulesList : DEFAULT_BADGE_RULES).slice(0, 4).map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span className="font-bold text-[#0F294A] shrink-0">{idx + 1}.)</span>
                    <span className="line-clamp-2">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* LOWER SECTION: HORIZONTAL GRADIENT WITH QR CODE & STAMP */}
        <div className="relative w-full h-[135px] bg-gradient-to-r from-[#0F294A] via-[#1D4ED8] via-[#6366F1] to-[#EA580C] overflow-hidden p-3.5 flex items-center justify-between">
          {/* Subtle ornamental lattice overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern id={patternBackId} width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="10" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
                <path d="M0,15 L30,15 M15,0 L15,30" stroke="#FFFFFF" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternBackId})`} />
          </svg>

          {/* Left: Scannable QR Code - High Visibility Frosted Glass */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="shrink-0 p-1.5 bg-white/95 backdrop-blur-xs rounded-xl shadow-lg border border-white/60">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Authentification"
                  className="w-16 h-16 object-contain"
                  crossOrigin="anonymous"
                />
              ) : (
                <div className="w-16 h-16 bg-transparent flex items-center justify-center">
                  <QrCode className="w-8 h-8 text-[#0F294A]" />
                </div>
              )}
            </div>

            <div className="text-white min-w-0">
              <span className="block text-[8px] font-mono uppercase tracking-wider text-amber-200 font-bold">
                SCAN D'AUTHENTIFICATION
              </span>
              <h4 className="text-[12px] font-bold font-serif leading-tight truncate">
                {(badgeTitle || 'WECOLLECT').toUpperCase()}
              </h4>
              <span className="block text-[8px] text-white/80 mt-0.5 truncate">
                Direction des Opérations & Contrôle Terrain
              </span>
            </div>
          </div>

          {/* Right: Validity Dates & Official Seal */}
          <div className="relative z-10 text-right text-white shrink-0">
            <div className="inline-block px-3 py-1.5 rounded-lg bg-black/25 backdrop-blur-xs border border-white/20 text-center">
              <span className="block text-[7.5px] font-mono text-amber-200">
                ÉMIS : {issueYear}
              </span>
              <span className="block text-[10px] font-mono font-bold text-white">
                EXPIRE : {validityDate || '31/12/2027'}
              </span>
            </div>
            <span className="block text-[7px] text-white/70 italic mt-1 font-serif">
              Visa de Contrôle & Sceau Officiel
            </span>
          </div>
        </div>
      </div>
    );
  }
);
HorizontalBackBadge.displayName = 'HorizontalBackBadge';
