import React, { useState } from 'react';
import { Plus, Book, User, Settings2, Trash2 } from 'lucide-react';

export function CourseModule({ store }: { store: any }) {
  const { data, addCourse, deleteCourse, deleteAllCourses } = store;
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', nameArabic: '', teacherId: data.teachers[0]?.id || '', coefficient: 1, selectedGrades: [] as string[] });

  const [showConfirmAll, setShowConfirmAll] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.selectedGrades.length === 0) {
      alert("Veuillez sélectionner au moins une classe.");
      return;
    }

    formData.selectedGrades.forEach(grade => {
      addCourse({
        name: formData.name,
        nameArabic: formData.nameArabic,
        teacherId: formData.teacherId,
        coefficient: formData.coefficient,
        grade: grade
      });
    });

    setIsAdding(false);
    setFormData({ name: '', nameArabic: '', teacherId: data.teachers[0]?.id || '', coefficient: 1, selectedGrades: [] });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la matière "${name}" ? Cette action supprimera également toutes les notes associées.`)) {
      deleteCourse(id);
    }
  };

  const handleDeleteAll = () => {
    deleteAllCourses();
    setShowConfirmAll(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {showConfirmAll && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-gray-900 mb-4">⚠️ Action Irréversible</h3>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Vous êtes sur le point de supprimer <span className="font-bold text-red-600">TOUTES</span> les matières et <span className="font-bold text-red-600">TOUTES</span> les notes des élèves. 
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
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-lg">Programme d'Études</h3>
          <div className="flex gap-2">
            {!isAdding && data.courses.length > 0 && (
              <button 
                onClick={() => setShowConfirmAll(true)}
                className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors"
              >
                Tout supprimer
              </button>
            )}
            {!isAdding && (
              <button 
                onClick={() => setIsAdding(true)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50"
              >
                Ajouter une matière
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.courses.map((course: any) => {
            const teacher = data.teachers.find((t: any) => t.id === course.teacherId);
            return (
              <div key={course.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-500">
                  <Book size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-black">{course.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-emerald-600 mt-1 uppercase tracking-wider font-bold">
                    <User size={12} /> {teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Aucun'}
                    <span className="text-gray-300 mx-1">|</span>
                    <span className="bg-emerald-50 px-2 rounded text-[10px]">{course.grade}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button 
                    onClick={() => handleDelete(course.id, course.name)}
                    className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-all"
                    title="Supprimer la matière"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Coef</span>
                    <p className="text-lg font-bold text-indigo-600 data-value">{course.coefficient}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        {isAdding ? (
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-lg mb-6">Nouveau Cours</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-black">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 tracking-wider">NOM DE LA MATIÈRE (FR)</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="ex: Mathématiques"
                  className="w-full p-3 bg-gray-50 rounded-xl focus:outline-none ring-1 ring-gray-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 tracking-wider">NOM EN ARABE (AR)</label>
                <input 
                  type="text" 
                  value={formData.nameArabic}
                  onChange={e => setFormData({...formData, nameArabic: e.target.value})}
                  placeholder="الرياضيات"
                  dir="rtl"
                  className="w-full p-3 bg-gray-50 rounded-xl focus:outline-none ring-1 ring-gray-100 font-arabic"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 tracking-wider">PROFESSEUR RESPONSABLE</label>
                <select 
                  required
                  value={formData.teacherId}
                  onChange={e => setFormData({...formData, teacherId: e.target.value})}
                  className="w-full p-3 bg-gray-50 rounded-xl focus:outline-none ring-1 ring-gray-100 font-bold text-sm"
                >
                  <option value="">Sélectionner un professeur</option>
                  {data.teachers.map((t: any) => (
                    <option key={t.id} value={t.id}>
                      {t.firstName} {t.lastName} [{t.specialty}]
                    </option>
                  ))}
                </select>
                {formData.name && (
                  <p className="text-[10px] text-[#059669] font-medium italic mt-1 italic">
                    Astuce: Choisissez un professeur dont la spécialité correspond à "{formData.name}"
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 tracking-wider">COEFFICIENT</label>
                <input 
                  required
                  type="number" 
                  min="1"
                  max="10"
                  value={formData.coefficient}
                  onChange={e => setFormData({...formData, coefficient: Number(e.target.value)})}
                  className="w-full p-3 bg-gray-50 rounded-xl focus:outline-none ring-1 ring-gray-100"
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 tracking-wider">CLASSES CONCERNÉES (Cocher)</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-4 bg-gray-50 rounded-2xl ring-1 ring-gray-100">
                  {data.classList?.map((c: string) => (
                    <label key={c} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center">
                        <input 
                          type="checkbox"
                          checked={formData.selectedGrades.includes(c)}
                          onChange={(e) => {
                            const newGrades = e.target.checked 
                              ? [...formData.selectedGrades, c]
                              : formData.selectedGrades.filter(g => g !== c);
                            setFormData({...formData, selectedGrades: newGrades});
                          }}
                          className="w-5 h-5 rounded-lg border-2 border-gray-200 text-[#2D5BFF] focus:ring-[#2D5BFF] transition-all cursor-pointer appearance-none checked:bg-[#2D5BFF] checked:border-[#2D5BFF]"
                        />
                        {formData.selectedGrades.includes(c) && (
                          <svg className="absolute w-3 h-3 text-white left-1 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm font-bold text-gray-700 group-hover:text-[#2D5BFF] transition-colors">{c}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4">
                <button type="button" onClick={() => setIsAdding(false)} className="py-3 bg-gray-50 text-gray-500 rounded-xl font-bold text-sm">Annuler</button>
                <button type="submit" className="py-3 bg-[#2D5BFF] text-white rounded-xl font-bold text-sm">Enregistrer</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-indigo-50 p-8 rounded-3xl border border-indigo-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-indigo-500 mb-4 shadow-sm">
                <Settings2 size={32} />
              </div>
              <h4 className="font-bold text-indigo-900 mb-2">Structure du programme</h4>
              <p className="text-sm text-indigo-700/70 mb-6">Optimisez les coefficients et l'assignation des professeurs par matière.</p>
              <button 
                onClick={() => {
                  const summary = data.classList.map((grade: string) => {
                    const gradeCourses = data.courses.filter((c: any) => c.grade === grade);
                    const totalCoef = gradeCourses.reduce((acc: number, c: any) => acc + c.coefficient, 0);
                    return `${grade}: ${gradeCourses.length} matières (Total Coef: ${totalCoef})`;
                  }).join('\n');
                  alert(`Récapitulatif des Coeffs par Classe :\n\n${summary}`);
                }}
                className="text-sm font-bold text-indigo-600 bg-white px-6 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition-all"
              >
                Voir le récapitulatif
              </button>
            </div>

            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
               <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Statistiques</h4>
               <div className="space-y-3">
                  <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                    <span className="text-xs text-gray-500 font-medium tracking-tight">Total Matières</span>
                    <span className="text-sm font-black text-slate-800">{data.courses.length}</span>
                  </div>
                  <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                    <span className="text-xs text-gray-500 font-medium tracking-tight">Coef Moyen</span>
                    <span className="text-sm font-black text-[#2D5BFF]">
                       {data.courses.length > 0 
                         ? (data.courses.reduce((acc: number, c: any) => acc + c.coefficient, 0) / data.courses.length).toFixed(1)
                         : 0}
                    </span>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
