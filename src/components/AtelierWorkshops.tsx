import { useState, useEffect } from 'react';
import { X, Star, Clock, Users, MapPin, Calendar, Sparkles, Video, BookOpen, Filter, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface AtelierWorkshopsProps {
  isOpen: boolean;
  onClose: () => void;
}

type Workshop = {
  id: string;
  instructor_id: string;
  title: string;
  description: string;
  category: string;
  skill_level: string;
  max_participants: number;
  duration_hours: number;
  price: number;
  image_url: string;
  schedule: { date: string; spots_left: number }[];
  location_type: string;
  location_address?: string;
  materials_needed: string[];
  what_you_learn: string[];
  published: boolean;
  featured: boolean;
  total_bookings: number;
  average_rating: number;
  instructor?: {
    full_name: string;
    business_name?: string;
  };
};

export default function AtelierWorkshops({ isOpen, onClose }: AtelierWorkshopsProps) {
  const { user } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchWorkshops();
    }
  }, [isOpen, selectedCategory, selectedLevel]);

  const fetchWorkshops = async () => {
    let query = supabase
      .from('workshops')
      .select(`
        *,
        instructor:profiles!workshops_instructor_id_fkey(
          full_name
        )
      `)
      .eq('published', true)
      .order('featured', { ascending: false })
      .order('average_rating', { ascending: false });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    if (selectedLevel !== 'all') {
      query = query.eq('skill_level', selectedLevel);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching workshops:', error);
      return;
    }

    if (!data) {
      setWorkshops([]);
      return;
    }

    const workshopsWithInstructors = await Promise.all(
      data.map(async (workshop) => {
        const { data: sellerProfile } = await supabase
          .from('seller_profiles')
          .select('business_name')
          .eq('id', workshop.instructor_id)
          .maybeSingle();

        return {
          ...workshop,
          instructor: {
            full_name: workshop.instructor?.full_name || '',
            business_name: sellerProfile?.business_name
          }
        };
      })
    );

    setWorkshops(workshopsWithInstructors);
  };

  const handleBookWorkshop = async (workshopId: string, sessionDate: string) => {
    if (!user) {
      alert('Devi essere loggata per prenotare un workshop');
      return;
    }

    const workshop = workshops.find(w => w.id === workshopId);
    if (!workshop) return;

    const { error } = await supabase
      .from('workshop_bookings')
      .insert({
        workshop_id: workshopId,
        user_id: user.id,
        session_date: sessionDate,
        amount_paid: workshop.price,
        status: 'confirmed',
        payment_status: 'paid'
      });

    if (error) {
      console.error('Error booking workshop:', error);
      alert('Errore durante la prenotazione');
      return;
    }

    alert('Prenotazione confermata! Riceverai un\'email con i dettagli.');
    fetchWorkshops();
  };

  const categories = ['all', 'Arte', 'Cucina', 'Moda', 'Tecnologia', 'Business', 'Benessere'];
  const levels = ['all', 'Beginner', 'Intermediate', 'Advanced'];

  const levelLabels: { [key: string]: string } = {
    'all': 'Tutti i Livelli',
    'Beginner': 'Principiante',
    'Intermediate': 'Intermedio',
    'Advanced': 'Avanzato'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b p-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Sparkles className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">Atelier - Scuola delle Stelle</h2>
                <p className="text-sm opacity-90">Dove ogni donna può diventare maestra e star</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  <Plus className="h-5 w-5" />
                  Pubblica Workshop
                </button>
              )}
              <button onClick={onClose} className="text-white hover:text-gray-200">
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-b p-4 bg-gray-50">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:shadow-md transition-all"
            >
              <Filter className="h-4 w-4" />
              Filtri
            </button>

            {showFilters && (
              <>
                <div className="flex gap-2 overflow-x-auto">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                        selectedCategory === cat
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                          : 'bg-white border text-gray-700 hover:border-purple-300'
                      }`}
                    >
                      {cat === 'all' ? 'Tutte le Categorie' : cat}
                    </button>
                  ))}
                </div>

                <div className="w-full border-t pt-2 mt-2"></div>

                <div className="flex gap-2 overflow-x-auto">
                  {levels.map((level) => (
                    <button
                      key={level}
                      onClick={() => setSelectedLevel(level)}
                      className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                        selectedLevel === level
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                          : 'bg-white border text-gray-700 hover:border-purple-300'
                      }`}
                    >
                      {levelLabels[level]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {selectedWorkshop ? (
            <div className="max-w-4xl mx-auto">
              <button
                onClick={() => setSelectedWorkshop(null)}
                className="text-purple-600 hover:text-purple-700 mb-6 flex items-center gap-2 font-semibold"
              >
                ← Torna ai Workshop
              </button>

              <div className="bg-white rounded-xl overflow-hidden shadow-lg">
                {selectedWorkshop.image_url && (
                  <img
                    src={selectedWorkshop.image_url}
                    alt={selectedWorkshop.title}
                    className="w-full h-80 object-cover"
                  />
                )}

                <div className="p-8">
                  {selectedWorkshop.featured && (
                    <div className="flex items-center gap-2 text-purple-600 mb-4">
                      <Sparkles className="h-5 w-5 fill-current" />
                      <span className="font-bold text-sm uppercase">Workshop in Evidenza</span>
                    </div>
                  )}

                  <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    {selectedWorkshop.title}
                  </h1>

                  <div className="flex items-center gap-6 mb-6 pb-6 border-b">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500 fill-current" />
                      <span className="font-bold text-lg">{selectedWorkshop.average_rating.toFixed(1)}</span>
                      <span className="text-gray-600">({selectedWorkshop.total_bookings} studenti)</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-5 w-5" />
                      <span>{selectedWorkshop.duration_hours} ore</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="h-5 w-5" />
                      <span>Max {selectedWorkshop.max_participants} partecipanti</span>
                    </div>

                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                      {levelLabels[selectedWorkshop.skill_level]}
                    </span>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Insegnante</h3>
                    <p className="text-lg text-gray-700">
                      {selectedWorkshop.instructor?.business_name || selectedWorkshop.instructor?.full_name}
                    </p>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Descrizione</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {selectedWorkshop.description}
                    </p>
                  </div>

                  {selectedWorkshop.what_you_learn.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        Cosa Imparerai
                      </h3>
                      <ul className="space-y-2">
                        {selectedWorkshop.what_you_learn.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="text-purple-600 font-bold">✓</span>
                            <span className="text-gray-700">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedWorkshop.materials_needed.length > 0 && (
                    <div className="mb-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-3">Materiali Necessari</h3>
                      <ul className="space-y-2">
                        {selectedWorkshop.materials_needed.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-700">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mb-8 p-6 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="h-5 w-5 text-purple-600" />
                      <h3 className="text-xl font-bold text-gray-900">Modalità</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedWorkshop.location_type === 'Online' && <Video className="h-5 w-5 text-purple-600" />}
                      <span className="font-semibold text-gray-900">{selectedWorkshop.location_type}</span>
                      {selectedWorkshop.location_address && (
                        <span className="text-gray-600">- {selectedWorkshop.location_address}</span>
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Sessioni Disponibili</h3>
                    <div className="space-y-3">
                      {selectedWorkshop.schedule.map((session, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <Calendar className="h-5 w-5 text-purple-600" />
                            <div>
                              <p className="font-semibold text-gray-900">
                                {new Date(session.date).toLocaleDateString('it-IT', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                              <p className="text-sm text-gray-600">
                                {new Date(session.date).toLocaleTimeString('it-IT', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                            <span className="text-sm text-gray-600">
                              {session.spots_left} posti disponibili
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-2xl font-bold text-purple-600">
                              €{selectedWorkshop.price.toFixed(2)}
                            </span>
                            <button
                              onClick={() => handleBookWorkshop(selectedWorkshop.id, session.date)}
                              disabled={session.spots_left === 0}
                              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                                session.spots_left === 0
                                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
                              }`}
                            >
                              {session.spots_left === 0 ? 'Esaurito' : 'Prenota Ora'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {workshops.map((workshop) => (
                <div
                  key={workshop.id}
                  onClick={() => setSelectedWorkshop(workshop)}
                  className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all cursor-pointer group"
                >
                  {workshop.image_url && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={workshop.image_url}
                        alt={workshop.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      {workshop.featured && (
                        <div className="absolute top-3 right-3 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <Sparkles className="h-3 w-3 fill-current" />
                          Featured
                        </div>
                      )}
                      <div className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full text-xs font-bold text-purple-600">
                        {workshop.category}
                      </div>
                    </div>
                  )}

                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                      {workshop.title}
                    </h3>

                    <p className="text-sm text-gray-600 mb-4">
                      {workshop.instructor?.business_name || workshop.instructor?.full_name}
                    </p>

                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {workshop.description}
                    </p>

                    <div className="flex items-center justify-between mb-4 pb-4 border-b">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-bold text-sm">{workshop.average_rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-500">({workshop.total_bookings})</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{workshop.duration_hours}h</span>
                      </div>

                      <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-semibold">
                        {levelLabels[workshop.skill_level]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-purple-600">
                        €{workshop.price.toFixed(2)}
                      </span>
                      <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                        Scopri di Più
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {workshops.length === 0 && (
                <div className="col-span-full text-center py-16">
                  <BookOpen className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun workshop disponibile
                  </h3>
                  <p className="text-lg text-gray-600">
                    Prova a cambiare i filtri o torna più tardi
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
