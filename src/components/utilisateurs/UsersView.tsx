import React, { useState, useEffect } from 'react';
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
  Check,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Calendar,
  MapPin,
  Activity,
  FileText,
  ExternalLink,
  Key,
  Camera,
  Upload,
  Maximize2,
  Download,
  Clock,
  ChevronRight,
  Sparkles,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, UserRole } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AdminAvatar } from '../common/AdminAvatar';
import {
  staggeredContainer,
  staggeredCardItem,
  staggeredRowItem,
  modalOverlayVariants,
  modalDialogVariants,
} from '../../utils/motionVariants';

export const UsersView: React.FC = () => {
  const { users, enquetes, viewEnqueteDetail, saveUser, toggleUserStatus, deleteUser } = useApp();

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const paginatedUsers = React.useMemo(() => {
    if (users.length <= 10) return users;
    return users.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [users, currentPage, itemsPerPage]);

  const [selectedUserForDetail, setSelectedUserForDetail] = useState<User | null>(null);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<{
    url: string;
    title: string;
    subtitle?: string;
  } | null>(null);
  const [showDetailPassword, setShowDetailPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreenPhoto) {
        setFullscreenPhoto(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenPhoto]);

  const openUserDetails = (user: User) => {
    setSelectedUserForDetail(user);
    setShowDetailPassword(false);
    setCopiedField(null);
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  // Enquêtes associées à l'utilisateur sélectionné pour la fiche détaillée
  const userSurveys = React.useMemo(() => {
    if (!selectedUserForDetail) return [];
    const targetId = Number(selectedUserForDetail.id_user) || (selectedUserForDetail.id ? Number(String(selectedUserForDetail.id).replace(/\D/g, '')) : 0);
    const fullName = `${selectedUserForDetail.nom || ''} ${selectedUserForDetail.prenom || ''}`.trim().toLowerCase();
    const reverseName = `${selectedUserForDetail.prenom || ''} ${selectedUserForDetail.nom || ''}`.trim().toLowerCase();

    return (enquetes || []).filter((e) => {
      if (targetId > 0 && Number(e.id_enqueteur) === targetId) return true;
      if (e.enqueteur_nom) {
        const enqNom = e.enqueteur_nom.trim().toLowerCase();
        if (enqNom === fullName || enqNom === reverseName) return true;
        if (selectedUserForDetail.nom && enqNom.includes(selectedUserForDetail.nom.toLowerCase())) return true;
      }
      return false;
    });
  }, [selectedUserForDetail, enquetes]);

  const userStats = React.useMemo(() => {
    if (!selectedUserForDetail) return null;
    const total = userSurveys.length;
    const syncCount = userSurveys.filter(s => s.sync_status === 'SYNCHRONISEE').length;
    const pendingCount = userSurveys.filter(s => s.sync_status === 'EN_ATTENTE').length;
    const regions = Array.from(new Set(userSurveys.map(s => s.region).filter((r): r is string => Boolean(r && r !== 'Non spécifié'))));
    const latestDate = userSurveys[0]?.date_enquete || userSurveys[0]?.created_at || null;

    return {
      total,
      syncCount,
      pendingCount,
      regions,
      latestDate,
    };
  }, [selectedUserForDetail, userSurveys]);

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
    photo: '',
  });

  const [error, setError] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('La taille de la photo ne doit pas dépasser 5 Mo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 360;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setFormData(prev => ({ ...prev, photo: optimizedDataUrl }));
        setError('');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setFormData(prev => ({ ...prev, photo: null, photo_url: null }));
  };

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
      photo: '',
    });
    setShowPassword(false);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setUserToEdit(user);
    setFormData({
      ...user,
      photo: user.photo || user.photo_url || '',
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
        setError("Échec de l'enregistrement dans la base de données. Veuillez vérifier vos données.");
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
        alert("Impossible de supprimer cet utilisateur de la base de données.");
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
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-serif font-semibold flex items-center justify-between shadow-xs"
          >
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Gestion des Utilisateurs</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Administration des comptes enquêteurs de terrain et administrateurs du système
          </p>
        </div>
        <div className="relative shrink-0 flex items-center">
          <button
            type="button"
            onClick={openAddModal}
            className="w-10 h-10 bg-stone-100 hover:bg-stone-200/80 text-stone-700 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center border border-stone-200/90 hover:border-stone-300 shadow-2xs active:scale-95 relative group"
            title="Ajouter un utilisateur"
            aria-label="Ajouter un utilisateur"
          >
            <UserPlus className="w-5 h-5 transition-transform duration-200 group-hover:scale-110 text-stone-700" />
            <span className="absolute -bottom-8 right-0 px-2.5 py-1 bg-stone-800/90 backdrop-blur-xs text-stone-100 text-[10px] font-serif rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xs z-30">
              Ajouter un utilisateur
            </span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <motion.div
        variants={staggeredContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <motion.div variants={staggeredCardItem} className="bg-[#FFFFFF] p-5 rounded-xl border border-[#E2E8F0] shadow-[0_1px_3px_0_rgba(15,23,42,0.06)] flex items-center gap-4 hover:border-[#1F4E79]/30 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#1F4E79] text-white flex items-center justify-center shadow-xs shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Enquêteurs terrain</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={enqueteursCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-[#FFFFFF] p-5 rounded-xl border border-[#E2E8F0] shadow-[0_1px_3px_0_rgba(15,23,42,0.06)] flex items-center gap-4 hover:border-emerald-200 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#16A34A] text-white flex items-center justify-center shadow-xs shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-semibold">Comptes actifs</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-800 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={activeCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-[#FFFFFF] p-5 rounded-xl border border-[#E2E8F0] shadow-[0_1px_3px_0_rgba(15,23,42,0.06)] flex items-center gap-4 hover:border-[#163A5C]/30 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#163A5C] text-white flex items-center justify-center shadow-xs shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Administrateurs</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-0.5 tracking-tight font-mono">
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
              <tr className="border-b border-stone-200 bg-stone-50/70 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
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
              className="divide-y divide-stone-200/70 text-stone-800"
            >
              {paginatedUsers.map((item, uIdx) => (
                <motion.tr
                  key={item.id_user ? `user-row-${item.id_user}` : `user-row-${item.id || uIdx}`}
                  variants={staggeredRowItem}
                  onClick={() => openUserDetails(item)}
                  className="hover:bg-stone-50/80 transition-all duration-150 group cursor-pointer"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        onClick={(e) => {
                          if (item.photo || item.photo_url) {
                            e.stopPropagation();
                            setFullscreenPhoto({
                              url: item.photo || item.photo_url || '',
                              title: `${item.prenom} ${item.nom}`,
                              subtitle: `${item.role === 'ADMIN' ? 'Administrateur' : 'Enquêteur terrain'} • ${item.id || `USR-${item.id_user}`}`,
                            });
                          }
                        }}
                        className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-xs border border-stone-200 bg-stone-100 ${
                          item.photo || item.photo_url ? 'hover:scale-110 hover:ring-2 hover:ring-[#1F4E79] transition-all cursor-zoom-in' : ''
                        }`}
                        title={item.photo || item.photo_url ? 'Cliquer pour afficher la photo en plein écran' : undefined}
                      >
                        {item.photo || item.photo_url ? (
                          <img
                            src={item.photo || item.photo_url || ''}
                            alt={`${item.nom} ${item.prenom}`}
                            className="w-full h-full object-cover"
                          />
                        ) : item.role === 'ADMIN' ? (
                          <AdminAvatar className="w-full h-full" />
                        ) : (
                          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                            <rect width="100" height="100" fill="#B5BAC1" />
                            <circle cx="50" cy="38" r="17" fill="#FFFFFF" />
                            <path d="M50 59C31 59 21 70 21 81C21 84 50 84 50 84C50 84 79 84 79 81C79 70 69 59 50 59Z" fill="#FFFFFF" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <span className="font-serif font-semibold text-stone-900 group-hover:text-[#1F4E79] transition-colors block text-xs sm:text-sm">
                          {item.nom} {item.prenom}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-stone-700 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-stone-400" />
                      {item.email}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-xs font-mono text-stone-600">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      {item.telephone}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                        item.role === 'ADMIN'
                          ? 'bg-[#EAF2F8] text-[#1F4E79] border-[#1F4E79]/20'
                          : 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {item.role === 'ADMIN' ? 'Admin' : 'Enquêteur'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                        Désactivé
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-stone-600 font-mono">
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
                            label: 'Voir les détails',
                            icon: <Eye className="w-4 h-4 text-[#1F4E79]" />,
                            onClick: () => openUserDetails(item),
                          },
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
                            onClick: () => copyToClipboard(item.email, 'email'),
                            dividerBefore: true,
                          },
                          {
                            label: 'Copier le téléphone',
                            icon: <Phone className="w-4 h-4" />,
                            onClick: () => copyToClipboard(item.telephone, 'phone'),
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

      {/* User Modal (Ajouter / Modifier un utilisateur) */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            key="user-modal-overlay"
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              key="user-modal-card"
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden my-8"
            >
              <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EAF2F8] text-[#1F4E79] flex items-center justify-center font-bold">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-base leading-tight">
                      {userToEdit ? 'Modifier l’utilisateur' : 'Ajouter un utilisateur'}
                    </h3>
                    <p className="text-[11px] text-stone-500 font-serif">
                      {userToEdit ? 'Mise à jour des identifiants et accès' : 'Création d’un nouvel accès système'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-medium flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* Photo de profil compacte & épurée */}
                <div className="flex items-center gap-3 p-2.5 bg-stone-50/80 rounded-xl border border-stone-200/70">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-white border border-stone-200 shrink-0 shadow-2xs">
                    {formData.photo || formData.photo_url ? (
                      <img
                        src={formData.photo || formData.photo_url || ''}
                        alt="Photo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4 text-stone-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                    <div>
                      <span className="block font-serif font-bold text-stone-800 text-xs">
                        Photo
                      </span>
                      <span className="text-[10px] text-stone-400 font-serif">
                        Format JPG, PNG (Max 5 Mo)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <label className="px-2.5 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 rounded-lg text-xs font-serif font-medium cursor-pointer transition-colors flex items-center gap-1 shadow-2xs">
                        <Upload className="w-3 h-3 text-[#1F4E79]" />
                        <span>{formData.photo || formData.photo_url ? 'Changer' : 'Importer'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {(formData.photo || formData.photo_url) && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="px-2 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-serif transition-colors cursor-pointer"
                          title="Supprimer la photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif font-bold text-stone-800 mb-1">Nom</label>
                    <input
                      type="text"
                      value={formData.nom || ''}
                      onChange={e => setFormData({ ...formData, nom: e.target.value })}
                      placeholder="Rasolo"
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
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
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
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
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] font-mono transition-all"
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
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs font-mono bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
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
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs font-mono bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-700 text-[11px] cursor-pointer transition-colors"
                      >
                        {showPassword ? 'Masquer' : 'Afficher'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={generateRandomPassword}
                      className="px-3 py-1.5 border border-stone-300 hover:bg-stone-100 rounded-xl text-[11px] font-medium text-stone-700 cursor-pointer transition-colors"
                      title="Générer un mot de passe sécurisé"
                    >
                      Générer
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif font-bold text-stone-800 mb-1">Rôle</label>
                    <select
                      value={formData.role || 'ENQUETEUR'}
                      onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] cursor-pointer transition-all"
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
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] cursor-pointer transition-all"
                    >
                      <option value="ACTIF">Actif</option>
                      <option value="INACTIF">Inactif</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-[#E2E8F0] text-[#64748B] hover:bg-[#F6F8FB] rounded-xl font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer disabled:opacity-50 active:scale-98 border border-[#1F4E79]/80"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Enregistrement...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 text-white" />
                        <span>Enregistrer</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal for User Deletion */}
      <AnimatePresence>
        {userToDelete && (
          <motion.div
            key="delete-modal-overlay"
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setUserToDelete(null)}
            className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs"
          >
            <motion.div
              key="delete-modal-card"
              variants={modalDialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5"
            >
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
                    ({userToDelete.email}) de la base de données.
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
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50 active:scale-98"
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Details Drawer (Fiche Enquêteur Ultra-Pro & Épurée) */}
      <AnimatePresence>
        {selectedUserForDetail && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop avec flou élégant */}
            <motion.div
              key="user-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSelectedUserForDetail(null)}
              className="absolute inset-0 bg-stone-950/40 backdrop-blur-xs"
            />

            {/* Panneau latéral coulissant */}
            <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 pointer-events-none">
              <motion.div
                key="user-drawer-panel"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="w-screen max-w-lg bg-white shadow-2xl flex flex-col justify-between overflow-hidden pointer-events-auto border-l border-stone-200"
              >
                {/* En-tête officiel du panneau */}
                <div className="px-6 py-4 border-b border-stone-200/80 flex items-center justify-between bg-stone-50/90">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#EAF2F8] text-[#1F4E79] flex items-center justify-center font-bold">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#1F4E79] font-bold block">
                        Fiche Officielle
                      </span>
                      <h2 className="text-sm font-serif font-bold text-stone-900 leading-tight mt-0.5">
                        Détails & Activité de l'Enquêteur
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedUserForDetail(null)}
                    className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
                    title="Fermer (Échap)"
                    aria-label="Fermer les détails"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Corps défilant */}
                <div className="px-6 py-5 overflow-y-auto flex-1 space-y-5 bg-[#FBFBFC]">
                  {/* Hero Card Profil */}
                  <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs">
                    <div className="flex items-start gap-4">
                      {/* Avatar avec déclencheur plein écran */}
                      <button
                        type="button"
                        onClick={() => {
                          const photoUrl = selectedUserForDetail.photo || selectedUserForDetail.photo_url;
                          if (photoUrl) {
                            setFullscreenPhoto({
                              url: photoUrl,
                              title: `${selectedUserForDetail.prenom} ${selectedUserForDetail.nom}`,
                              subtitle: `${
                                selectedUserForDetail.role === 'ADMIN'
                                  ? 'Administrateur Système'
                                  : 'Enquêteur terrain'
                              } • ${selectedUserForDetail.id || `USR-${selectedUserForDetail.id_user}`}`,
                            });
                          }
                        }}
                        disabled={!selectedUserForDetail.photo && !selectedUserForDetail.photo_url}
                        className={`w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 bg-stone-100 border-2 border-white shadow-xs relative group/avatar ${
                          selectedUserForDetail.photo || selectedUserForDetail.photo_url
                            ? 'cursor-pointer hover:ring-2 hover:ring-[#1F4E79] transition-all'
                            : 'cursor-default'
                        }`}
                        title={
                          selectedUserForDetail.photo || selectedUserForDetail.photo_url
                            ? 'Cliquer pour afficher en plein écran'
                            : undefined
                        }
                      >
                        {selectedUserForDetail.photo || selectedUserForDetail.photo_url ? (
                          <>
                            <img
                              src={selectedUserForDetail.photo || selectedUserForDetail.photo_url || ''}
                              alt={`${selectedUserForDetail.nom} ${selectedUserForDetail.prenom}`}
                              className="w-full h-full object-cover transition-transform duration-200 group-hover/avatar:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-[1px]">
                              <Maximize2 className="w-5 h-5 drop-shadow-md" />
                            </div>
                          </>
                        ) : selectedUserForDetail.role === 'ADMIN' ? (
                          <AdminAvatar className="w-full h-full" />
                        ) : (
                          <svg
                            viewBox="0 0 100 100"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full h-full"
                          >
                            <rect width="100" height="100" fill="#94A3B8" />
                            <circle cx="50" cy="38" r="17" fill="#FFFFFF" />
                            <path
                              d="M50 59C31 59 21 70 21 81C21 84 50 84 50 84C50 84 79 84 79 81C79 70 69 59 50 59Z"
                              fill="#FFFFFF"
                            />
                          </svg>
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase ${
                              selectedUserForDetail.role === 'ADMIN'
                                ? 'bg-[#EAF2F8] text-[#1F4E79]'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {selectedUserForDetail.role === 'ADMIN' ? (
                              <>
                                <Shield className="w-3 h-3 text-[#1F4E79]" />
                                Admin Système
                              </>
                            ) : (
                              <>
                                <Users className="w-3 h-3 text-stone-500" />
                                Enquêteur Terrain
                              </>
                            )}
                          </span>
                          <span className="text-[11px] font-mono text-stone-400 font-semibold">
                            {selectedUserForDetail.id || `USR-${selectedUserForDetail.id_user}`}
                          </span>
                        </div>

                        <h3 className="text-lg font-serif font-bold text-stone-900 leading-snug">
                          {selectedUserForDetail.nom} {selectedUserForDetail.prenom}
                        </h3>

                        {(selectedUserForDetail.photo || selectedUserForDetail.photo_url) && (
                          <button
                            type="button"
                            onClick={() => {
                              const photoUrl = selectedUserForDetail.photo || selectedUserForDetail.photo_url;
                              if (photoUrl) {
                                setFullscreenPhoto({
                                  url: photoUrl,
                                  title: `${selectedUserForDetail.prenom} ${selectedUserForDetail.nom}`,
                                  subtitle: `${
                                    selectedUserForDetail.role === 'ADMIN'
                                      ? 'Administrateur Système'
                                      : 'Enquêteur terrain'
                                  } • ${selectedUserForDetail.id || `USR-${selectedUserForDetail.id_user}`}`,
                                });
                              }
                            }}
                            className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#1F4E79] hover:underline font-serif font-medium cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Voir la photo en plein écran</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* KPI Quick Stats */}
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-stone-100 text-center">
                      <div className="p-2.5 rounded-xl bg-stone-50/80 border border-stone-100">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                          Enquêtes
                        </span>
                        <span className="text-base sm:text-lg font-bold font-mono text-[#1F4E79]">
                          {userSurveys.length}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-stone-50/80 border border-stone-100">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                          Synchronisées
                        </span>
                        <span className="text-base sm:text-lg font-bold font-mono text-emerald-700">
                          {userStats?.syncCount || 0}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-stone-50/80 border border-stone-100">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                          Régions
                        </span>
                        <span className="text-base sm:text-lg font-bold font-mono text-stone-800">
                          {userStats?.regions?.length || (userSurveys.length > 0 ? 1 : 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 1: Informations de Contact & Sécurité */}
                  <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs space-y-3.5">
                    <span className="block text-[11px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                      Coordonnées & Accès
                    </span>

                    {/* Email */}
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-stone-50/60 hover:bg-stone-50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1F4E79] flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-mono text-stone-400 uppercase font-semibold">
                            Email professionnel
                          </span>
                          <a
                            href={`mailto:${selectedUserForDetail.email}`}
                            className="text-xs font-mono font-medium text-stone-900 truncate hover:text-[#1F4E79] transition-colors block select-all"
                          >
                            {selectedUserForDetail.email}
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(selectedUserForDetail.email, 'email')}
                        className="p-1.5 text-stone-400 hover:text-[#1F4E79] hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0 border border-transparent hover:border-stone-200"
                        title="Copier l'adresse email"
                      >
                        {copiedField === 'email' ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Téléphone */}
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-stone-50/60 hover:bg-stone-50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-mono text-stone-400 uppercase font-semibold">
                            Téléphone mobile
                          </span>
                          <a
                            href={selectedUserForDetail.telephone ? `tel:${selectedUserForDetail.telephone}` : undefined}
                            className="text-xs font-mono font-medium text-stone-900 truncate hover:text-emerald-700 transition-colors block select-all"
                          >
                            {selectedUserForDetail.telephone || 'Non renseigné'}
                          </a>
                        </div>
                      </div>
                      {selectedUserForDetail.telephone && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(selectedUserForDetail.telephone || '', 'phone')}
                          className="p-1.5 text-stone-400 hover:text-emerald-700 hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0 border border-transparent hover:border-stone-200"
                          title="Copier le numéro de téléphone"
                        >
                          {copiedField === 'phone' ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Mot de passe */}
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-stone-50/60 hover:bg-stone-50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                          <Key className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-mono text-stone-400 uppercase font-semibold">
                            Mot de passe d'accès
                          </span>
                          <span className="text-xs font-mono font-medium text-stone-900 truncate block tracking-wider select-all">
                            {showDetailPassword
                              ? selectedUserForDetail.mot_de_passe || 'Non défini'
                              : '••••••••••••'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowDetailPassword(prev => !prev)}
                          className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-white rounded-lg transition-colors cursor-pointer border border-transparent hover:border-stone-200"
                          title={showDetailPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        >
                          {showDetailPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        {selectedUserForDetail.mot_de_passe && (
                          <button
                            type="button"
                            onClick={() => copyToClipboard(selectedUserForDetail.mot_de_passe || '', 'password')}
                            className="p-1.5 text-stone-400 hover:text-amber-700 hover:bg-white rounded-lg transition-colors cursor-pointer border border-transparent hover:border-stone-200"
                            title="Copier le mot de passe"
                          >
                            {copiedField === 'password' ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Enquêtes Récentes Collectées */}
                  <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                        Enquêtes Récentes de Terrain
                      </span>
                      <span className="text-xs font-mono font-semibold text-[#1F4E79]">
                        {userSurveys.length} au total
                      </span>
                    </div>

                    {userSurveys.length > 0 ? (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {userSurveys.slice(0, 5).map((srv, sIdx) => (
                          <div
                            key={srv.id || srv.id_enquete || sIdx}
                            onClick={() => {
                              setSelectedUserForDetail(null);
                              viewEnqueteDetail(srv);
                            }}
                            className="p-3 rounded-xl bg-stone-50/70 hover:bg-stone-100/80 border border-stone-200/60 transition-all cursor-pointer flex items-center justify-between group"
                          >
                            <div className="min-w-0 flex-1 pr-3">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-mono font-bold text-stone-900 group-hover:text-[#1F4E79] transition-colors">
                                  {srv.code_unique || `ENQ-${srv.id_enquete}`}
                                </span>
                                <span className="inline-block px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-sm text-[9px] font-mono font-semibold">
                                  SYNCHRONISÉE
                                </span>
                              </div>
                              <p className="text-[11px] font-serif text-stone-600 truncate">
                                {srv.questionnaire_titre || 'Recensement Ménages & Démographie'}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[#1F4E79] group-hover:translate-x-0.5 transition-all shrink-0" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-stone-400 bg-stone-50/50 rounded-xl border border-dashed border-stone-200">
                        <FileText className="w-6 h-6 mx-auto mb-1.5 opacity-40" />
                        <p className="text-xs font-serif text-stone-500">
                          Aucune enquête enregistrée pour le moment.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer d'actions professionnelles */}
                <div className="px-6 py-4 border-t border-stone-200/80 flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const u = selectedUserForDetail;
                        setSelectedUserForDetail(null);
                        openEditModal(u);
                      }}
                      className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-stone-600" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await handleToggleStatus(selectedUserForDetail);
                        setSelectedUserForDetail(prev =>
                          prev
                            ? {
                                ...prev,
                                statut: prev.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF',
                                is_active: prev.statut !== 'ACTIF',
                              }
                            : null
                        );
                      }}
                      className="px-3.5 py-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl text-xs font-serif font-medium transition-colors cursor-pointer"
                    >
                      {selectedUserForDetail.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUserForDetail(null)}
                    className="px-5 py-2 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer shadow-xs"
                  >
                    Fermer
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Lightbox Modal */}
      <AnimatePresence>
        {fullscreenPhoto && (
          <div className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden p-4 sm:p-6">
            {/* Dark backdrop with blur */}
            <motion.div
              key="fullscreen-photo-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setFullscreenPhoto(null)}
              className="absolute inset-0 bg-stone-950/90 backdrop-blur-md cursor-zoom-out"
            />

            {/* Lightbox content card */}
            <motion.div
              key="fullscreen-photo-card"
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="relative z-10 max-w-3xl max-h-[92vh] w-full flex flex-col items-center pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top toolbar */}
              <div className="w-full flex items-center justify-between gap-4 mb-3 text-white px-2">
                <div className="min-w-0">
                  <h3 className="font-serif font-bold text-base sm:text-lg text-white truncate drop-shadow-xs">
                    {fullscreenPhoto.title}
                  </h3>
                  {fullscreenPhoto.subtitle && (
                    <p className="text-xs text-stone-300 font-serif truncate">
                      {fullscreenPhoto.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={fullscreenPhoto.url}
                    download={`${fullscreenPhoto.title.toLowerCase().replace(/\s+/g, '_')}_photo.jpg`}
                    className="p-2 text-stone-300 hover:text-white hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
                    title="Télécharger la photo"
                    aria-label="Télécharger la photo"
                  >
                    <Download className="w-5 h-5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setFullscreenPhoto(null)}
                    className="p-2 text-stone-300 hover:text-white hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
                    title="Fermer (Échap)"
                    aria-label="Fermer le plein écran"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Centered high-resolution image */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-stone-900/60 flex items-center justify-center max-h-[75vh] max-w-full">
                <img
                  src={fullscreenPhoto.url}
                  alt={fullscreenPhoto.title}
                  className="max-h-[75vh] max-w-full w-auto h-auto object-contain rounded-2xl select-none"
                />
              </div>

              {/* Bottom hint */}
              <div className="mt-3 flex items-center gap-2 text-stone-400 text-[11px] font-serif">
                <span>Appuyez sur</span>
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px] font-mono text-stone-300 border border-white/10">
                  Échap
                </kbd>
                <span>ou cliquez à l'extérieur pour fermer</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
