import React, { useState } from 'react';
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, UserRole } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const UsersView: React.FC = () => {
  const { users, saveUser, toggleUserStatus, deleteUser } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom?.trim() || !formData.prenom?.trim()) {
      setError('Nom et prénom obligatoires');
      return;
    }
    if (!formData.email?.includes('@')) {
      setError('Adresse email invalide');
      return;
    }

    saveUser(formData);
    setIsModalOpen(false);
  };

  const adminsCount = users.filter(u => u.role === 'ADMIN').length;
  const enqueteursCount = users.filter(u => u.role === 'ENQUETEUR').length;
  const activeCount = users.filter(u => u.is_active).length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Gestion des Utilisateurs</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Administration des comptes enquêteurs de terrain et administrateurs du système
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-stone-300" />
          <span>Ajouter un utilisateur</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center shadow-xs shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Enquêteurs terrain</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{enqueteursCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Comptes actifs</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-stone-800 text-stone-100 flex items-center justify-center shadow-xs shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Administrateurs</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{adminsCount}</p>
          </div>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Utilisateur</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Rôle</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Dernière activité</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {users.map(item => (
                <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-md text-white font-mono font-bold text-xs flex items-center justify-center shadow-2xs shrink-0"
                        style={{ backgroundColor: item.avatar_color || '#292524' }}
                      >
                        {item.prenom[0]}
                        {item.nom[0]}
                      </div>
                      <div>
                        <span className="font-serif font-semibold text-stone-900 block text-xs sm:text-sm">
                          {item.nom} {item.prenom}
                        </span>
                        <span className="text-[11px] text-stone-500 font-mono">{item.id}</span>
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
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium border ${
                        item.role === 'ADMIN'
                          ? 'bg-stone-900 text-stone-100 border-stone-800'
                          : 'bg-stone-100 text-stone-800 border-stone-300'
                      }`}
                    >
                      {item.role === 'ADMIN' ? 'Admin' : 'Enquêteur'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    {item.is_active ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-stone-100 text-stone-600 border border-stone-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                        Désactivé
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-stone-500 font-mono">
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
                                  label: item.is_active
                                    ? 'Désactiver le compte'
                                    : 'Activer le compte',
                                  icon: item.is_active ? (
                                    <UserX className="w-4 h-4" />
                                  ) : (
                                    <UserCheck className="w-4 h-4" />
                                  ),
                                  onClick: () => toggleUserStatus(item.id),
                                  variant: item.is_active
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
                          {
                            label: 'Copier l’identifiant',
                            icon: <Copy className="w-4 h-4" />,
                            onClick: () => navigator.clipboard.writeText(item.id),
                          },
                          ...(item.id !== 'usr-001'
                            ? [
                                {
                                  label: 'Supprimer cet utilisateur',
                                  icon: <Trash2 className="w-4 h-4" />,
                                  onClick: () => {
                                    if (
                                      window.confirm(
                                        `Supprimer définitivement l'utilisateur ${item.prenom} ${item.nom} ?`
                                      )
                                    ) {
                                      deleteUser(item.id);
                                    }
                                  },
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg font-medium flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4 text-stone-300" />
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
