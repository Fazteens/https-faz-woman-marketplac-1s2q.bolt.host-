import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import Chat from './components/Chat';
import VideoChat from './components/VideoChat';
import DigitalLibrary from './components/DigitalLibrary';
import SellerDashboard from './components/SellerDashboard';
import ServicesMarketplace from './components/ServicesMarketplace';
import FeaturedShowcase from './components/FeaturedShowcase';
import PodcastLibrary from './components/PodcastLibrary';
import AdviceSection from './components/AdviceSection';
import ProductsMarketplace from './components/ProductsMarketplace';
import SocialFeed from './components/SocialFeed';
import SOSEmergency from './components/SOSEmergency';
import AtelierWorkshops from './components/AtelierWorkshops';
import UserProfile from './components/UserProfile';
import AdminPanel from './components/AdminPanel';
import { Briefcase, BookOpen, MessageCircle, Store, Headphones, Sparkles, ShoppingBag, Users, GraduationCap } from 'lucide-react';

function MarketplaceContent() {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showVideoChat, setShowVideoChat] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showSellerDashboard, setShowSellerDashboard] = useState(false);
  const [showServicesMarketplace, setShowServicesMarketplace] = useState(false);
  const [showPodcasts, setShowPodcasts] = useState(false);
  const [showAdvice, setShowAdvice] = useState(false);
  const [showProducts, setShowProducts] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [showAtelier, setShowAtelier] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [videoRoomId, setVideoRoomId] = useState('');

  const handleStartVideo = (roomId: string) => {
    setVideoRoomId(roomId);
    setShowChat(false);
    setShowVideoChat(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        onAuthClick={() => setShowAuthModal(true)}
        onCartClick={() => {}}
        onProfileClick={() => setShowProfile(true)}
        onChatClick={() => setShowChat(true)}
        onLibraryClick={() => setShowLibrary(true)}
        onSOSClick={() => setShowSOS(true)}
        onAtelierClick={() => setShowAtelier(true)}
        onAdminClick={() => setShowAdmin(true)}
        cartItemCount={0}
        onSearch={() => {}}
      />

      <div className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-10 left-10 w-72 h-72 bg-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
          <div className="absolute top-20 right-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-40 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <div className="flex justify-center gap-8 mb-8">
              <div className="relative w-24 h-24 animate-bounce-slow">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-pink-600 rounded-full opacity-75"></div>
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                  <span className="text-3xl">💃</span>
                </div>
              </div>
              <div className="relative w-24 h-24 animate-bounce-slow animation-delay-1000">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-rose-600 rounded-full opacity-75"></div>
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                  <span className="text-3xl">💃</span>
                </div>
              </div>
              <div className="relative w-24 h-24 animate-bounce-slow animation-delay-2000">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-600 rounded-full opacity-75"></div>
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                  <span className="text-3xl">💃</span>
                </div>
              </div>
            </div>

            <div className="inline-block mb-6 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full shadow-lg">
              <p className="text-white font-bold text-lg">🚺 Piattaforma Esclusiva per Donne 🚺</p>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in">
              Benvenuta su
              <span className="block bg-gradient-to-r from-rose-500 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                Faz Woman
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-700 mb-4 max-w-3xl mx-auto font-medium">
              Il marketplace dove le donne celebrano e condividono la loro professionalità
            </p>
            <p className="text-lg text-gray-600 mb-4 max-w-2xl mx-auto">
              Consulenze, coaching, formazione, prodotti digitali e molto altro
            </p>
            <p className="text-base text-rose-700 font-semibold mb-8 max-w-2xl mx-auto bg-rose-100 py-3 px-6 rounded-lg">
              ⚠️ Accesso riservato esclusivamente alle donne
            </p>

            {!user && (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-gradient-to-r from-rose-500 via-pink-600 to-purple-600 text-white px-12 py-4 rounded-full text-lg font-semibold hover:shadow-2xl transition-all duration-300 transform hover:scale-105 animate-pulse-gentle"
              >
                Inizia Ora - È Gratis!
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Scopri Cosa Puoi Fare
          </h2>
          <p className="text-xl text-gray-600">
            Esplora servizi, prodotti e opportunità create da donne per donne
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <button
            onClick={() => setShowServicesMarketplace(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Briefcase className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Servizi</h3>
            <p className="text-gray-600 text-sm text-center">
              Consulenze e coaching
            </p>
          </button>

          <button
            onClick={() => setShowPodcasts(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Headphones className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Podcast</h3>
            <p className="text-gray-600 text-sm text-center">
              Ascolta le professioniste
            </p>
          </button>

          <button
            onClick={() => setShowProducts(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <ShoppingBag className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Shop</h3>
            <p className="text-gray-600 text-sm text-center">
              Prodotti per donne
            </p>
          </button>

          <button
            onClick={() => setShowAdvice(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Consigli</h3>
            <p className="text-gray-600 text-sm text-center">
              Da donna a donna
            </p>
          </button>

          <button
            onClick={() => setShowLibrary(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <BookOpen className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Libri</h3>
            <p className="text-gray-600 text-sm text-center">
              E-book e guide digitali
            </p>
          </button>

          <button
            onClick={() => setShowSocial(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Users className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Social</h3>
            <p className="text-gray-600 text-sm text-center">
              Community di donne
            </p>
          </button>

          <button
            onClick={() => user ? setShowChat(true) : setShowAuthModal(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <MessageCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Chat</h3>
            <p className="text-gray-600 text-sm text-center">
              Messaggi privati
            </p>
          </button>

          <button
            onClick={() => setShowAtelier(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Atelier</h3>
            <p className="text-gray-600 text-sm text-center">
              Workshop e corsi
            </p>
          </button>

          <button
            onClick={() => user ? setShowSellerDashboard(true) : setShowAuthModal(true)}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all text-left group"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Store className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Vendi</h3>
            <p className="text-gray-600 text-sm text-center">
              Diventa venditrice
            </p>
          </button>
        </div>

        <FeaturedShowcase />

        <div className="mb-12 p-6 bg-red-50 border-2 border-red-400 rounded-2xl max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-red-800 mb-3 flex items-center justify-center gap-2">
            <span>⚠️</span>
            <span>AVVISO LEGALE IMPORTANTE</span>
            <span>⚠️</span>
          </h3>
          <p className="text-red-700 text-sm leading-relaxed">
            Questa piattaforma è riservata esclusivamente alle donne. La registrazione con dati falsi,
            l'utilizzo di identità ingannevoli o la dichiarazione mendace del proprio genere costituisce
            una grave violazione dei nostri Termini di Servizio. Chiunque si registri falsamente dichiarando
            di essere donna quando non lo è, sarà perseguibile penalmente ed economicamente secondo le leggi
            vigenti in materia di frode, violazione della privacy e appropriazione indebita di identità.
          </p>
        </div>

        <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Condividi la Tua Professionalità
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Ogni donna ha competenze uniche da condividere. Che tu sia coach, consulente,
            formatrice, designer o esperta in qualsiasi campo, questa è la tua piattaforma.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <button
              onClick={() => user ? setShowProfile(true) : setShowAuthModal(true)}
              className="bg-white p-6 rounded-xl hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer"
            >
              <div className="text-4xl font-bold text-rose-600 mb-2">1</div>
              <h4 className="font-semibold text-gray-900 mb-2">Crea il Tuo Profilo</h4>
              <p className="text-sm text-gray-600">
                Registrati e imposta il tuo profilo venditrice
              </p>
              <div className="mt-4 text-rose-600 font-semibold text-sm">
                {user ? 'Vai al Profilo →' : 'Registrati Ora →'}
              </div>
            </button>
            <button
              onClick={() => user ? setShowSellerDashboard(true) : setShowAuthModal(true)}
              className="bg-white p-6 rounded-xl hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer"
            >
              <div className="text-4xl font-bold text-rose-600 mb-2">2</div>
              <h4 className="font-semibold text-gray-900 mb-2">Offri i Tuoi Servizi</h4>
              <p className="text-sm text-gray-600">
                Crea annunci per consulenze, corsi, prodotti digitali
              </p>
              <div className="mt-4 text-rose-600 font-semibold text-sm">
                {user ? 'Crea Annuncio →' : 'Accedi Prima →'}
              </div>
            </button>
            <button
              onClick={() => user ? setShowSellerDashboard(true) : setShowAuthModal(true)}
              className="bg-white p-6 rounded-xl hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer"
            >
              <div className="text-4xl font-bold text-rose-600 mb-2">3</div>
              <h4 className="font-semibold text-gray-900 mb-2">Inizia a Guadagnare</h4>
              <p className="text-sm text-gray-600">
                Ricevi prenotazioni e connettiti con clienti
              </p>
              <div className="mt-4 text-rose-600 font-semibold text-sm">
                {user ? 'Dashboard Vendite →' : 'Inizia Ora →'}
              </div>
            </button>
          </div>

          {user && (
            <button
              onClick={() => setShowSellerDashboard(true)}
              className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all"
            >
              Accedi alla Dashboard Venditrice
            </button>
          )}
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <SOSEmergency
        isOpen={showSOS}
        onClose={() => setShowSOS(false)}
      />
      <Chat
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        onStartVideo={handleStartVideo}
      />
      <VideoChat
        isOpen={showVideoChat}
        onClose={() => setShowVideoChat(false)}
        roomId={videoRoomId}
      />
      <DigitalLibrary
        isOpen={showLibrary}
        onClose={() => setShowLibrary(false)}
      />
      <SellerDashboard
        isOpen={showSellerDashboard}
        onClose={() => setShowSellerDashboard(false)}
      />
      <ServicesMarketplace
        isOpen={showServicesMarketplace}
        onClose={() => setShowServicesMarketplace(false)}
      />
      <PodcastLibrary
        isOpen={showPodcasts}
        onClose={() => setShowPodcasts(false)}
      />
      <AdviceSection
        isOpen={showAdvice}
        onClose={() => setShowAdvice(false)}
      />
      <ProductsMarketplace
        isOpen={showProducts}
        onClose={() => setShowProducts(false)}
      />
      <SocialFeed
        isOpen={showSocial}
        onClose={() => setShowSocial(false)}
      />
      <AtelierWorkshops
        isOpen={showAtelier}
        onClose={() => setShowAtelier(false)}
      />
      <UserProfile
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
      <AdminPanel
        isOpen={showAdmin}
        onClose={() => setShowAdmin(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <MarketplaceContent />
    </AuthProvider>
  );
}

export default App;
