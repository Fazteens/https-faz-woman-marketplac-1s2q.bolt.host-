import { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Video, MessageCircle, Package, User, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { supabase, Service, SellerProfile, Profile } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ServicesMarketplaceProps {
  isOpen: boolean;
  onClose: () => void;
}

type ServiceWithSeller = Service & {
  seller_profile?: SellerProfile & {
    profile?: Profile;
  };
};

export default function ServicesMarketplace({ isOpen, onClose }: ServicesMarketplaceProps) {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceWithSeller[]>([]);
  const [selectedService, setSelectedService] = useState<ServiceWithSeller | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchServices();
    }
  }, [isOpen, selectedCategory]);

  const fetchServices = async () => {
    let query = supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching services:', error);
      return;
    }

    if (!data) {
      setServices([]);
      return;
    }

    const servicesWithSellerProfiles = await Promise.all(
      data.map(async (service) => {
        const { data: sellerProfile } = await supabase
          .from('seller_profiles')
          .select('*')
          .eq('id', service.seller_id)
          .maybeSingle();

        return {
          ...service,
          seller_profile: sellerProfile ? {
            ...sellerProfile,
            profile: service.seller
          } : null
        };
      })
    );

    setServices(servicesWithSellerProfiles as any);
  };

  const handleServiceClick = (service: ServiceWithSeller) => {
    setSelectedService(service);
  };

  const handleBook = () => {
    if (!user) {
      alert('Devi essere loggata per prenotare un servizio');
      return;
    }
    setShowBookingForm(true);
  };

  const getDeliveryTypeIcon = (type: string) => {
    switch (type) {
      case 'video_call':
        return <Video className="h-4 w-4" />;
      case 'chat':
        return <MessageCircle className="h-4 w-4" />;
      case 'digital':
        return <Package className="h-4 w-4" />;
      case 'in_person':
        return <User className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getDeliveryTypeLabel = (type: string) => {
    switch (type) {
      case 'video_call':
        return 'Video Call';
      case 'chat':
        return 'Chat';
      case 'digital':
        return 'Digitale';
      case 'in_person':
        return 'Di Persona';
      default:
        return type;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-hidden flex flex-col ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-6xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Servizi Professionali</h2>
          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Pubblica Servizio
              </button>
            )}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-gray-600 hover:text-gray-900 transition-all"
              title={isFullscreen ? 'Riduci' : 'Ingrandisci'}
            >
              {isFullscreen ? <Minimize2 className="h-6 w-6" /> : <Maximize2 className="h-6 w-6" />}
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="border-b p-4">
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'consulenza', 'coaching', 'formazione', 'design', 'marketing', 'benessere', 'altro'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'Tutti' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {showCreateForm ? (
            <CreateServiceForm
              onSuccess={() => {
                setShowCreateForm(false);
                fetchServices();
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          ) : selectedService && !showBookingForm ? (
            <div>
              <button
                onClick={() => setSelectedService(null)}
                className="text-rose-600 hover:text-rose-700 mb-4"
              >
                ← Torna ai servizi
              </button>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <img
                    src={selectedService.image_url || 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg'}
                    alt={selectedService.title}
                    className="w-full aspect-video object-cover rounded-xl mb-4"
                  />

                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Informazioni Venditrice</h3>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {selectedService.seller_profile?.profile?.full_name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {selectedService.seller_profile?.business_name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {selectedService.seller_profile?.profile?.full_name}
                        </p>
                      </div>
                    </div>
                    {selectedService.seller_profile && (
                      <>
                        <div className="flex items-center gap-2 mb-3">
                          <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold text-gray-900">
                            {selectedService.seller_profile.rating.toFixed(1)}
                          </span>
                          <span className="text-sm text-gray-600">
                            ({selectedService.seller_profile.total_sales} vendite)
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{selectedService.seller_profile.bio}</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-4">{selectedService.title}</h1>

                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-3xl font-bold text-rose-600">
                      €{selectedService.price.toFixed(2)}
                    </span>
                    <span className="flex items-center gap-1 text-gray-600">
                      <Clock className="h-4 w-4" />
                      {selectedService.duration_minutes} min
                    </span>
                    <span className="flex items-center gap-1 text-gray-600">
                      {getDeliveryTypeIcon(selectedService.delivery_type)}
                      {getDeliveryTypeLabel(selectedService.delivery_type)}
                    </span>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Descrizione</h3>
                    <p className="text-gray-600 leading-relaxed">{selectedService.description}</p>
                  </div>

                  <button
                    onClick={handleBook}
                    className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-4 rounded-full font-semibold hover:shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Calendar className="h-5 w-5" />
                    Prenota Ora
                  </button>
                </div>
              </div>
            </div>
          ) : showBookingForm && selectedService ? (
            <BookingForm
              service={selectedService}
              onSuccess={() => {
                setShowBookingForm(false);
                setSelectedService(null);
                alert('Prenotazione effettuata con successo!');
              }}
              onCancel={() => setShowBookingForm(false)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleServiceClick(service)}
                  className="bg-white border rounded-xl overflow-hidden hover:shadow-xl transition-all cursor-pointer"
                >
                  <img
                    src={service.image_url || 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg'}
                    alt={service.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">{service.title}</h3>
                      {service.seller_profile && (
                        <div className="flex items-center gap-1 ml-2">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold">
                            {service.seller_profile.rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mb-3">
                      {service.seller_profile?.business_name}
                    </p>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{service.description}</p>

                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-rose-600">
                        €{service.price.toFixed(2)}
                      </span>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        {service.duration_minutes}min
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {services.length === 0 && !selectedService && (
            <div className="text-center py-16">
              <Package className="h-24 w-24 mx-auto mb-6 text-gray-300" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Nessun servizio disponibile
              </h3>
              <p className="text-lg text-gray-600 mb-6">
                {selectedCategory === 'all'
                  ? 'Sii la prima a offrire i tuoi servizi professionali!'
                  : 'Nessun servizio disponibile in questa categoria'}
              </p>
              {user && (
                <button
                  onClick={onClose}
                  className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
                >
                  Diventa Venditrice
                </button>
              )}
              {!user && (
                <p className="text-gray-500">
                  Registrati per iniziare a vendere i tuoi servizi
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookingForm({
  service,
  onSuccess,
  onCancel,
}: {
  service: Service;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { user } = useAuth();
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

      await supabase.from('bookings').insert({
        service_id: service.id,
        buyer_id: user.id,
        seller_id: service.seller_id,
        scheduled_at: scheduledAt,
        amount: service.price,
        notes,
      });

      onSuccess();
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Errore nella prenotazione');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Prenota: {service.title}</h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gray-50 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Dettagli Appuntamento</h4>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                min={today}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ora</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Note per la venditrice (opzionale)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Aggiungi eventuali richieste o informazioni..."
            />
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Riepilogo</h4>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Servizio:</span>
              <span className="font-semibold text-gray-900">{service.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Durata:</span>
              <span className="font-semibold text-gray-900">{service.duration_minutes} minuti</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-semibold text-gray-900">Totale:</span>
              <span className="font-bold text-rose-600">€{service.price.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-full font-semibold hover:bg-gray-50 transition-all"
          >
            Annulla
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-full font-semibold hover:shadow-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Prenotazione...' : 'Conferma Prenotazione'}
          </button>
        </div>
      </form>
    </div>
  );
}

function CreateServiceForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'consulenza',
    price: '',
    duration_minutes: '',
    delivery_type: 'video_call',
    image_url: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from('services')
      .insert({
        seller_id: user.id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: parseFloat(formData.price),
        duration_minutes: parseInt(formData.duration_minutes),
        delivery_type: formData.delivery_type,
        image_url: formData.image_url,
        active: true
      });

    setLoading(false);

    if (error) {
      alert('Errore nella pubblicazione: ' + error.message);
      return;
    }

    alert('Servizio pubblicato con successo!');
    onSuccess();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Pubblica il Tuo Servizio</h3>
        <button
          onClick={onCancel}
          className="text-gray-600 hover:text-gray-800"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Informazioni Principali</h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Titolo del Servizio *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Es: Consulenza Business 1:1"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Descrizione Completa *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={5}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Descrivi dettagliatamente il tuo servizio, cosa include, cosa otterranno i clienti..."
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Categoria *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="consulenza">Consulenza</option>
                  <option value="coaching">Coaching</option>
                  <option value="formazione">Formazione</option>
                  <option value="design">Design</option>
                  <option value="marketing">Marketing</option>
                  <option value="benessere">Benessere</option>
                  <option value="wellness">Wellness</option>
                  <option value="altro">Altro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tipo di Consegna *
                </label>
                <select
                  value={formData.delivery_type}
                  onChange={(e) => setFormData({ ...formData, delivery_type: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="video_call">Video Call</option>
                  <option value="chat">Chat</option>
                  <option value="digital">Prodotto Digitale</option>
                  <option value="in_person">Di Persona</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Prezzo e Durata</h4>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Prezzo (€) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="99.00"
              />
              <p className="text-xs text-gray-600 mt-1">
                Inserisci il prezzo per una sessione o per il servizio completo
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Durata (minuti) *
              </label>
              <input
                type="number"
                min="15"
                step="15"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="60"
              />
              <p className="text-xs text-gray-600 mt-1">
                Durata tipica di una sessione in minuti
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Immagine di Copertina</h4>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              URL Immagine *
            </label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              required
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="https://example.com/image.jpg"
            />
            <p className="text-xs text-gray-600 mt-1">
              Consigliato: immagine orizzontale 16:9, minimo 1280x720px
            </p>
          </div>

          {formData.image_url && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Anteprima:</p>
              <img
                src={formData.image_url}
                alt="Preview"
                className="w-full aspect-video object-cover rounded-lg"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg';
                }}
              />
            </div>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <h4 className="font-bold text-yellow-900 mb-2">Suggerimenti per una Pubblicazione Efficace</h4>
          <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
            <li>Usa un titolo chiaro e specifico che comunica subito il valore</li>
            <li>Descrivi dettagliatamente cosa include il servizio e i benefici per il cliente</li>
            <li>Scegli un'immagine professionale e pertinente</li>
            <li>Imposta un prezzo competitivo basato sul valore che offri</li>
            <li>Sii precisa sulla durata per gestire le aspettative</li>
          </ul>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            Annulla
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-xl transition-all disabled:opacity-50"
          >
            {loading ? 'Pubblicazione...' : 'Pubblica Servizio'}
          </button>
        </div>
      </form>
    </div>
  );
}
