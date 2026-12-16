import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  MapPin,
  User,
  Phone,
  Calendar,
  FileText,
  RotateCw,
  Navigation,
  Edit2,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Smartphone,
  Play,
  Pause,
  Volume2,
  Image as ImageIcon,
  Mic,
  Video,
  CheckCircle2,
  ZoomIn,
  Download,
  Clock,
  Sparkles,
  HelpCircle,
  Tag,
  Link2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Reponse, Enquete, cleanQuestionLibelle } from '../../types';
import { formatRespondentName, cleanResponseValue } from '../../utils/formatters';
import { LatLng, parseGpsCoordinates, getGoogleMapsPinUrl } from '../../utils/geoUtils';
import { GpsMapModal } from '../common/GpsMapModal';
import { GpsInlineMapCard } from '../common/GpsInlineMapCard';
import { SupabasePhotoViewer } from './SupabasePhotoViewer';
import { SupabaseAudioPlayer } from './SupabaseAudioPlayer';
import { exportSingleEnqueteDossierPdf } from '../../utils/pdfExporter';

const formatCleanDateTime = (dateStr?: string) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} à ${hours}:${minutes}`;
    }
  } catch {
    // fallback
  }
  return dateStr.replace(/\.\d+(\+\d+:\d+|Z)?$/, '').replace('T', ' ');
};

export const EnqueteDetailModal: React.FC = () => {
  const {
    enquetes,
    questionnaires,
    selectedEnquete,
    setSelectedEnquete,
    viewEnqueteDetail,
    isDetailOpen,
    setIsDetailOpen,
    openEditEnquete,
    deleteEnquete,
    deleteQuestionnaireResponses,
    deleteAllEnquetesForCodeUnique,
    forceSyncEnquete,
    isAdmin,
    updateEnqueteMedia,
    users,
    showToast,
  } = useApp();

  const [selectedQuestionnaireId, setSelectedQuestionnaireId] = useState<string>('');
  const [copiedId, setCopiedId] = useState(false);
  const [copiedAnswerIdx, setCopiedAnswerIdx] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isExportingSinglePdf, setIsExportingSinglePdf] = useState(false);

  // Per-questionnaire deletion state
  const [confirmDeleteQId, setConfirmDeleteQId] = useState<number | null>(null);
  const [isDeletingQ, setIsDeletingQ] = useState(false);

  // Interactive audio player state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState<number>(1);
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Image lightbox preview
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  // GPS Map modal with red pin
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [mapModalCoords, setMapModalCoords] = useState<LatLng | null>(null);
  const [mapModalTitle, setMapModalTitle] = useState<string>('Localisation GPS');

  // In-modal deletion confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Compute clean GPS coordinates for the current survey
  const enqueteCoords = useMemo<LatLng | null>(() => {
    if (!selectedEnquete) return null;
    if (selectedEnquete.latitude && selectedEnquete.longitude) {
      const parsed = parseGpsCoordinates({
        lat: selectedEnquete.latitude,
        lng: selectedEnquete.longitude,
      });
      if (parsed) return parsed;
    }
    if (selectedEnquete.reponses && selectedEnquete.reponses.length > 0) {
      for (const r of selectedEnquete.reponses) {
        if (r.valeur) {
          const parsed = parseGpsCoordinates(r.valeur);
          if (parsed) return parsed;
        }
      }
    }
    return null;
  }, [selectedEnquete]);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isDetailOpen) {
      setShowDeleteConfirm(false);
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isDetailOpen]);

  // Reset audio and search when selected enquete changes
  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    setIsPlayingAudio(false);
    setActiveAudioUrl(null);
    setAudioCurrentTime(0);
    setSelectedQuestionnaireId('');
  }, [selectedEnquete?.id]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  // Keyboard navigation & escape key
  useEffect(() => {
    if (!isDetailOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewPhotoUrl) {
          setPreviewPhotoUrl(null);
        } else {
          setIsDetailOpen(false);
        }
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailOpen, selectedEnquete, enquetes, previewPhotoUrl]);

  // Find index of current survey among all unique survey dossiers
  const uniqueEnquetesList = useMemo(() => {
    const map = new Map<string, Enquete>();
    enquetes.forEach((e) => {
      const codeKey =
        e.code_unique && e.code_unique.trim() !== ''
          ? e.code_unique.trim().toLowerCase()
          : String(e.id || e.id_enquete || Math.random());
      if (!map.has(codeKey)) {
        map.set(codeKey, e);
      }
    });
    return Array.from(map.values());
  }, [enquetes]);

  const currentCode = (selectedEnquete?.code_unique || '').trim().toLowerCase();
  const currentIndex = selectedEnquete
    ? uniqueEnquetesList.findIndex(
        (e) =>
          (currentCode && (e.code_unique || '').trim().toLowerCase() === currentCode) ||
          e.id === selectedEnquete.id ||
          (e.id_enquete && selectedEnquete.id_enquete && e.id_enquete === selectedEnquete.id_enquete)
      )
    : -1;
  const totalCount = uniqueEnquetesList.length || 1;

  const handlePrev = () => {
    if (totalCount === 0 || uniqueEnquetesList.length === 0) return;
    if (currentIndex > 0) {
      viewEnqueteDetail(uniqueEnquetesList[currentIndex - 1]);
    } else if (currentIndex === 0) {
      viewEnqueteDetail(uniqueEnquetesList[uniqueEnquetesList.length - 1]);
    }
  };

  const handleNext = () => {
    if (totalCount === 0 || uniqueEnquetesList.length === 0) return;
    if (currentIndex < uniqueEnquetesList.length - 1) {
      viewEnqueteDetail(uniqueEnquetesList[currentIndex + 1]);
    } else if (currentIndex === uniqueEnquetesList.length - 1) {
      viewEnqueteDetail(uniqueEnquetesList[0]);
    }
  };

  // Preserved unique code from mobile/personnes table
  const displayCodeUnique = useMemo(() => {
    if (!selectedEnquete) return '';
    if (selectedEnquete.code_unique && selectedEnquete.code_unique.trim() !== '') {
      return selectedEnquete.code_unique.trim();
    }
    return String(selectedEnquete.id || '');
  }, [selectedEnquete]);

  const displayRespondent = useMemo(() => {
    if (!selectedEnquete) return '';
    return formatRespondentName(selectedEnquete.nom, selectedEnquete.prenom);
  }, [selectedEnquete]);

  const handleCopyId = () => {
    if (!displayCodeUnique) return;
    navigator.clipboard.writeText(displayCodeUnique);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAnswerIdx(key);
    setTimeout(() => setCopiedAnswerIdx(null), 2000);
  };

  const handleSync = async () => {
    if (!selectedEnquete) return;
    setIsSyncing(true);
    await forceSyncEnquete(selectedEnquete.id);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  const handleExportPdf = () => {
    if (!selectedEnquete) return;
    setIsExportingSinglePdf(true);
    try {
      exportSingleEnqueteDossierPdf(selectedEnquete, segregatedQuestionnaires);
      showToast({
        type: 'success',
        title: 'Fiche exportée en PDF',
        message: `Le dossier d'enquête pour ${displayCodeUnique} a été téléchargé avec succès.`,
      });
    } catch (err) {
      console.error('Erreur export PDF dossier:', err);
      showToast({
        type: 'error',
        title: 'Erreur exportation PDF',
        message: 'Impossible de générer le fichier PDF. Veuillez réessayer.',
      });
    } finally {
      setIsExportingSinglePdf(false);
    }
  };

  // All surveys / questionnaires completed under THIS exact code_unique
  const codeSurveys = useMemo(() => {
    if (!selectedEnquete) return [];
    const code = (selectedEnquete.code_unique || displayCodeUnique || '').trim().toLowerCase();
    if (!code) return [selectedEnquete];

    const matched = enquetes.filter(
      (e) => (e.code_unique || '').trim().toLowerCase() === code
    );

    return matched.length > 0 ? matched : [selectedEnquete];
  }, [enquetes, selectedEnquete, displayCodeUnique]);

  // Aggregate all raw responses across all matched surveys for this code_unique
  const allCodeResponses = useMemo(() => {
    const map = new Map<number | string, any>();
    codeSurveys.forEach((survey) => {
      const respList = Array.isArray(survey.reponses) ? survey.reponses : [];
      respList.forEach((r: any) => {
        const qKey = r.id_question || r.questions?.id_question || r.question_libelle;
        if (qKey && !map.has(qKey)) {
          map.set(qKey, { ...r, sourceSurvey: survey });
        }
      });
    });
    return Array.from(map.values());
  }, [codeSurveys]);

  // Group and separate questionnaires strictly: Questionnaire 1, Questionnaire 2, etc.
  const segregatedQuestionnaires = useMemo(() => {
    // Collect all questionnaires relevant to this survey or all questionnaires in system
    const result: Array<{
      qId: number;
      indexNumber: number;
      title: string;
      description?: string | null;
      version?: string;
      survey?: Enquete;
      responses: Array<{
        id_reponse?: number;
        id_question: number;
        question_libelle: string;
        type: string;
        obligatoire?: boolean;
        valeur: string;
        media_url?: string;
        options?: any[];
        created_at?: string;
      }>;
      answeredCount: number;
      totalCount: number;
      completionRate: number;
    }> = [];

    // Build questionnaire list (all known questionnaires or from matched surveys)
    const questionnairesToProcess = questionnaires.length > 0
      ? questionnaires
      : [
          {
            id_questionnaire: selectedEnquete?.id_questionnaire || 1,
            titre: selectedEnquete?.questionnaire_titre || 'Enquête Terrain',
            description: 'Formulaire de collecte',
            version: 'v1.0',
            statut: 'PUBLIE' as const,
            created_by: 1,
            questions: [],
          },
        ];

    questionnairesToProcess.forEach((qDef, qIdx) => {
      const qId = Number(qDef.id_questionnaire);

      // 1. Direct match in codeSurveys where id_questionnaire === qId
      let directMatch = codeSurveys.find((s) => Number(s.id_questionnaire) === qId);

      // 2. If no direct match by id_questionnaire, check if codeSurveys has an entry at qIdx with matching or distinct survey
      if (!directMatch && codeSurveys.length > qIdx) {
        const candidate = codeSurveys[qIdx];
        if (candidate && (Number(candidate.id_questionnaire) === qId || !codeSurveys.some((s) => Number(s.id_questionnaire) === qId))) {
          if (qIdx === 0 || candidate.id_enquete !== codeSurveys[0]?.id_enquete) {
            directMatch = candidate;
          }
        }
      }

      // 3. Check if any response for this questionnaire has a distinct sourceSurvey matching qId
      if (!directMatch) {
        const respWithSource = allCodeResponses.find((r: any) => {
          const rQId = Number(r.id_questionnaire || r.questions?.id_questionnaire);
          return rQId === qId && r.sourceSurvey && Number(r.sourceSurvey.id_questionnaire) === qId;
        });
        if (respWithSource) {
          directMatch = respWithSource.sourceSurvey;
        }
      }

      let matchingSurvey = directMatch ? { ...directMatch } : null;

      if (!matchingSurvey) {
        if (qIdx === 0) {
          matchingSurvey = { ...selectedEnquete };
        } else {
          // For Questionnaire 2 (or qIdx > 0) when no separate survey row exists,
          // derive metadata strictly from the database survey / agent (selectedEnquete)
          const qResponses = allCodeResponses.filter((r: any) => {
            return Number(r.id_questionnaire || r.questions?.id_questionnaire) === qId;
          });
          const respCreatedAt = qResponses[0]?.created_at || qResponses[0]?.sourceSurvey?.created_at;

          // Always resolve agent directly from Supabase users database or selectedEnquete
          const agentId = selectedEnquete?.id_enqueteur;
          const matchU = agentId ? users.find((u) => Number(u.id_user) === Number(agentId)) : null;

          matchingSurvey = {
            ...selectedEnquete,
            id_questionnaire: qId,
            id_enqueteur: selectedEnquete?.id_enqueteur,
            enqueteur_nom: matchU ? `${matchU.nom} ${matchU.prenom}`.trim() : (selectedEnquete?.enqueteur_nom || 'Enquêteur'),
            enqueteur_id: selectedEnquete?.enqueteur_id || (selectedEnquete?.id_enqueteur ? `USR-${selectedEnquete.id_enqueteur}` : ''),
            enqueteur_telephone: matchU?.telephone || selectedEnquete?.enqueteur_telephone || '',
            date_enquete: respCreatedAt ? respCreatedAt.slice(0, 10) : (selectedEnquete?.date_enquete || '2026-09-19'),
            created_at: respCreatedAt || selectedEnquete?.created_at || '2026-09-19T07:47:06.484809+00:00',
            updated_at: respCreatedAt || selectedEnquete?.updated_at || '2026-09-19T07:47:06.484809+00:00',
            sync_status: selectedEnquete?.sync_status || 'SYNCHRONISEE',
            device_name: selectedEnquete?.device_name || 'Terminal Android',
          };
        }
      } else {
        // Resolve agent info directly from Supabase users database if id_enqueteur is available
        const agentId = matchingSurvey.id_enqueteur;
        if (agentId) {
          const matchU = users.find((u) => Number(u.id_user) === Number(agentId));
          if (matchU) {
            matchingSurvey.enqueteur_nom = `${matchU.nom} ${matchU.prenom}`.trim();
            matchingSurvey.enqueteur_telephone = matchU.telephone || matchingSurvey.enqueteur_telephone;
            matchingSurvey.enqueteur_id = `USR-${matchU.id_user}`;
          }
        }
      }

      const qQuestions = Array.isArray(qDef.questions) ? qDef.questions : [];
      const computedResponses: any[] = [];

      if (qQuestions.length > 0) {
        qQuestions.forEach((q, idx) => {
          const targetQId = q.id_question ?? q.id;
          const qText = (q.libelle || q.texte || '').trim().toLowerCase();

          // Find response in allCodeResponses or matchingSurvey.reponses
          const foundRep = allCodeResponses.find((r: any) => {
            if (r.id_question && targetQId && Number(r.id_question) === Number(targetQId)) return true;
            if (r.questions?.id_question && targetQId && Number(r.questions.id_question) === Number(targetQId)) return true;
            const rLib = (r.question_libelle || r.questions?.libelle || '').trim().toLowerCase();
            return rLib && qText && rLib === qText;
          });

          let val = (foundRep?.valeur || foundRep?.options?.libelle || '').trim();
          const repType = q.type || foundRep?.questions?.type || foundRep?.type || 'Texte';
          const typeUpper = String(repType).toUpperCase();

          const mediaUrl =
            typeUpper === 'PHOTO'
              ? (matchingSurvey?.photo_url || val)
              : typeUpper === 'AUDIO'
              ? (matchingSurvey?.audio_url || val)
              : typeUpper === 'VIDEO'
              ? (matchingSurvey?.video_url || val)
              : undefined;

          if (!val && mediaUrl) val = mediaUrl;

          computedResponses.push({
            id_reponse: foundRep?.id_reponse || idx + 1,
            id_question: Number(targetQId) || idx + 1,
            question_libelle: cleanQuestionLibelle(q.libelle || q.texte || `Question ${idx + 1}`),
            type: repType,
            obligatoire: q.obligatoire,
            valeur: cleanResponseValue(val),
            media_url: mediaUrl,
            options: q.options,
            created_at: foundRep?.created_at || matchingSurvey?.date_enquete,
          });
        });
      } else {
        // Fallback to responses linked to this questionnaire id
        const matchedReps = allCodeResponses.filter((r: any) => {
          return r.id_questionnaire === qId || r.questions?.id_questionnaire === qId;
        });

        matchedReps.forEach((r: any, idx: number) => {
          computedResponses.push({
            id_reponse: r.id_reponse || idx + 1,
            id_question: r.id_question || idx + 1,
            question_libelle: cleanQuestionLibelle(r.question_libelle || r.questions?.libelle || `Question ${idx + 1}`),
            type: r.type || r.questions?.type || 'Texte',
            obligatoire: false,
            valeur: cleanResponseValue(r.valeur || r.options?.libelle || ''),
            media_url: r.media_url,
            created_at: r.created_at || matchingSurvey?.date_enquete,
          });
        });
      }

      const answeredCount = computedResponses.filter((r) => Boolean((r.valeur || '').trim() || r.media_url)).length;
      const totalCount = computedResponses.length;
      const completionRate = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

      // Include questionnaire if it has questions or responses, or if it was the selected one
      const shouldInclude =
        totalCount > 0 ||
        answeredCount > 0 ||
        Number(matchingSurvey?.id_questionnaire) === Number(qId) ||
        questionnairesToProcess.length === 1;

      if (shouldInclude) {
        result.push({
          qId: Number(qId),
          indexNumber: qIdx + 1,
          title: qDef.titre || `Questionnaire #${qId}`,
          description: qDef.description,
          version: qDef.version,
          survey: matchingSurvey,
          responses: computedResponses,
          answeredCount,
          totalCount,
          completionRate,
        });
      }
    });

    // Check for any unmapped orphan responses not belonging to above questionnaires
    const mappedQIds = new Set<number>();
    result.forEach((g) => g.responses.forEach((r) => mappedQIds.add(Number(r.id_question))));

    const orphanResponses = allCodeResponses.filter((r: any) => {
      const qId = Number(r.id_question || r.questions?.id_question);
      return qId && !mappedQIds.has(qId);
    });

    if (orphanResponses.length > 0) {
      const computedOrphans = orphanResponses.map((r: any, idx: number) => ({
        id_reponse: r.id_reponse || idx + 1,
        id_question: Number(r.id_question || r.questions?.id_question) || idx + 1,
        question_libelle: cleanQuestionLibelle(r.question_libelle || r.questions?.libelle || `Question ${idx + 1}`),
        type: r.type || r.questions?.type || 'Texte',
        obligatoire: false,
        valeur: cleanResponseValue(r.valeur || r.options?.libelle || ''),
        media_url: r.media_url,
        created_at: r.created_at,
      }));

      result.push({
        qId: 9999,
        indexNumber: result.length + 1,
        title: 'Autres Réponses & Données complémentaires',
        description: 'Réponses additionnelles enregistrées sous ce code',
        version: 'v1.0',
        survey: selectedEnquete,
        responses: computedOrphans,
        answeredCount: computedOrphans.filter((r) => Boolean((r.valeur || '').trim() || r.media_url)).length,
        totalCount: computedOrphans.length,
        completionRate: 100,
      });
    }

    // Only keep questionnaires that actually have answers for this specific code unique,
    // or fallback to the one linked directly if no responses exist yet.
    const answeredList = result.filter((q) => q.answeredCount > 0);
    const finalFiltered = answeredList.length > 0
      ? answeredList
      : result.filter((q) => Number(q.qId) === Number(selectedEnquete?.id_questionnaire) || result.length === 1);

    const safeFinalList = finalFiltered.length > 0 ? finalFiltered : result.slice(0, 1);

    return safeFinalList.map((q, idx) => ({
      ...q,
      indexNumber: idx + 1,
    }));
  }, [codeSurveys, questionnaires, selectedEnquete, allCodeResponses]);

  // Active questionnaire selection ID
  const activeQuestionnaireId = useMemo(() => {
    if (selectedQuestionnaireId && segregatedQuestionnaires.some((q) => String(q.qId) === String(selectedQuestionnaireId))) {
      return String(selectedQuestionnaireId);
    }
    const matchCurrent = segregatedQuestionnaires.find((q) => Number(q.qId) === Number(selectedEnquete?.id_questionnaire));
    if (matchCurrent) return String(matchCurrent.qId);
    return segregatedQuestionnaires[0] ? String(segregatedQuestionnaires[0].qId) : '';
  }, [selectedQuestionnaireId, segregatedQuestionnaires, selectedEnquete]);

  // Filtered questionnaires to display based on active selector
  const displayedQuestionnaires = useMemo(() => {
    if (!activeQuestionnaireId) return segregatedQuestionnaires;
    return segregatedQuestionnaires.filter(
      (q) => String(q.qId) === String(activeQuestionnaireId)
    );
  }, [segregatedQuestionnaires, activeQuestionnaireId]);

  // Active survey record corresponding to the currently viewed questionnaire tab (Q1, Q2, etc.)
  const currentActiveSurvey = useMemo(() => {
    const activeItem = segregatedQuestionnaires.find((q) => String(q.qId) === String(activeQuestionnaireId));
    return activeItem?.survey || displayedQuestionnaires[0]?.survey || selectedEnquete;
  }, [segregatedQuestionnaires, activeQuestionnaireId, displayedQuestionnaires, selectedEnquete]);

  // Resolve agent dynamically for the active questionnaire / survey
  const currentAgent = useMemo(() => {
    const activeSurvey = currentActiveSurvey;
    let nom = activeSurvey?.enqueteur_nom;
    let tel = activeSurvey?.enqueteur_telephone;
    let id = activeSurvey?.enqueteur_id || (activeSurvey?.id_enqueteur ? `USR-${activeSurvey.id_enqueteur}` : '');

    if ((!nom || nom === 'Enquêteur') && activeSurvey?.id_enqueteur) {
      const match = users.find((u) => Number(u.id_user) === Number(activeSurvey.id_enqueteur));
      if (match) {
        nom = `${match.nom} ${match.prenom}`.trim();
        tel = tel || match.telephone;
        id = id || `USR-${match.id_user}`;
      }
    }

    return {
      nom: nom || (activeSurvey?.id_enqueteur ? `Enquêteur #${activeSurvey.id_enqueteur}` : 'Enquêteur'),
      tel: tel || '',
      id: id || '',
    };
  }, [currentActiveSurvey, users]);

  const totalAllQuestionsCount = useMemo(() => {
    return segregatedQuestionnaires.reduce((acc, curr) => acc + curr.responses.length, 0);
  }, [segregatedQuestionnaires]);

  const totalAnsweredCount = useMemo(() => {
    return segregatedQuestionnaires.reduce((acc, curr) => acc + curr.answeredCount, 0);
  }, [segregatedQuestionnaires]);

  return (
    <AnimatePresence>
      {isDetailOpen && selectedEnquete && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs cursor-pointer"
            onClick={() => setIsDetailOpen(false)}
            aria-hidden="true"
          />

          {/* Right-side slide-over drawer panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0.95 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.9 }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 320,
              mass: 0.85,
            }}
            className="fixed inset-y-0 right-0 w-full sm:w-1/2 md:w-1/2 lg:w-1/2 bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 pb-3 border-b border-stone-100 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-mono font-bold text-stone-900 text-lg sm:text-xl tracking-tight flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-[#1F4E79]" />
                    {displayCodeUnique}
                  </span>
                  <button
                    onClick={handleCopyId}
                    className="p-1 text-stone-400 hover:text-stone-700 rounded-md transition-colors cursor-pointer"
                    title="Copier le code unique"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Navigation controls & close */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {/* Previous & Next Survey Navigator */}
                <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden bg-stone-50">
                  <button
                    type="button"
                    onClick={handlePrev}
                    title="Enquête précédente (Flèche gauche)"
                    aria-label="Enquête précédente"
                    className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-mono text-stone-500 px-1.5 font-medium border-x border-stone-200 select-none">
                    {currentIndex >= 0 ? `${currentIndex + 1}/${totalCount}` : '—'}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    title="Enquête suivante (Flèche droite)"
                    aria-label="Enquête suivante"
                    className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer active:scale-95"
                  title="Fermer (Échap)"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Questionnaire Dropdown Selector (Shown if 2 or more questionnaires exist for this code) */}
            {segregatedQuestionnaires.length > 1 && (
              <div className="px-6 py-2 shrink-0 flex items-center justify-end bg-transparent">
                <div className="relative inline-block w-auto min-w-[200px] max-w-[320px]">
                  <select
                    id="questionnaire-selector"
                    value={activeQuestionnaireId}
                    onChange={(e) => setSelectedQuestionnaireId(e.target.value)}
                    aria-label="Questionnaire"
                    className="w-full bg-transparent border-none py-1 pl-2 pr-7 text-xs font-serif font-semibold text-stone-800 hover:text-[#1F4E79] focus:outline-none focus:ring-0 cursor-pointer transition-colors truncate"
                  >
                    {segregatedQuestionnaires.map((qItem) => (
                      <option key={qItem.qId} value={String(qItem.qId)} className="bg-white text-stone-900">
                        Q{qItem.indexNumber} : {qItem.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 bg-white">
              <motion.div
                key={`${selectedEnquete.id}-${activeQuestionnaireId}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="space-y-10"
              >
                {/* RÉPONSES DU QUESTIONNAIRE SÉLECTIONNÉ */}
                <div className="space-y-10">
                    {displayedQuestionnaires.map((qGroup) => {
                      const {
                        qId,
                        indexNumber,
                        title,
                        description,
                        version,
                        survey,
                        responses,
                        answeredCount,
                        totalCount,
                      } = qGroup;

                      return (
                        <div
                          key={qId}
                          id={`questionnaire-block-${qId}`}
                          className="space-y-4"
                        >
                          {/* Clean Section Header */}
                          <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-200">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs font-bold text-stone-900 shrink-0">
                                  {indexNumber}
                                </span>
                                <h3 className="font-serif font-bold text-stone-900 text-base sm:text-lg">
                                  {title}
                                </h3>
                                {version && (
                                  <span className="text-[10px] font-mono text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                                    {version}
                                  </span>
                                )}
                              </div>

                              {description && (
                                <p className="text-xs text-stone-500 font-serif italic mt-1">
                                  {description}
                                </p>
                              )}
                            </div>

                            <div className="shrink-0 pt-0.5 text-right">
                              <span className="text-xs font-mono font-semibold text-stone-600">
                                {answeredCount}/{totalCount} réponses
                              </span>
                            </div>
                          </div>

                          {/* Questions & Responses Grid */}
                          {responses.length === 0 ? (
                            <div className="py-6 text-center text-stone-400 font-serif italic text-xs">
                              Aucune réponse enregistrée pour ce formulaire.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 pt-1">
                              {responses.map((item, index) => {
                                const val = (item.valeur || '').trim();
                                const qLib = (item.question_libelle || '').toLowerCase();
                                const typeUpper = (item.type || '').toUpperCase();

                                const isAudio =
                                  typeUpper === 'AUDIO' ||
                                  qLib.includes('audio') ||
                                  qLib.includes('feo') ||
                                  qLib.includes('voix') ||
                                  val.startsWith('data:audio') ||
                                  val.includes('survey_audio') ||
                                  /\.(mp3|wav|ogg|m4a|aac|webm|3gp|flac|opus)(\?.*)?$/i.test(val) ||
                                  (val.startsWith('http') && (val.includes('audio') || val.includes('voice')));

                                const isVideo =
                                  typeUpper === 'VIDEO' ||
                                  qLib.includes('video') ||
                                  qLib.includes('vidéo') ||
                                  qLib.includes('horonan-tsary') ||
                                  val.startsWith('data:video') ||
                                  /\.(mp4|webm|mov|mkv|avi)(\?.*)?$/i.test(val) ||
                                  (val.startsWith('http') && val.includes('video'));

                                const isPhoto =
                                  !isAudio &&
                                  !isVideo &&
                                  (typeUpper === 'PHOTO' ||
                                    qLib.includes('photo') ||
                                    qLib.includes('sary') ||
                                    qLib.includes('image') ||
                                    val.startsWith('data:image') ||
                                    val.includes('survey_img') ||
                                    val.startsWith('/data/user/') ||
                                    val.startsWith('/storage/emulated/') ||
                                    val.startsWith('file:///') ||
                                    /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(val) ||
                                    (val.startsWith('http') && (val.includes('photo') || val.includes('image'))));

                                const isWebLink =
                                  !isAudio &&
                                  !isVideo &&
                                  !isPhoto &&
                                  (val.startsWith('http://') || val.startsWith('https://'));

                                const parsedGps = parseGpsCoordinates(val);

                                const isGps =
                                  !isAudio &&
                                  !isVideo &&
                                  !isPhoto &&
                                  !isWebLink &&
                                  (typeUpper === 'GPS' ||
                                    typeUpper.includes('GPS') ||
                                    typeUpper.includes('GEOLOCALISATION') ||
                                    typeUpper.includes('GÉOLOCALISATION') ||
                                    qLib.includes('gps') ||
                                    qLib.includes('géolocalisation') ||
                                    qLib.includes('geolocalisation') ||
                                    parsedGps !== null ||
                                    /^-?\d{1,3}\.\d+,\s*-?\d{1,3}\.\d+/.test(val.trim()));

                                const isFullWidth = isAudio || isVideo || isPhoto || isGps || val.length > 75;
                                const copyKey = `q${qId}-${item.id_question}-${index}`;

                                return (
                                  <div
                                    key={copyKey}
                                    className={`space-y-1 group ${isFullWidth ? 'sm:col-span-2' : ''}`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block truncate">
                                        {item.question_libelle}
                                        {item.obligatoire && <span className="text-rose-500 ml-0.5">*</span>}
                                      </span>
                                      {val && !isPhoto && !isVideo && !isAudio && !isGps && (
                                        <button
                                          type="button"
                                          onClick={() => handleCopyText(val, copyKey)}
                                          className="p-0.5 text-stone-300 hover:text-stone-700 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                                          title="Copier la réponse"
                                        >
                                          {copiedAnswerIdx === copyKey ? (
                                            <Check className="w-3 h-3 text-emerald-600" />
                                          ) : (
                                            <Copy className="w-3 h-3" />
                                          )}
                                        </button>
                                      )}
                                    </div>

                                    {/* Answer Rendering */}
                                    <div>
                                      {isPhoto ? (
                                        <SupabasePhotoViewer
                                          photoUrl={item.media_url || item.valeur || survey?.photo_url}
                                          idEnquete={survey?.id_enquete || survey?.id || selectedEnquete.id}
                                          idQuestion={item.id_question}
                                          questionLibelle={item.question_libelle}
                                          allowEdit={false}
                                          onPhotoUpdated={(newUrl) => {
                                            updateEnqueteMedia(survey?.id_enquete || survey?.id || selectedEnquete.id, { photo_url: newUrl });
                                          }}
                                        />
                                      ) : isAudio ? (
                                        <SupabaseAudioPlayer
                                          audioUrl={item.media_url || item.valeur || survey?.audio_url}
                                          idEnquete={survey?.id_enquete || survey?.id || selectedEnquete.id}
                                          idQuestion={item.id_question}
                                          questionLibelle={item.question_libelle}
                                          allowEdit={false}
                                          onAudioUpdated={(newUrl) => {
                                            updateEnqueteMedia(survey?.id_enquete || survey?.id || selectedEnquete.id, { audio_url: newUrl });
                                          }}
                                        />
                                      ) : isVideo ? (
                                        <div className="mt-1 p-3 bg-white rounded-xl border border-stone-200/70 space-y-2 max-w-md">
                                          <video
                                            controls
                                            src={item.media_url || item.valeur}
                                            className="w-full h-48 bg-stone-950 rounded-lg object-contain"
                                            preload="metadata"
                                          />
                                          <div className="flex items-center justify-between text-xs text-stone-500">
                                            <span className="font-serif italic text-[11px]">Enregistrement vidéo</span>
                                            <a
                                              href={item.media_url || item.valeur}
                                              target="_blank"
                                              rel="noreferrer"
                                              download="video_enquete.mp4"
                                              className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-stone-700 hover:text-stone-900 hover:underline"
                                            >
                                              <Download className="w-3.5 h-3.5" />
                                              <span>Télécharger</span>
                                            </a>
                                          </div>
                                        </div>
                                      ) : isWebLink ? (
                                        <a
                                          href={item.valeur}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="mt-1 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200 hover:bg-stone-100 text-stone-800 text-xs font-mono transition-colors"
                                        >
                                          <ExternalLink className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                                          <span className="truncate max-w-xs">{item.valeur}</span>
                                        </a>
                                      ) : isGps ? (
                                        parsedGps ? (
                                          <GpsInlineMapCard
                                            rawCoords={parsedGps}
                                            title={cleanQuestionLibelle(item.question_libelle)}
                                            onExpand={(coords) => {
                                              setMapModalCoords(coords);
                                              setMapModalTitle(`Point GPS • ${cleanQuestionLibelle(item.question_libelle)}`);
                                              setIsMapModalOpen(true);
                                            }}
                                          />
                                        ) : (
                                          <div className="mt-1 flex items-center gap-2 flex-wrap">
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-950 font-mono text-xs font-bold">
                                              <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                                              <span>{cleanResponseValue(val) || 'Position satellite'}</span>
                                            </div>
                                            {val && (
                                              <a
                                                href={getGoogleMapsPinUrl(val)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors border border-stone-200 shadow-2xs"
                                                title="Ouvrir sur Google Maps avec le repère rouge automatique"
                                              >
                                                <MapPin className="w-3.5 h-3.5 fill-white text-red-600" />
                                                <span>Google Maps</span>
                                                <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                                              </a>
                                            )}
                                          </div>
                                        )
                                      ) : (
                                        <p className="text-base font-serif font-bold text-stone-900 mt-1 break-words">
                                          {cleanResponseValue(val) || <span className="text-stone-400 font-normal italic text-xs">Non renseigné</span>}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* SECTION: ENQUÊTEUR */}
                  <div className="pt-6 border-t border-stone-200 space-y-5">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-2 font-serif">
                        <Shield className="w-4 h-4 text-emerald-600" />
                        <span>Enquêteur</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                        <div className="flex items-start gap-3">
                          <User className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Nom complet de l'agent
                            </span>
                            <p className="text-sm font-serif font-bold text-stone-900 mt-0.5">
                              {currentAgent.nom}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Smartphone className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Terminal / Smartphone
                            </span>
                            <p className="text-sm font-serif font-bold text-stone-900 mt-0.5">
                              {currentActiveSurvey?.device_name || selectedEnquete.device_name || 'Terminal Android'}
                            </p>
                            <p className="text-xs font-mono text-stone-500 mt-0.5">
                              Application v2.4.1
                            </p>
                          </div>
                        </div>

                        {currentAgent.tel && (
                          <div className="flex items-start gap-3">
                            <Phone className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                            <div>
                              <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                                Ligne de contact agent
                              </span>
                              <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                                {currentAgent.tel}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          <Clock className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Horodatage collecte
                            </span>
                            <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                              {currentActiveSurvey?.date_enquete || selectedEnquete.date_enquete}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5 font-serif">
                              Créé le {formatCleanDateTime(currentActiveSurvey?.created_at || selectedEnquete.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-stone-100" />

                    {/* Sync logs info */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-2 font-serif">
                          <RotateCw className="w-4 h-4 text-emerald-600" />
                          <span>État de la synchronisation</span>
                        </h4>

                        {(currentActiveSurvey?.sync_status || selectedEnquete.sync_status) !== 'SYNCHRONISEE' && (
                          <button
                            type="button"
                            onClick={handleSync}
                            disabled={isSyncing}
                            className="text-xs font-serif font-bold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-95"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                            <span>{isSyncing ? 'En cours...' : 'Synchroniser maintenant'}</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-2 text-xs pt-1">
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-medium text-stone-600">Statut du buffer local :</span>
                          <span className="font-mono font-bold text-stone-900">
                            {(currentActiveSurvey?.sync_status || selectedEnquete.sync_status) === 'SYNCHRONISEE'
                              ? 'SYNCHRONISEE (ACK Serveur reçu)'
                              : (currentActiveSurvey?.sync_status || selectedEnquete.sync_status) === 'EN_ATTENTE'
                              ? 'EN_ATTENTE (Queue locale #1)'
                              : 'ERREUR_TRANSMISSION'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-medium text-stone-600">Dernière mise à jour :</span>
                          <span className="font-mono text-stone-700">
                            {formatCleanDateTime(currentActiveSurvey?.updated_at || currentActiveSurvey?.created_at || selectedEnquete.updated_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
              </motion.div>
            </div>

            {/* Bottom Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-stone-100 flex items-center justify-between gap-2 shrink-0">
              {isAdmin ? (
                showDeleteConfirm ? (
                  <div className="flex flex-wrap items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl text-xs animate-in fade-in">
                    <span className="text-rose-900 font-serif font-semibold">
                      {segregatedQuestionnaires.length > 1
                        ? `Supprimer QST${displayedQuestionnaires[0]?.indexNumber ?? 1} ou tout le dossier ?`
                        : 'Confirmer la suppression ?'}
                    </span>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-2 py-1 text-stone-600 hover:text-stone-900 font-medium cursor-pointer"
                    >
                      Annuler
                    </button>
                    {segregatedQuestionnaires.length > 1 ? (
                      <>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={async () => {
                            setIsDeleting(true);
                            try {
                              const activeQ = displayedQuestionnaires[0] || segregatedQuestionnaires[0];
                              if (activeQ) {
                                await deleteQuestionnaireResponses(
                                  activeQ.qId,
                                  displayCodeUnique,
                                  activeQ.survey?.id_enquete || selectedEnquete.id_enquete
                                );
                              }
                              setShowDeleteConfirm(false);
                            } finally {
                              setIsDeleting(false);
                            }
                          }}
                          className="px-2.5 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {isDeleting ? '...' : `Supprimer QST${displayedQuestionnaires[0]?.indexNumber ?? 1}`}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={async () => {
                            setIsDeleting(true);
                            try {
                              await deleteAllEnquetesForCodeUnique(displayCodeUnique);
                              setShowDeleteConfirm(false);
                              setIsDetailOpen(false);
                            } finally {
                              setIsDeleting(false);
                            }
                          }}
                          className="px-2.5 py-1 bg-stone-900 hover:bg-black text-white rounded-lg font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          {isDeleting ? '...' : 'Tout le dossier'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={async () => {
                          setIsDeleting(true);
                          try {
                            await deleteEnquete(selectedEnquete.id_enquete || selectedEnquete.id);
                            setShowDeleteConfirm(false);
                            setIsDetailOpen(false);
                          } finally {
                            setIsDeleting(false);
                          }
                        }}
                        className="px-3 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isDeleting ? 'Suppression...' : 'Oui, supprimer'}
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-3 py-2 text-rose-700 hover:text-rose-900 hover:bg-rose-50 text-xs font-serif font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">
                      {segregatedQuestionnaires.length > 1
                        ? `Supprimer Q${displayedQuestionnaires[0]?.indexNumber ?? 1}`
                        : 'Supprimer'}
                    </span>
                  </button>
                )
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                {/* Single Survey PDF Download Button */}
                <div className="relative group">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    disabled={isExportingSinglePdf}
                    title="Télécharger la fiche complète en PDF"
                    aria-label="Télécharger en PDF"
                    className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer flex items-center justify-center active:scale-95 disabled:opacity-50"
                  >
                    <Download className={`w-5 h-5 text-stone-700 ${isExportingSinglePdf ? 'animate-bounce text-[#1F4E79]' : ''}`} />
                  </button>
                  <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:flex items-center px-2 py-1 bg-stone-900 text-white text-[11px] font-serif rounded shadow-md whitespace-nowrap z-30 pointer-events-none">
                    {isExportingSinglePdf ? 'Génération du PDF...' : 'Télécharger la fiche (PDF)'}
                  </div>
                </div>

                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    title="Imprimer la fiche"
                    aria-label="Imprimer la fiche"
                    className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer flex items-center justify-center active:scale-95"
                  >
                    <Printer className="w-5 h-5 text-stone-700" />
                  </button>
                  <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:flex items-center px-2 py-1 bg-stone-900 text-white text-[11px] font-serif rounded shadow-md whitespace-nowrap z-30 pointer-events-none">
                    Imprimer la fiche
                  </div>
                </div>

                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDetailOpen(false);
                      openEditEnquete(selectedEnquete);
                    }}
                    title="Modifier la fiche"
                    aria-label="Modifier la fiche"
                    className="p-2 text-stone-600 hover:text-emerald-700 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer flex items-center justify-center active:scale-95"
                  >
                    <Edit2 className="w-5 h-5 text-stone-700 group-hover:text-emerald-700 transition-colors" />
                  </button>
                  <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:flex items-center px-2 py-1 bg-stone-900 text-white text-[11px] font-serif rounded shadow-md whitespace-nowrap z-30 pointer-events-none">
                    Modifier la fiche
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Photo Lightbox Modal */}
          {previewPhotoUrl &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                className="fixed inset-0 z-[120] bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 cursor-pointer"
                onClick={() => setPreviewPhotoUrl(null)}
              >
                <div
                  className="relative max-w-3xl w-full max-h-[90dvh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2 cursor-default flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="shrink-0 flex items-center justify-between p-3 border-b border-stone-200">
                    <span className="font-serif font-bold text-stone-900 text-sm">
                      Cliché terrain • {selectedEnquete.nom} {selectedEnquete.prenom}
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={previewPhotoUrl}
                        download={`photo_enquete_${selectedEnquete.code_unique || 'cliche'}.jpg`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
                        title="Télécharger l'image originale"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setPreviewPhotoUrl(null)}
                        className="p-1 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-2 bg-stone-100 flex items-center justify-center flex-1 min-h-0 max-h-[75dvh] overflow-hidden">
                    <img
                      src={previewPhotoUrl}
                      alt="Aperçu agrandi"
                      className="max-h-[70dvh] object-contain rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>,
              document.body
            )}

          {/* GPS Interactive Map Modal with Point Mena */}
          <GpsMapModal
            isOpen={isMapModalOpen}
            onClose={() => setIsMapModalOpen(false)}
            coords={mapModalCoords}
            title={mapModalTitle}
            respondentName={displayRespondent}
            codeUnique={displayCodeUnique}
            locationDetails={[selectedEnquete.commune, selectedEnquete.district, selectedEnquete.region]
              .filter(Boolean)
              .join(' • ')}
          />
        </div>
      )}
    </AnimatePresence>
  );
};

