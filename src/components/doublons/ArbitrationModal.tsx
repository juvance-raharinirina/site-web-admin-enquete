import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  GitMerge,
  Eye,
  Check,
  Calendar,
  Phone,
  MapPin,
  User,
  HelpCircle,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { Enquete, Question } from '../../types';
import { DuplicateGroup, calculateEnqueteScore } from '../../utils/duplicateDetector';
import { formatRespondentName, cleanResponseValue } from '../../utils/formatters';

interface ArbitrationModalProps {
  isOpen: boolean;
  group: DuplicateGroup | null;
  onClose: () => void;
  onKeepPrimary: (primaryEnquete: Enquete, duplicateIds: (string | number)[]) => Promise<void>;
  onMergeAndResolve: (
    primaryEnquete: Enquete,
    duplicateIds: (string | number)[],
    mergedFields: Partial<Enquete>
  ) => Promise<void>;
  onIgnoreGroup: (groupId: string) => void;
  isAdmin: boolean;
}

export const ArbitrationModal: React.FC<ArbitrationModalProps> = ({
  isOpen,
  group,
  onClose,
  onKeepPrimary,
  onMergeAndResolve,
  onIgnoreGroup,
  isAdmin,
}) => {
  if (!isOpen || !group) return null;

  const enquetes = group.enquetes;
  const [selectedPrimaryId, setSelectedPrimaryId] = useState<string | number>(
    group.primaryEnquete.id_enquete || group.primaryEnquete.id || group.primaryEnquete.code_unique
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'compare' | 'reponses'>('compare');

  const primaryEnquete =
    enquetes.find(
      (e) => (e.id_enquete || e.id || e.code_unique) === selectedPrimaryId
    ) || group.primaryEnquete;

  const duplicatesToDelete = enquetes.filter(
    (e) => (e.id_enquete || e.id || e.code_unique) !== selectedPrimaryId
  );

  const duplicateIds = duplicatesToDelete.map(
    (e) => e.id_enquete || e.id || e.code_unique
  );

  // Extract all unique questions from all enquetes in this cluster
  const allQuestionMap = new Map<number | string, { libelle: string; type?: string }>();
  enquetes.forEach((enq) => {
    if (Array.isArray(enq.reponses)) {
      enq.reponses.forEach((rep) => {
        const qId = rep.id_question || rep.questions?.id_question;
        const qLib = rep.questions?.libelle || `Question #${qId}`;
        if (qId && !allQuestionMap.has(qId)) {
          allQuestionMap.set(qId, {
            libelle: qLib,
            type: rep.questions?.type,
          });
        }
      });
    }
  });

  const questionList = Array.from(allQuestionMap.entries()).map(([id, info]) => ({
    id,
    ...info,
  }));

  const handleResolveKeepSelected = async () => {
    if (!isAdmin) return;
    setIsProcessing(true);
    try {
      await onKeepPrimary(primaryEnquete, duplicateIds);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMergeBestFields = async () => {
    if (!isAdmin) return;
    setIsProcessing(true);
    try {
      // Find the best non-empty demographics among all duplicates
      const merged: Partial<Enquete> = {
        nom: enquetes.find((e) => e.nom?.trim())?.nom || primaryEnquete.nom,
        prenom: enquetes.find((e) => e.prenom?.trim())?.prenom || primaryEnquete.prenom,
        telephone: enquetes.find((e) => e.telephone?.trim())?.telephone || primaryEnquete.telephone,
        age: enquetes.find((e) => e.age)?.age || primaryEnquete.age,
        sexe: enquetes.find((e) => e.sexe)?.sexe || primaryEnquete.sexe,
        region: enquetes.find((e) => e.region?.trim())?.region || primaryEnquete.region,
        commune: enquetes.find((e) => e.commune?.trim())?.commune || primaryEnquete.commune,
        latitude: enquetes.find((e) => e.latitude)?.latitude || primaryEnquete.latitude,
        longitude: enquetes.find((e) => e.longitude)?.longitude || primaryEnquete.longitude,
      };

      await onMergeAndResolve(primaryEnquete, duplicateIds, merged);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      id="arbitration-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-stone-200/80 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-stone-800">
        {/* Header */}
        <div className="p-5 border-b border-stone-200/80 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center border border-rose-200/80 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                  {group.matchType}
                </span>
                <h3 className="font-serif font-bold text-stone-900 text-base sm:text-lg">
                  Comparaison de Doublons
                </h3>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{group.reason}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="px-6 pt-3 border-b border-stone-200/60 flex items-center gap-4 text-xs font-medium bg-white">
          <button
            onClick={() => setActiveTab('compare')}
            className={`pb-3 border-b-2 font-serif font-semibold transition-colors cursor-pointer ${
              activeTab === 'compare'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            Identités & Données démographiques ({enquetes.length} fiches)
          </button>
          <button
            onClick={() => setActiveTab('reponses')}
            className={`pb-3 border-b-2 font-serif font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'reponses'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-600'
            }`}
          >
            <span>Réponses aux questions</span>
            <span className="px-1.5 py-0.2 rounded-full bg-stone-100 text-stone-600 text-[10px] font-mono">
              {questionList.length}
            </span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Fiches Selector Cards */}
          <div>
            <div className="text-xs font-serif font-semibold text-stone-700 uppercase tracking-wider mb-2.5">
              1. Sélectionnez la fiche principale à conserver :
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {enquetes.map((enq, idx) => {
                const enqId = enq.id_enquete || enq.id || enq.code_unique;
                const isSelected = selectedPrimaryId === enqId;
                const score = calculateEnqueteScore(enq);
                const isTopScore = idx === 0;

                return (
                  <div
                    key={`arb-card-${enqId || idx}-${idx}`}
                    onClick={() => setSelectedPrimaryId(enqId)}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-stone-900 text-white ring-2 ring-stone-900 shadow-md'
                        : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                            isSelected
                              ? 'bg-white text-stone-900'
                              : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                        </div>
                        <span className="font-mono font-bold text-xs">
                          {enq.code_unique || `ID #${enqId}`}
                        </span>
                      </div>

                      {isTopScore && (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                            isSelected
                              ? 'bg-emerald-500 text-white'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <Sparkles className="w-2.5 h-2.5" /> Recommandée
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 space-y-1 text-xs">
                      <div className="font-serif font-semibold text-sm">
                        {formatRespondentName(enq.nom, enq.prenom)}
                      </div>
                      <div className={isSelected ? 'text-stone-300' : 'text-stone-500'}>
                        {enq.telephone || 'Sans téléphone'} • {enq.region || 'Région ?'}
                      </div>
                      <div
                        className={`text-[11px] pt-1 flex items-center justify-between ${
                          isSelected ? 'text-stone-400' : 'text-stone-400'
                        }`}
                      >
                        <span>{enq.date_enquete || 'Date inconnue'}</span>
                        <span className="font-mono font-semibold">
                          Score qualité : {score} pts
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tab 1: Detailed Demographics Comparison */}
          {activeTab === 'compare' && (
            <div className="space-y-3">
              <div className="text-xs font-serif font-semibold text-stone-700 uppercase tracking-wider">
                2. Comparaison détaillée des champs :
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#D7E4F0] bg-[#F0F5FA] text-[#1F4E79] uppercase tracking-wider text-[11px] font-bold">
                      <th className="py-2.5 px-3 w-36 font-semibold">Champ</th>
                      {enquetes.map((enq, idx) => {
                        const enqId = enq.id_enquete || enq.id || enq.code_unique || idx;
                        const isSelected = selectedPrimaryId === enqId;
                        return (
                          <th key={`th-enq-${enqId}-${idx}`} className="py-2.5 px-3">
                            <span className={isSelected ? 'font-bold text-stone-900' : 'font-normal'}>
                              Fiche #{idx + 1} ({enq.code_unique || enqId})
                              {isSelected ? ' ★ PRINCIPALE' : ''}
                            </span>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700 font-sans">
                    {/* Nom & Prénom */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Nom & Prénom</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`nom-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3 font-semibold text-stone-900">
                          {formatRespondentName(enq.nom, enq.prenom)}
                        </td>
                      ))}
                    </tr>

                    {/* Téléphone */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Téléphone</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`tel-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3 font-mono font-medium">
                          {enq.telephone || '—'}
                        </td>
                      ))}
                    </tr>

                    {/* Sexe & Âge */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Sexe & Âge</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`sexe-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3">
                          {enq.sexe || '—'} {enq.age ? `• ${enq.age} ans` : ''}
                        </td>
                      ))}
                    </tr>

                    {/* Région & Commune */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Région / Commune</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`reg-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3">
                          {enq.region || '—'} {enq.commune ? `(${enq.commune})` : ''}
                        </td>
                      ))}
                    </tr>

                    {/* Date enquête */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Date de saisie</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`date-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3 font-mono text-stone-600">
                          {enq.date_enquete || '—'}
                        </td>
                      ))}
                    </tr>

                    {/* Enquêteur */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Enquêteur</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`enq-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3">
                          {enq.enqueteur_nom || '—'}
                        </td>
                      ))}
                    </tr>

                    {/* Statut Sync */}
                    <tr className="hover:bg-stone-50/50">
                      <td className="py-2 px-3 font-medium text-stone-500">Synchronisation</td>
                      {enquetes.map((enq, idx) => (
                        <td key={`sync-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2 px-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium ${
                              enq.sync_status === 'SYNCHRONISEE'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {enq.sync_status}
                          </span>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 2: Question-by-Question Comparison */}
          {activeTab === 'reponses' && (
            <div className="space-y-3">
              <div className="text-xs font-serif font-semibold text-stone-700 uppercase tracking-wider">
                Comparatif des réponses enregistrées ({questionList.length} questions) :
              </div>
              {questionList.length === 0 ? (
                <div className="p-8 text-center text-xs text-stone-400 font-serif italic">
                  Aucune question enregistrée sur ces fiches.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#D7E4F0] bg-[#F0F5FA] text-[#1F4E79] uppercase tracking-wider text-[11px] font-bold">
                        <th className="py-2.5 px-3 w-64 font-semibold">Question</th>
                        {enquetes.map((enq, idx) => (
                          <th key={`q-th-${enq.id_enquete || enq.id || idx}-${idx}`} className="py-2.5 px-3">
                            Fiche #{idx + 1} ({enq.code_unique || enq.id})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {questionList.map((q) => {
                        const answers = enquetes.map((enq) => {
                          const rep = enq.reponses?.find(
                            (r) =>
                              (r.id_question || r.questions?.id_question) === q.id
                          );
                          if (!rep) return '—';
                          const valStr = rep.valeur || rep.options?.libelle || '—';
                          return valStr === '—' ? '—' : cleanResponseValue(valStr) || '—';
                        });

                        const allSame = answers.every((a) => a === answers[0] && a !== '—');

                        return (
                          <tr key={String(q.id)} className="hover:bg-stone-50/50">
                            <td className="py-2.5 px-3 font-medium text-stone-800">
                              <span className="font-serif">{q.libelle}</span>
                              {allSame && (
                                <span className="ml-2 text-[10px] text-emerald-600 font-mono">
                                  ✓ Identique
                                </span>
                              )}
                            </td>
                            {answers.map((ans, aIdx) => (
                              <td
                                key={aIdx}
                                className={`py-2.5 px-3 ${
                                  ans !== '—'
                                    ? 'text-stone-900 font-medium'
                                    : 'text-stone-400 italic'
                                }`}
                              >
                                {ans}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-stone-200/80 bg-stone-50/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onIgnoreGroup(group.id)}
            disabled={isProcessing}
            className="px-3.5 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            Marquer comme distincts (Ignorer l'alerte)
          </button>

          <div className="flex items-center gap-2.5 justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-800 rounded-lg transition-colors cursor-pointer"
            >
              Annuler
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleMergeBestFields}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-lg text-xs font-serif font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  title="Fusionne les champs les plus complets dans la fiche sélectionnée et supprime les doublons"
                >
                  <GitMerge className="w-3.5 h-3.5" />
                  <span>Fusionner & Valider</span>
                </button>

                <button
                  type="button"
                  onClick={handleResolveKeepSelected}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-serif font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  title="Conserve la fiche sélectionnée et supprime définitivement les autres de la base de données"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isProcessing
                      ? 'Traitement en cours...'
                      : `Conserver ${primaryEnquete.code_unique} & Supprimer les doublons`}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
