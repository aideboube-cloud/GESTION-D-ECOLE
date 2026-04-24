import React, { useState } from 'react';
import { Plus, X, Edit2, Trash2, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function TeacherModule({ store }: { store: any }) {
  const { data, addTeacher, updateTeacher, deleteTeacher, deleteAllTeachers } = store;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'byClass'>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [showConfirmAll, setShowConfirmAll] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    specialty: '',
    email: '',
    photoUrl: ''
  });

  const handleEdit = (teacher: any) => {
    setEditingId(teacher.id);
    setFormData({
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      specialty: teacher.specialty,
      email: teacher.email,
      photoUrl: teacher.photoUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce professeur ?')) {
      deleteTeacher(id);
    }
  };

  const handleDeleteAll = () => {
    deleteAllTeachers();
    setShowConfirmAll(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateTeacher(editingId, formData);
    } else {
      addTeacher(formData);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ firstName: '', lastName: '', specialty: '', email: '', photoUrl: '' });
  };

  const teachersByGrade = data.courses.reduce((acc: any, course: any) => {
    const grade = course.grade;
    if (!acc[grade]) acc[grade] = [];
    const teacher = data.teachers.find((t: any) => t.id === course.teacherId);
    if (teacher && !acc[grade].some((item: any) => item.teacherId === teacher.id && item.subject === course.name)) {
      acc[grade].push({ 
        teacher,
        subject: course.name,
        subjectArabic: course.nameArabic,
        coefficient: course.coefficient
      });
    }
    return acc;
  }, {});

  const grades = Object.keys(teachersByGrade).sort();

  return (
    <div className="space-y-6">
      {showConfirmAll && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-gray-900 mb-4">⚠️ Action Irréversible</h3>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Vous êtes sur le point de supprimer <span className="font-bold text-red-600">TOUS</span> les professeurs de l'établissement. 
              Les cours existants seront conservés mais n'auront plus de professeur assigné. 
              Cette opération ne peut pas être annulée.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowConfirmAll(false)}
                className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={handleDeleteAll}
                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:bg-red-700 transition-colors"
              >
                Tout supprimer
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => setViewMode('all')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'all' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
          >
            Liste Générale
          </button>
          <button 
            onClick={() => {
              setViewMode('byClass');
              if (!selectedGrade && grades.length > 0) setSelectedGrade(grades[0]);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'byClass' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
          >
            Par Matière & Classe
          </button>
        </div>

        <div className="flex gap-2">
          {viewMode === 'all' && data.teachers.length > 0 && (
            <button 
              onClick={() => setShowConfirmAll(true)}
              className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
            >
              Tout supprimer
            </button>
          )}
          <button 
            onClick={() => { setEditingId(null); setFormData({ firstName: '', lastName: '', specialty: '', email: '', photoUrl: '' }); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-emerald-100"
          >
            <Plus size={18} /> Nouveau Professeur
          </button>
        </div>
      </div>

      {viewMode === 'byClass' && (
        <div className="flex items-center gap-4">
          <select 
            value={selectedGrade}
            onChange={e => setSelectedGrade(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-emerald-700 outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm"
          >
            <option value="">Sélectionner une classe</option>
            {grades.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
            ))}
          </select>
          {selectedGrade && (
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
              {teachersByGrade[selectedGrade]?.length || 0} Intervenants
            </span>
          )}
        </div>
      )}

      {viewMode === 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 text-black font-sans">
          {data.teachers.map((teacher: any) => (
            <div key={teacher.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full -mr-12 -mt-12 opacity-50 group-hover:scale-150 transition-transform duration-500" />
              <div className="flex items-start justify-between mb-4 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-2xl group-hover:bg-[#059669] group-hover:text-white transition-colors duration-300 overflow-hidden">
                  {teacher.photoUrl ? (
                    <img src={teacher.photoUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <>{teacher.firstName[0]}{teacher.lastName[0]}</>
                  )}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(teacher)}
                    className="p-2 hover:bg-emerald-50 rounded-lg text-gray-300 hover:text-emerald-600 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(teacher.id)}
                    className="p-2 hover:bg-red-50 rounded-lg text-gray-300 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            <h4 className="font-bold text-lg mb-1 relative z-10">{teacher.firstName} {teacher.lastName}</h4>
            <div className="flex items-center gap-2 mb-3 relative z-10">
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded uppercase tracking-wider">
                {teacher.specialty}
              </span>
            </div>
            
            <div className="space-y-2 relative z-10">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <BookOpen size={10} /> Classes Assignées
              </p>
              <div className="flex flex-wrap gap-1">
                {data.courses
                  .filter((c: any) => c.teacherId === teacher.id)
                  .map((c: any, i: number, arr: any[]) => (
                    <span key={i} className="px-2 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-bold text-slate-600">
                      {c.grade}
                    </span>
                  ))}
                {data.courses.filter((c: any) => c.teacherId === teacher.id).length === 0 && (
                  <span className="text-[10px] text-gray-300 italic">Aucune classe assignée</span>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-between relative z-10">
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold tracking-tight">{teacher.email}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden font-sans text-black">
          <div className="grid grid-cols-5 px-6 py-4 bg-gray-50/50 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest col-span-2">Professeur</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Matière</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">المادة</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Coefficient</span>
          </div>
          <div className="divide-y divide-gray-50">
            {selectedGrade && teachersByGrade[selectedGrade]?.map((item: any, idx: number) => (
              <React.Fragment key={idx}>
                <div 
                  onClick={() => setSelectedTeacherId(selectedTeacherId === item.teacher.id ? null : item.teacher.id)}
                  className={`grid grid-cols-5 items-center px-6 py-4 cursor-pointer transition-all group ${
                    selectedTeacherId === item.teacher.id 
                      ? 'bg-emerald-50 border-l-4 border-emerald-500' 
                      : 'hover:bg-emerald-50/20 border-l-4 border-transparent'
                  }`}
                >
                  <div className="col-span-2 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold text-sm border border-emerald-100">
                      {item.teacher.firstName[0]}{item.teacher.lastName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{item.teacher.firstName} {item.teacher.lastName}</p>
                      <p className="text-[10px] text-gray-400 uppercase font-medium">{item.teacher.specialty}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-700">{item.subject}</span>
                  <span className="text-sm font-arabic text-emerald-700 text-lg">{item.subjectArabic || '-'}</span>
                  <div className="text-right">
                    <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-black text-gray-700">{item.coefficient}</span>
                  </div>
                </div>
                
                {selectedTeacherId === item.teacher.id && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="col-span-5 bg-gray-50/30 px-12 py-4 border-b border-gray-100"
                  >
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-3">Toutes les classes de ce professeur</p>
                    <div className="flex flex-wrap gap-2">
                       {data.courses
                        .filter((c: any) => c.teacherId === item.teacher.id)
                        .map((c: any, i: number) => (
                          <div key={i} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-3 shadow-sm min-w-[150px]">
                            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-black text-xs">
                              {c.grade}
                            </div>
                            <div>
                               <p className="text-[10px] font-bold text-slate-900 leading-none">{c.name}</p>
                               <p className="text-[9px] text-slate-400 mt-1 uppercase">Coef: {c.coefficient}</p>
                            </div>
                          </div>
                        ))
                       }
                    </div>
                  </motion.div>
                )}
              </React.Fragment>
            ))}
            {(!selectedGrade || (selectedGrade && teachersByGrade[selectedGrade]?.length === 0)) && (
                <div className="p-12 text-center">
                    <p className="text-gray-400 font-medium italic">Aucun professeur assigné à cette classe pour le moment.</p>
                </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Addition */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white rounded-3xl p-8 w-full max-w-md relative z-10 shadow-2xl">
              <div className="flex justify-between items-center mb-6 text-black">
                <h3 className="text-xl font-bold">{editingId ? 'Modifier le professeur' : 'Ajouter un Professeur'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4 text-black">
                <div className="flex flex-col items-center mb-6">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-gray-50 border-2 border-dashed border-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                      {formData.photoUrl ? (
                         <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                         <Plus className="text-gray-300" size={32} />
                      )}
                    </div>
                    <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors rounded-full">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handlePhotoUpload}
                      />
                    </label>
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest">Photo d'identité</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Prénom</label>
                    <input required type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Nom</label>
                    <input required type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Spécialité / Matière</label>
                  <input required type="text" placeholder="Mathématiques, Français..." value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email Professionnel</label>
                  <input required type="email" placeholder="prof@ecole.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <button type="submit" className="w-full py-4 bg-[#059669] text-white rounded-xl font-bold mt-4 shadow-lg shadow-emerald-100 hover:opacity-90 transition-opacity">
                  {editingId ? 'Enregistrer les modifications' : 'Enregistrer le professeur'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
