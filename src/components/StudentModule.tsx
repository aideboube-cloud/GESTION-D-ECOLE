import React, { useState } from 'react';
import { Plus, Search, Filter, MoreVertical, X, Edit2, Trash2, Printer, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function StudentModule({ store }: { store: any }) {
  const { data, addStudent, updateStudent, deleteStudent, deleteAllStudents } = store;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'all' | 'byClass'>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [showConfirmAll, setShowConfirmAll] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    birthPlace: '',
    gender: 'M' as 'M' | 'F',
    grade: '6ème',
    parentContact: '',
    photoUrl: ''
  });

  const filteredStudents = data.students.filter((s: any) => 
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.matricule.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const studentsByGrade = data.students.reduce((acc: any, student: any) => {
    const grade = student.grade;
    if (!acc[grade]) acc[grade] = [];
    acc[grade].push(student);
    return acc;
  }, {});

  const grades = Object.keys(studentsByGrade).sort();

  const studentsToDisplay = viewMode === 'all' 
    ? filteredStudents 
    : (selectedGrade ? (studentsByGrade[selectedGrade] || []) : []);

  const handleEdit = (student: any) => {
    setEditingId(student.id);
    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      birthDate: student.birthDate,
      birthPlace: student.birthPlace,
      gender: student.gender,
      grade: student.grade,
      parentContact: student.parentContact || '',
      photoUrl: student.photoUrl || ''
    });
    setIsModalOpen(true);
  };

  const handlePrintCards = (students: any[]) => {
    const printContent = `
      <html>
        <head>
          <title>Cartes d'Étudiants</title>
          <style>
            @media print {
              @page { margin: 10mm; }
              .card-container { break-inside: avoid; }
            }
            body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f8fafc; padding: 20px; }
            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
            .card { 
              width: 85.6mm; 
              height: 54mm; 
              background: white; 
              border-radius: 12px; 
              border: 1px solid #e2e8f0; 
              position: relative; 
              overflow: hidden; 
              box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
              display: flex;
              flex-direction: column;
            }
            .card-header { 
              background: #059669; 
              color: white; 
              padding: 10px; 
              text-align: center;
            }
            .school-name { font-size: 10px; font-weight: 800; margin: 0; text-transform: uppercase; }
            .card-body { padding: 10px; flex: 1; display: flex; gap: 12px; align-items: center; }
            .photo-box { 
              width: 60px; 
              height: 70px; 
              background: #f1f5f9; 
              border: 1px solid #e2e8f0; 
              border-radius: 4px;
              display: flex;
              align-items: center;
              justify-content: center;
              overflow: hidden;
            }
            .photo-box img { width: 100%; height: 100%; object-cover: cover; }
            .student-info { flex: 1; }
            .name { font-size: 12px; font-weight: 800; color: #1e293b; margin: 0; text-transform: uppercase; }
            .detail { font-size: 9px; color: #64748b; margin: 2px 0; }
            .detail strong { color: #334155; }
            .card-footer { 
              background: #f8fafc; 
              padding: 5px 10px; 
              border-top: 1px solid #e2e8f0; 
              display: flex; 
              justify-content: space-between; 
              align-items: center; 
            }
            .matricule { font-size: 10px; font-weight: 700; color: #059669; font-family: monospace; }
            .year { font-size: 8px; color: #94a3b8; font-weight: 600; }
          </style>
        </head>
        <body>
          <div class="grid">
            ${students.map(s => `
              <div class="card-container">
                <div class="card">
                  <div class="card-header">
                    <h1 class="school-name">${data.schoolName}</h1>
                    <div style="font-size: 7px; font-weight: 600; opacity: 0.8;">CARTE D'IDENTITÉ SCOLAIRE</div>
                  </div>
                  <div class="card-body">
                    <div class="photo-box">
                      ${s.photoUrl ? `<img src="${s.photoUrl}" />` : `<span style="font-size: 20px; color: #cbd5e1;">👤</span>`}
                    </div>
                    <div class="student-info">
                      <p class="name">${s.lastName} ${s.firstName}</p>
                      <p class="detail">Classe: <strong>${s.grade}</strong></p>
                      <p class="detail">Né(e) le: <strong>${s.birthDate}</strong></p>
                      <p class="detail">À: <strong>${s.birthPlace || 'N/A'}</strong></p>
                    </div>
                  </div>
                  <div class="card-footer">
                    <span class="matricule">${s.matricule}</span>
                    <span class="year">2024 - 2025</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
          <script>
            window.onload = () => {
              window.print();
              window.onafterprint = () => window.close();
            };
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    }
  };

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Liste des Étudiants - ${viewMode === 'byClass' ? selectedGrade : 'Toutes les classes'}</title>
          <style>
            @media print {
              @page { margin: 20mm; }
            }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #059669; padding-bottom: 20px; }
            .school-name { font-size: 24px; font-weight: 800; color: #059669; margin: 0; }
            .list-title { font-size: 18px; font-weight: 600; margin-top: 10px; color: #475569; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f8fafc; color: #64748b; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; padding: 12px; border: 1px solid #e2e8f0; text-align: left; }
            td { padding: 12px; border: 1px solid #e2e8f0; font-size: 12px; }
            .matricule { font-family: monospace; font-weight: 600; color: #059669; }
            .footer { margin-top: 50px; text-align: right; font-size: 10px; color: #94a3b8; }
            .summary { margin-top: 20px; font-weight: bold; font-size: 14px; text-align: right; color: #059669; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="school-name">${data.schoolName}</h1>
            <p class="list-title">LISTE NOMINATIVE DES ÉTUDIANTS - ${viewMode === 'byClass' ? selectedGrade : 'TOUTES LES CLASSES'}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Matricule</th>
                <th>Nom & Prénom</th>
                <th>Classe</th>
                <th>Sexe</th>
                <th>Date de Naissance</th>
              </tr>
            </thead>
            <tbody>
              ${studentsToDisplay.map((s: any) => `
                <tr>
                  <td class="matricule">${s.matricule}</td>
                  <td><strong>${s.lastName.toUpperCase()}</strong> ${s.firstName}</td>
                  <td>${s.grade}</td>
                  <td>${s.gender === 'M' ? 'Masculin' : 'Féminin'}</td>
                  <td>${s.birthDate}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="summary">Effectif Total: ${studentsToDisplay.length}</div>
          <div class="footer">
            Imprimé le ${new Date().toLocaleDateString('fr-FR')} - Gestion Scolaire Centre Roi Fayçal
          </div>
          <script>
            window.onload = () => {
              window.print();
              window.onafterprint = () => window.close();
            };
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet élève ?')) {
      deleteStudent(id);
    }
  };

  const handleDeleteAll = () => {
    deleteAllStudents();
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
      updateStudent(editingId, formData);
    } else {
      addStudent(formData);
    }
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ firstName: '', lastName: '', birthDate: '', birthPlace: '', gender: 'M', grade: '6ème', parentContact: '', photoUrl: '' });
  };

  return (
    <div className="space-y-6">
      {showConfirmAll && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-gray-900 mb-4">⚠️ Action Irréversible</h3>
            <p className="text-gray-500 mb-8 leading-relaxed">
              Vous êtes sur le point de supprimer <span className="font-bold text-red-600">TOUS</span> les élèves de l'établissement. 
              Toutes leurs notes et leurs paiements de scolarité seront également supprimés. 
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
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'all' ? 'bg-white text-[#059669] shadow-sm' : 'text-gray-500'}`}
          >
            Tous les élèves
          </button>
          <button 
            onClick={() => {
              setViewMode('byClass');
              if (!selectedGrade && grades.length > 0) setSelectedGrade(grades[0]);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'byClass' ? 'bg-white text-[#059669] shadow-sm' : 'text-gray-500'}`}
          >
            Par Classe
          </button>
        </div>

        <div className="flex gap-2">
          {viewMode === 'all' && data.students.length > 0 && (
            <button 
              onClick={() => setShowConfirmAll(true)}
              className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
            >
              Tout supprimer
            </button>
          )}
          <button 
            onClick={() => { setEditingId(null); setFormData({ firstName: '', lastName: '', birthDate: '', birthPlace: '', gender: 'M', grade: '6ème', parentContact: '', photoUrl: '' }); setIsModalOpen(true); }}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-[#059669] text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 hover:opacity-95 transition-all"
          >
            <Plus size={18} /> Ajouter Étudiant
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un élève..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all text-black"
            />
          </div>
          {viewMode === 'byClass' && (
            <select 
              value={selectedGrade}
              onChange={e => setSelectedGrade(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-[#059669] focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
            >
              <option value="">Sélectionner une classe</option>
              {grades.map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          )}
        </div>
        
        {viewMode === 'byClass' && selectedGrade && (
          <div className="flex items-center gap-3">
            <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700">Total:</span>
            <div className="flex flex-col items-end">
              <span className="text-sm font-black text-emerald-800">{studentsToDisplay.length} élèves</span>
              <div className="flex gap-2">
                <span className="text-[9px] font-bold text-blue-600 uppercase">👦 {studentsToDisplay.filter((s:any) => s.gender === 'M').length}</span>
                <span className="text-[9px] font-bold text-pink-600 uppercase">👧 {studentsToDisplay.filter((s:any) => s.gender === 'F').length}</span>
              </div>
            </div>
            </div>
            <button 
              onClick={() => handlePrintCards(studentsToDisplay)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              <CreditCard size={16} /> Cartes Scolaires
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              <Printer size={16} /> Imprimer la liste
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden text-black">
        <div className="grid grid-cols-6 px-6 py-4 bg-gray-50/50 border-b border-gray-100">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider col-span-2">Élève</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Classe</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sexe</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date de Naissance</span>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</span>
        </div>
        <div className="divide-y divide-gray-100">
          {studentsToDisplay.length > 0 ? (
            studentsToDisplay.map((student: any) => (
              <div key={student.id} className="grid grid-cols-6 items-center px-6 py-4 hover:bg-gray-50/50 transition-colors">
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm overflow-hidden border border-emerald-50">
                    {student.photoUrl ? (
                      <img src={student.photoUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <>{student.firstName[0]}{student.lastName[0]}</>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{student.firstName} {student.lastName}</p>
                    <p className="text-[10px] text-gray-400 font-mono italic">ID: {student.matricule}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-emerald-700">{student.grade}</span>
                <span className="text-sm text-gray-500 font-medium">{student.gender === 'M' ? 'Masculin' : 'Féminin'}</span>
                <span className="text-sm text-gray-500">{student.birthDate}</span>
                <div className="text-right flex justify-end gap-2">
                  <button 
                    onClick={() => handlePrintCards([student])}
                    className="p-2 hover:bg-indigo-50 rounded-lg text-gray-400 hover:text-indigo-600 transition-colors"
                    title="Imprimer Carte"
                  >
                    <CreditCard size={16} />
                  </button>
                  <button 
                    onClick={() => handleEdit(student)}
                    className="p-2 hover:bg-emerald-50 rounded-lg text-gray-400 hover:text-[#059669] transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(student.id)}
                    className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center">
              <p className="text-gray-400 font-medium">Aucun étudiant trouvé dans cette section.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Addition */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md relative z-10 shadow-2xl text-black"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{editingId ? 'Modifier l\'élève' : 'Nouvel Étudiant'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col items-center mb-6">
                  {editingId && (
                    <div className="mb-4 px-4 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-bold text-emerald-700 uppercase tracking-widest">
                      Matricule: {(data.students.find((s:any) => s.id === editingId))?.matricule}
                    </div>
                  )}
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
                    <input 
                      required
                      type="text" 
                      value={formData.firstName}
                      onChange={e => setFormData({...formData, firstName: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Nom</label>
                    <input 
                      required
                      type="text" 
                      value={formData.lastName}
                      onChange={e => setFormData({...formData, lastName: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Date de naissance</label>
                    <input 
                      required
                      type="date" 
                      value={formData.birthDate}
                      onChange={e => setFormData({...formData, birthDate: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Lieu de naissance</label>
                    <input 
                      required
                      type="text" 
                      placeholder="ex: Niamey"
                      value={formData.birthPlace}
                      onChange={e => setFormData({...formData, birthPlace: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Sexe</label>
                    <select 
                      value={formData.gender}
                      onChange={e => setFormData({...formData, gender: e.target.value as any})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Classe</label>
                    <select 
                      required
                      value={formData.grade}
                      onChange={e => setFormData({...formData, grade: e.target.value})}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-bold"
                    >
                      <option value="">Sélectionner une classe</option>
                      {data.classList?.map((c: string) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Parent</label>
                  <input 
                    type="text" 
                    placeholder="Téléphone du parent"
                    value={formData.parentContact}
                    onChange={e => setFormData({...formData, parentContact: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-[#059669] text-white rounded-xl font-bold mt-4 shadow-lg shadow-emerald-100 transition-all hover:opacity-90"
                >
                  {editingId ? 'Enregistrer les modifications' : 'Inscrire l\'élève'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
