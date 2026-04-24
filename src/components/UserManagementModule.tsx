import React, { useState } from 'react';
import { Plus, X, Search, Shield, UserCircle, Mail, Trash2, Edit2, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppUser } from '../types';

export function UserManagementModule({ store }: { store: any }) {
  const { data, addUser, updateUser, deleteUser, activateAllUsers, resetUsers, currentUser } = store;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean, type: 'delete' | 'reset', targetId?: string, isSelf?: boolean }>({
    isOpen: false,
    type: 'delete',
  });

  const [formData, setFormData] = useState<Omit<AppUser, 'id'>>({
    username: '',
    password: '',
    fullName: '',
    role: 'secretary',
    email: '',
    status: 'active'
  });

  const hasInactiveUsers = (data.users || []).some((u: AppUser) => u.status === 'inactive');
  const canReset = (data.users || []).length > 2; // More than DG and Proviseur

  const filteredUsers = (data.users || []).filter((u: AppUser) => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (user: AppUser) => {
    setEditingId(user.id);
    setFormData({
      username: user.username,
      password: user.password || '',
      fullName: user.fullName,
      role: user.role,
      email: user.email,
      status: user.status
    });
    setIsModalOpen(true);
  };

  const openDeleteConfirm = (id: string) => {
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      targetId: id,
      isSelf: id === currentUser?.id
    });
  };

  const openResetConfirm = () => {
    setConfirmModal({
      isOpen: true,
      type: 'reset'
    });
  };

  const executeConfirmedAction = () => {
    if (confirmModal.type === 'delete' && confirmModal.targetId) {
      deleteUser(confirmModal.targetId);
    } else if (confirmModal.type === 'reset') {
      resetUsers();
    }
    setConfirmModal({ isOpen: false, type: 'delete' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateUser(editingId, formData);
    } else {
      addUser(formData);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ username: '', password: '', fullName: '', role: 'secretary', email: '', status: 'active' });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Directeur Général</span>;
      case 'proviseur': return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Proviseur</span>;
      case 'censeur': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Censeur</span>;
      case 'accountant': return <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Comptable</span>;
      case 'surveillant': return <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Surveillant G.</span>;
      default: return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Secrétariat</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un utilisateur..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-xl text-sm w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all shadow-sm text-black"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {canReset && ['admin', 'proviseur'].includes(currentUser?.role) && (
            <button 
              onClick={openResetConfirm}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100 hover:bg-red-100 transition-all font-sans"
            >
              <Trash2 size={16} /> Nettoyer les comptes
            </button>
          )}
          {hasInactiveUsers && (
            <button 
              onClick={() => { if(window.confirm('Activer tous les comptes ?')) activateAllUsers(); }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-100 hover:bg-emerald-100 transition-all"
            >
              <CheckCircle size={16} /> Activer Tout
            </button>
          )}
          <button 
            onClick={() => { setEditingId(null); setFormData({ username: '', password: '', fullName: '', role: 'secretary', email: '', status: 'active' }); setIsModalOpen(true); }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-[#059669] text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 hover:opacity-95 transition-all outline-none"
          >
            <Plus size={18} /> Nouvel Utilisateur
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user: AppUser) => (
          <motion.div 
            layout
            key={user.id}
            className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-6 group relative overflow-hidden"
          >
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-[0.03] transition-transform group-hover:scale-125 ${user.role === 'admin' ? 'bg-red-600' : 'bg-emerald-600'}`} />
            
            <div className="flex items-start justify-between mb-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold transition-colors ${
                user.role === 'admin' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {user.fullName.charAt(0)}
              </div>
              <div className="flex gap-2 relative z-10">
                <button 
                  onClick={() => handleEdit(user)}
                  className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-[#059669] transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    openDeleteConfirm(user.id);
                  }}
                  className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 transition-colors pointer-events-auto"
                  title="Supprimer définitivement"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-1 mb-4">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                {user.fullName}
                {user.status === 'active' ? (
                  <CheckCircle size={14} className="text-emerald-500" />
                ) : (
                  <AlertCircle size={14} className="text-amber-500" />
                )}
              </h4>
              <p className="text-xs text-slate-400 font-medium">@{user.username}</p>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {getRoleBadge(user.role)}
            </div>

            <div className="pt-4 border-t border-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail size={14} />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Shield size={14} />
                <span className="capitalize">{user.role}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-md relative z-10 shadow-2xl text-black"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{editingId ? 'Modifier Profil' : 'Nouvel Utilisateur'}</h3>
                  <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-widest">Gestion des accès système</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Nom complet</label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      required
                      type="text" 
                      placeholder="ex: Ahmed Oumarou"
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Identifiant</label>
                    <input 
                      required
                      type="text" 
                      placeholder="username"
                      value={formData.username}
                      onChange={e => setFormData({...formData, username: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Rôle</label>
                    <select 
                      value={formData.role}
                      onChange={e => setFormData({...formData, role: e.target.value as any})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-bold text-sm appearance-none"
                    >
                      <option value="secretary">Secrétaire</option>
                      <option value="accountant">Comptable</option>
                      <option value="proviseur">Proviseur</option>
                      <option value="censeur">Censeur</option>
                      <option value="surveillant">Surveillant Général</option>
                      <option value="admin">Directeur Général</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      required
                      type="email" 
                      placeholder="email@faycal.edu"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      required
                      type="text" 
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Statut Compte</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, status: 'active'})}
                      className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all border ${formData.status === 'active' ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm' : 'bg-white border-slate-100 text-slate-400'}`}
                    >
                      ACTIF
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, status: 'inactive'})}
                      className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all border ${formData.status === 'inactive' ? 'bg-amber-50 border-amber-200 text-amber-700 shadow-sm' : 'bg-white border-slate-100 text-slate-400'}`}
                    >
                      INACTIF
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-[#059669] text-white rounded-2xl font-bold mt-4 shadow-xl shadow-emerald-500/30 hover:opacity-95 transition-all text-sm uppercase tracking-widest"
                >
                  {editingId ? 'Mettre à jour' : 'Créer l\'utilisateur'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-[2.5rem] p-10 w-full max-w-md relative z-[110] shadow-2xl text-black border border-slate-100"
            >
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center text-red-600 shadow-inner">
                  <Trash2 size={40} />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-slate-900 leading-tight">Confirmation requise</h3>
                  <p className="text-slate-500 font-medium px-4">
                    {confirmModal.type === 'reset' 
                      ? "Voulez-vous vraiment supprimer TOUS les comptes sauf le Directeur Général et le Proviseur ?"
                      : confirmModal.isSelf
                        ? "ATTENTION : Vous allez supprimer VOTRE PROPRE COMPTE. Vous serez immédiatement déconnecté."
                        : "Êtes-vous sûr de vouloir supprimer cet utilisateur définitivement ?"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full pt-4">
                  <button 
                    onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                    className="py-4 bg-slate-100 text-slate-500 rounded-2xl font-black hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={executeConfirmedAction}
                    className="py-4 bg-red-600 text-white rounded-2xl font-black shadow-xl shadow-red-200 hover:bg-red-700 transition-all uppercase tracking-widest text-[10px]"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
