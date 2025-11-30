import { ShoppingCart, User, LogOut, Search, Menu, X, MessageCircle, Book, AlertTriangle, GraduationCap, ChevronDown, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

interface NavbarProps {
  onAuthClick: () => void;
  onCartClick: () => void;
  onProfileClick: () => void;
  onChatClick: () => void;
  onLibraryClick: () => void;
  onSOSClick: () => void;
  onAtelierClick: () => void;
  onAdminClick: () => void;
  cartItemCount: number;
  onSearch: (query: string) => void;
}

export default function Navbar({
  onAuthClick,
  onProfileClick,
  onChatClick,
  onLibraryClick,
  onSOSClick,
  onAtelierClick,
  onAdminClick,
  cartItemCount,
}: NavbarProps) {
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent">
            Faz Woman
          </h1>

          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <button
                  onClick={onSOSClick}
                  className="flex items-center space-x-2 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold animate-pulse hover:animate-none transition-all"
                >
                  <AlertTriangle className="h-5 w-5" />
                  <span>SOS</span>
                </button>
                <button onClick={onChatClick} className="flex items-center space-x-2 text-gray-700 hover:text-rose-600">
                  <MessageCircle className="h-5 w-5" />
                  <span>Chat</span>
                </button>
                <button onClick={onLibraryClick} className="flex items-center space-x-2 text-gray-700 hover:text-rose-600">
                  <Book className="h-5 w-5" />
                  <span>Libreria</span>
                </button>
                <button onClick={onAtelierClick} className="flex items-center space-x-2 text-gray-700 hover:text-purple-600">
                  <GraduationCap className="h-5 w-5" />
                  <span>Atelier</span>
                </button>
                <button onClick={onAdminClick} className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-lg hover:shadow-lg transition-all">
                  <Shield className="h-5 w-5" />
                  <span>Admin</span>
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full hover:shadow-lg transition-all"
                  >
                    <User className="h-5 w-5" />
                    <span>Profilo</span>
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border py-2 z-50">
                      <button
                        onClick={() => {
                          onProfileClick();
                          setShowProfileMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-rose-50 hover:text-rose-600 flex items-center gap-2"
                      >
                        <User className="h-4 w-4" />
                        Il Mio Profilo
                      </button>
                      <button
                        onClick={() => {
                          signOut();
                          setShowProfileMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-rose-50 hover:text-rose-600 flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        Esci
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={onAuthClick}
                className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all"
              >
                Accedi
              </button>
            )}
          </div>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t py-4">
            {user ? (
              <div className="space-y-2 px-4">
                <button
                  onClick={() => {
                    onProfileClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
                >
                  <User className="h-5 w-5" />
                  <span>Il Mio Profilo</span>
                </button>
                <button
                  onClick={() => {
                    onSOSClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all"
                >
                  <AlertTriangle className="h-5 w-5" />
                  <span>SOS Emergenza</span>
                </button>
                <button
                  onClick={() => {
                    onChatClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Chat</span>
                </button>
                <button
                  onClick={() => {
                    onLibraryClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
                >
                  <Book className="h-5 w-5" />
                  <span>Libreria Digitale</span>
                </button>
                <button
                  onClick={() => {
                    onAtelierClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition-all"
                >
                  <GraduationCap className="h-5 w-5" />
                  <span>Atelier Workshop</span>
                </button>
                <button
                  onClick={() => {
                    onAdminClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  <Shield className="h-5 w-5" />
                  <span>Admin Panel</span>
                </button>
                <button
                  onClick={() => {
                    signOut();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Esci</span>
                </button>
              </div>
            ) : (
              <div className="px-4">
                <button
                  onClick={() => {
                    onAuthClick();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white px-6 py-3 rounded-full hover:shadow-lg transition-all"
                >
                  Accedi
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
