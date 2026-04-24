import React, { useState } from 'react';
import { Settings, Save, MapPin, Phone, School, Layers, Clock, Plus, Trash2, Wallet, Users, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ConfigurationModule({ store }: { store: any }) {
  const { data, updateSchoolInfo, updateClassSetting } = store;
  const [formData, setFormData] = useState({
    schoolName: data.schoolName,
    schoolAddress: data.schoolAddress,
    schoolPhone: data.schoolPhone,
    classList: data.classList || [],
    classSettings: data.classSettings || [],
    terms: data.terms || []
  });

  const { clearAllData, deleteClass } = store;
  const [newClass, setNewClass] = useState('');
  const [newClassCycle, setNewClassCycle] = useState<'Premier Cycle' | 'Second Cycle' | 'Primaire' | 'Autre'>('Premier Cycle');
  const [newTerm, setNewTerm] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'classes' | 'terms' | 'fees' | 'reset'>('info');
  const [showSavedMsg, setShowSavedMsg] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ 
    isOpen: boolean, 
    type: 'total' | 'users' | 'deleteClass',
    target?: string
  }>({ isOpen: false, type: 'total' });

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolInfo({
      schoolName: formData.schoolName,
      schoolAddress: formData.schoolAddress,
      schoolPhone: formData.schoolPhone
    });
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 3000);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClass.trim()) return;
    if (formData.classList.includes(newClass.trim())) {
      alert('Cette classe existe déjà');
      return;
    }
    const updatedClasses = [...formData.classList, newClass.trim()];
    const updatedSettings = [...(formData.classSettings || []), { className: newClass.trim(), tuitionFee: 0, registrationFee: 0, cycle: newClassCycle }];
    
    setFormData({ ...formData, classList: updatedClasses, classSettings: updatedSettings });
    updateSchoolInfo({ classList: updatedClasses, classSettings: updatedSettings });
    setNewClass('');
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
  };

  const handleRemoveClass = (className: string) => {
    const studentsInClass = data.students.filter((s: any) => s.grade === className);
    if (studentsInClass.length > 0) {
      alert(`Impossible de supprimer la classe "${className}" car elle contient ${studentsInClass.length} élève(s). Veuillez d'abord changer la classe de ces élèves.`);
      return;
    }

    setConfirmModal({
      isOpen: true,
      type: 'deleteClass',
      target: className
    });
  };

  const handleUpdateFee = (className: string, field: 'tuitionFee' | 'registrationFee', value: number) => {
    const updated = formData.classSettings.map((s: any) => 
      s.className === className ? { ...s, [field]: value } : s
    );
    setFormData({ ...formData, classSettings: updated });
    updateSchoolInfo({ classSettings: updated });
  };

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    const updated = [...formData.terms, newTerm.trim()];
    setFormData({ ...formData, terms: updated });
    updateSchoolInfo({ terms: updated });
    setNewTerm('');
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
  };

  const handleRemoveTerm = (term: string) => {
    if (window.confirm(`Supprimer la période "${term}" ?`)) {
      const updated = formData.terms.filter(t => t !== term);
      setFormData({ ...formData, terms: updated });
      updateSchoolInfo({ terms: updated });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation latérale */}
        <div className="md:w-64 space-y-2">
          <button 
            onClick={() => setActiveSubTab('info')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'info' ? 'bg-[#1A1C1E] text-white shadow-xl translate-x-1' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
          >
            <School size={20} /> Infos École
          </button>
          <button 
            onClick={() => setActiveSubTab('classes')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'classes' ? 'bg-[#1A1C1E] text-white shadow-xl translate-x-1' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
          >
            <Layers size={20} /> Classes
          </button>
          <button 
            onClick={() => setActiveSubTab('terms')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'terms' ? 'bg-[#1A1C1E] text-white shadow-xl translate-x-1' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
          >
            <Clock size={20} /> Périodes
          </button>
          <button 
            onClick={() => setActiveSubTab('fees')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'fees' ? 'bg-[#1A1C1E] text-white shadow-xl translate-x-1' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
          >
            <Wallet size={20} /> Scolarité
          </button>
          <button 
            onClick={() => setActiveSubTab('reset')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeSubTab === 'reset' ? 'bg-red-50 text-red-600 shadow-sm translate-x-1' : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 shadow-sm'}`}
          >
            <Trash2 size={20} /> Nettoyage Global
          </button>
        </div>

        {/* Panneau de contenu */}
        <div className="flex-1">
          <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10 font-sans text-black min-h-[500px]">
            {activeSubTab === 'info' && (
              <div className="space-y-8">
                <header>
                  <h3 className="text-2xl font-black mb-2">Identité de l'École</h3>
                  <p className="text-gray-400 text-sm">Configurez les informations qui apparaîtront sur les bulletins et reçus.</p>
                </header>

                <form onSubmit={handleSaveInfo} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                        <School size={12} /> Nom de l'établissement
                      </label>
                      <input 
                        type="text" 
                        value={formData.schoolName}
                        onChange={e => setFormData({...formData, schoolName: e.target.value})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                        <Phone size={12} /> Téléphone
                      </label>
                      <input 
                        type="text" 
                        value={formData.schoolPhone}
                        onChange={e => setFormData({...formData, schoolPhone: e.target.value})}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                      <MapPin size={12} /> Adresse complète
                    </label>
                    <input 
                      type="text" 
                      value={formData.schoolAddress}
                      onChange={e => setFormData({...formData, schoolAddress: e.target.value})}
                      className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="submit" className="flex items-center justify-center gap-2 px-8 py-4 bg-[#2D5BFF] text-white rounded-2xl font-black shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-[0.98] transition-all">
                      <Save size={20} /> Enregistrer l'identité
                    </button>
                    {showSavedMsg && (
                      <span className="text-green-500 font-bold animate-in fade-in slide-in-from-left-2 transition-all">
                        ✓ Enregistré avec succès
                      </span>
                    )}
                  </div>
                </form>
              </div>
            )}

            {activeSubTab === 'classes' && (
              <div className="space-y-8 text-black">
                <header>
                  <h3 className="text-2xl font-black mb-2">Structure des Classes</h3>
                  <p className="text-gray-400 text-sm">Définissez les niveaux disponibles dans votre établissement.</p>
                </header>

                <form onSubmit={handleAddClass} className="bg-gray-50 border border-gray-100 p-8 rounded-[32px] space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Nom de la classe</label>
                       <input 
                         type="text" 
                         placeholder="Ex: 6ème B, CM2..."
                         value={newClass}
                         onChange={e => setNewClass(e.target.value)}
                         className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold text-black shadow-sm"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Type de Cycle</label>
                       <select 
                         value={newClassCycle}
                         onChange={e => setNewClassCycle(e.target.value as any)}
                         className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold text-black shadow-sm"
                       >
                         <option value="Premier Cycle">Premier Cycle (Collège)</option>
                         <option value="Second Cycle">Second Cycle (Lycée)</option>
                         <option value="Primaire">Primaire</option>
                         <option value="Autre">Autre</option>
                       </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 bg-[#1A1C1E] text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all">
                    <Plus size={20} /> Ajouter à la structure
                  </button>
                  {showSavedMsg && activeSubTab === 'classes' && (
                    <div className="flex items-center justify-center gap-2 text-green-500 font-bold animate-in fade-in slide-in-from-bottom-2">
                      ✓ Classe ajoutée avec succès
                    </div>
                  )}
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {formData.classList.map((c, idx) => {
                    const setting = formData.classSettings?.find((s: any) => s.className === c);
                    return (
                      <div key={idx} className="group relative p-8 bg-white border border-gray-100 rounded-[32px] hover:shadow-2xl hover:-translate-y-1 transition-all cursor-default">
                        <div className="flex flex-col gap-1">
                          <span className="font-black text-slate-800 text-2xl uppercase">{c}</span>
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 self-start px-3 py-1 rounded-full uppercase">
                            {setting?.cycle || 'Non spécifié'}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleRemoveClass(c)}
                          className="absolute top-4 right-4 w-10 h-10 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center transition-all hover:bg-red-100 shadow-sm"
                          title="Supprimer la classe"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeSubTab === 'terms' && (
              <div className="space-y-8 text-black">
                <header>
                  <h3 className="text-2xl font-black mb-2">Calendrier Scolaire</h3>
                  <p className="text-gray-400 text-sm">Définissez les périodes d'évaluation (Semestres, Trimestres).</p>
                </header>

                <form onSubmit={handleAddTerm} className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="Ex: 3ème TRIMESTRE..."
                    value={newTerm}
                    onChange={e => setNewTerm(e.target.value)}
                    className="flex-1 p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 font-bold"
                  />
                  <button type="submit" className="px-8 bg-[#1A1C1E] text-white rounded-2xl font-black flex items-center gap-2">
                    <Plus size={20} /> Ajouter
                  </button>
                </form>

                <div className="space-y-4">
                  {formData.terms.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between p-6 bg-gray-50 border border-gray-100 rounded-3xl group hover:bg-white hover:shadow-lg transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white shadow-sm rounded-xl flex items-center justify-center text-blue-600 font-black">
                          {idx + 1}
                        </div>
                        <span className="font-bold text-lg uppercase">{t}</span>
                      </div>
                      <button 
                        onClick={() => handleRemoveTerm(t)}
                        className="p-3 bg-white border border-red-100 text-red-500 rounded-2xl shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSubTab === 'fees' && (
              <div className="space-y-8 text-black">
                <header>
                  <h3 className="text-2xl font-black mb-2">Grille Tarifaire</h3>
                  <p className="text-gray-400 text-sm">Définissez les frais d'inscription et de scolarité pour chaque classe.</p>
                </header>

                <div className="bg-gray-50 rounded-[32px] border border-gray-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-100/50">
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Classe</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Inscription (FCFA)</th>
                        <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Scolarité (FCFA)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {formData.classList.map((c: string) => {
                        const setting = formData.classSettings.find((s: any) => s.className === c) || { registrationFee: 0, tuitionFee: 0 };
                        return (
                          <tr key={c} className="hover:bg-white transition-colors">
                            <td className="px-6 py-4">
                              <span className="font-black text-slate-800 uppercase">{c}</span>
                            </td>
                            <td className="px-6 py-4">
                              <input 
                                type="number"
                                value={setting.registrationFee}
                                onChange={e => handleUpdateFee(c, 'registrationFee', Number(e.target.value))}
                                className="w-full bg-transparent border-none focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2 font-mono font-bold text-blue-600"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input 
                                type="number"
                                value={setting.tuitionFee}
                                onChange={e => handleUpdateFee(c, 'tuitionFee', Number(e.target.value))}
                                className="w-full bg-transparent border-none focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2 font-mono font-bold text-emerald-600"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-4">
                  <div className="flex items-center gap-2 text-blue-500 bg-blue-50 px-6 py-3 rounded-2xl font-bold">
                    <Save size={18} /> Les tarifs sont enregistrés automatiquement
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'reset' && (
              <div className="space-y-8 animate-in zoom-in-95 duration-300">
                <header>
                  <h3 className="text-2xl font-black text-red-600 mb-2">Zone de Danger</h3>
                  <p className="text-gray-400 text-sm">Actions irréversibles de maintenance du système.</p>
                </header>

                <div className="bg-red-50 border border-red-100 p-8 rounded-[32px] space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-red-500 shadow-sm shrink-0">
                      <Trash2 size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-red-900 text-lg">Réinitialisation Totale</h4>
                      <p className="text-red-700/70 text-sm mt-1 leading-relaxed">
                        Cette opération supprimera **TOUTE** la base de données locale : 
                        élèves, professeurs, notes, historique financier et configurations. 
                        Seuls les comptes par défaut seront recréés au redémarrage.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setConfirmModal({ isOpen: true, type: 'total' })}
                    className="w-full py-4 bg-red-600 text-white rounded-2xl font-black shadow-xl shadow-red-200 hover:bg-red-700 transition-all uppercase tracking-widest text-sm"
                  >
                    Vider toutes les données
                  </button>
                </div>

                <div className="bg-orange-50 border border-orange-100 p-8 rounded-[32px] space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-orange-500 shadow-sm shrink-0">
                      <Users size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-orange-900 text-lg">Nettoyer uniquement les comptes</h4>
                      <p className="text-orange-700/70 text-sm mt-1 leading-relaxed">
                        Supprime tous les comptes utilisateurs (Comptables, Secrétaires, Censeurs) mais **CONSERVE** 
                        les données de l'école (élèves, notes, finances) ainsi que les accès DG et Proviseur.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setConfirmModal({ isOpen: true, type: 'users' })}
                    className="w-full py-4 bg-orange-600 text-white rounded-2xl font-black shadow-xl shadow-orange-200 hover:bg-orange-700 transition-all uppercase tracking-widest text-sm"
                  >
                    Réinitialiser les utilisateurs
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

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
                <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-inner ${confirmModal.type === 'total' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                  {confirmModal.type === 'total' ? <AlertTriangle size={40} /> : <Users size={40} />}
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-slate-900 leading-tight">Confirmation requise</h3>
                  <p className="text-slate-500 font-medium px-4">
                    {confirmModal.type === 'total' 
                      ? "CETTE ACTION EST DÉFINITIVE. Toutes les données de l'école seront effacées."
                      : confirmModal.type === 'users'
                      ? "Voulez-vous réinitialiser tous les comptes administratifs ? Les données académiques resteront intactes."
                      : `Voulez-vous vraiment supprimer la classe "${confirmModal.target}" ? Toutes les matières liées seront aussi supprimées.`}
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
                    onClick={() => {
                      if (confirmModal.type === 'total') {
                        store.clearAllData();
                      } else if (confirmModal.type === 'users') {
                        store.resetUsers();
                      } else if (confirmModal.type === 'deleteClass' && confirmModal.target) {
                        deleteClass(confirmModal.target);
                        setFormData({
                          ...formData,
                          classList: formData.classList.filter(c => c !== confirmModal.target),
                          classSettings: formData.classSettings.filter((s: any) => s.className !== confirmModal.target)
                        });
                      }
                      setConfirmModal({ ...confirmModal, isOpen: false });
                    }}
                    className={`py-4 text-white rounded-2xl font-black shadow-xl transition-all uppercase tracking-widest text-[10px] ${confirmModal.type === 'total' ? 'bg-red-600 shadow-red-200 hover:bg-red-700' : confirmModal.type === 'users' ? 'bg-orange-600 shadow-orange-200 hover:bg-orange-700' : 'bg-red-600 shadow-red-200 hover:bg-red-700'}`}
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
