import React, { useState } from 'react';
import { X, GitMerge, Check, AlertCircle, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete } from '../../types';

export const MergeDuplicatesModal: React.FC = () => {
  const {
    selectedDuplicate,
    isMergeModalOpen,
    setIsMergeModalOpen,
    enquetes,
    mergeDuplicateRecords,
  } = useApp();

  if (!isMergeModalOpen || !selectedDuplicate) return null;

  const fiche1 = enquetes.find(e => e.id === selectedDuplicate.enquete_id_1);
  const fiche2 = enquetes.find(e => e.id === selectedDuplicate.enquete_id_2);

  if (!fiche1 || !fiche2) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
        <div className="bg-white p-6 rounded-xl max-w-md w-full text-center border border-stone-200">
          <p className="text-stone-600 font-serif italic text-sm mb-4">L’une des fiches n’existe plus dans la base.</p>
          <button
            onClick={() => setIsMergeModalOpen(false)}
            className="px-4 py-2 bg-stone-900 text-stone-50 rounded-lg text-xs font-medium cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  // Selected values for merged result
  const [selectedFields, setSelectedFields] = useState({
    nom: fiche1.nom,
    prenom: fiche1.prenom,
    telephone: fiche1.telephone,
    adresse: fiche1.adresse,
    age: fiche1.age,
    region: fiche1.region,
    commune: fiche1.commune,
    observations: `${fiche1.observations} | Note fusionnée : ${fiche2.observations}`,
  });

  const [keepId, setKeepId] = useState<string>(fiche1.id);
  const removeId = keepId === fiche1.id ? fiche2.id : fiche1.id;

  const handleMergeSubmit = () => {
    mergeDuplicateRecords(
      selectedDuplicate.id,
      {
        ...selectedFields,
        sync_status: 'SYNCHRONISEE',
      },
      keepId,
      removeId
    );
  };

  const fieldsToCompare: { key: keyof typeof selectedFields; label: string }[] = [
    { key: 'nom', label: 'Nom de famille' },
    { key: 'prenom', label: 'Prénom' },
    { key: 'telephone', label: 'Numéro de téléphone' },
    { key: 'age', label: 'Âge' },
    { key: 'adresse', label: 'Adresse / Fokontany' },
    { key: 'region', label: 'Région' },
    { key: 'commune', label: 'Commune' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-stone-300 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center shadow-xs">
              <GitMerge className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-stone-900 text-base">
                Fusionner les doublons : {fiche1.id} & {fiche2.id}
              </h3>
              <p className="text-xs text-stone-500 font-serif italic mt-0.5">
                Raison : {selectedDuplicate.reason}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMergeModalOpen(false)}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Master Record Selector */}
          <div className="p-4 bg-stone-50 rounded-lg border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="font-serif font-semibold text-stone-800">Fiche maîtresse à conserver :</span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
                <input
                  type="radio"
                  name="masterRecord"
                  checked={keepId === fiche1.id}
                  onChange={() => setKeepId(fiche1.id)}
                  className="accent-stone-900"
                />
                <span className="font-serif">Conserver <strong>{fiche1.id}</strong> ({fiche1.nom} {fiche1.prenom})</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
                <input
                  type="radio"
                  name="masterRecord"
                  checked={keepId === fiche2.id}
                  onChange={() => setKeepId(fiche2.id)}
                  className="accent-stone-900"
                />
                <span className="font-serif">Conserver <strong>{fiche2.id}</strong> ({fiche2.nom} {fiche2.prenom})</span>
              </label>
            </div>
          </div>

          <p className="text-xs text-stone-500 font-serif italic">
            Cliquez sur la valeur souhaitée pour chaque champ pour composer la fiche finale fusionnée :
          </p>

          {/* Comparison Table */}
          <div className="border border-stone-200 rounded-lg overflow-hidden text-xs">
            <div className="grid grid-cols-12 bg-stone-50 p-3 font-serif font-bold text-stone-800 border-b border-stone-200">
              <div className="col-span-4">Champ</div>
              <div className="col-span-4 text-center font-mono">Fiche 1 ({fiche1.id})</div>
              <div className="col-span-4 text-center font-mono">Fiche 2 ({fiche2.id})</div>
            </div>

            <div className="divide-y divide-stone-100">
              {fieldsToCompare.map(f => {
                const val1 = String(fiche1[f.key as keyof Enquete] || '');
                const val2 = String(fiche2[f.key as keyof Enquete] || '');
                const isMatching = val1.trim().toLowerCase() === val2.trim().toLowerCase();

                return (
                  <div key={f.key} className="grid grid-cols-12 p-3 items-center hover:bg-stone-50/60">
                    <div className="col-span-4 font-serif font-semibold text-stone-800">
                      {f.label}
                      {isMatching && (
                        <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-sm">
                          Identique
                        </span>
                      )}
                    </div>

                    {/* Choice 1 */}
                    <div className="col-span-4 px-2">
                      <button
                        type="button"
                        onClick={() => setSelectedFields(prev => ({ ...prev, [f.key]: fiche1[f.key as keyof Enquete] }))}
                        className={`w-full p-2 text-left rounded-md border transition-all text-xs font-mono flex items-center justify-between cursor-pointer ${
                          selectedFields[f.key] === fiche1[f.key as keyof Enquete]
                            ? 'border-stone-900 bg-stone-100 text-stone-900 font-bold shadow-2xs'
                            : 'border-stone-200 text-stone-600 hover:border-stone-400 bg-white'
                        }`}
                      >
                        <span className="truncate">{val1 || '—'}</span>
                        {selectedFields[f.key] === fiche1[f.key as keyof Enquete] && (
                          <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                        )}
                      </button>
                    </div>

                    {/* Choice 2 */}
                    <div className="col-span-4 px-2">
                      <button
                        type="button"
                        onClick={() => setSelectedFields(prev => ({ ...prev, [f.key]: fiche2[f.key as keyof Enquete] }))}
                        className={`w-full p-2 text-left rounded-md border transition-all text-xs font-mono flex items-center justify-between cursor-pointer ${
                          selectedFields[f.key] === fiche2[f.key as keyof Enquete]
                            ? 'border-stone-900 bg-stone-100 text-stone-900 font-bold shadow-2xs'
                            : 'border-stone-200 text-stone-600 hover:border-stone-400 bg-white'
                        }`}
                      >
                        <span className="truncate">{val2 || '—'}</span>
                        {selectedFields[f.key] === fiche2[f.key as keyof Enquete] && (
                          <Check className="w-3.5 h-3.5 text-stone-900 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Observations Merged */}
          <div>
            <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
              Observations fusionnées :
            </label>
            <textarea
              rows={2}
              value={selectedFields.observations}
              onChange={e => setSelectedFields(prev => ({ ...prev, observations: e.target.value }))}
              className="w-full p-2.5 border border-stone-300 rounded-lg text-xs text-stone-800 focus:ring-1 focus:ring-stone-500 focus:border-stone-500 bg-stone-50"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between">
          <p className="text-xs text-stone-500 font-serif italic">
            La fiche <strong className="text-stone-900 font-mono not-italic">{removeId}</strong> sera archivée et supprimée.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMergeModalOpen(false)}
              className="px-4 py-2 border border-stone-300 hover:bg-stone-100 text-stone-800 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              onClick={handleMergeSubmit}
              className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <GitMerge className="w-4 h-4 text-stone-300" />
              <span>Valider la fusion</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
