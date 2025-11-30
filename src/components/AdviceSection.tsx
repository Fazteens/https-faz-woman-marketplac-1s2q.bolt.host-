import { useState, useEffect } from 'react';
import { X, Heart, MessageSquare, Sparkles, TrendingUp, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface AdviceSectionProps {
  isOpen: boolean;
  onClose: () => void;
}

type Advice = {
  id: string;
  author_id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  likes_count: number;
  featured: boolean;
  created_at: string;
  author?: {
    full_name: string;
    business_name?: string;
  };
  is_liked?: boolean;
};

export default function AdviceSection({ isOpen, onClose }: AdviceSectionProps) {
  const { user } = useAuth();
  const [adviceList, setAdviceList] = useState<Advice[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAdvice, setSelectedAdvice] = useState<Advice | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreateFormFullscreen, setIsCreateFormFullscreen] = useState(false);
  const [newAdvice, setNewAdvice] = useState({
    title: '',
    content: '',
    category: 'Carriera',
    tags: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchAdvice();
    }
  }, [isOpen, selectedCategory, user]);

  const fetchAdvice = async () => {
    let query = supabase
      .from('advice')
      .select(`
        *,
        author:profiles!advice_author_id_fkey(
          full_name
        )
      `)
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching advice:', error);
      return;
    }

    if (!data) {
      setAdviceList([]);
      return;
    }

    const adviceWithAuthors = await Promise.all(
      data.map(async (advice) => {
        const { data: sellerProfile } = await supabase
          .from('seller_profiles')
          .select('business_name')
          .eq('id', advice.author_id)
          .maybeSingle();

        return {
          ...advice,
          author: {
            full_name: advice.author?.full_name || '',
            business_name: sellerProfile?.business_name
          }
        };
      })
    );

    if (user) {
      const adviceIds = adviceWithAuthors.map(a => a.id);
      const { data: likes } = await supabase
        .from('advice_likes')
        .select('advice_id')
        .eq('user_id', user.id)
        .in('advice_id', adviceIds);

      const likedIds = new Set(likes?.map(l => l.advice_id));

      const adviceWithLikes = adviceWithAuthors.map(a => ({
        ...a,
        is_liked: likedIds.has(a.id)
      }));

      setAdviceList(adviceWithLikes);
    } else {
      setAdviceList(adviceWithAuthors.map(a => ({
        ...a,
        is_liked: false
      })));
    }
  };

  const handleLike = async (adviceId: string) => {
    if (!user) {
      alert('Devi essere loggata per mettere mi piace');
      return;
    }

    const advice = adviceList.find(a => a.id === adviceId);
    if (!advice) return;

    if (advice.is_liked) {
      await supabase
        .from('advice_likes')
        .delete()
        .eq('advice_id', adviceId)
        .eq('user_id', user.id);

      await supabase
        .from('advice')
        .update({ likes_count: advice.likes_count - 1 })
        .eq('id', adviceId);
    } else {
      await supabase
        .from('advice_likes')
        .insert({ advice_id: adviceId, user_id: user.id });

      await supabase
        .from('advice')
        .update({ likes_count: advice.likes_count + 1 })
        .eq('id', adviceId);
    }

    fetchAdvice();
  };

  const handleCreateAdvice = async () => {
    if (!user) return;

    if (!newAdvice.title.trim() || !newAdvice.content.trim()) {
      alert('Inserisci titolo e contenuto');
      return;
    }

    const tags = newAdvice.tags.split(',').map(t => t.trim()).filter(t => t);

    const { error } = await supabase
      .from('advice')
      .insert({
        author_id: user.id,
        title: newAdvice.title,
        content: newAdvice.content,
        category: newAdvice.category,
        tags: tags,
        published: true
      });

    if (error) {
      console.error('Error creating advice:', error);
      alert('Errore nella pubblicazione del consiglio');
      return;
    }

    alert('Consiglio pubblicato con successo!');
    setShowCreateForm(false);
    setNewAdvice({ title: '', content: '', category: 'Carriera', tags: '' });
    fetchAdvice();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <Sparkles className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Consigli da Donna a Donna</h2>
              <p className="text-sm opacity-90">Saggezza condivisa dalla nostra community</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white text-rose-600 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Scrivi Consiglio
              </button>
            )}
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="border-b p-4">
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'Carriera', 'Business', 'Benessere', 'Finanze', 'Relazioni', 'Altro'].map((cat) => (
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
          {selectedAdvice ? (
            <div className="max-w-3xl mx-auto">
              <button
                onClick={() => setSelectedAdvice(null)}
                className="text-rose-600 hover:text-rose-700 mb-6 flex items-center gap-2"
              >
                ← Torna alla lista
              </button>

              {selectedAdvice.featured && (
                <div className="mb-4 flex items-center gap-2 text-rose-600">
                  <Sparkles className="h-5 w-5 fill-current" />
                  <span className="font-semibold text-sm">Consiglio in evidenza</span>
                </div>
              )}

              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                {selectedAdvice.title}
              </h1>

              <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">Scritto da</p>
                  <p className="font-semibold text-gray-900">
                    {selectedAdvice.author?.business_name || selectedAdvice.author?.full_name}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">Categoria</p>
                  <span className="inline-block px-3 py-1 bg-rose-100 text-rose-700 text-sm font-semibold rounded-full">
                    {selectedAdvice.category}
                  </span>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">Pubblicato</p>
                  <p className="text-sm text-gray-900">{formatDate(selectedAdvice.created_at)}</p>
                </div>
              </div>

              <div className="prose prose-lg max-w-none mb-8">
                {selectedAdvice.content.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-4 text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {paragraph}
                  </p>
                ))}
              </div>

              {selectedAdvice.tags.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedAdvice.tags.map((tag, idx) => (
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

              <div className="flex items-center gap-4 pt-6 border-t">
                <button
                  onClick={() => handleLike(selectedAdvice.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    selectedAdvice.is_liked
                      ? 'bg-rose-100 text-rose-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${selectedAdvice.is_liked ? 'fill-current' : ''}`} />
                  <span className="font-semibold">{selectedAdvice.likes_count}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-6">
                {adviceList.map((advice) => (
                  <div
                    key={advice.id}
                    onClick={() => setSelectedAdvice(advice)}
                    className="bg-white border rounded-xl p-6 hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <div className="flex gap-4">
                      <div className="flex-1">
                        {advice.featured && (
                          <div className="flex items-center gap-2 text-rose-600 mb-2">
                            <Sparkles className="h-4 w-4 fill-current" />
                            <span className="text-xs font-bold uppercase">In Evidenza</span>
                          </div>
                        )}

                        <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-rose-600 transition-colors">
                          {advice.title}
                        </h3>

                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {advice.content.substring(0, 250)}...
                        </p>

                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-gray-600">
                            di <span className="font-semibold text-gray-900">
                              {advice.author?.business_name || advice.author?.full_name}
                            </span>
                          </span>

                          <span className="px-3 py-1 bg-rose-50 text-rose-700 font-semibold rounded-full text-xs">
                            {advice.category}
                          </span>

                          <span className="text-gray-500">
                            {formatDate(advice.created_at)}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mt-4 pt-4 border-t">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Heart className={`h-5 w-5 ${advice.is_liked ? 'fill-rose-600 text-rose-600' : ''}`} />
                            <span className="font-semibold">{advice.likes_count}</span>
                          </div>

                          {advice.tags.slice(0, 3).map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-xs text-gray-500"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {adviceList.length === 0 && (
                <div className="text-center py-16">
                  <MessageSquare className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun consiglio disponibile
                  </h3>
                  <p className="text-lg text-gray-600 mb-6">
                    {selectedCategory === 'all'
                      ? 'Inizia a condividere la tua saggezza!'
                      : 'Nessun consiglio disponibile in questa categoria'}
                  </p>
                  {user && (
                    <button
                      onClick={() => setShowCreateForm(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                    >
                      <Plus className="h-5 w-5" />
                      Pubblica il tuo Consiglio
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className={`bg-white rounded-2xl w-full overflow-y-auto ${
            isCreateFormFullscreen ? 'max-w-full h-full' : 'max-w-2xl max-h-[90vh]'
          }`}>
            <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
              <h2 className="text-2xl font-bold">Scrivi un Consiglio</h2>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsCreateFormFullscreen(!isCreateFormFullscreen)}
                  className="text-white hover:text-gray-200 transition-all"
                  title={isCreateFormFullscreen ? 'Riduci' : 'Ingrandisci'}
                >
                  {isCreateFormFullscreen ? <Minimize2 className="h-6 w-6" /> : <Maximize2 className="h-6 w-6" />}
                </button>
                <button onClick={() => setShowCreateForm(false)}>
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Titolo *
                </label>
                <input
                  type="text"
                  value={newAdvice.title}
                  onChange={(e) => setNewAdvice({ ...newAdvice, title: e.target.value })}
                  placeholder="Es: Come negoziare un aumento"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Categoria *
                </label>
                <select
                  value={newAdvice.category}
                  onChange={(e) => setNewAdvice({ ...newAdvice, category: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="Carriera">Carriera</option>
                  <option value="Business">Business</option>
                  <option value="Benessere">Benessere</option>
                  <option value="Finanze">Finanze</option>
                  <option value="Relazioni">Relazioni</option>
                  <option value="Altro">Altro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Contenuto *
                </label>
                <textarea
                  value={newAdvice.content}
                  onChange={(e) => setNewAdvice({ ...newAdvice, content: e.target.value })}
                  placeholder="Condividi la tua esperienza e i tuoi consigli..."
                  rows={8}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tag (separati da virgola)
                </label>
                <input
                  type="text"
                  value={newAdvice.tags}
                  onChange={(e) => setNewAdvice({ ...newAdvice, tags: e.target.value })}
                  placeholder="Es: leadership, negoziazione, crescita"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateAdvice}
                  className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Pubblica Consiglio
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                >
                  Annulla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
