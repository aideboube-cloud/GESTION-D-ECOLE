import React, { useState } from 'react';
import { Plus, Search, BookOpen, User, GraduationCap, ChevronRight, Save, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function GradesModule({ store }: { store: any }) {
  const { data, addGrade, deleteGrade } = store;
  const [selectedStudentId, setSelectedStudentId] = useState(data.students[0]?.id || '');
  const [selectedCourseId, setSelectedCourseId] = useState(data.courses[0]?.id || '');
  const [formData, setFormData] = useState({
    classAverage: '',
    compositionValue: '',
    term: '1e SEMESTRE'
  });

  const selectedStudent = data.students.find((s: any) => s.id === selectedStudentId);
  const availableCourses = data.courses.filter((c: any) => c.grade === selectedStudent?.grade);
  const selectedCourse = data.courses.find((c: any) => c.id === selectedCourseId);

  // Auto-select the first available course when student changes
  React.useEffect(() => {
    if (availableCourses.length > 0) {
      if (!selectedCourse || selectedCourse.grade !== selectedStudent?.grade) {
        setSelectedCourseId(availableCourses[0].id);
      }
    } else {
      setSelectedCourseId('');
    }
  }, [selectedStudentId, availableCourses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;

    addGrade({
      studentId: selectedStudentId,
      courseId: selectedCourseId,
      classAverage: Number(formData.classAverage),
      compositionValue: Number(formData.compositionValue),
      term: formData.term
    });

    setFormData({ ...formData, classAverage: '', compositionValue: '' });
  };

  const handleDelete = (id: string, courseName: string) => {
    if (window.confirm(`Voulez-vous vraiment supprimer cette note pour "${courseName}" ?`)) {
      deleteGrade(id);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar: Student Selection */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-sm text-gray-400 uppercase tracking-widest mb-4 px-2">Étudiants</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {data.students.map((student: any) => (
              <button
                key={student.id}
                onClick={() => setSelectedStudentId(student.id)}
                className={`w-full text-left p-3 rounded-2xl transition-all duration-200 flex items-center gap-3 ${
                  selectedStudentId === student.id
                    ? 'bg-[#2D5BFF] text-white shadow-lg shadow-blue-100'
                    : 'hover:bg-gray-50 text-gray-600'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                  selectedStudentId === student.id ? 'bg-white/20' : 'bg-blue-50 text-blue-600'
                }`}>
                  {student.firstName[0]}{student.lastName[0]}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-bold text-sm truncate">{student.firstName} {student.lastName}</p>
                  <p className={`text-[10px] ${selectedStudentId === student.id ? 'text-white/60' : 'text-gray-400'}`}>
                    Mat: {student.matricule}
                  </p>
                </div>
                <ChevronRight size={14} className={selectedStudentId === student.id ? 'opacity-100' : 'opacity-0'} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Grade Entry */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <BookOpen size={120} />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-2xl font-black text-black mb-2">Saisie des Notes</h2>
            <p className="text-gray-400 text-sm">Sélectionnez une matière et renseignez les scores pour l'élève choisi.</p>
            
            {selectedStudent ? (
              <form onSubmit={handleSubmit} className="mt-8 space-y-8">
                {/* Discipline Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Matière</label>
                    <div className="grid grid-cols-2 gap-2">
                       {availableCourses.map((course: any) => (
                         <button
                           key={course.id}
                           type="button"
                           onClick={() => setSelectedCourseId(course.id)}
                           className={`p-3 rounded-2xl border text-sm font-bold transition-all text-left flex justify-between items-center ${
                             selectedCourseId === course.id
                               ? 'border-[#2D5BFF] bg-blue-50 text-[#2D5BFF] ring-2 ring-blue-100'
                               : 'border-transparent bg-gray-50 text-gray-500 hover:bg-gray-100'
                           }`}
                         >
                           <span>{course.name}</span>
                           <span className="text-[10px] font-arabic opacity-60">{course.nameArabic}</span>
                         </button>
                       ))}
                       {availableCourses.length === 0 && (
                         <p className="col-span-2 py-4 text-center text-gray-400 text-xs italic bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                           Aucune matière configurée pour la classe {selectedStudent.grade}
                         </p>
                       )}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-[#1A1C1E] text-white p-6 rounded-[32px] shadow-xl relative overflow-hidden">
                      <div className="absolute -right-4 -bottom-4 opacity-10">
                        <User size={80} />
                      </div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Aperçu Élève</h4>
                      <p className="text-xl font-bold">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                      <p className="text-sm text-gray-400 mt-1 uppercase font-mono">{selectedStudent.grade}</p>
                      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs">
                        <span className="opacity-60 text-gray-400">MATRICULE</span>
                        <span className="font-mono font-bold">{selectedStudent.matricule}</span>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Moy. de Classe</label>
                          <input 
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            max="20"
                            placeholder="00.00"
                            value={formData.classAverage}
                            onChange={(e) => setFormData({...formData, classAverage: e.target.value})}
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xl font-black text-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-center"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Composition</label>
                          <input 
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            max="20"
                            placeholder="00.00"
                            value={formData.compositionValue}
                            onChange={(e) => setFormData({...formData, compositionValue: e.target.value})}
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xl font-black text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-center"
                          />
                        </div>
                      </div>

                      <div className="space-y-2 text-black mb-6">
                        <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Période / Semestre</label>
                        <select 
                          required
                          value={formData.term}
                          onChange={(e) => setFormData({...formData, term: e.target.value})}
                          className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-sans"
                        >
                          <option value="">Choisir la période</option>
                          {data.terms?.map((t: string) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      
                      <button 
                        type="submit"
                        className="w-full py-5 bg-[#2D5BFF] text-white rounded-2xl font-black text-lg shadow-2xl shadow-blue-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                      >
                        <Save size={20} />
                        Enregistrer la Note
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-[32px] mt-8 border border-dashed border-gray-200">
                <GraduationCap size={48} className="mb-4 opacity-20" />
                <p className="font-bold">Aucun élève sélectionné</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Grades for Selected Student */}
        {selectedStudent && (
          <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
            <h3 className="font-bold text-lg mb-6">Notes enregistrées</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.grades.filter((g: any) => g.studentId === selectedStudentId).map((grade: any) => {
                const course = data.courses.find((c: any) => c.id === grade.courseId);
                return (
                  <div key={grade.id} className="p-4 bg-gray-50 rounded-3xl border border-gray-100 group relative hover:border-red-100 transition-colors">
                    <button 
                      onClick={() => handleDelete(grade.id, course?.name || 'Inconnu')}
                      className="absolute top-2 right-2 p-1.5 bg-white shadow-sm rounded-lg text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all z-10"
                    >
                      <Trash2 size={12} />
                    </button>
                    <div className="flex justify-between items-start mb-2">
                       <div>
                         <h4 className="font-bold text-black text-sm">{course?.name}</h4>
                         <p className="text-[10px] font-arabic opacity-40">{course?.nameArabic}</p>
                       </div>
                       <span className="text-[10px] font-black text-blue-500 uppercase bg-blue-50 px-2 py-1 rounded-lg">
                         {grade.term}
                       </span>
                    </div>
                    <div className="flex items-end justify-between mt-4">
                      <div className="flex gap-4">
                        <div className="text-center">
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Moy. Cl</p>
                          <p className="font-black text-sm">{grade.classAverage}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Comp</p>
                          <p className="font-black text-sm text-indigo-600">{grade.compositionValue}</p>
                        </div>
                      </div>
                      <div className="text-right">
                         <p className="text-[8px] font-bold text-gray-400 uppercase">Finale</p>
                         <p className="text-xl font-black text-black">
                           {((grade.classAverage + grade.compositionValue) / 2).toFixed(2)}
                         </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
