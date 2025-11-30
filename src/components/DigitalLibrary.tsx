import { useState, useEffect } from 'react';
import { X, Book, Plus, ShoppingCart, Star, Download, Sparkles, Heart, BookOpen, Maximize2, Minimize2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface DigitalLibraryProps {
  isOpen: boolean;
  onClose: () => void;
}

type BookType = {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_image_url: string;
  price: number;
  category: string;
  pages: number;
  published_year: number;
  featured: boolean;
  downloads_count: number;
  preview_excerpt?: string;
};

export default function DigitalLibrary({ isOpen, onClose }: DigitalLibraryProps) {
  const { user } = useAuth();
  const [books, setBooks] = useState<BookType[]>([]);
  const [selectedBook, setSelectedBook] = useState<BookType | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchBooks();
    }
  }, [isOpen, selectedCategory]);

  const fetchBooks = async () => {
    let query = supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });

    if (selectedCategory !== 'all') {
      query = query.eq('category', selectedCategory.toLowerCase());
    }

    const { data } = await query;
    if (data) setBooks(data);
  };

  const addToCart = async (bookId: string) => {
    if (!user) {
      alert('Devi essere loggata per acquistare');
      return;
    }
    alert('Libro aggiunto al carrello!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-hidden flex flex-col ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-7xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-amber-500 to-orange-600 text-white">
          <div className="flex items-center gap-3">
            <Book className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Libreria Digitale</h2>
              <p className="text-sm opacity-90">E-book e poesie scritte da donne</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => alert('Funzionalità di pubblicazione e-book in arrivo!')}
                className="flex items-center gap-2 px-4 py-2 bg-white text-amber-600 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Pubblica E-book
              </button>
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
            {['all', 'Poesia', 'Narrativa', 'Saggistica', 'Sviluppo Personale', 'Business'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat === 'all' ? 'Tutti' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {books.length === 0 && selectedCategory === 'all' && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-12 mb-8 border-2 border-amber-200">
              <div className="max-w-3xl mx-auto text-center">
                <div className="flex justify-center gap-3 mb-6">
                  <Sparkles className="h-12 w-12 text-amber-500 animate-pulse" />
                  <Heart className="h-12 w-12 text-rose-500 animate-bounce" />
                  <BookOpen className="h-12 w-12 text-orange-500 animate-pulse" />
                </div>

                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                  Ogni Donna Ha Una Storia da Raccontare
                </h2>

                <p className="text-xl text-gray-700 mb-6 leading-relaxed">
                  La tua voce conta. Le tue parole hanno potere. I tuoi pensieri possono ispirare migliaia di donne.
                </p>

                <div className="bg-white rounded-xl p-8 mb-6 shadow-lg">
                  <div className="grid md:grid-cols-3 gap-6 text-left">
                    <div>
                      <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-3">
                        <span className="text-2xl">✍️</span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">Scrivi la Tua Storia</h3>
                      <p className="text-sm text-gray-600">
                        Condividi le tue esperienze, le tue poesie, i tuoi romanzi
                      </p>
                    </div>

                    <div>
                      <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-3">
                        <span className="text-2xl">💪</span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">Ispira Altre Donne</h3>
                      <p className="text-sm text-gray-600">
                        Le tue parole possono cambiare la vita di qualcuno
                      </p>
                    </div>

                    <div>
                      <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-3">
                        <span className="text-2xl">⭐</span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">Diventa Autrice</h3>
                      <p className="text-sm text-gray-600">
                        Trasforma la tua passione in una carriera letteraria
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl p-6 mb-6">
                  <p className="text-lg font-semibold text-gray-800 mb-3">
                    "Non aspettare il momento perfetto. Il momento perfetto è adesso."
                  </p>
                  <p className="text-sm text-gray-600 italic">
                    Ogni grande scrittrice ha iniziato con una sola parola
                  </p>
                </div>

                {user && (
                  <button
                    onClick={() => alert('Funzionalità di pubblicazione e-book in arrivo!')}
                    className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-full text-lg font-bold hover:shadow-2xl transition-all transform hover:scale-105"
                  >
                    <Plus className="h-6 w-6" />
                    Pubblica il Tuo Primo E-book
                    <Sparkles className="h-6 w-6" />
                  </button>
                )}

                {!user && (
                  <p className="text-gray-600 mt-6">
                    <button className="text-amber-600 font-semibold hover:underline">
                      Accedi
                    </button>
                    {' '}per iniziare a pubblicare
                  </p>
                )}
              </div>
            </div>
          )}

          {selectedBook ? (
            <div>
              <button
                onClick={() => setSelectedBook(null)}
                className="text-amber-600 hover:text-amber-700 mb-6 font-semibold"
              >
                ← Torna alla libreria
              </button>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <img
                    src={selectedBook.cover_image_url}
                    alt={selectedBook.title}
                    className="w-full rounded-xl shadow-2xl"
                  />
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Book className="h-4 w-4" />
                      <span>{selectedBook.pages} pagine</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      <span>{selectedBook.downloads_count} download</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold mb-3">
                    {selectedBook.category}
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedBook.title}
                  </h1>
                  <p className="text-xl text-gray-600 mb-4">di {selectedBook.author}</p>
                  <p className="text-gray-700 leading-relaxed mb-6">
                    {selectedBook.description}
                  </p>

                  {selectedBook.preview_excerpt && (
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 mb-6 border-2 border-amber-200">
                      <div className="flex items-center gap-2 mb-4">
                        <BookOpen className="h-5 w-5 text-amber-600" />
                        <h3 className="font-bold text-gray-900">Anteprima</h3>
                      </div>
                      <div className="text-gray-700 leading-relaxed italic whitespace-pre-line font-serif text-lg">
                        {selectedBook.preview_excerpt}
                      </div>
                      <div className="mt-4 text-center text-sm text-amber-700 font-semibold">
                        ... continua nel libro completo
                      </div>
                    </div>
                  )}

                  <div className="bg-amber-50 rounded-xl p-4 mb-6">
                    <div className="text-sm text-gray-600 mb-1">Pubblicato nel</div>
                    <div className="text-lg font-bold text-amber-900">{selectedBook.published_year}</div>
                  </div>
                  <div className="text-4xl font-bold text-amber-600 mb-6">
                    €{selectedBook.price.toFixed(2)}
                  </div>
                  <button
                    onClick={() => addToCart(selectedBook.id)}
                    className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="h-6 w-6" />
                    Acquista E-book
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {books.filter(b => b.featured).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                    In Evidenza
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                    {books.filter(b => b.featured).map((book) => (
                      <div
                        key={book.id}
                        onClick={() => setSelectedBook(book)}
                        className="cursor-pointer group"
                      >
                        <div className="relative overflow-hidden rounded-lg shadow-lg group-hover:shadow-2xl transition-all mb-2">
                          <img
                            src={book.cover_image_url}
                            alt={book.title}
                            className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 line-clamp-2 mb-1">
                          {book.title}
                        </h4>
                        <p className="text-xs text-gray-600 mb-1">{book.author}</p>
                        <p className="text-sm font-bold text-amber-600">€{book.price.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-2xl font-bold text-gray-900 mb-4">Tutti i Libri</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {books.map((book) => (
                  <div
                    key={book.id}
                    onClick={() => setSelectedBook(book)}
                    className="cursor-pointer group"
                  >
                    <div className="relative overflow-hidden rounded-lg shadow-lg group-hover:shadow-2xl transition-all mb-2">
                      <img
                        src={book.cover_image_url}
                        alt={book.title}
                        className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform"
                      />
                      {book.featured && (
                        <div className="absolute top-2 right-2">
                          <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                        <button className="w-full py-2 bg-white text-amber-600 rounded-lg font-semibold text-sm">
                          Visualizza
                        </button>
                      </div>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900 line-clamp-2 mb-1">
                      {book.title}
                    </h4>
                    <p className="text-xs text-gray-600 mb-1">{book.author}</p>
                    <p className="text-sm font-bold text-amber-600">€{book.price.toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {books.length === 0 && (
                <div className="text-center py-16">
                  <Book className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun libro disponibile
                  </h3>
                  <p className="text-lg text-gray-600">
                    La nostra libreria sta crescendo. Torna presto!
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
