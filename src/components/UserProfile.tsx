import { useState, useEffect, useRef } from 'react';
import { X, User, Camera, Mail, Save, Upload, Sparkles, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAvatarGallery, setShowAvatarGallery] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const avatarGallery = [
    { id: 1, url: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg', name: 'Elegante' },
    { id: 2, url: 'https://images.pexels.com/photos/3228213/pexels-photo-3228213.jpeg', name: 'Professionale' },
    { id: 3, url: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg', name: 'Naturale' },
    { id: 4, url: 'https://images.pexels.com/photos/3992656/pexels-photo-3992656.png', name: 'Artistica' },
    { id: 5, url: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg', name: 'Casual' },
    { id: 6, url: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg', name: 'Sorridente' },
    { id: 7, url: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg', name: 'Sofisticata' },
    { id: 8, url: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg', name: 'Chic' },
    { id: 9, url: 'https://images.pexels.com/photos/2726111/pexels-photo-2726111.jpeg', name: 'Moderna' },
    { id: 10, url: 'https://images.pexels.com/photos/1845534/pexels-photo-1845534.jpeg', name: 'Radiante' },
    { id: 11, url: 'https://images.pexels.com/photos/3307758/pexels-photo-3307758.jpeg', name: 'Allegra' },
    { id: 12, url: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg', name: 'Glamour' },
    { id: 13, url: 'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg', name: 'Energica' },
    { id: 14, url: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg', name: 'Boss' },
    { id: 15, url: 'https://images.pexels.com/photos/1542085/pexels-photo-1542085.jpeg', name: 'Luminosa' },
    { id: 16, url: 'https://images.pexels.com/photos/1270076/pexels-photo-1270076.jpeg', name: 'Fresca' },
    { id: 17, url: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg', name: 'Creativa' },
    { id: 18, url: 'https://images.pexels.com/photos/1722198/pexels-photo-1722198.jpeg', name: 'Serena' },
    { id: 19, url: 'https://images.pexels.com/photos/2128807/pexels-photo-2128807.jpeg', name: 'Trendy' },
    { id: 20, url: 'https://images.pexels.com/photos/2104252/pexels-photo-2104252.jpeg', name: 'Solare' }
  ];

  useEffect(() => {
    if (isOpen && user) {
      fetchProfile();
    }
  }, [isOpen, user]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error);
      return;
    }

    if (data) {
      setFullName(data.full_name || '');
      setAvatarUrl(data.avatar_url || '');
    }
  };

  const updateProfile = async () => {
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (error) {
      console.error('Error updating profile:', error);
      alert('Errore nell\'aggiornamento del profilo');
    } else {
      alert('Profilo aggiornato con successo!');
      setIsEditing(false);
    }

    setLoading(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Per favore seleziona un file immagine');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-y-auto ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-2xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <User className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Il Mio Profilo</h2>
              <p className="text-sm opacity-90">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-white hover:text-gray-200 transition-all"
              title={isFullscreen ? 'Riduci' : 'Ingrandisci'}
            >
              {isFullscreen ? <Minimize2 className="h-6 w-6" /> : <Maximize2 className="h-6 w-6" />}
            </button>
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="relative mb-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-32 h-32 rounded-full object-cover border-4 border-rose-200"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-rose-200">
                  {fullName?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              {isEditing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-rose-500 text-white p-2 rounded-full hover:bg-rose-600 transition-all shadow-lg"
                  title="Carica foto"
                >
                  <Camera className="h-5 w-5" />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {!isEditing && (
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {fullName || 'Nessun nome impostato'}
                </h3>
                <div className="flex items-center gap-2 text-gray-600 justify-center">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome completo
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Inserisci il tuo nome"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Foto Profilo
                </label>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Upload className="h-5 w-5 text-gray-600" />
                    <span className="text-gray-700 font-medium">
                      Carica foto dal dispositivo
                    </span>
                  </button>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">oppure</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAvatarGallery(!showAvatarGallery)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 rounded-lg hover:from-rose-200 hover:to-pink-200 transition-all font-medium"
                  >
                    <Sparkles className="h-5 w-5" />
                    <span>Scegli da Galleria Avatar ({avatarGallery.length} disponibili)</span>
                  </button>
                  {showAvatarGallery && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Scegli il tuo avatar:</p>
                      <div className="grid grid-cols-4 gap-3">
                        {avatarGallery.map((avatar) => (
                          <button
                            key={avatar.id}
                            type="button"
                            onClick={() => {
                              setAvatarUrl(avatar.url);
                              setShowAvatarGallery(false);
                            }}
                            className="group relative"
                            title={avatar.name}
                          >
                            <img
                              src={avatar.url}
                              alt={avatar.name}
                              className="w-full h-20 object-cover rounded-lg border-2 border-transparent hover:border-rose-500 transition-all cursor-pointer"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 rounded-lg transition-all flex items-center justify-center">
                              <span className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-all">
                                {avatar.name}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">oppure</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="Inserisci URL immagine personalizzato"
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                {avatarUrl && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-2">Anteprima:</p>
                    <img
                      src={avatarUrl}
                      alt="Preview"
                      className="w-24 h-24 rounded-full object-cover border-2 border-rose-200"
                      onError={() => alert('URL immagine non valido')}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    fetchProfile();
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                >
                  Annulla
                </button>
                <button
                  onClick={updateProfile}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Save className="h-5 w-5" />
                  {loading ? 'Salvataggio...' : 'Salva Modifiche'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6">
                <h4 className="font-bold text-gray-900 mb-4">Informazioni Account</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Email</span>
                    <span className="font-semibold text-gray-900">{user.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Nome completo</span>
                    <span className="font-semibold text-gray-900">
                      {fullName || 'Non impostato'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="w-full px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Modifica Profilo
              </button>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-sm text-amber-800">
                  <strong>Suggerimento:</strong> Completa il tuo profilo per aumentare la fiducia
                  nella community e migliorare le tue interazioni!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
