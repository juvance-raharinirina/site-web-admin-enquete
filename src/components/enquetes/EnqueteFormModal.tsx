import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete, Sexe, SyncStatus } from '../../types';

export const EnqueteFormModal: React.FC = () => {
  const { isFormOpen, setIsFormOpen, enqueteToEdit, saveEnquete, settings } = useApp();

  const [formData, setFormData] = useState<Partial<Enquete>>({
    nom: '',
    prenom: '',
    sexe: 'M',
    age: 30,
    date_naissance: '1995-01-01',
    telephone: '',
    adresse: '',
    region: 'Analamanga',
    district: 'Antananarivo Renivohitra',
    commune: '1er Arrondissement',
    village: '',
    observations: '',
    sync_status: 'SYNCHRONISEE',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (enqueteToEdit) {
      setFormData(enqueteToEdit);
    } else {
      setFormData({
        nom: '',
        prenom: '',
        sexe: 'M',
        age: 30,
        date_naissance: '1995-01-01',
        telephone: '034 ',
        adresse: '',
        region: 'Analamanga',
        district: 'Antananarivo Renivohitra',
        commune: '1er Arrondissement',
        village: '',
        observations: '',
        sync_status: 'SYNCHRONISEE',
      });
    }
    setErrors({});
  }, [enqueteToEdit, isFormOpen]);

  if (!isFormOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.nom?.trim()) errs.nom = 'Le nom est obligatoire';
    if (!formData.prenom?.trim()) errs.prenom = 'Le prénom est obligatoire';
    if (settings.requirePhone && (!formData.telephone || formData.telephone.trim().length < 8)) {
      errs.telephone = 'Numéro de téléphone invalide (ex: 034 12 345 67)';
    }
    if (settings.requireBirthDate && !formData.date_naissance) {
      errs.date_naissance = 'Date de naissance requise';
    }
    if (settings.requireObservations && !formData.observations?.trim()) {
      errs.observations = 'Observations requises selon la configuration';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    saveEnquete(formData);
  };

  const regionsList = ['Analamanga', 'Atsinanana', 'Bongolava', 'Vakinankaratra', 'Menabe', 'Boeny', 'Diana', 'Autres'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-stone-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base sm:text-lg tracking-tight">
              {enqueteToEdit ? `Modifier l’enquête ${enqueteToEdit.id}` : 'Nouvelle Enquête Terrain'}
            </h3>
            <p className="text-xs text-stone-500 font-serif italic mt-0.5">
              {enqueteToEdit
                ? 'Mettre à jour les données du formulaire'
                : 'Enregistrement direct dans le référentiel central'}
            </p>
          </div>
          <button
            onClick={() => setIsFormOpen(false)}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Nom & Prenom */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Nom <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={formData.nom || ''}
                onChange={e => setFormData({ ...formData, nom: e.target.value })}
                placeholder="ex: Rakoto"
                className={`w-full px-3.5 py-2 border rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden ${
                  errors.nom
                    ? 'border-rose-400 bg-rose-50/50'
                    : 'border-stone-300 focus:border-stone-500'
                }`}
              />
              {errors.nom && <p className="text-[11px] font-mono text-rose-700 mt-1">{errors.nom}</p>}
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Prénom <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={formData.prenom || ''}
                onChange={e => setFormData({ ...formData, prenom: e.target.value })}
                placeholder="ex: Jean"
                className={`w-full px-3.5 py-2 border rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden ${
                  errors.prenom
                    ? 'border-rose-400 bg-rose-50/50'
                    : 'border-stone-300 focus:border-stone-500'
                }`}
              />
              {errors.prenom && <p className="text-[11px] font-mono text-rose-700 mt-1">{errors.prenom}</p>}
            </div>
          </div>

          {/* Sexe, Age, Date naissance */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Sexe</label>
              <select
                value={formData.sexe || 'M'}
                onChange={e => setFormData({ ...formData, sexe: e.target.value as Sexe })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              >
                <option value="M">Masculin (M)</option>
                <option value="F">Féminin (F)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Âge</label>
              <input
                type="number"
                min={0}
                max={120}
                value={formData.age || ''}
                onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Date de naissance {settings.requireBirthDate && <span className="text-rose-600">*</span>}
              </label>
              <input
                type="date"
                value={formData.date_naissance || ''}
                onChange={e => setFormData({ ...formData, date_naissance: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
              {errors.date_naissance && (
                <p className="text-[11px] font-mono text-rose-700 mt-1">{errors.date_naissance}</p>
              )}
            </div>
          </div>

          {/* Telephone & Adresse */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Téléphone {settings.requirePhone && <span className="text-rose-600">*</span>}
              </label>
              <input
                type="text"
                value={formData.telephone || ''}
                onChange={e => setFormData({ ...formData, telephone: e.target.value })}
                placeholder="ex: 034 12 345 67"
                className={`w-full px-3.5 py-2 border rounded-lg text-xs font-mono bg-stone-50 text-stone-900 focus:outline-hidden ${
                  errors.telephone
                    ? 'border-rose-400 bg-rose-50/50'
                    : 'border-stone-300 focus:border-stone-500'
                }`}
              />
              {errors.telephone && <p className="text-[11px] font-mono text-rose-700 mt-1">{errors.telephone}</p>}
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
                Adresse / Quartier
              </label>
              <input
                type="text"
                value={formData.adresse || ''}
                onChange={e => setFormData({ ...formData, adresse: e.target.value })}
                placeholder="ex: Lot IVB 24 Ambohimanarina"
                className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
            </div>
          </div>

          {/* Region, District, Commune, Village */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Région</label>
              <select
                value={formData.region || 'Analamanga'}
                onChange={e => setFormData({ ...formData, region: e.target.value })}
                className="w-full px-2.5 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              >
                {regionsList.map(r => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">District</label>
              <input
                type="text"
                value={formData.district || ''}
                onChange={e => setFormData({ ...formData, district: e.target.value })}
                placeholder="District"
                className="w-full px-2.5 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Commune</label>
              <input
                type="text"
                value={formData.commune || ''}
                onChange={e => setFormData({ ...formData, commune: e.target.value })}
                placeholder="Commune"
                className="w-full px-2.5 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Village</label>
              <input
                type="text"
                value={formData.village || ''}
                onChange={e => setFormData({ ...formData, village: e.target.value })}
                placeholder="Village/Fokontany"
                className="w-full px-2.5 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
              />
            </div>
          </div>

          {/* Observations */}
          <div>
            <label className="block text-xs font-serif font-bold text-stone-800 mb-1">
              Observations de terrain {settings.requireObservations && <span className="text-rose-600">*</span>}
            </label>
            <textarea
              rows={3}
              value={formData.observations || ''}
              onChange={e => setFormData({ ...formData, observations: e.target.value })}
              placeholder="Notes et constats de terrain..."
              className="w-full px-3.5 py-2 border border-stone-300 rounded-lg text-xs font-serif bg-stone-50 text-stone-900 focus:outline-hidden focus:border-stone-500"
            />
            {errors.observations && (
              <p className="text-[11px] font-mono text-rose-700 mt-1">{errors.observations}</p>
            )}
          </div>

          {/* Sync Status selector */}
          <div>
            <label className="block text-xs font-serif font-bold text-stone-800 mb-1">Statut initial</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs font-mono text-stone-800 cursor-pointer">
                <input
                  type="radio"
                  name="sync_status"
                  value="SYNCHRONISEE"
                  checked={formData.sync_status === 'SYNCHRONISEE'}
                  onChange={() => setFormData({ ...formData, sync_status: 'SYNCHRONISEE' })}
                  className="accent-stone-900"
                />
                <span>Synchronisée</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-mono text-stone-800 cursor-pointer">
                <input
                  type="radio"
                  name="sync_status"
                  value="EN_ATTENTE"
                  checked={formData.sync_status === 'EN_ATTENTE'}
                  onChange={() => setFormData({ ...formData, sync_status: 'EN_ATTENTE' })}
                  className="accent-stone-900"
                />
                <span>En attente</span>
              </label>
            </div>
          </div>

          {/* Submit buttons */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-medium rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 text-stone-300" />
              <span>{enqueteToEdit ? 'Enregistrer les modifications' : 'Créer l’enquête'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
