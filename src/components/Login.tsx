import React, { useState } from 'react';
import { Shield, Lock, User, AlertCircle, School } from 'lucide-react';
import { motion } from 'motion/react';

export function Login({ onLogin }: { onLogin: (u: string, p: string) => boolean }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate small delay for feel
    setTimeout(() => {
      const success = onLogin(username, password);
      if (!success) {
        setError('Identifiants incorrects ou compte inactif.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-50 rounded-full -mr-64 -mt-64 blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-50 rounded-full -ml-64 -mb-64 blur-3xl opacity-50" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-900/10 p-10 relative z-10 border border-emerald-50"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-[#059669] rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-500/30 mb-6">
            <School size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Centre Roi Fayçal</h1>
          <p className="text-sm text-slate-400 font-medium text-center">Système de Gestion Scolaire Sécurisé</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-medium"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Identifiant</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                required
                type="text" 
                autoComplete="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Nom d'utilisateur"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-slate-900 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                required
                type="password" 
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#059669]/20 transition-all font-medium text-slate-900 text-sm"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-[#059669] text-white rounded-2xl font-extrabold shadow-xl shadow-emerald-500/30 hover:opacity-95 transition-all text-sm uppercase tracking-[0.2em] relative overflow-hidden"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Connexion...
              </span>
            ) : (
              'Se Connecter'
            )}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-50 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">Identifiants par défaut</p>
          <div className="bg-slate-50 rounded-xl p-3 text-[10px] text-slate-500 font-medium space-y-1">
            <p>Admin: <span className="font-bold text-slate-700">admin / admin123</span></p>
            <p>Proviseur: <span className="font-bold text-slate-700">proviseur / proviseur123</span></p>
            <p>Comptable: <span className="font-bold text-slate-700">comptable / password123</span></p>
          </div>
          <div className="flex items-center justify-center gap-4 mt-6">
            <Shield size={16} className="text-emerald-200" />
            <span className="text-xs text-slate-400 font-medium italic">Accès restreint au personnel</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
