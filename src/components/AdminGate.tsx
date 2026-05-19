'use client';

import { useState, useEffect } from 'react';
import { Lock, LogIn, AlertCircle, LogOut } from 'lucide-react';
import RealTimeDashboard from '@/components/RealTimeDashboard';

const ADMIN_USER = 'admin';
const ADMIN_PASS = '1234admin';

export default function AdminGate() {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Restaurar sesión al montar el componente
  useEffect(() => {
    const savedAuth = localStorage.getItem('adminAuthenticated');
    if (savedAuth === 'true') {
      setAuthenticated(true);
    }
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      setAuthenticated(true);
      localStorage.setItem('adminAuthenticated', 'true');
      setError('');
    } else {
      setError('Credenciales incorrectas');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem('adminAuthenticated');
    setUser('');
    setPass('');
  };

  if (authenticated && mounted) return <RealTimeDashboard onLogout={handleLogout} />;

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className={`w-full max-w-sm transition-transform ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="h-16 w-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Lock className="h-7 w-7 text-blue-400" />
            </div>
          </div>

          <h1 className="text-xl font-bold text-white text-center mb-1">Admin Dashboard</h1>
          <p className="text-sm text-zinc-400 text-center mb-6">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Usuario</label>
              <input
                type="text"
                value={user}
                onChange={e => { setUser(e.target.value); setError(''); }}
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors placeholder:text-zinc-600"
                placeholder="admin"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Contraseña</label>
              <input
                type="password"
                value={pass}
                onChange={e => { setPass(e.target.value); setError(''); }}
                className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors placeholder:text-zinc-600"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertCircle className="h-4 w-4 shrink-0" />{error}
              </div>
            )}

            <button type="submit" className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm">
              <LogIn className="h-4 w-4" /> Iniciar Sesión
            </button>
          </form>

          <p className="text-[11px] text-zinc-600 text-center mt-6">Acceso restringido · Solo personal autorizado</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
