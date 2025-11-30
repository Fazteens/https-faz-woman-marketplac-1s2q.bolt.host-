import { useState, useEffect } from 'react';
import { X, Users, ShoppingBag, Briefcase, BookOpen, BarChart3, Shield, AlertCircle, CheckCircle, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import AdminLogin, { AdminData } from './AdminLogin';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalServices: number;
  totalBooks: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalProducts: 0,
    totalServices: 0,
    totalBooks: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'content' | 'orders'>('overview');

  useEffect(() => {
    if (isOpen) {
      checkAdminSession();
    }
  }, [isOpen]);

  const checkAdminSession = () => {
    const sessionData = sessionStorage.getItem('admin_session');
    const loginTime = sessionStorage.getItem('admin_login_time');

    if (sessionData && loginTime) {
      const loginDate = new Date(loginTime);
      const now = new Date();
      const hoursSinceLogin = (now.getTime() - loginDate.getTime()) / (1000 * 60 * 60);

      if (hoursSinceLogin < 8) {
        const admin = JSON.parse(sessionData);
        setAdminData(admin);
        setLoading(false);
        loadStats();
      } else {
        handleLogout();
      }
    } else {
      setLoading(false);
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = (admin: AdminData) => {
    setAdminData(admin);
    setShowLoginModal(false);
    loadStats();
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_session');
    sessionStorage.removeItem('admin_login_time');
    setAdminData(null);
    setShowLoginModal(true);
  };

  const loadStats = async () => {
    try {
      const [usersRes, productsRes, servicesRes, booksRes, ordersRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('books').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount', { count: 'exact' }),
      ]);

      const totalRevenue = ordersRes.data?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0;

      setStats({
        totalUsers: usersRes.count || 0,
        totalProducts: productsRes.count || 0,
        totalServices: servicesRes.count || 0,
        totalBooks: booksRes.count || 0,
        totalOrders: ordersRes.count || 0,
        totalRevenue,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-800"></div>
            <p className="text-gray-700">Verifica sessione admin...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!adminData) {
    return (
      <>
        <AdminLogin
          isOpen={showLoginModal}
          onClose={onClose}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b bg-gradient-to-r from-gray-800 to-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Pannello Amministratore</h2>
              <p className="text-gray-300 text-sm">Benvenuto, {adminData.full_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white bg-opacity-10 hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm">Esci</span>
            </button>
            <button
              onClick={onClose}
              className="hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'overview'
                ? 'text-rose-600 border-b-2 border-rose-600 bg-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="h-5 w-5 inline mr-2" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'users'
                ? 'text-rose-600 border-b-2 border-rose-600 bg-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="h-5 w-5 inline mr-2" />
            Utenti
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'content'
                ? 'text-rose-600 border-b-2 border-rose-600 bg-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ShoppingBag className="h-5 w-5 inline mr-2" />
            Contenuti
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'orders'
                ? 'text-rose-600 border-b-2 border-rose-600 bg-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <CheckCircle className="h-5 w-5 inline mr-2" />
            Ordini
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="h-8 w-8 text-blue-600" />
                    <span className="text-3xl font-bold text-blue-900">{stats.totalUsers}</span>
                  </div>
                  <h3 className="text-blue-800 font-semibold">Utenti Registrati</h3>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <ShoppingBag className="h-8 w-8 text-green-600" />
                    <span className="text-3xl font-bold text-green-900">{stats.totalProducts}</span>
                  </div>
                  <h3 className="text-green-800 font-semibold">Prodotti</h3>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                  <div className="flex items-center justify-between mb-2">
                    <Briefcase className="h-8 w-8 text-purple-600" />
                    <span className="text-3xl font-bold text-purple-900">{stats.totalServices}</span>
                  </div>
                  <h3 className="text-purple-800 font-semibold">Servizi</h3>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                  <div className="flex items-center justify-between mb-2">
                    <BookOpen className="h-8 w-8 text-orange-600" />
                    <span className="text-3xl font-bold text-orange-900">{stats.totalBooks}</span>
                  </div>
                  <h3 className="text-orange-800 font-semibold">Libri Digitali</h3>
                </div>

                <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-6 rounded-xl border border-pink-200">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle className="h-8 w-8 text-pink-600" />
                    <span className="text-3xl font-bold text-pink-900">{stats.totalOrders}</span>
                  </div>
                  <h3 className="text-pink-800 font-semibold">Ordini Totali</h3>
                </div>

                <div className="bg-gradient-to-br from-rose-50 to-rose-100 p-6 rounded-xl border border-rose-200">
                  <div className="flex items-center justify-between mb-2">
                    <BarChart3 className="h-8 w-8 text-rose-600" />
                    <span className="text-3xl font-bold text-rose-900">€{stats.totalRevenue.toFixed(2)}</span>
                  </div>
                  <h3 className="text-rose-800 font-semibold">Fatturato</h3>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Benvenuto nel Pannello Admin</h3>
                <p className="text-gray-700 mb-4">
                  Da qui puoi monitorare e gestire l'intera piattaforma Faz Woman. Usa le tab sopra per:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <span><strong>Utenti:</strong> Visualizza e gestisci gli utenti registrati</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <span><strong>Contenuti:</strong> Gestisci prodotti, servizi, libri e contenuti della piattaforma</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <span><strong>Ordini:</strong> Monitora gli ordini e le transazioni</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Gestione Utenti</h3>
              <p className="text-gray-600">
                Funzionalità di gestione utenti in sviluppo
              </p>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="text-center py-12">
              <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Gestione Contenuti</h3>
              <p className="text-gray-600">
                Funzionalità di gestione contenuti in sviluppo
              </p>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="text-center py-12">
              <CheckCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Gestione Ordini</h3>
              <p className="text-gray-600">
                Funzionalità di gestione ordini in sviluppo
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
