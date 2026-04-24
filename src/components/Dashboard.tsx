import React from 'react';
import { Users, GraduationCap, BookOpen, TrendingUp, ArrowUpRight, ArrowDownRight, ClipboardList, Wallet } from 'lucide-react';

export function Dashboard({ store, setActiveTab }: { store: any, setActiveTab: any }) {
  const { data } = store;

  const totalIncome = data.feePayments?.reduce((acc: number, p: any) => acc + p.amount, 0) || 0;

  // Calculate dynamic general average
  const studentsWithGrades = data.students.map((student: any) => {
    const studentGrades = data.grades.filter((g: any) => g.studentId === student.id);
    if (studentGrades.length === 0) return null;
    
    const totalPoints = studentGrades.reduce((acc: number, g: any) => {
      const course = data.courses.find((c: any) => c.id === g.courseId);
      const coef = course?.coefficient || 1;
      return acc + (((g.classAverage + g.compositionValue) / 2) * coef);
    }, 0);
    
    const totalCoef = studentGrades.reduce((acc: number, g: any) => {
      const course = data.courses.find((c: any) => c.id === g.courseId);
      return acc + (course?.coefficient || 1);
    }, 0);
    
    return totalCoef > 0 ? totalPoints / totalCoef : 0;
  }).filter((avg: any) => avg !== null);

  const schoolAverage = studentsWithGrades.length > 0 
    ? (studentsWithGrades.reduce((a, b) => a + b, 0) / studentsWithGrades.length).toFixed(2)
    : '0.00';

  const stats = [
    { label: 'Étudiants', value: data.students.length, icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', change: '+12%' },
    { label: 'Professeurs', value: data.teachers.length, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', change: '+2' },
    { label: 'Recettes', value: `${totalIncome.toLocaleString()} CFA`, icon: Wallet, color: 'text-green-600', bg: 'bg-green-50', change: '+5%' },
    { label: 'Moyenne Générale', value: schoolAverage, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50', change: '+0.5' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={stat.bg + " p-3 rounded-xl " + stat.color}>
                <stat.icon size={24} />
              </div>
              <span className={stat.change.startsWith('+') ? "text-green-500 text-xs font-bold" : "text-gray-400 text-xs font-bold"}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">{stat.label}</h3>
            <p className="text-3xl font-bold data-value">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Students */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-xl">Dernières inscriptions</h3>
            <button 
              onClick={() => setActiveTab('students')}
              className="text-sm font-medium text-[#2D5BFF] hover:underline"
            >
              Voir tout
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-4 px-4 pb-2">
              <span className="col-header">Nom</span>
              <span className="col-header">Classe</span>
              <span className="col-header">Date Naiss.</span>
              <span className="col-header">Statut</span>
            </div>
            {data.students.slice(-5).reverse().map((student: any) => (
              <div key={student.id} className="data-row grid grid-cols-4 items-center p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold">
                    {student.firstName[0]}{student.lastName[0]}
                  </div>
                  <span className="text-sm font-semibold">{student.firstName} {student.lastName}</span>
                </div>
                <span className="text-sm text-gray-500">{student.grade}</span>
                <span className="text-sm data-value text-gray-500">{student.birthDate}</span>
                <span className="text-[10px] uppercase font-bold px-2 py-1 bg-green-50 text-green-600 rounded-lg inline-block w-fit">Inscrit</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#2D5BFF] rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-bold text-xl mb-4 text-white">Actions Rapides</h3>
            <p className="text-blue-100 text-sm mb-8">Gérez votre établissement en un clic.</p>
            
            <div className="space-y-3">
              <button onClick={() => setActiveTab('students')} className="w-full bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4 flex items-center gap-3 text-sm font-medium border border-white/10 text-white leading-none">
                <GraduationCap size={18} /> Ajouter un étudiant
              </button>
              <button onClick={() => setActiveTab('finance')} className="w-full bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4 flex items-center gap-3 text-sm font-medium border border-white/10 text-white leading-none">
                <Wallet size={18} /> Gérer la comptabilité
              </button>
              <button onClick={() => setActiveTab('reports')} className="w-full bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4 flex items-center gap-3 text-sm font-medium border border-white/10 text-white leading-none">
                <ClipboardList size={18} /> Générer un bulletin
              </button>
            </div>
          </div>
          
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl opacity-50"></div>
        </div>
      </div>
    </div>
  );
}
