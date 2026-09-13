import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  UserPlus,
  Edit2,
  Shield,
  Phone,
  Mail,
  UserX,
  UserCheck,
  Trash2,
  X,
  Save,
  CheckCircle2,
  Copy,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, UserRole } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { staggeredContainer, staggeredCardItem, staggeredRowItem } from '../../utils/motionVariants';

export const UsersView: React.FC = () => {
  const { users, saveUser, toggleUserStatus, deleteUser } = useApp();

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const paginatedUsers = React.useMemo(() => {
    if (users.length <= 10) return users;
    return users.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [users, currentPage, itemsPerPage]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  const [formData, setFormData] = useState<Partial<User>>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    mot_de_passe: '',
    role: 'ENQUETEUR',
    statut: 'ACTIF',
  });

  const [error, setError] = useState('');

  const openAddModal = () => {
    setUserToEdit(null);
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '034 ',
      mot_de_passe: `Enq@${Math.floor(1000 + Math.random() * 9000)}!`,
      role: 'ENQUETEUR',
      statut: 'ACTIF',
    });
    setShowPassword(false);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setUserToEdit(user);
    setFormData({
      ...user,
      mot_de_passe: user.mot_de_passe || '••••••••',
    });
    setShowPassword(false);
    setError('');
    setIsModalOpen(true);
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pass = '';
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, mot_de_passe: pass }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom?.trim() || !formData.prenom?.trim()) {
      setError('Nom et prénom obligatoires');
      return;
    }
    if (!formData.email?.includes('@')) {
      setError('Adresse email valide obligatoire');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const ok = await saveUser(formData);
      if (ok) {
        showToast(
          userToEdit
            ? `✓ Utilisateur ${formData.prenom} ${formData.nom} mis à jour avec succès`
            : `✓ Nouvel utilisateur ${formData.prenom} ${formData.nom} créé avec succès`
        );
        setIsModalOpen(false);
      } else {
        setError("Échec de l'enregistrement dans la base de données Supabase. Veuillez vérifier vos données.");
      }
    } catch (err: any) {
      setError(err?.message || "Erreur réseau lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (item: User) => {
    const targetId = item.id_user || item.id;
    const ok = await toggleUserStatus(targetId);
    if (ok) {
      showToast(`✓ Statut de ${item.prenom} ${item.nom} mis à jour avec succès`);
    }
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      const targetId = userToDelete.id_user || userToDelete.id;
      const ok = await deleteUser(targetId);
      if (ok) {
        showToast(`✓ Utilisateur ${userToDelete.prenom} ${userToDelete.nom} supprimé définitivement`);
        setUserToDelete(null);
      } else {
        alert("Impossible de supprimer cet utilisateur de la base de données Supabase.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const adminsCount = users.filter(u => u.role === 'ADMIN').length;
  const enqueteursCount = users.filter(u => u.role === 'ENQUETEUR').length;
  const activeCount = users.filter(u => u.is_active || u.statut === 'ACTIF').length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Toast Alert Banner */}
      {successToast && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-serif font-semibold flex items-center justify-between shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Gestion des Utilisateurs</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Administration des comptes enquêteurs de terrain et administrateurs du système
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-gradient-to-r from-[#4F2EBD] to-[#3B1F99] hover:from-[#4323A5] hover:to-[#341883] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-[0_4px_14px_rgba(79,46,189,0.25)] hover:shadow-[0_6px_20px_rgba(79,46,189,0.35)] transition-all cursor-pointer active:scale-95"
        >
          <UserPlus className="w-4 h-4 text-purple-200" />
          <span>Ajouter un utilisateur</span>
        </button>
      </div>

      {/* KPI Cards */}
      <motion.div
        variants={staggeredContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-[#4F2EBD] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(79,46,189,0.3)] shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Enquêteurs terrain</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={enqueteursCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(5,150,105,0.3)] shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">Comptes actifs</span>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={activeCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-[#241355] text-purple-200 flex items-center justify-center shadow-[0_4px_12px_rgba(36,19,85,0.3)] shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Administrateurs</span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={adminsCount} />
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Table - Placed Directly Without Background Border */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-purple-100 bg-slate-50/70 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Utilisateur</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Rôle</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Dernière activité</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody
              variants={staggeredContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-slate-100 text-slate-800"
            >
              {paginatedUsers.map(item => (
                <motion.tr
                  key={item.id}
                  variants={staggeredRowItem}
                  className="hover:bg-purple-50/40 transition-all duration-150 group"
                >
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg text-white font-mono font-bold text-xs flex items-center justify-center shadow-xs shrink-0"
                        style={{ backgroundColor: item.avatar_color || '#4F2EBD' }}
                      >
                        {item.prenom[0]}
                        {item.nom[0]}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 group-hover:text-[#4F2EBD] transition-colors block text-xs sm:text-sm">
                          {item.nom} {item.prenom}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">{item.id}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-slate-700 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {item.email}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-xs font-mono text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {item.telephone}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${
                        item.role === 'ADMIN'
                          ? 'bg-purple-100 text-[#4F2EBD] border-purple-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {item.role === 'ADMIN' ? 'Admin' : 'Enquêteur'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        Désactivé
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-slate-500 font-mono">
                    {item.last_login}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div
                      className="inline-flex items-center justify-end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ActionMenu
                        id={`user-action-menu-${item.id}`}
                        items={[
                          {
                            label: 'Modifier les informations',
                            icon: <Edit2 className="w-4 h-4" />,
                            onClick: () => openEditModal(item),
                          },
                          ...(item.id !== 'usr-001'
                            ? [
                                {
                                  label: item.is_active || item.statut === 'ACTIF'
                                    ? 'Désactiver le compte'
                                    : 'Activer le compte',
                                  icon: (item.is_active || item.statut === 'ACTIF') ? (
                                    <UserX className="w-4 h-4" />
                                  ) : (
                                    <UserCheck className="w-4 h-4" />
                                  ),
                                  onClick: () => handleToggleStatus(item),
                                  variant: (item.is_active || item.statut === 'ACTIF')
                                    ? ('warning' as const)
                                    : ('success' as const),
                                },
                              ]
                            : []),
                          {
                            label: 'Copier l’adresse email',
                            icon: <Mail className="w-4 h-4" />,
                            onClick: () => navigator.clipboard.writeText(item.email),
                            dividerBefore: true,
                          },
                          {
                            label: 'Copier le téléphone',
                            icon: <Phone className="w-4 h-4" />,
                            onClick: () => navigator.clipboard.writeText(item.telephone),
                          },
                          ...(item.id !== 'usr-001' && item.id_user !== 1
                            ? [
                                {
                                  label: 'Supprimer cet utilisateur',
                                  icon: <Trash2 className="w-4 h-4" />,
                                  onClick: () => setUserToDelete(item),
                                  variant: 'danger' as const,
                                  dividerBefore: true,
                                },
                              ]
                            : []),
                        ]}
                        align="right"
                        label={`Actions pour ${item.prenom} ${item.nom}`}
                      />
                    </div>
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>

        {/* Animated Pagination (Automatically displayed when > 10 rows) */}
        <AnimatedTablePagination
          currentPage={currentPage}
          totalItems={users.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemsPerPageOptions={[10, 20, 50]}
          label="utilisateurs"
          threshold={10}
          className="mt-2"
        />
      </div>

      {/* User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h3 className="font-serif font-bold text-stone-900 text-base">
                {userToEdit ? 'Modifier l’utilisateur' : 'Ajouter un utilisateur'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-serif font-bold text-stone-800 mb-1">Nom</label>
                  <input
                    type="text"
                    value={formData.nom || ''}
                    onChange={e => setFormData({ ...formData, nom: e.target.value })}
                    placeholder="Rasolo"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 focus:outline-hidden focus:border-stone-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-serif font-bold text-stone-800 mb-1">Prénom</label>
                  <input
                    type="text"
                    value={formData.prenom || ''}
                    onChange={e => setFormData({ ...formData, prenom: e.target.value })}
                    placeholder="Michel"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 focus:outline-hidden focus:border-stone-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-serif font-bold text-stone-800 mb-1">Email professionnel</label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="m.rasolo@enquetes.mg"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 focus:outline-hidden focus:border-stone-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-serif font-bold text-stone-800 mb-1">Téléphone mobile</label>
                <input
                  type="text"
                  value={formData.telephone || ''}
                  onChange={e => setFormData({ ...formData, telephone: e.target.value })}
                  placeholder="034 12 345 67"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 focus:outline-hidden focus:border-stone-500"
                  required
                />
              </div>

              <div>
                <label className="block font-serif font-bold text-stone-800 mb-1">
                  Mot de passe <span className="text-[10px] text-stone-400 font-sans font-normal">(Authentification mobile & web)</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.mot_de_passe || ''}
                      onChange={e => setFormData({ ...formData, mot_de_passe: e.target.value })}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs font-mono bg-stone-50 focus:outline-hidden focus:border-stone-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-700 text-[11px] cursor-pointer"
                    >
                      {showPassword ? 'Masquer' : 'Afficher'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="px-2.5 py-1.5 border border-stone-300 hover:bg-stone-100 rounded-lg text-[11px] font-medium text-stone-700 cursor-pointer"
                    title="Générer un mot de passe sécurisé"
                  >
                    Générer
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-serif font-bold text-stone-800 mb-1">Rôle (Table UTILISATEUR)</label>
                  <select
                    value={formData.role || 'ENQUETEUR'}
                    onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 focus:outline-hidden cursor-pointer"
                  >
                    <option value="ENQUETEUR">Enquêteur</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block font-serif font-bold text-stone-800 mb-1">Statut du compte</label>
                  <select
                    value={formData.statut || (formData.is_active !== false ? 'ACTIF' : 'INACTIF')}
                    onChange={e => {
                      const val = e.target.value as 'ACTIF' | 'INACTIF';
                      setFormData({ ...formData, statut: val, is_active: val === 'ACTIF' });
                    }}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs bg-stone-50 focus:outline-hidden cursor-pointer"
                  >
                    <option value="ACTIF">Actif</option>
                    <option value="INACTIF">Inactif</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-lg font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg font-medium flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 text-stone-300" />
                      <span>Enregistrer</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for User Deletion (replaces window.confirm) */}
      {userToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Supprimer définitivement l'utilisateur ?
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Cette action supprimera le compte de{' '}
                  <strong className="text-stone-900 font-semibold">
                    {userToDelete.prenom} {userToDelete.nom}
                  </strong>{' '}
                  ({userToDelete.email}) de la base de données Supabase.
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Ses enquêtes associées seront conservées et réassignées pour préserver l'intégrité des données de terrain.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteUser}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Suppression en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer définitivement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
