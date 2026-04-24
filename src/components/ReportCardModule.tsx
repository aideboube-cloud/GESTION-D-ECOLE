import React, { useState, useRef } from 'react';
import { Download, Plus, FileText, ChevronRight, Printer } from 'lucide-react';
import { motion } from 'motion/react';
// @ts-ignore
import html2pdf from 'html2pdf.js';

export function ReportCardModule({ store }: { store: any }) {
  const { data, addGrade } = store;
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [isAddingGrade, setIsAddingGrade] = useState(false);
  const [bulletinOptions, setBulletinOptions] = useState({
    mention: 'Auto',
    observations: 'Auto',
    maxAvg: '16,69',
    minAvg: '09,18',
    classAvg: '11,89',
    decision: 'Auto' // 'Auto', 'Passe', 'Redouble', 'Exclu' etc.
  });
  const bulletinRef = useRef<HTMLDivElement>(null);

  const [gradeData, setGradeData] = useState({ 
    courseId: data.courses[0]?.id || '', 
    compositionValue: 10, 
    classAverage: 12,
    term: '1e SEMESTRE' 
  });

  const student = data.students.find((s: any) => s.id === selectedStudent);
  const studentGrades = data.grades.filter((g: any) => g.studentId === selectedStudent && g.term === gradeData.term);
  const availableCourses = data.courses.filter((c: any) => c.grade === student?.grade);

  React.useEffect(() => {
    if (availableCourses.length > 0) {
      setGradeData(prev => ({ ...prev, courseId: availableCourses[0].id }));
    } else {
      setGradeData(prev => ({ ...prev, courseId: '' }));
    }
  }, [selectedStudent, student?.grade]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('bulletin-content');
    if (!element) return;

    // Sanitize HTML to remove any oklch/oklab functions that might be injected by Tailwind v4
    // This prevents html2canvas from crashing on unsupported color functions
    const sanitizedHtml = element.outerHTML
      .replace(/oklch\([^)]+\)/g, '#777')
      .replace(/oklab\([^)]+\)/g, '#777');

    const opt = {
      margin: 0,
      filename: `Bulletin_${student?.lastName}_${student?.firstName}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        logging: false 
      },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };
    
    // Use the sanitized HTML string instead of the element directly
    html2pdf().set(opt).from(sanitizedHtml).save();
  };

  const calculateMoyenne = (classAvg: number, compo: number) => {
    // Basic logic for Moy. /20 could be (Avg + Compo) / 2 or similar
    return (classAvg + compo) / 2;
  };

  const calculateTotalPoints = (grades: any[]) => {
    return grades.reduce((acc, g) => {
      const course = data.courses.find((c: any) => c.id === g.courseId);
      const moy = calculateMoyenne(g.classAverage || 0, g.compositionValue);
      return acc + (moy * (course?.coefficient || 1));
    }, 0);
  };

  const calculateTotalCoef = (grades: any[]) => {
    return grades.reduce((acc, g) => {
      const course = data.courses.find((c: any) => c.id === g.courseId);
      return acc + (course?.coefficient || 0);
    }, 0);
  };

  const getAppreciation = (moy: number) => {
    if (moy >= 16) return 'Excellent';
    if (moy >= 14) return 'Très Bien';
    if (moy >= 12) return 'Assez-Bien';
    if (moy >= 10) return 'Passable';
    if (moy >= 8) return 'Insuffisant';
    return 'Médiocre';
  };

  const getAutoMention = (moy: number) => {
    if (moy >= 16) return 'Félicitation';
    if (moy >= 14) return 'Encouragement';
    if (moy >= 12) return 'Tableau d\'Honneur';
    if (moy >= 8) return 'Aucune';
    if (moy >= 5) return 'Avertissement';
    return 'Blâme';
  };

  const getAutoObservation = (moy: number) => {
    if (moy >= 16) return 'Excellent travail, continuez ainsi !';
    if (moy >= 14) return 'Très bon travail.';
    if (moy >= 12) return 'Bon travail.';
    if (moy >= 10) return 'Travail satisfaisant.';
    if (moy >= 8) return 'Peut mieux faire.';
    return 'Travail très insuffisant, doit se ressaisir.';
  };

  const getAutoDecision = (moy: number, term: string) => {
    // Only apply hard decisions for 2nd Semester, normally 1st is just results
    // But for the sake of automation requested:
    if (term.includes('2')) {
      if (moy >= 10) return 'Passe';
      if (moy >= 8) return 'Redouble';
      return 'Exclu';
    }
    // For 1st Semester, maybe just indicate current status or nothing
    if (moy >= 10) return 'Admis (Prov.)';
    return 'Insuffisant';
  };

  const handleAddGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    addGrade({ ...gradeData, studentId: selectedStudent });
    setIsAddingGrade(false);
  };

  const totalPoints = calculateTotalPoints(studentGrades);
  const totalCoef = calculateTotalCoef(studentGrades);
  const generalAverageDouble = totalCoef > 0 ? (totalPoints / totalCoef) : 0;
  const generalAverageValue = Number(generalAverageDouble.toFixed(2));
  const generalAverage = generalAverageDouble.toFixed(2);

  // Discipline Stats for the current student and term
  const disciplineRecords = data.disciplineRecords.filter((r: any) => 
    r.targetId === selectedStudent && r.term === gradeData.term
  );
  
  const disciplineStats = {
    absences: disciplineRecords.filter((r: any) => r.type === 'absence').length,
    lates: disciplineRecords.filter((r: any) => r.type === 'late').length,
    exits: disciplineRecords.filter((r: any) => r.type === 'exit').length,
    sanctions: disciplineRecords.filter((r: any) => r.type === 'sanction').length,
  };

  const autoMention = getAutoMention(generalAverageDouble);
  const autoObservation = getAutoObservation(generalAverageDouble);
  const autoDecision = getAutoDecision(generalAverageDouble, gradeData.term);
  
  const currentMention = bulletinOptions.mention === 'Auto' ? autoMention : bulletinOptions.mention;
  const currentObservation = bulletinOptions.observations === 'Auto' ? autoObservation : bulletinOptions.observations;
  const currentDecision = bulletinOptions.decision === 'Auto' ? autoDecision : bulletinOptions.decision;

  // Helper to get general average for any student
  const getStudentAverage = (studentId: string) => {
    const grades = data.grades.filter((g: any) => g.studentId === studentId && g.term === gradeData.term);
    const pts = calculateTotalPoints(grades);
    const coef = calculateTotalCoef(grades);
    return coef > 0 ? pts / coef : 0;
  };

  // Calculate Class Stats & Rank
  const classStudents = data.students.filter((s: any) => s.grade === student?.grade);
  const allStudentAverages = classStudents.map((s: any) => ({
    id: s.id,
    avg: getStudentAverage(s.id)
  })).filter((a: any) => a.avg > 0);

  const sortedAverages = [...allStudentAverages].sort((a, b) => b.avg - a.avg);
  const rank = selectedStudent ? sortedAverages.findIndex(a => a.id === selectedStudent) + 1 : 0;
  
  const classMax = allStudentAverages.length > 0 ? Math.max(...allStudentAverages.map((a: any) => a.avg)).toFixed(2) : '0.00';
  const classMin = allStudentAverages.length > 0 ? Math.min(...allStudentAverages.map((a: any) => a.avg)).toFixed(2) : '0.00';
  const classAvg = allStudentAverages.length > 0 ? (allStudentAverages.reduce((acc: number, a: any) => acc + a.avg, 0) / allStudentAverages.length).toFixed(2) : '0.00';

  const numberToFrenchLetters = (num: string) => {
    // Basic mapping for common school averages
    const parts = num.split('.');
    const integer = parseInt(parts[0]);
    const decimal = parts[1] || '00';
    
    const units = ['ZÉRO', 'UN', 'DEUX', 'TROIS', 'QUATRE', 'CINQ', 'SIX', 'SEPT', 'HUIT', 'NEUF', 'DIX', 'ONZE', 'DOUZE', 'TREIZE', 'QUATORZE', 'QUINZE', 'SEIZE', 'DIX-SEPT', 'DIX-HUIT', 'DIX-NEUF', 'VINGT'];
    
    const intStr = integer <= 20 ? units[integer] : integer.toString();
    const decStr = decimal === '00' ? 'ZÉRO ZÉRO' : decimal;

    return `${intStr} VIRGULE ${decStr}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar: Student Selector */}
      <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-100 p-6 space-y-4 max-h-[85vh] overflow-y-auto no-print">
        <h3 className="font-bold text-sm text-gray-400 uppercase tracking-widest mb-4">Bulletins Niger</h3>
        {data.students.map((s: any) => (
          <button
            key={s.id}
            onClick={() => { setSelectedStudent(s.id); setIsAddingGrade(false); }}
            className={`w-full text-left p-4 rounded-2xl flex items-center justify-between group transition-all ${
              selectedStudent === s.id ? 'bg-[#2D5BFF] text-white shadow-lg' : 'hover:bg-gray-100'
            }`}
          >
            <div>
              <p className="font-bold text-sm">{s.firstName} {s.lastName}</p>
              <p className={`text-[10px] uppercase font-mono mt-0.5 ${selectedStudent === s.id ? 'text-blue-100' : 'text-gray-400'}`}>Mat: {s.matricule}</p>
            </div>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>

      {/* Bulletin Workspace */}
      <div className="lg:col-span-3 space-y-6">
        {selectedStudent ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-gray-100 shadow-sm no-print">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handlePrint}
                  className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#2D5BFF] hover:bg-blue-100 transition-colors"
                  title="Imprimer le bulletin"
                >
                  <Printer size={24} />
                </button>
                <div>
                  <h3 className="font-bold text-xl">Aperçu Officiel</h3>
                  <p className="text-sm text-gray-500">Modèle Ministère de l'Éducation Nationale (Niger)</p>
                </div>
              </div>
              <div className="flex gap-3 items-center">
                <div className="flex bg-gray-100 rounded-xl p-1 no-print">
                   <button 
                     onClick={() => setGradeData({...gradeData, term: '1e SEMESTRE'})}
                     className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${gradeData.term === '1e SEMESTRE' ? 'bg-[#2D5BFF] text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >1e Sem.</button>
                   <button 
                     onClick={() => setGradeData({...gradeData, term: '2e SEMESTRE'})}
                     className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${gradeData.term === '2e SEMESTRE' ? 'bg-[#2D5BFF] text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                   >2e Sem.</button>
                </div>

                <div className="flex bg-gray-50 rounded-xl p-1 no-print">
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, mention: 'Auto'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.mention === 'Auto' ? 'bg-[#2D5BFF] text-white shadow-sm' : 'text-gray-400'}`}
                   >Automatique</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, mention: 'Tableau d\'Honneur'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.mention === 'Tableau d\'Honneur' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                   >T.H</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, mention: 'Encouragement'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.mention === 'Encouragement' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                   >Enc.</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, mention: 'Félicitation'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.mention === 'Félicitation' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
                   >Fél.</button>
                </div>
                <div className="flex bg-blue-50 rounded-xl p-1 no-print">
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, decision: 'Auto'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.decision === 'Auto' ? 'bg-[#2D5BFF] text-white shadow-sm' : 'text-blue-400'}`}
                   >Auto</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, decision: 'Passe'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.decision === 'Passe' ? 'bg-green-600 text-white shadow-sm' : 'text-blue-400'}`}
                   >Passe</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, decision: 'Redouble'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.decision === 'Redouble' ? 'bg-orange-500 text-white shadow-sm' : 'text-blue-400'}`}
                   >Red.</button>
                   <button 
                     onClick={() => setBulletinOptions({...bulletinOptions, decision: 'Exclu'})}
                     className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${bulletinOptions.decision === 'Exclu' ? 'bg-red-600 text-white shadow-sm' : 'text-blue-400'}`}
                   >Exc.</button>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-1 no-print">
                   <span className="text-[10px] font-bold text-gray-400 uppercase">Obs:</span>
                   <select 
                     value={bulletinOptions.observations === 'Auto' ? 'Auto' : 'Manual'}
                     onChange={e => setBulletinOptions({...bulletinOptions, observations: e.target.value === 'Auto' ? 'Auto' : ''})}
                     className="bg-transparent border-none text-[10px] font-bold text-blue-600 focus:outline-none"
                   >
                     <option value="Auto">Auto</option>
                     <option value="Manual">Manuel</option>
                   </select>
                   {bulletinOptions.observations !== 'Auto' && (
                     <input 
                       type="text" 
                       value={bulletinOptions.observations === 'Auto' ? '' : bulletinOptions.observations}
                       onChange={e => setBulletinOptions({...bulletinOptions, observations: e.target.value})}
                       className="bg-transparent border-none text-[10px] font-bold text-red-500 focus:outline-none w-32"
                       placeholder="Saisir..."
                     />
                   )}
                </div>
                <button 
                  onClick={() => setIsAddingGrade(true)}
                  className="px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-gray-100"
                >
                  <Plus size={16} /> Ajouter Note
                </button>
                <button 
                  onClick={handleDownloadPDF}
                  className="px-6 py-2 bg-black text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg hover:opacity-90 active:scale-95 transition-all"
                >
                  <Download size={16} /> Télécharger PDF
                </button>
              </div>
            </div>

            {isAddingGrade && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                <form onSubmit={handleAddGrade} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-black">
                  <div>
                    <label className="text-[10px] font-bold text-blue-400 uppercase mb-1 block">Matière</label>
                    <select required value={gradeData.courseId} onChange={e => setGradeData({...gradeData, courseId: e.target.value})} className="w-full p-2.5 bg-white rounded-xl text-sm border-none ring-1 ring-blue-100">
                      {availableCourses.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-blue-400 uppercase mb-1 block">Moyenne Classe</label>
                    <input required type="number" step="0.01" value={gradeData.classAverage} onChange={e => setGradeData({...gradeData, classAverage: Number(e.target.value)})} className="w-full p-2.5 bg-white rounded-xl text-sm border-none ring-1 ring-blue-100" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-blue-400 uppercase mb-1 block">Composition</label>
                    <input required type="number" step="0.01" value={gradeData.compositionValue} onChange={e => setGradeData({...gradeData, compositionValue: Number(e.target.value)})} className="w-full p-2.5 bg-white rounded-xl text-sm border-none ring-1 ring-blue-100" />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2.5 bg-[#2D5BFF] text-white rounded-xl text-xs font-bold">Confirmer</button>
                    <button type="button" onClick={() => setIsAddingGrade(false)} className="p-2.5 bg-white text-gray-400 rounded-xl"><Plus className="rotate-45" size={20} /></button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* The Actual Official Bulletin Design */}
            <div 
              id="bulletin-content" 
              className="overflow-hidden print-container" 
              style={{ 
                width: '210mm', 
                height: '297mm', 
                margin: '0 auto',
                padding: '15mm 20mm',
                backgroundColor: '#ffffff',
                color: '#000000',
                fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
                border: '1px solid #e5e7eb',
                position: 'relative'
              }}
            >
              
              {/* Official Header */}
              <div className="flex justify-between items-start text-[8px] font-bold leading-tight uppercase relative" style={{ color: '#000000' }}>
                <div className="w-1/3 text-left">
                  <p style={{ color: '#000000' }}>REPUBLIQUE DU NIGER</p>
                  <p className="mt-0.5" style={{ color: '#000000' }}>MINISTERE DE L'EDUCATION NATIONALE, DE L'ALPHABETISATION DE L'ENSEIGNEMENT PROFESSIONNEL ET DE LA PROMOTION DES LANGUES NATIONALES</p>
                  <p className="mt-1" style={{ color: '#2563eb' }}>DREN - Niamey -</p>
                  <p style={{ color: '#000000' }}>INSPECTION DE L'ENSEIGNEMENT /FA/NIAMEY N 5</p>
                  <p className="mt-1 font-black text-[9px]" style={{ color: '#000000' }}>{data.schoolName}</p>
                  <p className="lowercase font-medium" style={{ color: '#000000' }}>{data.schoolAddress} | Tél : {data.schoolPhone}</p>
                </div>
                
                <div className="absolute left-1/2 -translate-x-1/2 top-0 flex flex-col items-center">
                   <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#f3f4f6', color: '#d1d5db' }}>
                     <FileText size={30} />
                   </div>
                   <div className="mt-1 text-center">
                     <p className="font-arabic text-lg font-bold" style={{ color: '#000000' }}>كشف درجات الفترة الأولى</p>
                   </div>
                </div>

                <div className="w-1/3 text-right">
                  <p className="font-arabic text-lg" style={{ color: '#000000' }}>جمهورية النيجر</p>
                  <p className="font-arabic text-[10px] mt-0.5" style={{ color: '#000000' }}>وزارة التربية الوطنية والإدارة الاقليمية للتربية الوطنية- بنيامي</p>
                  <p className="font-arabic text-[10px]" style={{ color: '#000000' }}>مفتشية التعليم الفرنسي العربي بنيامي 5</p>
                  <p className="font-arabic text-xs mt-1" style={{ color: '#000000' }}>معهد رابطة العالم الإسلامي</p>
                </div>
              </div>

              {/* Banner Title */}
               <div className="mt-6 py-1.5 text-center border-y-2 border-black" style={{ backgroundColor: '#C5CEE5' }}>
                 <h1 className="text-lg font-bold tracking-[0.2em]">BULLETIN DE NOTES DU {gradeData.term}</h1>
               </div>

              {/* Student Identification */}
              <div className="mt-4 grid grid-cols-2 gap-8 text-[12px]" style={{ color: '#000000' }}>
                <div className="space-y-2">
                  <p><span className="font-bold">Nom et Prénom : </span> <span className="uppercase text-base ml-2" style={{ color: '#000000' }}>{student?.firstName} {student?.lastName}</span></p>
                  <p><span className="font-bold ml-6">Matricule : </span> <span className="data-value ml-4 font-bold" style={{ color: '#000000' }}>{student?.matricule}</span></p>
                  <p><span className="text-[10px]">Date et Lieu de naiss. : </span> <span className="text-[10px] italic ml-2" style={{ color: '#000000' }}>{student?.birthDate} à {student?.birthPlace}</span></p>
                </div>
                <div className="space-y-1 pl-20 border-l border-gray-100" style={{ borderLeftColor: '#f3f4f6' }}>
                  <p><span className="font-bold">Année :</span> <span className="data-value ml-4" style={{ color: '#2563eb' }}>2025-2026</span></p>
                  <p><span className="font-bold">Classe :</span> <span className="data-value ml-4" style={{ color: '#000000' }}>{student?.grade}</span></p>
                  <p><span className="font-bold text-[10px]">Date :</span> <span className="data-value ml-4 italic" style={{ color: '#6b7280' }}>13 mars 2026</span></p>
                </div>
              </div>

              {/* Grades Table */}
              <table className="w-full mt-4 border-collapse text-[10px]" style={{ color: '#000000', borderColor: '#000000' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f9fafb' }}>
                    <th className="border border-black px-1.5 py-2 text-left w-[25%] uppercase" style={{ borderColor: '#000000' }}>Discipline</th>
                    <th className="border border-black px-0.5 py-2" style={{ borderColor: '#000000' }}>Coef</th>
                    <th className="border border-black px-0.5 py-2 leading-tight" style={{ borderColor: '#000000' }}>Moy. de Classse</th>
                    <th className="border border-black px-0.5 py-2 uppercase" style={{ borderColor: '#000000' }}>Compo</th>
                    <th className="border border-black px-0.5 py-2" style={{ borderColor: '#000000', color: '#2563eb' }}>Moy. /20</th>
                    <th className="border border-black px-0.5 py-2 leading-tight font-bold" style={{ borderColor: '#000000' }}>Moy. Coef.</th>
                    <th className="border border-black px-0.5 py-2 uppercase" style={{ borderColor: '#000000' }}>Rang</th>
                    <th className="border border-black px-1.5 py-2 text-left" style={{ borderColor: '#000000' }}>Appréciations et Visas des Professeurs</th>
                  </tr>
                </thead>
                <tbody>
                  {availableCourses.map((course: any, idx: number) => {
                    const grade = studentGrades.find((g: any) => g.courseId === course.id);
                    const classAvgValue = grade?.classAverage || 0;
                    const compo = grade?.compositionValue || 0;
                    const moy = calculateMoyenne(classAvgValue, compo);
                    const moyCoef = moy * (course.coefficient || 1);
                    
                    return (
                      <tr key={course.id} className="h-8">
                        <td className="border border-black px-1.5 flex-col flex leading-none py-0.5" style={{ borderColor: '#000000' }}>
                          <span className="font-bold text-[9px]" style={{ color: '#000000' }}>{course.name}</span>
                          <span className="font-arabic text-[10px] mt-0.5" style={{ color: '#6b7280' }}>{course.nameArabic}</span>
                        </td>
                        <td className="border border-black text-center font-bold data-value" style={{ borderColor: '#000000' }}>{course.coefficient}</td>
                        <td className="border border-black text-center data-value italic" style={{ borderColor: '#000000', color: '#9ca3af' }}>{classAvgValue.toFixed(2)}</td>
                        <td className="border border-black text-center data-value font-bold" style={{ borderColor: '#000000' }}>{compo.toFixed(2)}</td>
                        <td className="border border-black text-center data-value font-black" style={{ borderColor: '#000000', backgroundColor: '#eff6ff' }}>{moy.toFixed(2)}</td>
                        <td className="border border-black text-center data-value font-bold" style={{ borderColor: '#000000', color: '#4338ca' }}>{moyCoef.toFixed(2)}</td>
                        <td className="border border-black text-center text-[9px] italic" style={{ borderColor: '#000000' }}>{idx + 1}ex</td>
                        <td className="border border-black px-1.5 italic font-medium text-[9px]" style={{ borderColor: '#000000', color: '#312e81' }}>{getAppreciation(moy)}</td>
                      </tr>
                    );
                  })}
                  {/* Totals row */}
                  <tr className="font-bold h-10" style={{ backgroundColor: '#f3f4f6' }}>
                     <td className="border border-black text-center uppercase tracking-widest text-base" style={{ borderColor: '#000000' }}>TOTAL</td>
                     <td className="border border-black text-center text-base data-value" style={{ borderColor: '#000000' }}>{totalCoef}</td>
                     <td colSpan={3} className="border border-black text-right px-4 italic" style={{ borderColor: '#000000', color: '#9ca3af' }}>------------------&gt;</td>
                     <td className="border border-black text-center text-base data-value" style={{ borderColor: '#000000', color: '#3730a3' }}>{totalPoints.toFixed(2)}</td>
                     <td colSpan={2} className="border border-black bg-white" style={{ borderColor: '#000000' }}></td>
                  </tr>
                </tbody>
              </table>

              {/* Bottom Summary Boxes */}
              <div className="mt-4 grid grid-cols-3 gap-4">
                
                {/* Score Summary */}
                <div className="border border-black p-3 relative overflow-hidden" style={{ borderColor: '#000000' }}>
                   <div className="absolute -left-6 top-1/2 -translate-y-1/2 rotate-90 text-[7px] font-black tracking-widest opacity-10" style={{ color: '#000000' }}>MOYENNE</div>
                   <h4 className="text-[9px] font-bold underline mb-2" style={{ color: '#000000' }}>MOYENNE & RANG DE L'ELEVE</h4>
                   <div className="flex items-center gap-3 mb-2">
                     <span className="text-[9px] font-medium leading-tight" style={{ color: '#000000' }}>en chiffre :</span>
                     <span className="text-2xl font-black" style={{ color: '#1d4ed8' }}>{generalAverage.replace('.', ',')}</span>
                   </div>
                   <div className="flex flex-col gap-0.5">
                     <span className="text-[8px] font-bold uppercase" style={{ color: '#9ca3af' }}>en lettres :</span>
                     <p className="text-[9px] font-bold italic border-b border-gray-100 uppercase" style={{ borderBottomColor: '#e5e7eb', color: '#000000' }}>{numberToFrenchLetters(generalAverage)}</p>
                   </div>
                   <div className="mt-3 pt-2 border-t border-black flex items-center justify-between" style={{ borderTopColor: '#000000' }}>
                     <span className="font-bold text-xs" style={{ color: '#000000' }}>RANG :</span>
                     <span className="text-lg font-bold bg-[#F8FAFF] px-2 py-0.5" style={{ backgroundColor: '#eff6ff', color: '#000000' }}>{rank}{rank === 1 ? 'er' : 'e'} / {allStudentAverages.length}</span>
                   </div>
                </div>

                {/* Class Stats */}
                <div className="border border-black p-3" style={{ borderColor: '#000000', backgroundColor: 'rgba(249, 250, 251, 0.3)' }}>
                  <h4 className="text-[9px] font-bold underline mb-3 text-center" style={{ color: '#000000' }}>RESULTATS DE LA CLASSE</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-end border-b border-gray-100 pb-0.5" style={{ borderBottomColor: '#e5e7eb' }}>
                      <span className="text-[8px]" style={{ color: '#000000' }}>Plus forte moyenne :</span>
                      <span className="font-bold text-[9px] data-value" style={{ color: '#000000' }}>{bulletinOptions.maxAvg !== '16,69' ? bulletinOptions.maxAvg : classMax.replace('.', ',')}</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-gray-100 pb-0.5" style={{ borderBottomColor: '#e5e7eb' }}>
                      <span className="text-[8px]" style={{ color: '#000000' }}>Plus faible moyenne :</span>
                      <span className="font-bold text-[9px] data-value" style={{ color: '#ef4444' }}>{bulletinOptions.minAvg !== '09,18' ? bulletinOptions.minAvg : classMin.replace('.', ',')}</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-black pb-0.5 bg-white px-1 pt-1 rounded" style={{ borderBottomColor: '#000000', backgroundColor: '#ffffff' }}>
                      <span className="text-[8px] font-bold" style={{ color: '#000000' }}>Moyenne classe :</span>
                      <span className="font-bold text-[9px] data-value" style={{ color: '#2563eb' }}>{bulletinOptions.classAvg !== '11,89' ? bulletinOptions.classAvg : classAvg.replace('.', ',')}</span>
                    </div>
                  </div>
                </div>

                {/* Mentions */}
                <div className="border border-black p-3" style={{ borderColor: '#000000' }}>
                  <h4 className="text-[9px] font-bold underline mb-2" style={{ color: '#000000' }}>MENTIONS DU CONSEIL</h4>
                  <div className="space-y-0.5 mb-3">
                    {['Tableau d\'Honneur', 'Encouragement', 'Félicitation', 'Avertissement', 'Blâme'].map((m) => (
                      <div key={m} className="flex items-center justify-between">
                        <span className="text-[7.5px]" style={{ color: '#000000' }}>{m}</span>
                        <div className="w-4 h-3.5 border border-black flex items-center justify-center font-bold text-[8px]" style={{ borderColor: '#000000', color: '#2563eb' }}>
                          {currentMention === m ? 'X' : ''}
                        </div>
                      </div>
                    ))}
                  </div>

                  <h4 className="text-[9px] font-bold underline mb-2" style={{ color: '#000000' }}>DECISION</h4>
                  <div className="space-y-0.5">
                    {['Passe', 'Redouble', 'Exclu'].map((d) => (
                      <div key={d} className="flex items-center justify-between">
                        <span className="text-[7.5px] font-bold" style={{ color: d === 'Exclu' ? '#ef4444' : '#000000' }}>{d}</span>
                        <div className="w-4 h-3.5 border border-black flex items-center justify-center font-bold text-[8px]" style={{ borderColor: '#000000', color: '#2563eb' }}>
                          {currentDecision === d ? 'X' : ''}
                        </div>
                      </div>
                    ))}
                    {/* Only show 'Admis (Prov.)' or 'Insuffisant' if it's currently the auto choice and not one of the main 3 */}
                    {['Admis (Prov.)', 'Insuffisant'].includes(currentDecision) && (
                       <div className="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between">
                         <span className="text-[7.5px] italic" style={{ color: '#6b7280' }}>{currentDecision}</span>
                         <div className="w-4 h-3.5 border border-black flex items-center justify-center font-bold text-[8px]" style={{ borderColor: '#000000', color: '#2563eb' }}>X</div>
                       </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Absences / Signatures */}
              <div className="mt-4 grid grid-cols-2 gap-8">
                <div className="space-y-0">
                  <table className="w-full border-collapse text-[9px]" style={{ borderColor: '#000000' }}>
                    <tbody>
                      <tr>
                        <td rowSpan={2} className="border border-black font-black uppercase text-center w-1/3 bg-gray-50" style={{ borderColor: '#000000', color: '#000000' }}>Absences</td>
                        <td className="border border-black px-2 py-0.5 italic" style={{ borderColor: '#000000', color: '#000000' }}>Total : </td>
                        <td className="border border-black px-2 py-0.5 font-bold text-center w-10 text-[10px]" style={{ borderColor: '#000000' }}>{disciplineStats.absences}</td>
                      </tr>
                      <tr>
                        <td className="border border-black px-2 py-0.5 italic text-[8px]" style={{ borderColor: '#000000', color: '#6b7280' }}>Sorties : </td>
                        <td className="border border-black px-2 py-0.5 font-bold text-center w-10 text-[10px]" style={{ borderColor: '#000000' }}>{disciplineStats.exits}</td>
                      </tr>
                      <tr>
                        <td rowSpan={2} className="border border-black font-black uppercase text-center bg-gray-50" style={{ borderColor: '#000000', color: '#000000' }}>Discipline</td>
                        <td className="border border-black px-2 py-0.5 italic" style={{ borderColor: '#000000', color: '#000000' }}>Retards : </td>
                        <td className="border border-black px-2 py-0.5 font-bold text-center w-10 text-[10px]" style={{ borderColor: '#000000' }}>{disciplineStats.lates}</td>
                      </tr>
                      <tr>
                        <td className="border border-black px-2 py-0.5 italic" style={{ borderColor: '#000000', color: '#000000' }}>Sanctions : </td>
                        <td className="border border-black px-2 py-0.5 font-bold text-center w-10 text-[10px]" style={{ borderColor: '#000000' }}>{disciplineStats.sanctions}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="relative pt-1 flex flex-col items-center">
                   <p className="text-[10px] font-bold underline italic mb-1" style={{ color: '#000000' }}>Observations du chef d'Etablissement</p>
                   <div className="w-full h-24 border border-dashed border-gray-200 rounded-2xl relative p-3" style={{ backgroundColor: '#f9fafb', borderColor: '#e5e7eb' }}>
                      <p className="text-base font-bold italic rotate-[-2deg]" style={{ color: '#ef4444' }}>{currentObservation}</p>
                      <div className="absolute right-3 bottom-2 text-center scale-90">
                        <div className="w-14 h-14 rounded-full flex items-center justify-center mb-0.5 mx-auto font-black border-2 rotate-12 opacity-20" style={{ color: '#2563eb', borderColor: '#2563eb' }}>CACHE</div>
                        <p className="text-[10px] font-bold underline" style={{ color: '#000000' }}>Le Censeur</p>
                      </div>
                   </div>
                </div>
              </div>

              <div className="mt-8 text-[8px] italic text-center font-medium" style={{ color: '#9ca3af' }}>
                NB : Conserver précieusement ce bulletin. Aucun double ne sera établi.
              </div>
            </div>

          </div>
        ) : (
          <div className="h-full min-h-[500px] bg-white rounded-3xl border border-dashed border-gray-200 flex flex-col items-center justify-center">
             <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center text-blue-200 mb-4">
               <Printer size={40} />
             </div>
             <h4 className="font-bold text-gray-400">Prêt pour l'impression officielle</h4>
             <p className="text-sm text-gray-400 mt-2">Sélectionnez un élève pour générer son bulletin aux normes du Niger.</p>
          </div>
        )}
      </div>
    </div>
  );
}
