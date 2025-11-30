import { useState } from 'react';
import { X, Shield, Lock, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (adminData: AdminData) => void;
}

export interface AdminData {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

export default function AdminLogin({ isOpen, onClose, onLoginSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: rpcError } = await supabase.rpc('verify_admin_login', {
        p_email: email,
        p_password: password,
      });

      if (rpcError) {
        console.error('RPC Error:', rpcError);
        setError('Errore di connessione. Riprova.');
        setLoading(false);
        return;
      }

      if (data.success) {
        const adminData: AdminData = {
          id: data.admin.id,
          email: data.admin.email,
          full_name: data.admin.full_name,
          role: data.admin.role,
        };

        sessionStorage.setItem('admin_session', JSON.stringify(adminData));
        sessionStorage.setItem('admin_login_time', new Date().toISOString());

        onLoginSuccess(adminData);
        setEmail('');
        setPassword('');
      } else {
        setError(data.message || 'Credenziali non valide');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Errore durante il login. Riprova.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
        <div className="p-6 border-b bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-t-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Accesso Admin</h2>
              <p className="text-gray-300 text-sm">Pannello di Controllo Riservato</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm">
            <p className="font-semibold mb-1">Credenziali Default:</p>
            <p>Email: faz.commercio@gmail.com</p>
            <p>Password: Admin2024!</p>
            <p className="mt-2 text-xs text-amber-700">⚠️ Cambia la password dopo il primo accesso</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Amministratore
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
                placeholder="admin@fazwoman.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-gray-800 to-gray-900 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Verifica in corso...
              </>
            ) : (
              <>
                <Shield className="h-5 w-5" />
                Accedi al Pannello
              </>
            )}
          </button>
        </form>

        <div className="px-6 pb-6 text-center">
          <p className="text-xs text-gray-500">
            Accesso riservato agli amministratori autorizzati
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Tutti gli accessi sono registrati e monitorati
          </p>
        </div>
      </div>
    </div>
  );
}
