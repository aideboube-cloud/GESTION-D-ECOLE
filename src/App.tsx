import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  LayoutDashboard, 
  ClipboardList, 
  Contact2,
  Plus,
  Search,
  School,
  Wallet,
  Settings
} from 'lucide-react';
import { useSchoolStore } from './store/useStore';
import { cn } from './lib/utils';

// Partial imports of components we will create
import { Dashboard } from './components/Dashboard';
import { StudentModule } from './components/StudentModule';
import { TeacherModule } from './components/TeacherModule';
import { CourseModule } from './components/CourseModule';
import { ReportCardModule } from './components/ReportCardModule';
import { IDCardModule } from './components/IDCardModule';
import { GradesModule } from './components/GradesModule';
import { FinanceModule } from './components/FinanceModule';
import { DisciplineModule } from './components/DisciplineModule';
import { UserManagementModule } from './components/UserManagementModule';
import { ConfigurationModule } from './components/ConfigurationModule';
import { Login } from './components/Login';

type Tab = 'dashboard' | 'students' | 'teachers' | 'courses' | 'grades' | 'reports' | 'idcards' | 'finance' | 'discipline' | 'users' | 'config';

export default function App() {
  const store = useSchoolStore();
  const { currentUser, login, logout } = store;
  const [activeTab, setActiveTab] = React.useState<Tab>('dashboard');
  
  React.useEffect(() => {
    if (currentUser?.role === 'accountant' && activeTab === 'dashboard') {
      setActiveTab('finance');
    }
    if (currentUser?.role === 'surveillant' && activeTab === 'dashboard') {
      setActiveTab('students');
    }
  }, [currentUser, activeTab]);

  const navItems = [
    ...(currentUser?.role !== 'accountant' && currentUser?.role !== 'surveillant' ? [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
    ] : []),
    { id: 'students', label: 'Étudiants', icon: GraduationCap },
    { id: 'teachers', label: 'Professeurs', icon: Users },
    ...(currentUser && currentUser.role !== 'accountant' && currentUser.role !== 'surveillant' ? [
      { id: 'courses', label: 'Cours', icon: BookOpen },
    ] : []),
    ...(currentUser && currentUser.role !== 'accountant' ? [
      { id: 'grades', label: 'Notes', icon: Plus },
    ] : []),
    ...(currentUser && currentUser.role !== 'accountant' && currentUser.role !== 'surveillant' ? [
      { id: 'reports', label: 'Bulletins', icon: ClipboardList },
      { id: 'idcards', label: 'Cartes ID', icon: Contact2 },
    ] : []),
    ...(currentUser && ['admin', 'proviseur', 'accountant'].includes(currentUser.role) ? [{ id: 'finance', label: 'Comptabilité', icon: Wallet }] : []),
    ...(currentUser && ['admin', 'proviseur', 'surveillant', 'censeur'].includes(currentUser.role) ? [{ id: 'discipline', label: 'Discipline', icon: ClipboardList }] : []),
    ...(currentUser && ['admin', 'proviseur'].includes(currentUser.role) ? [{ id: 'users', label: 'Utilisateurs', icon: Settings }] : []),
    ...(currentUser && ['admin', 'proviseur'].includes(currentUser.role) ? [{ id: 'config', label: 'Configuration', icon: Settings }] : []),
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard store={store} setActiveTab={setActiveTab} />;
      case 'students': return <StudentModule store={store} />;
      case 'teachers': return <TeacherModule store={store} />;
      case 'courses': return <CourseModule store={store} />;
      case 'grades': return <GradesModule store={store} />;
      case 'reports': return <ReportCardModule store={store} />;
      case 'idcards': return <IDCardModule store={store} />;
      case 'finance': return <FinanceModule store={store} />;
      case 'discipline': return <DisciplineModule store={store} />;
      case 'users': return <UserManagementModule store={store} />;
      case 'config': return <ConfigurationModule store={store} />;
      default: return null;
    }
  };

  if (!currentUser) {
    return <Login onLogin={login} />;
  }

  return (
    <div className="flex h-screen bg-[#FDFCFB] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f172a] text-white flex flex-col no-print sidebar-container border-r border-[#1e293b]">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#059669] rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <School size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight truncate max-w-[150px]">{store.data.schoolName || 'Centre Fayçal'}</h1>
            <p className="text-[9px] text-emerald-400/80 uppercase tracking-widest font-bold truncate max-w-[150px]">{store.data.schoolAddress || 'Ligue Islamique'}</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group text-sm font-medium",
                activeTab === item.id 
                  ? "bg-[#059669] text-white shadow-lg shadow-emerald-900/50" 
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(
                activeTab === item.id ? "text-white" : "text-slate-500 group-hover:text-emerald-400"
              )} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800 text-[10px] text-slate-500 font-medium">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="uppercase tracking-wider">Système Actif</span>
          </div>
          &copy; 2024 Centre Roi Fayçal
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-10 bg-[#FDFCFB]/80 backdrop-blur-md px-8 py-6 flex items-center justify-between border-b border-[#E5E7EB] no-print">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{navItems.find(i => i.id === activeTab)?.label}</h2>
            <p className="text-sm text-slate-500 font-medium italic">Plateforme de Gestion Scolaire Professionnelle</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="pl-10 pr-4 py-2 bg-white border border-[#E5E7EB] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-all w-64 shadow-sm"
              />
            </div>
            <button 
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-[#E5E7EB] rounded-xl hover:bg-red-50 hover:border-red-100 transition-colors shadow-sm group"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs group-hover:bg-red-100 group-hover:text-red-700 transition-colors">
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-[10px] font-bold text-slate-900 leading-none group-hover:text-red-700">{currentUser.fullName}</p>
                <p className="text-[9px] text-slate-400 leading-none mt-1 uppercase">Déconnexion</p>
              </div>
            </button>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
