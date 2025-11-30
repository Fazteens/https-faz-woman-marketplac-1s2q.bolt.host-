import { useState, useEffect } from 'react';
import { X, Play, Pause, Heart, Clock, Headphones, TrendingUp, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import PodcastRecorder from './PodcastRecorder';

interface PodcastLibraryProps {
  isOpen: boolean;
  onClose: () => void;
}

type Podcast = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  cover_image_url: string;
  audio_url: string;
  duration_seconds: number;
  episode_number: number | null;
  season_number: number | null;
  category: string;
  tags: string[];
  play_count: number;
  featured: boolean;
  creator?: {
    full_name: string;
    business_name?: string;
  };
  is_liked?: boolean;
};

export default function PodcastLibrary({ isOpen, onClose }: PodcastLibraryProps) {
  const { user } = useAuth();
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPodcast, setSelectedPodcast] = useState<Podcast | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showRecorder, setShowRecorder] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<{video: Blob, thumbnail: Blob} | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchPodcasts();
    }
  }, [isOpen, selectedCategory, user]);

  const fetchPodcasts = async () => {
    let query = supabase
      .from('podcasts')
      .select(`
        *,
        creator:profiles!podcasts_creator_id_fkey(
          full_name
        )
      `)
      .eq('published', true)
      .order('published_at', { ascending: false });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching podcasts:', error);
      return;
    }

    if (!data) {
      setPodcasts([]);
      return;
    }

    const podcastsWithCreators = await Promise.all(
      data.map(async (podcast) => {
        const { data: sellerProfile } = await supabase
          .from('seller_profiles')
          .select('business_name')
          .eq('id', podcast.creator_id)
          .maybeSingle();

        return {
          ...podcast,
          creator: {
            full_name: podcast.creator?.full_name || '',
            business_name: sellerProfile?.business_name
          }
        };
      })
    );

    if (user) {
      const podcastIds = podcastsWithCreators.map(p => p.id);
      const { data: likes } = await supabase
        .from('podcast_likes')
        .select('podcast_id')
        .eq('user_id', user.id)
        .in('podcast_id', podcastIds);

      const likedIds = new Set(likes?.map(l => l.podcast_id));

      const podcastsWithLikes = podcastsWithCreators.map(p => ({
        ...p,
        is_liked: likedIds.has(p.id)
      }));

      setPodcasts(podcastsWithLikes);
    } else {
      setPodcasts(podcastsWithCreators.map(p => ({
        ...p,
        is_liked: false
      })));
    }
  };

  const handleLike = async (podcastId: string) => {
    if (!user) {
      alert('Devi essere loggata per mettere mi piace');
      return;
    }

    const podcast = podcasts.find(p => p.id === podcastId);
    if (!podcast) return;

    if (podcast.is_liked) {
      await supabase
        .from('podcast_likes')
        .delete()
        .eq('podcast_id', podcastId)
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('podcast_likes')
        .insert({ podcast_id: podcastId, user_id: user.id });
    }

    fetchPodcasts();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-hidden flex flex-col ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-6xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <Headphones className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Podcast Faz Woman</h2>
              <p className="text-sm opacity-90">Ascolta le voci delle professioniste</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowPublishForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-rose-600 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  <Plus className="h-5 w-5" />
                  Pubblica Podcast
                </button>
              </div>
            )}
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

        <div className="border-b p-4">
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'Business', 'Leadership', 'Marketing', 'Wellness'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'Tutti' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {showPublishForm ? (
            <PublishPodcastForm
              onSuccess={() => {
                setShowPublishForm(false);
                setRecordedVideo(null);
                fetchPodcasts();
              }}
              onCancel={() => {
                setShowPublishForm(false);
                setRecordedVideo(null);
              }}
              recordedVideo={recordedVideo}
            />
          ) : selectedPodcast ? (
            <div>
              <button
                onClick={() => setSelectedPodcast(null)}
                className="text-rose-600 hover:text-rose-700 mb-6 flex items-center gap-2"
              >
                ← Torna alla lista
              </button>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <img
                    src={selectedPodcast.cover_image_url}
                    alt={selectedPodcast.title}
                    className="w-full aspect-square object-cover rounded-2xl shadow-lg mb-6"
                  />

                  <div className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white hover:shadow-xl transition-all"
                      >
                        {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
                      </button>

                      <button
                        onClick={() => handleLike(selectedPodcast.id)}
                        className={`p-3 rounded-full transition-all ${
                          selectedPodcast.is_liked
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Heart className={`h-6 w-6 ${selectedPodcast.is_liked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="mb-2">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-rose-500 to-pink-600"
                          style={{ width: `${(currentTime / selectedPodcast.duration_seconds) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatDuration(selectedPodcast.duration_seconds)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  {selectedPodcast.episode_number && (
                    <div className="text-sm text-rose-600 font-semibold mb-2">
                      Stagione {selectedPodcast.season_number} • Episodio {selectedPodcast.episode_number}
                    </div>
                  )}

                  <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    {selectedPodcast.title}
                  </h1>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-5 w-5" />
                      {formatDuration(selectedPodcast.duration_seconds)}
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <TrendingUp className="h-5 w-5" />
                      {selectedPodcast.play_count.toLocaleString()} ascolti
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-gray-600 mb-2">Creato da</p>
                    <p className="font-semibold text-gray-900">
                      {selectedPodcast.creator?.business_name || selectedPodcast.creator?.full_name}
                    </p>
                  </div>

                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-rose-100 text-rose-700 text-sm font-semibold rounded-full">
                      {selectedPodcast.category}
                    </span>
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Descrizione</h3>
                    <p className="text-gray-600 leading-relaxed">{selectedPodcast.description}</p>
                  </div>

                  {selectedPodcast.tags.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedPodcast.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {podcasts.map((podcast) => (
                  <div
                    key={podcast.id}
                    onClick={() => setSelectedPodcast(podcast)}
                    className="bg-white border rounded-xl overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <div className="relative">
                      <img
                        src={podcast.cover_image_url}
                        alt={podcast.title}
                        className="w-full aspect-square object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-all">
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                            <Play className="h-8 w-8 text-rose-600 ml-1" />
                          </div>
                        </div>
                      </div>
                      {podcast.featured && (
                        <div className="absolute top-3 left-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          IN EVIDENZA
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      {podcast.episode_number && (
                        <div className="text-xs text-rose-600 font-semibold mb-2">
                          S{podcast.season_number} E{podcast.episode_number}
                        </div>
                      )}

                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-rose-600 transition-colors">
                        {podcast.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-3">
                        {podcast.creator?.business_name || podcast.creator?.full_name}
                      </p>

                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDuration(podcast.duration_seconds)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Headphones className="h-4 w-4" />
                          {podcast.play_count}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {podcasts.length === 0 && (
                <div className="text-center py-16">
                  <Headphones className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun podcast disponibile
                  </h3>
                  <p className="text-lg text-gray-600">
                    {selectedCategory === 'all'
                      ? 'Inizia a creare i tuoi contenuti audio!'
                      : 'Nessun podcast disponibile in questa categoria'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <PodcastRecorder
        isOpen={showRecorder}
        onClose={() => setShowRecorder(false)}
        onSave={(videoBlob, thumbnailBlob) => {
          setRecordedVideo({ video: videoBlob, thumbnail: thumbnailBlob });
          setShowRecorder(false);
          setShowPublishForm(true);
        }}
      />
    </div>
  );
}

function PublishPodcastForm({ onSuccess, onCancel, recordedVideo }: { onSuccess: () => void; onCancel: () => void; recordedVideo: {video: Blob, thumbnail: Blob} | null }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    cover_image_url: '',
    audio_url: '',
    duration_seconds: 0,
    episode_number: '',
    season_number: '',
    category: 'Business',
    tags: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(t => t);

    const { error } = await supabase
      .from('podcasts')
      .insert({
        creator_id: user.id,
        title: formData.title,
        description: formData.description,
        cover_image_url: formData.cover_image_url,
        audio_url: formData.audio_url,
        duration_seconds: formData.duration_seconds,
        episode_number: formData.episode_number ? parseInt(formData.episode_number) : null,
        season_number: formData.season_number ? parseInt(formData.season_number) : null,
        category: formData.category,
        tags: tagsArray,
        published: true,
        play_count: 0,
        featured: false
      });

    setLoading(false);

    if (error) {
      alert('Errore nella pubblicazione: ' + error.message);
      return;
    }

    alert('Podcast pubblicato con successo!');
    onSuccess();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Pubblica il Tuo Podcast</h3>
        <button
          onClick={onCancel}
          className="text-gray-600 hover:text-gray-800"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {recordedVideo && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 mb-6">
          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">✅</span>
            Video Registrato con Successo!
          </h4>
          <video
            src={URL.createObjectURL(recordedVideo.video)}
            controls
            className="w-full max-w-2xl mx-auto rounded-xl shadow-lg"
          />
          <p className="text-center text-gray-700 mt-4 text-sm">
            Compila i dettagli sotto per pubblicare il tuo podcast
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Informazioni Principali</h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Titolo del Podcast *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Es: Il Potere della Leadership Femminile"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Descrizione *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={4}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Descrivi di cosa parla il tuo podcast..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Categoria *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="Business">Business</option>
                <option value="Leadership">Leadership</option>
                <option value="Marketing">Marketing</option>
                <option value="Wellness">Wellness</option>
                <option value="Tech">Tech</option>
                <option value="Lifestyle">Lifestyle</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Media e Durata</h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                URL Copertina *
              </label>
              <input
                type="url"
                value={formData.cover_image_url}
                onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="https://example.com/cover-image.jpg"
              />
              <p className="text-xs text-gray-600 mt-1">
                Consigliato: immagine quadrata, minimo 1400x1400px
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                URL Audio (MP3) *
              </label>
              <input
                type="url"
                value={formData.audio_url}
                onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
                required
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="https://example.com/episode.mp3"
              />
              <p className="text-xs text-gray-600 mt-1">
                Carica il tuo file audio su un servizio di hosting e incolla l'URL qui
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Durata (in secondi) *
              </label>
              <input
                type="number"
                value={formData.duration_seconds}
                onChange={(e) => setFormData({ ...formData, duration_seconds: parseInt(e.target.value) || 0 })}
                required
                min="1"
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="Es: 1800 per 30 minuti"
              />
              <p className="text-xs text-gray-600 mt-1">
                Inserisci la durata totale in secondi (es: 1800 = 30 minuti)
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Dettagli Serie (opzionale)</h4>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Numero Stagione
              </label>
              <input
                type="number"
                value={formData.season_number}
                onChange={(e) => setFormData({ ...formData, season_number: e.target.value })}
                min="1"
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="1"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Numero Episodio
              </label>
              <input
                type="number"
                value={formData.episode_number}
                onChange={(e) => setFormData({ ...formData, episode_number: e.target.value })}
                min="1"
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                placeholder="1"
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6">
          <h4 className="font-bold text-gray-900 mb-4">Tags</h4>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tags (separati da virgola)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="empowerment, business, leadership, crescita personale"
            />
            <p className="text-xs text-gray-600 mt-1">
              Aggiungi tag per aiutare le persone a trovare il tuo podcast
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-sm text-yellow-800">
            <strong>Nota:</strong> Assicurati di avere i diritti per pubblicare tutti i contenuti caricati.
            Il tuo podcast sarà pubblico e visibile a tutti gli utenti della piattaforma.
          </p>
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
            {loading ? 'Pubblicazione...' : 'Pubblica Podcast'}
          </button>
        </div>
      </form>
    </div>
  );
}
