import React, { useState } from 'react';
import { 
  ClipboardList, 
  Clock, 
  UserMinus, 
  LogOut, 
  Calendar, 
  Plus, 
  Search, 
  Filter,
  CheckCircle,
  XCircle,
  Trash2,
  Edit2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { DisciplineRecord } from '../types';

export function DisciplineModule({ store }: { store: any }) {
  const { data, addDisciplineRecord, updateDisciplineRecord, deleteDisciplineRecord } = store;
  const [activeSubTab, setActiveSubTab] = useState<'absence' | 'late' | 'exit' | 'leave' | 'sanction'>('absence');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<string>('all');
  const [selectedTargetType, setSelectedTargetType] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<DisciplineRecord, 'id'>>({
    targetId: '',
    targetType: 'student',
    type: 'absence',
    date: new Date().toISOString().split('T')[0],
    term: data.terms[0] || '1e SEMESTRE',
    duration: '',
    reason: '',
    status: 'recorded'
  });

  const filteredRecords = data.disciplineRecords.filter((r: DisciplineRecord) => {
    const isType = r.type === activeSubTab;
    const isTerm = selectedTerm === 'all' || r.term === selectedTerm;
    const isTarget = selectedTargetType === 'all' || r.targetType === selectedTargetType;

    const target = r.targetType === 'student' 
      ? data.students.find((s: any) => s.id === r.targetId)
      : data.teachers.find((t: any) => t.id === r.targetId);
    
    const name = target ? `${target.firstName} ${target.lastName}`.toLowerCase() : '';
    const matchesSearch = name.includes(searchTerm.toLowerCase());
    
    return isType && isTerm && isTarget && matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateDisciplineRecord(editingId, formData);
    } else {
      addDisciplineRecord({ ...formData, type: activeSubTab });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({
      targetId: '',
      targetType: 'student',
      type: activeSubTab,
      date: new Date().toISOString().split('T')[0],
      term: data.terms[0] || '1e SEMESTRE',
      duration: '',
      reason: '',
      status: activeSubTab === 'leave' ? 'pending' : 'recorded'
    });
  };

  const handleEdit = (record: DisciplineRecord) => {
    setEditingId(record.id);
    setFormData({
      targetId: record.targetId,
      targetType: record.targetType,
      type: record.type,
      date: record.date,
      term: record.term,
      duration: record.duration || '',
      reason: record.reason,
      status: record.status
    });
    setIsModalOpen(true);
  };

  const getTargetName = (record: DisciplineRecord) => {
    const target = record.targetType === 'student' 
      ? data.students.find((s: any) => s.id === record.targetId)
      : data.teachers.find((t: any) => t.id === record.targetId);
    return target ? `${target.firstName} ${target.lastName}` : 'Inconnu';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold uppercase tracking-wider">Approuvé</span>;
      case 'rejected': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-lg text-[10px] font-bold uppercase tracking-wider">Refusé</span>;
      case 'pending': return <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-[10px] font-bold uppercase tracking-wider">En attente</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-wider">Enregistré</span>;
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Gestion Discipline</h2>
          <p className="text-slate-500 font-medium mt-1">Suivi des absences, retards et autorisations.</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({
              targetId: '',
              targetType: activeSubTab === 'leave' ? 'teacher' : 'student',
              type: activeSubTab,
              date: new Date().toISOString().split('T')[0],
              term: data.terms[0] || '1e SEMESTRE',
              duration: '',
              reason: '',
              status: activeSubTab === 'leave' ? 'pending' : 'recorded'
            });
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-[#059669] text-white rounded-2xl font-black shadow-xl shadow-emerald-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <Plus size={20} strokeWidth={3} /> Nouveau Dossier
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        {/* Navigation gauche */}
        <div className="space-y-4">
          <button 
            onClick={() => setActiveSubTab('absence')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'absence' ? 'bg-[#059669] text-white shadow-lg translate-x-1' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100 shadow-sm'}`}
          >
            <UserMinus size={20} /> Absences
          </button>
          <button 
            onClick={() => setActiveSubTab('late')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'late' ? 'bg-[#059669] text-white shadow-lg translate-x-1' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100 shadow-sm'}`}
          >
            <Clock size={20} /> Retards
          </button>
          <button 
            onClick={() => setActiveSubTab('exit')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'exit' ? 'bg-[#059669] text-white shadow-lg translate-x-1' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100 shadow-sm'}`}
          >
            <LogOut size={20} /> Sorties
          </button>
          <button 
            onClick={() => setActiveSubTab('leave')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'leave' ? 'bg-[#059669] text-white shadow-lg translate-x-1' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100 shadow-sm'}`}
          >
            <Calendar size={20} /> Congés
          </button>
          <button 
            onClick={() => setActiveSubTab('sanction')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'sanction' ? 'bg-[#059669] text-white shadow-lg translate-x-1' : 'bg-white text-slate-400 hover:bg-slate-50 border border-slate-100 shadow-sm'}`}
          >
            <AlertCircle size={20} /> Sanctions
          </button>
        </div>

        {/* Contenu principal */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-[600px]">
          <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/30">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Rechercher un nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-all outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {showFilters && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex gap-2"
                >
                  <select 
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-[#059669]/20"
                  >
                    <option value="all">Toutes périodes</option>
                    {data.terms.map((t: string) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <select 
                    value={selectedTargetType}
                    onChange={(e) => setSelectedTargetType(e.target.value)}
                    className="p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-[#059669]/20"
                  >
                    <option value="all">Tout le monde</option>
                    <option value="student">Élèves</option>
                    <option value="teacher">Professeurs</option>
                  </select>
                </motion.div>
              )}
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`p-3 rounded-xl transition-all shadow-sm ${showFilters ? 'bg-[#059669] text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-[#059669]'}`}
              >
                <Filter size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Cible</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Détails</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Statut</th>
                  <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map((record: DisciplineRecord) => (
                  <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${record.targetType === 'student' ? 'bg-[#059669]/10 text-[#059669]' : 'bg-purple-100 text-purple-700'}`}>
                          {record.targetType === 'student' ? 'É' : 'P'}
                        </div>
                        <span className="font-bold text-slate-700">{getTargetName(record)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-slate-500 font-medium">{record.date}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-slate-700 font-bold text-sm truncate max-w-[200px]">{record.reason}</span>
                        {record.duration && <span className="text-slate-400 text-xs mt-0.5 font-medium italic">{record.duration}</span>}
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      {getStatusBadge(record.status)}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEdit(record)}
                          className="p-2 hover:bg-[#059669]/10 rounded-lg text-slate-400 hover:text-[#059669] transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => deleteDisciplineRecord(record.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-slate-300">
                        <ClipboardList size={48} strokeWidth={1} />
                        <p className="font-bold text-lg">Aucun enregistrement trouvé</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Ajout/Modif */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-[2.5rem] p-10 w-full max-w-2xl relative z-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <header className="mb-8">
                <h3 className="text-3xl font-black text-slate-900">
                  {editingId ? 'Modifier Dossier' : `Nouvel enregistrement : ${activeSubTab === 'absence' ? 'Absence' : activeSubTab === 'late' ? 'Retard' : activeSubTab === 'exit' ? 'Sortie' : activeSubTab === 'leave' ? 'Congé' : 'Sanction'}`}
                </h3>
                <p className="text-slate-500 font-medium mt-1">Remplissez les détails ci-dessous.</p>
              </header>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Type de Cible</label>
                    <select 
                      value={formData.targetType}
                      onChange={(e) => setFormData({ ...formData, targetType: e.target.value as 'student' | 'teacher', targetId: '' })}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    >
                      <option value="student">Élève</option>
                      <option value="teacher">Professeur</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Sélectionner</label>
                    <select 
                      required
                      value={formData.targetId}
                      onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    >
                      <option value="">Choisir...</option>
                      {formData.targetType === 'student' 
                        ? data.students.map((s: any) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.grade})</option>)
                        : data.teachers.map((t: any) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)
                      }
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Date</label>
                    <input 
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Période (Semestre)</label>
                    <select 
                      required
                      value={formData.term}
                      onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    >
                      {data.terms.map((term: string) => (
                        <option key={term} value={term}>{term}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{activeSubTab === 'sanction' ? 'Désignation' : 'Durée / Période'}</label>
                    <input 
                      type="text"
                      placeholder={activeSubTab === 'sanction' ? 'Ex: Blâme, Avertissement' : 'Ex: 2 heures, Toute la journée'}
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    />
                  </div>

                  {activeSubTab === 'leave' && (
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Statut</label>
                      <select 
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                      >
                        <option value="pending">En attente</option>
                        <option value="approved">Approuvé</option>
                        <option value="rejected">Refusé</option>
                      </select>
                    </div>
                  )}

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{activeSubTab === 'sanction' ? 'Observations / Détails' : 'Motif / Justification'}</label>
                    <textarea 
                      required
                      rows={3}
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      placeholder={activeSubTab === 'sanction' ? 'Expliquez les détails de la sanction...' : 'Entrez le motif détaillé...'}
                      className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-[#059669]/20 font-bold outline-none"
                    />
                  </div>
                </div>

                {formData.targetType === 'student' && ['absence', 'late', 'sanction'].includes(formData.type) && (
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                    <div className="text-amber-500 mt-0.5">
                      <Clock size={18} />
                    </div>
                    <p className="text-xs text-amber-700 font-medium leading-relaxed">
                      <strong>Sanction Automatique :</strong> Cet enregistrement va retirer des points sur la note de 
                      <strong> Conduite</strong> de l'élève pour le semestre sélectionné ({formData.type === 'absence' ? '-1.0 pt' : formData.type === 'late' ? '-0.5 pt' : '-2.0 pts'}).
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="py-5 bg-slate-100 text-slate-500 rounded-2xl font-black hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="py-5 bg-[#059669] text-white rounded-2xl font-black shadow-xl shadow-emerald-200 hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-xs"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
