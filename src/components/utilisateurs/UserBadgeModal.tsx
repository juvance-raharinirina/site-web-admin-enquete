import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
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
} from 'lucide-react';
import { User } from '../../types';
import { useApp } from '../../context/AppContext';
import { AdminAvatar } from '../common/AdminAvatar';
import { modalOverlayVariants, modalDialogVariants } from '../../utils/motionVariants';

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
  const { sidebarCollapsed } = useApp();
  const [activeSide, setActiveSide] = useState<'both' | 'recto' | 'verso'>('both');
  const [displayMode, setDisplayMode] = useState<'lanyard' | 'flat'>('lanyard');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isPleinEcran, setIsPleinEcran] = useState(false);
  const [zoomFactor, setZoomFactor] = useState<number>(1);
  const [showSettings, setShowSettings] = useState(true);
  const [stageBackground, setStageBackground] = useState<'transparent' | 'reference' | 'dark'>('transparent');

  // Editable badge fields for customization (ORION Enquêtes 86mm x 54mm)
  const [badgeId, setBadgeId] = useState('ENQ-2026-001');
  const [fonction, setFonction] = useState('ENQUÊTEUR DE TERRAIN');
  const [regionAffectation, setRegionAffectation] = useState('Analamanga');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [department, setDepartment] = useState('Collecte & Terrain');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [issueYear, setIssueYear] = useState('2026');
  const [expiryYear, setExpiryYear] = useState('2027');

  // Generated QR code data URLs
  const [frontQrDataUrl, setFrontQrDataUrl] = useState<string>('');
  const [backQrDataUrl, setBackQrDataUrl] = useState<string>('');

  const frontBadgeRef = useRef<HTMLDivElement>(null);
  const backBadgeRef = useRef<HTMLDivElement>(null);

  // Initialize customizable fields when user changes
  useEffect(() => {
    if (user) {
      if (user.matricule) {
        setBadgeId(user.matricule);
      } else {
        const numericId = user.id_user || (user.id ? String(user.id).replace(/\D/g, '') : '1');
        const formattedNum = String(numericId || 1).padStart(3, '0');
        setBadgeId(user.role === 'ADMIN' ? `ADM-2026-${formattedNum}` : `ENQ-2026-${formattedNum}`);
      }
      setFonction(user.role === 'ADMIN' ? 'SUPERVISEUR / CHEF DE MISSION' : 'ENQUÊTEUR DE TERRAIN');
      setRegionAffectation(user.region || 'Analamanga');
      setDepartment(user.role === 'ADMIN' ? 'Direction & Supervision' : 'Collecte & Terrain');
      setEmergencyPhone(user.telephone || '+261 34 00 000 00');
    }
  }, [user]);

  // Generate QR codes for the badge
  useEffect(() => {
    if (!user) return;

    const verificationPayload = JSON.stringify({
      org: 'ORION_ENQUETES_MG',
      format: '86x54mm',
      matricule: badgeId,
      nom: `${user.nom} ${user.prenom}`,
      fonction: fonction,
      region: regionAffectation,
      statut: 'ACCREDITE_OFFICIEL',
      valideJusqua: `${expiryYear}-12-31`,
    });

    QRCode.toDataURL(
      badgeId,
      {
        width: 180,
        margin: 1,
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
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
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
        },
      },
      (err, url) => {
        if (!err && url) setBackQrDataUrl(url);
      }
    );
  }, [user, badgeId, expiryYear]);

  if (!isOpen || !user) return null;

  const roleDisplay = user.role === 'ADMIN' ? 'Chef de Mission / Admin' : 'Enquêteur de Terrain';
  const fullName = `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Agent Enquêteur';

  // Handle direct print
  const handlePrint = () => {
    window.print();
  };

  // Download PDF (Landscape A4 with both horizontal cards)
  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();

      // Top Header
      doc.setFillColor(0, 56, 130); // Navy Orion Blue
      doc.rect(0, 0, pageWidth, 16, 'F');
      doc.setFillColor(249, 115, 22); // Orange Accent
      doc.rect(0, 16, pageWidth, 2.5, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      doc.text('BADGE OFFICIEL D’ACCRÉDITATION • ORION ENQUÊTES (86 x 54 mm)', 14, 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(220, 235, 255);
      doc.text('ORION SARL • Direction des Enquêtes de Terrain Madagascar • Format Standard CR-80 (86 x 54 mm)', 14, 14.5);

      // Horizontal Card Dimensions (CR-80 Standard: 86 x 54 mm)
      const cardW = 86;
      const cardH = 54;
      const startY = 40;
      const frontX = 35;
      const backX = 145;

      // 1. FRONT CARD (Recto)
      doc.setDrawColor(200, 215, 230);
      doc.setLineWidth(0.3);
      doc.roundedRect(frontX, startY, cardW, cardH, 2.5, 2.5, 'S');

      // Top gradient half
      doc.setFillColor(0, 56, 130);
      doc.roundedRect(frontX, startY, cardW, 23, 2.5, 2.5, 'F');
      doc.setFillColor(249, 115, 22);
      doc.rect(frontX + cardW - 28, startY, 28, 23, 'F');

      // Slot cutout
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(frontX + cardW / 2 - 5, startY + 1.5, 10, 2, 1, 1, 'F');

      // Photo frame (Left)
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(frontX + 5, startY + 6, 20, 24, 1.5, 1.5, 'F');
      doc.setDrawColor(249, 115, 22);
      doc.setLineWidth(0.5);
      doc.roundedRect(frontX + 5, startY + 6, 20, 24, 1.5, 1.5, 'S');

      const userPhoto = user.photo || user.photo_url;
      if (userPhoto && (userPhoto.startsWith('data:image') || userPhoto.startsWith('http'))) {
        try {
          doc.addImage(userPhoto, 'JPEG', frontX + 5.5, startY + 6.5, 19, 23, undefined, 'FAST');
        } catch {
          doc.setFillColor(0, 56, 130);
          doc.roundedRect(frontX + 5.5, startY + 6.5, 19, 23, 1, 1, 'F');
        }
      } else {
        doc.setFillColor(0, 56, 130);
        doc.roundedRect(frontX + 5.5, startY + 6.5, 19, 23, 1, 1, 'F');
      }

      // Name under photo
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(15, 23, 42);
      doc.text(fullName.toUpperCase(), frontX + 15, startY + 34, { align: 'center' });
      doc.setFontSize(5);
      doc.setTextColor(100, 116, 139);
      doc.text('Agent Enquêteur', frontX + 15, startY + 37, { align: 'center' });

      // Right Side Header (Logo ORION Enquêtes)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text('ORION ENQUÊTES', frontX + 30, startY + 18);
      doc.setFontSize(4.8);
      doc.setTextColor(0, 56, 130);
      doc.text('BUREAU D’ÉTUDES & STATISTIQUES', frontX + 30, startY + 22);

      // Key values aligned with lines
      doc.setFontSize(5.5);
      doc.setTextColor(71, 85, 105);
      const kvX = frontX + 30;
      let kvY = startY + 28;

      doc.setFont('helvetica', 'bold');
      doc.text('Fonction', kvX, kvY);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 56, 130);
      doc.text(`: ${fonction}`, kvX + 18, kvY);

      kvY += 5;
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.text('Matricule', kvX, kvY);
      doc.setTextColor(234, 88, 12);
      doc.text(`: ${badgeId}`, kvX + 18, kvY);

      kvY += 5;
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.text('Région', kvX, kvY);
      doc.setTextColor(15, 23, 42);
      doc.text(`: ${regionAffectation}`, kvX + 18, kvY);

      kvY += 5;
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.text('Contact', kvX, kvY);
      doc.setFont('helvetica', 'normal');
      doc.text(`: ${bloodGroup} • ${emergencyPhone.slice(0, 14)}`, kvX + 18, kvY);

      // Mini QR Code
      if (frontQrDataUrl) {
        doc.addImage(frontQrDataUrl, 'PNG', frontX + cardW - 16, startY + cardH - 16, 13, 13);
      }

      // 2. BACK CARD
      doc.setDrawColor(200, 215, 230);
      doc.roundedRect(backX, startY, cardW, cardH, 2.5, 2.5, 'S');

      // Top Slot cutout
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(backX + cardW / 2 - 5, startY + 1.5, 10, 2, 1, 1, 'F');

      // Work Permit Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text('CARTE D’ACCRÉDITATION', backX + 8, startY + 11);
      doc.setFontSize(5);
      doc.setTextColor(100, 116, 139);
      doc.text('— WORK PERMIT / BADGE OFFICIEL —', backX + 8, startY + 14.5);

      // Mentions on right
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.5);
      doc.setTextColor(30, 41, 59);
      doc.text('《RÈGLEMENT & MENTIONS》', backX + 46, startY + 8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(4.2);
      doc.setTextColor(71, 85, 105);
      doc.text('1.) À porter obligatoirement et de façon visible.', backX + 46, startY + 12);
      doc.text('2.) Habilite la collecte officielle auprès des ménages.', backX + 46, startY + 15);
      doc.text('3.) Doit être restitué à la fin de la mission.', backX + 46, startY + 18);
      doc.text('4.) En cas de perte : contact@wecollect.mg', backX + 46, startY + 21);

      // Bottom gradient half
      doc.setFillColor(30, 64, 175);
      doc.roundedRect(backX, startY + 28, cardW, 26, 2.5, 2.5, 'F');
      doc.setFillColor(249, 115, 22);
      doc.rect(backX + cardW - 30, startY + 28, 30, 26, 'F');

      // Large Verification QR Code
      if (backQrDataUrl) {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(backX + 6, startY + 31, 18, 18, 1, 1, 'F');
        doc.addImage(backQrDataUrl, 'PNG', backX + 7, startY + 32, 16, 16);
      }

      // Validity & Seal text on gradient
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      doc.text('DIRECTION DES OPÉRATIONS DE TERRAIN', backX + 28, startY + 37);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(5.5);
      doc.setTextColor(254, 215, 170);
      doc.text(`ÉMIS : ${issueYear}  •  VALIDITÉ : 31/12/${expiryYear}`, backX + 28, startY + 42);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(4.5);
      doc.setTextColor(220, 235, 255);
      doc.text('Visa de la Direction Générale & Sceau d’accréditation', backX + 28, startY + 47);

      // Cut marks instructions
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(140, 155, 175);
      doc.text('Découper selon les contours ci-dessus. Format standard badge horizontal CR-80 (86 x 54 mm).', pageWidth / 2, startY + cardH + 12, {
        align: 'center',
      });

      doc.save(`Badge_Horizontal_${user.nom}_${user.prenom}_${badgeId}.pdf`);
    } catch (e) {
      console.error('Error generating badge PDF:', e);
    } finally {
      setIsExporting(false);
    }
  };

  // Download High-Resolution Horizontal PNG (960 x 600 px)
  const handleDownloadPng = async (side: 'recto' | 'verso') => {
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Crisp background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 960, 600);

      if (side === 'recto') {
        // Top vibrant horizontal gradient
        const grad = ctx.createLinearGradient(0, 0, 960, 0);
        grad.addColorStop(0, '#1D4ED8');
        grad.addColorStop(0.35, '#4F46E5');
        grad.addColorStop(0.65, '#9333EA');
        grad.addColorStop(1, '#F97316');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 260);

        // Top slot hole
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(430, 16, 100, 22, 11);
        else ctx.rect(430, 16, 100, 22);
        ctx.fill();

        // Left Photo Card
        const photoX = 60;
        const photoY = 80;
        const photoW = 220;
        const photoH = 270;

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(photoX, photoY, photoW, photoH, 16);
        else ctx.rect(photoX, photoY, photoW, photoH);
        ctx.fill();

        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 6;
        ctx.stroke();

        const userPhoto = user.photo || user.photo_url;
        if (userPhoto && (userPhoto.startsWith('data:image') || userPhoto.startsWith('http'))) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          await new Promise((res) => {
            img.onload = res;
            img.onerror = res;
            img.src = userPhoto;
          });
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(photoX + 8, photoY + 8, photoW - 16, photoH - 16, 12);
          else ctx.rect(photoX + 8, photoY + 8, photoW - 16, photoH - 16);
          ctx.clip();
          ctx.drawImage(img, photoX + 8, photoY + 8, photoW - 16, photoH - 16);
          ctx.restore();
        } else {
          ctx.fillStyle = '#94A3B8';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(photoX + 8, photoY + 8, photoW - 16, photoH - 16, 12);
          ctx.fill();
        }

        // Name under photo
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fullName.toUpperCase(), photoX + photoW / 2, photoY + photoH + 50);

        ctx.fillStyle = '#64748B';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('Agent Accrédité de Terrain', photoX + photoW / 2, photoY + photoH + 82);

        // Right Content Area
        const textX = 340;
        ctx.textAlign = 'left';

        // Logo ORION Enquêtes
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText('ORION ENQUÊTES', textX, 210);

        ctx.fillStyle = '#003882';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('| ÉTUDES & COLLECTE DE TERRAIN', textX + 275, 210);

        ctx.fillStyle = '#64748B';
        ctx.font = '14px sans-serif';
        ctx.fillText('Format Standard CR-80 (86 mm × 54 mm) • Accréditation Officielle', textX, 238);

        // Underlined Fields requested by user
        const fields = [
          { label: 'Fonction', val: fonction },
          { label: 'Matricule', val: badgeId },
          { label: 'Région', val: regionAffectation },
          { label: 'Contact', val: `${bloodGroup}  •  ${emergencyPhone}` },
        ];

        let lineY = 320;
        fields.forEach((f) => {
          ctx.fillStyle = '#64748B';
          ctx.font = 'bold 18px monospace';
          ctx.fillText(f.label, textX, lineY);

          ctx.fillStyle = '#0F172A';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(`:  ${f.val}`, textX + 190, lineY);

          // Underline
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(textX, lineY + 12);
          ctx.lineTo(760, lineY + 12);
          ctx.stroke();

          lineY += 56;
        });

        // Mini QR Code
        if (frontQrDataUrl) {
          const qrImg = new Image();
          await new Promise((res) => {
            qrImg.onload = res;
            qrImg.onerror = res;
            qrImg.src = frontQrDataUrl;
          });
          ctx.drawImage(qrImg, 790, 420, 120, 120);
        }
      } else {
        // BACK CARD
        // Top slot hole
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(430, 16, 100, 22, 11);
        ctx.fill();

        // Left title block
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText('CARTE D’ACCRÉDITATION', 60, 120);

        ctx.fillStyle = '#64748B';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('— WORK PERMIT / BADGE OFFICIEL —', 60, 160);

        // Right rules block
        const rulesX = 520;
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('《CONDITIONS D’USAGE》', rulesX, 90);

        ctx.font = 'normal 15px sans-serif';
        ctx.fillStyle = '#334155';
        ctx.fillText('1.) À porter obligatoirement et de façon visible.', rulesX, 130);
        ctx.fillText('2.) Habilite la collecte officielle auprès des ménages.', rulesX, 160);
        ctx.fillText('3.) Doit être restitué à la fin de la mission.', rulesX, 190);
        ctx.fillText('4.) En cas de perte : contact@wecollect.mg', rulesX, 220);

        // Bottom horizontal gradient
        const grad = ctx.createLinearGradient(0, 0, 960, 0);
        grad.addColorStop(0, '#1D4ED8');
        grad.addColorStop(0.35, '#4F46E5');
        grad.addColorStop(0.65, '#9333EA');
        grad.addColorStop(1, '#F97316');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 310, 960, 290);

        // Verification QR Code
        if (backQrDataUrl) {
          const qrImg = new Image();
          await new Promise((res) => {
            qrImg.onload = res;
            qrImg.onerror = res;
            qrImg.src = backQrDataUrl;
          });
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(70, 350, 200, 200, 16);
          ctx.fill();
          ctx.drawImage(qrImg, 80, 360, 180, 180);
        }

        // Gradient content text
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('DIRECTION DES OPÉRATIONS DE TERRAIN', 310, 420);

        ctx.fillStyle = '#FED7AA';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(`ÉMIS : ${issueYear}   •   VALIDITÉ : 31/12/${expiryYear}`, 310, 470);

        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'italic 16px sans-serif';
        ctx.fillText('Visa de la Direction Générale & Sceau Opérationnel WeCollect', 310, 520);
      }

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `Badge_Horizontal_${user.nom}_${user.prenom}_${side.toUpperCase()}.png`;
      a.click();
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
    <AnimatePresence>
      <motion.div
        key="badge-modal-overlay"
        variants={modalOverlayVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={onClose}
        className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/70 backdrop-blur-sm overflow-y-auto transition-all duration-300 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
        }`}
      >
        <motion.div
          key="badge-modal-card"
          variants={modalDialogVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
          className={`overflow-hidden flex flex-col mx-auto transition-all duration-300 ${
            isPleinEcran
              ? 'w-full h-full max-w-none max-h-none rounded-none border-0 shadow-none bg-stone-100/90 dark:bg-[#121316]/95 backdrop-blur-md'
              : 'w-full max-w-5xl max-h-[92vh] my-4 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1E2024]'
          }`}
        >
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/90 dark:bg-stone-900/70 print:hidden shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-orange-500 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-base sm:text-lg leading-tight">
                    Badge d'Accréditation Mitsivalana (Format Paysage)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300/60 hidden sm:inline-block">
                    CR-80 Standard
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 font-serif hidden sm:block">
                  Modèle officiel horizontal avec cordon, dégradé bleu-orange, photo et QR Code de validation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* User Switcher Dropdown */}
              {usersList.length > 1 && onSelectUser && (
                <div className="hidden md:flex items-center gap-1.5 text-xs mr-1">
                  <span className="text-stone-400 font-serif">Changer :</span>
                  <select
                    value={user.id_user || user.id}
                    onChange={(e) => {
                      const selected = usersList.find(
                        (u) => String(u.id_user || u.id) === e.target.value
                      );
                      if (selected) onSelectUser(selected);
                    }}
                    className="px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs font-serif text-stone-800 dark:text-stone-200 focus:outline-hidden focus:border-blue-500"
                  >
                    {usersList.map((u) => (
                      <option key={u.id_user || u.id} value={u.id_user || u.id}>
                        {u.nom} {u.prenom} ({u.role === 'ADMIN' ? 'Admin' : 'Enquêteur'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Plein Écran Container Button */}
              <button
                type="button"
                onClick={() => {
                  setIsPleinEcran((prev) => !prev);
                  if (!isPleinEcran && zoomFactor === 1) {
                    setZoomFactor(1.15);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-serif font-medium transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                  isPleinEcran
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
                }`}
                title={isPleinEcran ? "Quitter le plein écran" : "Plein écran dans le container"}
              >
                {isPleinEcran ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Réduire</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Plein Écran</span>
                  </>
                )}
              </button>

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
                      Studio Sary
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
                      onClick={() => setZoomFactor((prev) => Math.max(0.75, Number((prev - 0.15).toFixed(2))))}
                      className="p-1 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-md text-stone-600 dark:text-stone-300 transition-colors cursor-pointer"
                      title="Zoom arrière"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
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
                      onClick={() => {
                        setIsPleinEcran(true);
                        setZoomFactor(1.35);
                      }}
                      className={`px-2 py-0.5 text-[10.5px] font-mono rounded-md font-semibold transition-colors cursor-pointer ${
                        zoomFactor === 1.35
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40'
                      }`}
                      title="Plein conteneur (135%)"
                    >
                      Plein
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
                            bloodGroup={bloodGroup}
                            emergencyPhone={emergencyPhone}
                            qrDataUrl={frontQrDataUrl}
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
                            bloodGroup={bloodGroup}
                            emergencyPhone={emergencyPhone}
                            qrDataUrl={frontQrDataUrl}
                          />
                        </div>
                      )}
                    </div>

                    {/* BACK SIDE */}
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-bold mb-2 print:hidden">
                        Face Verso (Arrière)
                      </span>
                      {displayMode === 'lanyard' ? (
                        <HorizontalLanyardMockup>
                          <HorizontalBackBadge
                            ref={backBadgeRef}
                            user={user}
                            issueYear={issueYear}
                            expiryYear={expiryYear}
                            qrDataUrl={backQrDataUrl}
                          />
                        </HorizontalLanyardMockup>
                      ) : (
                        <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                          <HorizontalBackBadge
                            ref={backBadgeRef}
                            user={user}
                            issueYear={issueYear}
                            expiryYear={expiryYear}
                            qrDataUrl={backQrDataUrl}
                          />
                        </div>
                      )}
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
                              bloodGroup={bloodGroup}
                              emergencyPhone={emergencyPhone}
                              qrDataUrl={frontQrDataUrl}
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
                              bloodGroup={bloodGroup}
                              emergencyPhone={emergencyPhone}
                              qrDataUrl={frontQrDataUrl}
                            />
                          </div>
                        )}
                      </div>

                      {/* BACK FACE */}
                      <div
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                        className={`absolute inset-0 ${!isFlipped ? 'pointer-events-none' : ''}`}
                      >
                        {displayMode === 'lanyard' ? (
                          <HorizontalLanyardMockup>
                            <HorizontalBackBadge
                              ref={backBadgeRef}
                              user={user}
                              issueYear={issueYear}
                              expiryYear={expiryYear}
                              qrDataUrl={backQrDataUrl}
                            />
                          </HorizontalLanyardMockup>
                        ) : (
                          <div className="shadow-[0_20px_50px_rgba(0,0,0,0.22)] rounded-2xl overflow-hidden border-0 ring-0">
                            <HorizontalBackBadge
                              ref={backBadgeRef}
                              user={user}
                              issueYear={issueYear}
                              expiryYear={expiryYear}
                              qrDataUrl={backQrDataUrl}
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </div>
                )}
                </div>
              </div>

              {/* Notice beneath preview */}
              <p className="text-center text-[11px] text-stone-400 font-serif print:hidden">
                Format carte d'accréditation professionnelle ISO/IEC 7810 ID-1 (85.6 mm × 53.98 mm) • Positionnement centré
              </p>
            </div>

            {/* 2. Centered Controls Grid (2 balanced columns: Export & Personnalisation) */}
            {showSettings && (
              <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 print:hidden animate-in fade-in duration-200">
                {/* Export Action Card */}
                <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-stone-200 dark:border-stone-700 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">
                      Impression & Téléchargement Mitsivalana
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="px-4 py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white rounded-xl text-xs font-serif font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-98"
                    >
                      <Printer className="w-4 h-4 text-amber-300" />
                      <span>Imprimer Badge</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={handleDownloadPdf}
                      className="px-4 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 hover:opacity-95 text-white rounded-xl text-xs font-serif font-semibold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-98 disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isExporting ? 'Génération...' : 'PDF Recto/Verso'}</span>
                    </button>
                  </div>

                  {/* PNG Downloads */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPng('recto')}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-[11px] font-serif font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-stone-500" />
                      <span>PNG Recto (HD)</span>
                    </button>

                    <button
                      type="button"
                      disabled={isExporting}
                      onClick={() => handleDownloadPng('verso')}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 rounded-xl text-[11px] font-serif font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-stone-500" />
                      <span>PNG Verso (HD)</span>
                    </button>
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

                {/* Badge Customization Fields */}
                <div className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-stone-200 dark:border-stone-700 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider">
                      Personnalisation des Mentions
                    </h4>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono font-semibold">
                      Aperçu instantané
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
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
                          placeholder="ENQ-2026-001"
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

                    {/* Région d'affectation */}
                    <div>
                      <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                        Région d'affectation
                      </label>
                      <select
                        value={regionAffectation}
                        onChange={(e) => setRegionAffectation(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-serif text-stone-900 dark:text-stone-100 font-medium focus:outline-hidden focus:border-blue-500"
                      >
                        <option value="Analamanga">Analamanga (Antananarivo)</option>
                        <option value="Vakinankaratra">Vakinankaratra (Antsirabe)</option>
                        <option value="Itasy">Itasy (Miarinarivo)</option>
                        <option value="Bongolava">Bongolava (Tsiroanomandidy)</option>
                        <option value="Atsinanana">Atsinanana (Toamasina)</option>
                        <option value="Analanjirofo">Analanjirofo (Fénérive-Est)</option>
                        <option value="Boeny">Boeny (Mahajanga)</option>
                        <option value="Betsiboka">Betsiboka (Maevatanana)</option>
                        <option value="Melaky">Melaky (Maintirano)</option>
                        <option value="Menabe">Menabe (Morondava)</option>
                        <option value="Atsimo-Andrefana">Atsimo-Andrefana (Toliara)</option>
                        <option value="Androy">Androy (Ambovombe)</option>
                        <option value="Anosy">Anosy (Taolagnaro)</option>
                        <option value="Diana">Diana (Antsiranana)</option>
                        <option value="Sava">Sava (Sambava)</option>
                        <option value="Sofia">Sofia (Antsohihy)</option>
                        <option value="Haute Matsiatra">Haute Matsiatra (Fianarantsoa)</option>
                        <option value="Amoron'i Mania">Amoron'i Mania (Ambositra)</option>
                        <option value="Ihorombe">Ihorombe (Ihosy)</option>
                        <option value="Vatovavy">Vatovavy (Mananjary)</option>
                        <option value="Fitovinany">Fitovinany (Manakara)</option>
                        <option value="Atsimo-Atsinanana">Atsimo-Atsinanana (Farafangana)</option>
                      </select>
                    </div>

                    {/* Groupe Sanguin & Validité */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                          Groupe Sanguin
                        </label>
                        <select
                          value={bloodGroup}
                          onChange={(e) => setBloodGroup(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
                        >
                          <option value="O+">O+</option>
                          <option value="A+">A+</option>
                          <option value="B+">B+</option>
                          <option value="AB+">AB+</option>
                          <option value="O-">O-</option>
                          <option value="A-">A-</option>
                          <option value="B-">B-</option>
                          <option value="AB-">AB-</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                          Validité Jusqu'à
                        </label>
                        <input
                          type="text"
                          value={expiryYear}
                          onChange={(e) => setExpiryYear(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Contact d'urgence */}
                    <div>
                      <label className="block text-stone-600 dark:text-stone-300 font-serif font-medium mb-1">
                        Téléphone de Contact
                      </label>
                      <input
                        type="text"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-stone-900 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Official Credential Summary Card */}
                <div className="md:col-span-2 bg-gradient-to-r from-blue-50 to-orange-50 dark:from-stone-900/60 dark:to-stone-800/60 rounded-2xl p-4 border border-blue-200/80 dark:border-stone-700 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-bold">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Accréditation Officielle de Terrain (Format Paysage)</span>
                  </div>
                  <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-relaxed">
                    Ce badge donne accès à l'enquêteur aux zones d'enquêtes publiques pour le recueil des données auprès des ménages, communes et fokontany conformément au mandat officiel de WeCollect Madagascar.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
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
      {/* Top White Woven Neck Lanyard Strap */}
      <div className="flex flex-col items-center z-10 -mb-3">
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

      {/* Horizontal Card Wrapper with Soft Realistic Shadow - Borderless */}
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
  bloodGroup: string;
  emergencyPhone: string;
  qrDataUrl: string;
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
      bloodGroup,
      emergencyPhone,
      qrDataUrl,
    },
    ref
  ) => {
    const userPhoto = user.photo || user.photo_url;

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
        {/* TOP SECTION: VIBRANT HORIZONTAL GRADIENT (Deep Royal Blue -> Violet -> Amber Orange) */}
        <div className="relative w-full h-[126px] bg-gradient-to-r from-[#0F294A] via-[#1D4ED8] via-[#6366F1] to-[#EA580C] overflow-hidden shrink-0">
          {/* Geometric ornamental lattice watermark overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern id="lattice-pattern" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="10" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
                <path d="M0,15 L30,15 M15,0 L15,30" stroke="#FFFFFF" strokeWidth="0.6" />
                <rect x="7.5" y="7.5" width="15" height="15" fill="none" stroke="#FFFFFF" strokeWidth="0.5" transform="rotate(45 15 15)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#lattice-pattern)" />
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
        <div className="absolute top-[30px] left-[22px] z-20 flex flex-col items-center">
          {/* Photo Frame (Sary an'ilay enquêteur) */}
          <div className="w-[116px] h-[140px] rounded-xl bg-gradient-to-br from-[#1D4ED8] via-[#0F294A] to-[#EA580C] p-1 shadow-lg border-2 border-white overflow-hidden">
            <div className="w-full h-full rounded-lg overflow-hidden bg-white flex items-center justify-center relative">
              {userPhoto ? (
                <img
                  src={userPhoto}
                  alt={fullName}
                  className="w-full h-full object-cover object-top"
                />
              ) : user.role === 'ADMIN' ? (
                <AdminAvatar className="w-full h-full" />
              ) : (
                <div className="w-full h-full bg-[#0F294A] flex flex-col items-center justify-center text-white">
                  <span className="text-2xl font-bold font-serif mb-1 text-amber-300">ENQ</span>
                  <span className="text-[9.5px] font-mono tracking-wider text-slate-300">PHOTO OFFICIELLE</span>
                </div>
              )}
            </div>
          </div>

          {/* Anarana sy fanampin'anarana beneath photo */}
          <div className="text-center mt-2 w-[138px]">
            <h3 className="text-[12.5px] font-black text-stone-900 uppercase leading-snug tracking-tight line-clamp-2" title={fullName}>
              {fullName}
            </h3>
            <span className="inline-block mt-0.5 px-2 py-0.5 bg-amber-50 border border-amber-200/80 rounded-md text-[8px] font-mono font-bold text-amber-800 uppercase tracking-wider">
              CARTE D'IDENTITÉ TERRAIN
            </span>
          </div>
        </div>

        {/* RIGHT CONTENT SECTION: LOGO ORION ENQUÊTES + REQUESTED UNDERLINED FIELDS + QR CODE */}
        <div className="relative flex-1 bg-white pl-[168px] pr-4 pt-2.5 pb-3 flex flex-col justify-between">
          {/* Logo ORION Enquêtes Header */}
          <div className="border-b border-stone-200/80 pb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* ORION Official Emblem */}
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0F294A] to-[#1E3A8A] border border-amber-400/40 p-1 flex items-center justify-center shadow-xs">
                <svg viewBox="0 0 40 40" className="w-full h-full" fill="none">
                  {/* Central Orion 4-point star */}
                  <polygon
                    points="20,4 23,16 35,20 23,24 20,36 17,24 5,20 17,16"
                    fill="#F59E0B"
                  />
                  <circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
                </svg>
              </div>

              <div>
                <div className="flex items-baseline gap-1">
                  <span className="font-extrabold text-[13px] tracking-wider text-[#0F294A] font-serif">
                    ORION ENQUÊTES
                  </span>
                  <span className="text-[7.5px] font-bold text-amber-600 font-mono tracking-wider uppercase">
                    MADAGASCAR
                  </span>
                </div>
                <span className="block text-[7.5px] font-medium text-stone-400 tracking-wide">
                  Cabinet d'Études Statistiques & Sondages
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-1.5 py-0.5 rounded-xs bg-emerald-50 border border-emerald-200 text-[8px] font-mono font-bold text-emerald-700">
                HOMOLOGUÉ
              </span>
            </div>
          </div>

          {/* Key-Value Fields specifically requested by User with Underlines */}
          <div className="space-y-1.5 my-1 text-[10.5px]">
            {/* 1. Fonction : ENQUÊTEUR DE TERRAIN */}
            <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
              <span className="w-24 font-bold text-stone-600 font-mono uppercase text-[9px] shrink-0">
                Fonction
              </span>
              <span className="text-stone-400 mr-1.5">:</span>
              <span className="font-extrabold text-[#0F294A] uppercase text-[10px] tracking-wide truncate flex-1">
                {fonction || 'ENQUÊTEUR DE TERRAIN'}
              </span>
            </div>

            {/* 2. Matricule : ENQ-2026-001 */}
            <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
              <span className="w-24 font-bold text-stone-600 font-mono uppercase text-[9px] shrink-0">
                Matricule
              </span>
              <span className="text-stone-400 mr-1.5">:</span>
              <span className="font-mono font-black text-[#EA580C] text-[10.5px] tracking-wider truncate flex-1">
                {badgeId || 'ENQ-2026-001'}
              </span>
            </div>

            {/* 3. Région d'affectation */}
            <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
              <span className="w-24 font-bold text-stone-600 font-mono uppercase text-[9px] shrink-0">
                Région
              </span>
              <span className="text-stone-400 mr-1.5">:</span>
              <span className="font-bold text-blue-900 text-[10px] truncate flex-1">
                {regionAffectation || 'Analamanga'}
              </span>
            </div>

            {/* 4. Contact & Pôle */}
            <div className="flex items-baseline border-b border-stone-200/90 pb-0.5">
              <span className="w-24 font-bold text-stone-600 font-mono uppercase text-[9px] shrink-0">
                Contact
              </span>
              <span className="text-stone-400 mr-1.5">:</span>
              <span className="font-mono text-[9px] text-stone-700 truncate flex-1">
                <strong className="text-rose-700 mr-1">{bloodGroup || 'O+'}</strong> • {emergencyPhone || '+261 34 00 000 00'}
              </span>
            </div>
          </div>

          {/* Bottom Row: Official Accreditation & QR Code */}
          <div className="flex items-end justify-between pt-0.5">
            <div className="text-[7.5px] text-stone-400 font-mono leading-tight">
              <span className="font-bold text-stone-500">ORION SARL • ENQUÊTES DE TERRAIN</span>
              <span className="block text-[7px] text-stone-400">Accréditation nationale • Collecte agréée</span>
            </div>

            {/* Scannable Mini QR Code Box */}
            <div className="flex items-center gap-1.5 p-1 bg-stone-50 rounded-lg border border-stone-300 shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR Code"
                  className="w-10 h-10 object-contain"
                />
              ) : (
                <div className="w-10 h-10 bg-stone-200 rounded-sm flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-stone-400" />
                </div>
              )}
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
  expiryYear: string;
  qrDataUrl: string;
}

const HorizontalBackBadge = React.forwardRef<HTMLDivElement, HorizontalBackBadgeProps>(
  ({ user, issueYear, expiryYear, qrDataUrl }, ref) => {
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
              <h2 className="text-[16px] font-black text-[#0F294A] font-serif leading-tight tracking-tight">
                CARTE D'ACCRÉDITATION
              </h2>
              <div className="flex items-center gap-1.5 my-1.5">
                <div className="h-0.5 w-5 bg-amber-500" />
                <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-stone-600">
                  WORK PERMIT
                </span>
                <div className="h-0.5 flex-1 bg-amber-500" />
              </div>
              <span className="text-[7.5px] text-stone-500 font-mono font-semibold">
                ORION ENQUÊTES MADAGASCAR
              </span>
            </div>

            {/* Right Rules: 《RÈGLEMENT & MENTIONS》 */}
            <div className="col-span-7 pl-1">
              <span className="block text-[8.5px] font-bold text-stone-800 text-center mb-1">
                《RÈGLEMENT & CONDITIONS D'USAGE》
              </span>
              <ul className="text-[7.5px] text-stone-600 space-y-1.5 leading-snug">
                <li className="flex items-start gap-1">
                  <span className="font-bold text-[#0F294A] shrink-0">1.)</span>
                  <span>Ce badge officiel délivré par <strong>ORION Enquêtes</strong> est strictement personnel et incessible.</span>
                </li>
                <li className="flex items-start gap-1">
                  <span className="font-bold text-[#0F294A] shrink-0">2.)</span>
                  <span>Il certifie l'habilitation officielle pour la réalisation des enquêtes et sondages de terrain à Madagascar.</span>
                </li>
                <li className="flex items-start gap-1">
                  <span className="font-bold text-[#0F294A] shrink-0">3.)</span>
                  <span>En fin de mission ou en cas de résiliation de mandat, ce badge doit obligatoirement être restitué.</span>
                </li>
                <li className="flex items-start gap-1">
                  <span className="font-bold text-[#0F294A] shrink-0">4.)</span>
                  <span>En cas de perte ou d'urgence : contacter <strong className="text-stone-900">contact@orion-enquetes.mg</strong>.</span>
                </li>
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
              <pattern id="lattice-back" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="10" fill="none" stroke="#FFFFFF" strokeWidth="0.8" />
                <path d="M0,15 L30,15 M15,0 L15,30" stroke="#FFFFFF" strokeWidth="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#lattice-back)" />
          </svg>

          {/* Left: Scannable QR Code */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="p-1.5 bg-white rounded-xl shadow-md shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Authentification"
                  className="w-16 h-16 object-contain"
                />
              ) : (
                <div className="w-16 h-16 bg-stone-100 rounded-lg flex items-center justify-center">
                  <QrCode className="w-8 h-8 text-stone-400" />
                </div>
              )}
            </div>

            <div className="text-white">
              <span className="block text-[8px] font-mono uppercase tracking-wider text-amber-200 font-bold">
                SCAN D'AUTHENTIFICATION
              </span>
              <h4 className="text-[11.5px] font-bold font-serif leading-tight">
                ORION ENQUÊTES
              </h4>
              <span className="block text-[8px] text-white/80 mt-0.5">
                Direction des Opérations & Contrôle Terrain
              </span>
            </div>
          </div>

          {/* Right: Validity Dates & Official Seal */}
          <div className="relative z-10 text-right text-white">
            <div className="inline-block px-3 py-1.5 rounded-lg bg-black/25 backdrop-blur-xs border border-white/20 text-center">
              <span className="block text-[7.5px] font-mono text-amber-200">
                ÉMIS : {issueYear}
              </span>
              <span className="block text-[10px] font-mono font-bold text-white">
                EXPIRE : 31/12/{expiryYear}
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
