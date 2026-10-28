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
  CreditCard,
  Search,
  Filter,
  RotateCw,
} from 'lucide-react';
import { useApp, MADAGASCAR_REGIONS } from '../../context/AppContext';
import { User, UserRole } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { AdminAvatar } from '../common/AdminAvatar';
import { UserBadgeModal } from './UserBadgeModal';
import {
  staggeredContainer,
  staggeredCardItem,
  staggeredRowItem,
  modalOverlayVariants,
  modalDialogVariants,
} from '../../utils/motionVariants';

export const UsersView: React.FC = () => {
  const { users, enquetes, viewEnqueteDetail, saveUser, toggleUserStatus, deleteUser, sidebarCollapsed } = useApp();

  const [badgeUser, setBadgeUser] = useState<User | null>(null);

  // Search & Filter state (by region, role, or text)
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'ENQUETEUR' | 'ADMIN'>('ALL');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');

  // Dynamic unique regions present among current users
  const availableRegions = React.useMemo(() => {
    const set = new Set<string>();
    users.forEach((u) => {
      if (u.region && u.region.trim()) {
        set.add(u.region.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [users]);

  // Filtered users matching search and filters
  const filteredUsers = React.useMemo(() => {
    return users.filter((u) => {
      // Role filter
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;

      // Region filter
      if (regionFilter !== 'ALL') {
        const uReg = (u.region || '').trim().toLowerCase();
        if (uReg !== regionFilter.trim().toLowerCase()) return false;
      }

      // Search query (name, email, phone, region)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fullName = `${u.nom || ''} ${u.prenom || ''}`.toLowerCase();
        const reverseName = `${u.prenom || ''} ${u.nom || ''}`.toLowerCase();
        const email = (u.email || '').toLowerCase();
        const tel = (u.telephone || '').toLowerCase();
        const reg = (u.region || '').toLowerCase();
        if (
          !fullName.includes(q) &&
          !reverseName.includes(q) &&
          !email.includes(q) &&
          !tel.includes(q) &&
          !reg.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [users, roleFilter, regionFilter, searchQuery]);

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, regionFilter]);

  const paginatedUsers = React.useMemo(() => {
    if (filteredUsers.length <= itemsPerPage) return filteredUsers;
    return filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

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
    region: '',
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

  const generateNextMatricule = (role: UserRole = 'ENQUETEUR') => {
    const currentYear = new Date().getFullYear();
    const prefix = role === 'ADMIN' ? `ADM-${currentYear}-` : `ENQ-${currentYear}-`;
    let maxNum = 0;
    users.forEach(u => {
      if (u.matricule) {
        const match = u.matricule.match(/(?:ENQ|ADM)-\d{4}-(\d+)/i);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      }
    });
    const nextNum = (maxNum + 1).toString().padStart(3, '0');
    return `${prefix}${nextNum}`;
  };

  const openAddModal = () => {
    setUserToEdit(null);
    const autoMatricule = generateNextMatricule('ENQUETEUR');
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '034 ',
      mot_de_passe: `Enq@${Math.floor(1000 + Math.random() * 9000)}!`,
      role: 'ENQUETEUR',
      region: '',
      matricule: autoMatricule,
      statut: 'ACTIF',
      photo: '',
    });
    setShowPassword(false);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setUserToEdit(user);
    const fallbackMatricule = user.matricule || generateNextMatricule(user.role || 'ENQUETEUR');
    setFormData({
      ...user,
      matricule: fallbackMatricule,
      region: user.region || '',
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

      {/* Signature Dashboard-Style Banner Header */}
      <div className="relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl rounded-b-none p-6 sm:p-7 border border-stone-200/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-r from-[#E0F2FE] via-[#E0E7FF] via-40%-[#D1FAE5] to-[#FEF9C3] dark:from-[#1A2638]/95 dark:via-[#1D2242]/90 dark:to-[#2B1B47]/90">
        {/* Micro-dot grid texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
            backgroundSize: '14px 14px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-850 dark:text-stone-100 shrink-0 mt-0.5 shadow-2xs">
              <Users className="w-5 h-5 text-stone-800 dark:text-stone-100" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                Gestion des Utilisateurs
              </h1>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-normal mt-1 leading-snug">
                Administration des comptes enquêteurs de terrain et administrateurs du système
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs font-semibold text-stone-800 dark:text-stone-200">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {enqueteursCount} enquêteur(s)
                </span>
                <span className="text-stone-400 dark:text-stone-600">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  {adminsCount} admin(s)
                </span>
              </div>
            </div>
          </div>

          <div className="relative shrink-0 flex items-center gap-2.5">
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2.5 bg-stone-900 text-white dark:bg-white dark:text-stone-900 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-2xs text-xs font-semibold active:scale-95"
              title="Ajouter un utilisateur"
              aria-label="Ajouter un utilisateur"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nouveau compte</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <motion.div
        variants={staggeredContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-[#1877F2]/40 transition-colors">
          <div className="text-[#1877F2] shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">Enquêteurs terrain</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={enqueteursCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-emerald-200 transition-colors">
          <div className="text-[#16A34A] shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-semibold">Comptes actifs</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={activeCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-[#1877F2]/40 transition-colors">
          <div className="text-[#163A5C] dark:text-sky-400 shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">Administrateurs</span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={adminsCount} />
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Search & Region Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#242526] p-3.5 rounded-2xl border border-stone-200 dark:border-stone-700/80 shadow-2xs">
        {/* Search input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, email, tél, ou région..."
            className="w-full pl-9 pr-8 py-2 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-serif text-stone-800 dark:text-stone-200 focus:outline-hidden focus:border-[#1F4E79] focus:bg-white dark:focus:bg-stone-800 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Region Filter Selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-serif text-stone-700 dark:text-stone-300">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="text-[11px] font-bold text-stone-500 font-mono hidden md:inline">Région :</span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="bg-transparent border-0 text-xs font-medium focus:outline-hidden cursor-pointer text-stone-800 dark:text-stone-200"
            >
              <option value="ALL">Toutes les régions ({availableRegions.length})</option>
              {availableRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          {/* Role Filter Selector */}
          <div className="flex items-center gap-1 p-1 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-serif">
            <button
              type="button"
              onClick={() => setRoleFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                roleFilter === 'ALL'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Tous ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('ENQUETEUR')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                roleFilter === 'ENQUETEUR'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Enquêteurs ({enqueteursCount})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('ADMIN')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                roleFilter === 'ADMIN'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Admins ({adminsCount})
            </button>
          </div>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#D7E4F0] dark:border-stone-800 bg-[#F0F5FA] dark:bg-[#1E293B] text-[#1F4E79] dark:text-sky-300 text-[11px] uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Utilisateur</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Rôle</th>
                <th className="py-3 px-4">Région d'intervention</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Dernière activité</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody
              variants={staggeredContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-stone-200/70 dark:divide-stone-800 text-stone-800 dark:text-stone-200"
            >
              {paginatedUsers.map((item, uIdx) => (
                <motion.tr
                  key={item.id_user ? `user-row-${item.id_user}` : `user-row-${item.id || uIdx}`}
                  variants={staggeredRowItem}
                  onClick={() => openUserDetails(item)}
                  className="hover:bg-stone-50/80 dark:hover:bg-stone-800/60 transition-all duration-150 group cursor-pointer"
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
                        className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-xs border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 ${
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
                        <span className="font-serif font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#1F4E79] dark:group-hover:text-sky-400 transition-colors block text-xs sm:text-sm">
                          {item.nom} {item.prenom}
                        </span>
                        <span className="text-[10.5px] font-mono font-bold text-amber-800 dark:text-amber-400 inline-flex items-center gap-1 mt-0.5">
                          <CreditCard className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>{item.matricule || `ENQ-2026-${String(item.id_user || item.id || 1).padStart(3, '0')}`}</span>
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-xs text-stone-700 dark:text-stone-300 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-stone-400" />
                      {item.email}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-xs font-mono text-stone-600 dark:text-stone-400">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      {item.telephone}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                        item.role === 'ADMIN'
                          ? 'bg-[#EAF2F8] dark:bg-blue-950 text-[#1F4E79] dark:text-blue-300 border-[#1F4E79]/20'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {item.role === 'ADMIN' ? 'Admin' : 'Enquêteur'}
                    </span>
                  </td>

                  {/* Région d'intervention */}
                  <td className="py-3.5 px-4">
                    {item.role === 'ENQUETEUR' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-serif font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200/90 dark:border-blue-800 shadow-2xs">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{item.region || 'Analamanga'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-stone-500 font-serif">
                        <Shield className="w-3 h-3 text-stone-400" />
                        <span>National / Siège</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    {item.is_active || item.statut === 'ACTIF' || (typeof item.statut === 'string' && item.statut.toUpperCase() === 'ACTIF') ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-200 dark:border-stone-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                        Désactivé
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-stone-600 dark:text-stone-400 font-mono">
                    {item.last_login}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div
                      className="inline-flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setBadgeUser(item)}
                        className="p-1.5 text-stone-400 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                        title={`Générer le badge officiel pour ${item.prenom} ${item.nom}`}
                        aria-label="Générer badge"
                      >
                        <CreditCard className="w-4 h-4 text-amber-600" />
                      </button>

                      <ActionMenu
                        id={`user-action-menu-${item.id}`}
                        items={[
                          {
                            label: 'Générer le badge officiel',
                            icon: <CreditCard className="w-4 h-4 text-amber-600" />,
                            onClick: () => setBadgeUser(item),
                          },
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
          totalItems={filteredUsers.length}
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
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'}`}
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
                      {userToEdit ? 'Mise à jour des identifiants et affectation' : 'Création d’un nouvel accès système'}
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
                  <label className="block font-serif font-bold text-stone-800 mb-1">Email</label>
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

                {/* Matricule de l'agent */}
                <div>
                  <label className="block font-serif font-bold text-stone-800 mb-1 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#1F4E79] shrink-0" />
                    <span>Matricule</span>
                  </label>
                  <input
                    type="text"
                    value={formData.matricule || ''}
                    onChange={e => setFormData({ ...formData, matricule: e.target.value })}
                    placeholder="ENQ-2026-001"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs font-mono bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif font-bold text-stone-800 mb-1">Rôle</label>
                    <select
                      value={formData.role || 'ENQUETEUR'}
                      onChange={e => {
                        const newRole = e.target.value as UserRole;
                        const newMatricule = (!formData.matricule || formData.matricule.startsWith('ENQ-') || formData.matricule.startsWith('ADM-'))
                          ? generateNextMatricule(newRole)
                          : formData.matricule;
                        setFormData({
                          ...formData,
                          role: newRole,
                          matricule: newMatricule,
                          region: newRole === 'ENQUETEUR' ? (formData.region || '') : 'National',
                        });
                      }}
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

                {/* Région d'intervention terrain pour l'Enquêteur */}
                {formData.role === 'ENQUETEUR' && (
                  <div>
                    <label className="block font-serif font-bold text-stone-800 mb-1 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#1F4E79] shrink-0" />
                      <span>Région d'intervention terrain</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        list="madagascar-regions-list"
                        value={formData.region || ''}
                        onChange={e => setFormData({ ...formData, region: e.target.value })}
                        placeholder="Soraty na fidio ny faritra (oh: Analamanga, Vakinankaratra, na tanàna vaovao)..."
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs bg-stone-50/60 focus:bg-white focus:outline-hidden focus:border-[#1F4E79] focus:ring-1 focus:ring-[#1F4E79] transition-all"
                      />
                      <datalist id="madagascar-regions-list">
                        {MADAGASCAR_REGIONS.map((reg) => (
                          <option key={reg} value={reg} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                )}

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
            className={`fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs transition-all duration-300 ${
              sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
            }`}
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

            {/* Panneau latéral coulissant s'ouvrant depuis la droite */}
            <div className="fixed inset-y-0 right-0 z-50 max-w-full flex pl-4 sm:pl-8 pointer-events-none">
              <motion.div
                key="user-drawer-panel"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between overflow-hidden pointer-events-auto border-l border-stone-200 h-full"
              >
                {/* En-tête officiel du panneau */}
                <div className="px-4 py-3 border-b border-stone-200/80 flex items-center justify-between bg-stone-50/90 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#EAF2F8] text-[#1F4E79] flex items-center justify-center font-bold">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#1F4E79] font-bold block">
                        Fiche Officielle
                      </span>
                      <h2 className="text-xs font-serif font-bold text-stone-900 leading-tight">
                        Détails & Activité de l'Enquêteur
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedUserForDetail(null)}
                    className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
                    title="Fermer (Échap)"
                    aria-label="Fermer les détails"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Corps défilant compact */}
                <div className="px-4 py-3.5 overflow-y-auto flex-1 space-y-3 bg-[#FBFBFC]">
                  {/* Hero Card Profil */}
                  <div className="bg-white rounded-xl p-3.5 border border-stone-200/80 shadow-2xs">
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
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
                        className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shrink-0 bg-stone-100 border border-stone-200 shadow-2xs relative group/avatar ${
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
                          <img
                            src={selectedUserForDetail.photo || selectedUserForDetail.photo_url || ''}
                            alt={`${selectedUserForDetail.nom} ${selectedUserForDetail.prenom}`}
                            className="w-full h-full object-cover"
                          />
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
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                              selectedUserForDetail.role === 'ADMIN'
                                ? 'bg-[#EAF2F8] text-[#1F4E79]'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {selectedUserForDetail.role === 'ADMIN' ? 'Admin' : 'Enquêteur'}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-400">
                            {selectedUserForDetail.matricule || `ENQ-2026-${String(selectedUserForDetail.id_user || selectedUserForDetail.id || 1).padStart(3, '0')}`}
                          </span>
                        </div>

                        <h3 className="text-sm font-serif font-bold text-stone-900 leading-tight mt-0.5 truncate">
                          {selectedUserForDetail.nom} {selectedUserForDetail.prenom}
                        </h3>
                      </div>
                    </div>

                    {/* KPI Quick Stats - Compact */}
                    <div className="grid grid-cols-3 gap-1.5 mt-3 pt-2.5 border-t border-stone-100 text-center">
                      <div className="p-1.5 rounded-lg bg-stone-50 border border-stone-100">
                        <span className="block text-[9px] font-mono uppercase text-stone-400 font-bold">
                          Enquêtes
                        </span>
                        <span className="text-sm font-bold font-mono text-[#1F4E79]">
                          {userSurveys.length}
                        </span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-stone-50 border border-stone-100">
                        <span className="block text-[9px] font-mono uppercase text-stone-400 font-bold">
                          Synchro
                        </span>
                        <span className="text-sm font-bold font-mono text-emerald-700">
                          {userStats?.syncCount || 0}
                        </span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-stone-50 border border-stone-100">
                        <span className="block text-[9px] font-mono uppercase text-stone-400 font-bold">
                          Régions
                        </span>
                        <span className="text-sm font-bold font-mono text-stone-800">
                          {userStats?.regions?.length || (userSurveys.length > 0 ? 1 : 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 1: Informations de Contact & Sécurité */}
                  <div className="bg-white rounded-xl p-3.5 border border-stone-200/80 shadow-2xs space-y-2.5">
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold px-0.5">
                      Coordonnées & Intervention
                    </span>

                    <div className="rounded-lg border border-stone-200/80 divide-y divide-stone-100 overflow-hidden bg-stone-50/20">
                      {/* Région d'affectation terrain */}
                      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-blue-50/40">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[9px] font-mono text-blue-700 uppercase font-bold">
                              Région
                            </span>
                            <span className="text-xs font-serif font-bold text-stone-900 truncate block">
                              {selectedUserForDetail.role === 'ADMIN' ? 'National / Siège' : (selectedUserForDetail.region || 'Tsy voalaza')}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Email */}
                      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white">
                        <div className="flex items-center gap-2 min-w-0">
                          <Mail className="w-3.5 h-3.5 text-[#1F4E79] shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[9px] font-mono text-stone-400 uppercase font-semibold">
                              Email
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
                          className="p-1 text-stone-400 hover:text-[#1F4E79] rounded transition-colors cursor-pointer shrink-0"
                        >
                          {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* Téléphone */}
                      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white">
                        <div className="flex items-center gap-2 min-w-0">
                          <Smartphone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[9px] font-mono text-stone-400 uppercase font-semibold">
                              Téléphone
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
                            className="p-1 text-stone-400 hover:text-emerald-700 rounded transition-colors cursor-pointer shrink-0"
                          >
                            {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>

                      {/* Mot de passe */}
                      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-white">
                        <div className="flex items-center gap-2 min-w-0">
                          <Key className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[9px] font-mono text-stone-400 uppercase font-semibold">
                              Mot de passe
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
                            className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors cursor-pointer"
                          >
                            {showDetailPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          {selectedUserForDetail.mot_de_passe && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(selectedUserForDetail.mot_de_passe || '', 'password')}
                              className="p-1 text-stone-400 hover:text-amber-700 rounded transition-colors cursor-pointer"
                            >
                              {copiedField === 'password' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer d'actions professionnelles compact */}
                <div className="px-4 py-2.5 border-t border-stone-200/80 flex items-center justify-between gap-2 bg-white shrink-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const u = selectedUserForDetail;
                        setSelectedUserForDetail(null);
                        openEditModal(u);
                      }}
                      className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-serif font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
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
                      className="px-3 py-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/80 rounded-lg text-xs font-serif font-medium transition-colors cursor-pointer"
                    >
                      {selectedUserForDetail.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUserForDetail(null)}
                    className="px-3.5 py-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/80 rounded-lg text-xs font-serif font-semibold transition-colors cursor-pointer"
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
          <div className={`fixed inset-0 z-100 flex items-center justify-center overflow-hidden p-4 sm:p-6 transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'}`}>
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

      {/* Official ID Badge Modal */}
      {badgeUser && (
        <UserBadgeModal
          user={badgeUser}
          usersList={users}
          isOpen={Boolean(badgeUser)}
          onClose={() => setBadgeUser(null)}
          onSelectUser={(u) => setBadgeUser(u)}
        />
      )}
    </div>
  );
};
