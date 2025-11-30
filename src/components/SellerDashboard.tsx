import { useState, useEffect } from 'react';
import { X, Plus, Edit, Trash2, Package, Calendar, Star, Palette, Eye } from 'lucide-react';
import { supabase, SellerProfile, Service, Booking } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import ShopCustomizer, { ShopSettings } from './ShopCustomizer';
import CustomShopView from './CustomShopView';

interface SellerDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SellerDashboard({ isOpen, onClose }: SellerDashboardProps) {
  const { user } = useAuth();
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'services' | 'bookings' | 'profile'>('services');
  const [showCreateService, setShowCreateService] = useState(false);
  const [showCreateProfile, setShowCreateProfile] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [showShopPreview, setShowShopPreview] = useState(false);
  const [previewSettings, setPreviewSettings] = useState<ShopSettings | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchSellerProfile();
      fetchServices();
      fetchBookings();
    }
  }, [isOpen, user]);

  const fetchSellerProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('seller_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setSellerProfile(data);
    if (!data) {
      setShowCreateProfile(true);
    }
  };

  const fetchServices = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setServices(data);
  };

  const fetchBookings = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('bookings')
      .select(`
        *,
        service:services(*),
        buyer:profiles(*)
      `)
      .eq('seller_id', user.id)
      .order('scheduled_at', { ascending: false });

    if (data) setBookings(data as any);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Venditrice</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {!sellerProfile ? (
          <div className="flex-1 p-6 flex items-center justify-center">
            <div className="text-center max-w-md">
              <Package className="h-24 w-24 text-gray-300 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Diventa una Venditrice
              </h3>
              <p className="text-gray-600 mb-6">
                Inizia a vendere i tuoi prodotti, servizi e competenze professionali sulla piattaforma.
              </p>
              <CreateSellerProfileForm
                onSuccess={() => {
                  fetchSellerProfile();
                  setShowCreateProfile(false);
                }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="border-b">
              <div className="px-6 flex gap-4">
                <button
                  onClick={() => setActiveTab('services')}
                  className={`py-4 px-6 border-b-2 font-medium transition-colors ${
                    activeTab === 'services'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  I Miei Servizi
                </button>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`py-4 px-6 border-b-2 font-medium transition-colors ${
                    activeTab === 'bookings'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Prenotazioni
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`py-4 px-6 border-b-2 font-medium transition-colors ${
                    activeTab === 'profile'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Profilo Venditrice
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'services' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">I Tuoi Servizi</h3>
                    <button
                      onClick={() => setShowCreateService(true)}
                      className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-4 py-2 rounded-lg hover:shadow-md transition-all flex items-center gap-2"
                    >
                      <Plus className="h-5 w-5" />
                      Nuovo Servizio
                    </button>
                  </div>

                  {showCreateService && (
                    <div className="mb-6 bg-gray-50 rounded-xl p-6">
                      <CreateServiceForm
                        onSuccess={() => {
                          fetchServices();
                          setShowCreateService(false);
                        }}
                        onCancel={() => setShowCreateService(false)}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <div key={service.id} className="border rounded-xl p-4">
                        <div className="flex gap-4">
                          <img
                            src={service.image_url || 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg'}
                            alt={service.title}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">{service.title}</h4>
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              {service.description}
                            </p>
                            <p className="text-lg font-bold text-rose-600 mb-2">
                              €{service.price.toFixed(2)}
                            </p>
                            <span
                              className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                                service.active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {service.active ? 'Attivo' : 'Disattivo'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {services.length === 0 && !showCreateService && (
                    <div className="text-center py-12 text-gray-500">
                      <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                      <p>Nessun servizio creato ancora</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'bookings' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Le Tue Prenotazioni</h3>
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="border rounded-xl p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{booking.service?.title}</h4>
                            <p className="text-sm text-gray-600">
                              Cliente: {booking.buyer?.full_name}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              booking.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : booking.status === 'confirmed'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {booking.status === 'pending' && 'In Attesa'}
                            {booking.status === 'confirmed' && 'Confermata'}
                            {booking.status === 'completed' && 'Completata'}
                            {booking.status === 'cancelled' && 'Annullata'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(booking.scheduled_at).toLocaleString('it-IT')}
                          </span>
                          <span className="font-bold text-gray-900">€{booking.amount.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {bookings.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                      <p>Nessuna prenotazione ancora</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && sellerProfile && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Il Tuo Profilo Venditrice</h3>

                  <div className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Palette className="h-8 w-8 text-purple-600" />
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg">Personalizza il Tuo Shop</h4>
                          <p className="text-sm text-gray-600">Crea un'esperienza unica con colori e stile personalizzati</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowCustomizer(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                      >
                        <Palette className="h-5 w-5" />
                        Personalizza Shop
                      </button>
                      <button
                        onClick={() => {
                          setPreviewSettings(null);
                          setShowShopPreview(true);
                        }}
                        className="flex items-center gap-2 px-6 py-3 border-2 border-purple-500 text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition-all"
                      >
                        <Eye className="h-5 w-5" />
                        Visualizza Shop
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border rounded-xl p-6">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Nome Business</label>
                        <p className="text-lg text-gray-900">{sellerProfile.business_name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Valutazione</label>
                        <div className="flex items-center gap-2">
                          <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                          <span className="text-lg font-bold text-gray-900">
                            {sellerProfile.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="text-sm font-medium text-gray-700">Bio</label>
                      <p className="text-gray-900">{sellerProfile.bio}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Specializzazioni</label>
                      <div className="flex flex-wrap gap-2">
                        {sellerProfile.specializations.map((spec, idx) => (
                          <span
                            key={idx}
                            className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <ShopCustomizer
        isOpen={showCustomizer}
        onClose={() => setShowCustomizer(false)}
        onPreview={(settings) => {
          setPreviewSettings(settings);
          setShowCustomizer(false);
          setShowShopPreview(true);
        }}
      />

      <CustomShopView
        isOpen={showShopPreview}
        onClose={() => {
          setShowShopPreview(false);
          setPreviewSettings(null);
        }}
        sellerId={user?.id}
        previewSettings={previewSettings}
      />
    </div>
  );
}

function CreateSellerProfileForm({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await supabase.from('seller_profiles').insert({
        id: user.id,
        business_name: businessName,
        bio,
      });

      onSuccess();
    } catch (error) {
      console.error('Error creating seller profile:', error);
      alert('Errore nella creazione del profilo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nome del tuo Business</label>
        <input
          type="text"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Bio Professionale</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
      >
        {loading ? 'Creazione...' : 'Crea Profilo Venditrice'}
      </button>
    </form>
  );
}

function CreateServiceForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('consulenza');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('60');
  const [deliveryType, setDeliveryType] = useState<'video_call' | 'chat' | 'digital' | 'in_person'>('video_call');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await supabase.from('services').insert({
        seller_id: user.id,
        title,
        description,
        category,
        price: parseFloat(price),
        duration_minutes: parseInt(duration),
        delivery_type: deliveryType,
      });

      onSuccess();
    } catch (error) {
      console.error('Error creating service:', error);
      alert('Errore nella creazione del servizio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Titolo Servizio</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            required
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="consulenza">Consulenza</option>
            <option value="coaching">Coaching</option>
            <option value="formazione">Formazione</option>
            <option value="design">Design</option>
            <option value="marketing">Marketing</option>
            <option value="benessere">Benessere</option>
            <option value="altro">Altro</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Consegna</label>
          <select
            value={deliveryType}
            onChange={(e) => setDeliveryType(e.target.value as any)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="video_call">Video Call</option>
            <option value="chat">Chat</option>
            <option value="digital">Digitale</option>
            <option value="in_person">Di Persona</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo (€)</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Durata (minuti)</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            required
          />
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-all"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white py-2 rounded-lg hover:shadow-md transition-all disabled:opacity-50"
        >
          {loading ? 'Creazione...' : 'Crea Servizio'}
        </button>
      </div>
    </form>
  );
}
