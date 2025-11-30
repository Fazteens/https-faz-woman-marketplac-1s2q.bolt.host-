import { useState, useEffect } from 'react';
import { X, ShoppingCart, Star, Heart, Search, Filter, TrendingUp, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ProductsMarketplaceProps {
  isOpen: boolean;
  onClose: () => void;
}

type Product = {
  id: string;
  seller_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  featured: boolean;
  product_type: string;
  created_at: string;
  seller?: {
    business_name: string;
    rating: number;
  };
  average_rating?: number;
  reviews_count?: number;
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  user: {
    full_name: string;
    avatar_url: string;
  };
};

const categories = [
  { id: 'all', name: 'Tutti i Prodotti', icon: '🛍️' },
  { id: 'moda', name: 'Moda & Accessori', icon: '👗' },
  { id: 'bellezza', name: 'Bellezza & Skincare', icon: '💄' },
  { id: 'benessere', name: 'Salute & Benessere', icon: '🧘' },
  { id: 'casa', name: 'Casa & Lifestyle', icon: '🏠' },
  { id: 'tech', name: 'Tech & Gadgets', icon: '💻' },
  { id: 'sport', name: 'Sport & Fitness', icon: '🏃' },
  { id: 'business', name: 'Business & Ufficio', icon: '💼' },
];

export default function ProductsMarketplace({ isOpen, onClose }: ProductsMarketplaceProps) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [cartCount, setCartCount] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreateFormFullscreen, setIsCreateFormFullscreen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image_url: '',
    product_type: 'moda'
  });

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
      if (user) {
        fetchCartCount();
      }
    }
  }, [isOpen, user]);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, selectedCategory, searchQuery, sortBy]);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      return;
    }

    const productsWithRatings = await Promise.all(
      (data || []).map(async (product) => {
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('rating')
          .eq('product_id', product.id);

        const reviews_count = reviewsData?.length || 0;
        const average_rating = reviews_count > 0
          ? reviewsData.reduce((sum, r) => sum + r.rating, 0) / reviews_count
          : 0;

        return {
          ...product,
          reviews_count,
          average_rating,
        };
      })
    );

    setProducts(productsWithRatings);
  };

  const fetchReviews = async (productId: string) => {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        user:profiles!reviews_user_id_fkey(
          full_name,
          avatar_url
        )
      `)
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reviews:', error);
      return;
    }

    setReviews(data || []);
  };

  const fetchCartCount = async () => {
    if (!user) return;

    const { count } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    setCartCount(count || 0);
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => {
        const name = p.name.toLowerCase();
        const desc = p.description.toLowerCase();

        switch (selectedCategory) {
          case 'moda':
            return name.includes('borsa') || name.includes('orecchini') || name.includes('sciarpa') ||
                   name.includes('cintura') || desc.includes('moda') || desc.includes('accessori');
          case 'bellezza':
            return name.includes('siero') || name.includes('crema') || name.includes('maschera') ||
                   name.includes('olio') || name.includes('rossetto') || desc.includes('viso') ||
                   desc.includes('skincare');
          case 'benessere':
            return name.includes('yoga') || name.includes('integratori') || name.includes('lampada') ||
                   name.includes('diffusore') || desc.includes('benessere') || desc.includes('relax');
          case 'casa':
            return name.includes('planner') || name.includes('candele') || name.includes('coperta') ||
                   name.includes('piatti') || desc.includes('casa');
          case 'tech':
            return name.includes('smartwatch') || name.includes('auricolari') || name.includes('power bank') ||
                   name.includes('ring light') || desc.includes('tech');
          case 'sport':
            return name.includes('leggings') || name.includes('elastici') || name.includes('bottiglia') ||
                   name.includes('fascia') || desc.includes('fitness') || desc.includes('sport');
          case 'business':
            return name.includes('laptop') || name.includes('organizer') || name.includes('tazza') ||
                   name.includes('calendario') || name.includes('lampada') || desc.includes('ufficio') ||
                   desc.includes('scrivania');
          default:
            return true;
        }
      });
    }

    switch (sortBy) {
      case 'featured':
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }

    setFilteredProducts(filtered);
  };

  const addToCart = async (productId: string) => {
    if (!user) {
      alert('Devi essere loggata per aggiungere al carrello');
      return;
    }

    const { error } = await supabase
      .from('cart_items')
      .upsert({
        user_id: user.id,
        product_id: productId,
        quantity: 1
      }, {
        onConflict: 'user_id,product_id'
      });

    if (error) {
      console.error('Error adding to cart:', error);
      alert('Errore nell\'aggiunta al carrello');
      return;
    }

    alert('Prodotto aggiunto al carrello!');
    fetchCartCount();
  };

  const handleCreateProduct = async () => {
    if (!user) return;

    if (!newProduct.name.trim() || !newProduct.description.trim() || !newProduct.price || !newProduct.stock) {
      alert('Compila tutti i campi obbligatori');
      return;
    }

    const price = parseFloat(newProduct.price);
    const stock = parseInt(newProduct.stock);

    if (isNaN(price) || price <= 0) {
      alert('Inserisci un prezzo valido');
      return;
    }

    if (isNaN(stock) || stock < 0) {
      alert('Inserisci una quantità valida');
      return;
    }

    const { error } = await supabase
      .from('products')
      .insert({
        seller_id: user.id,
        name: newProduct.name,
        description: newProduct.description,
        price: price,
        stock: stock,
        image_url: newProduct.image_url || 'https://images.pexels.com/photos/1884584/pexels-photo-1884584.jpeg',
        product_type: newProduct.product_type,
        featured: false
      });

    if (error) {
      console.error('Error creating product:', error);
      alert('Errore nella creazione del prodotto');
      return;
    }

    alert('Prodotto pubblicato con successo!');
    setShowCreateForm(false);
    setNewProduct({ name: '', description: '', price: '', stock: '', image_url: '', product_type: 'moda' });
    fetchProducts();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full flex flex-col ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-7xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Shop Donna</h2>
              <p className="text-sm opacity-90">Tutto quello che serve alle donne</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white text-rose-600 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                <Plus className="h-5 w-5" />
                Vendi Prodotto
              </button>
            )}
            {user && cartCount > 0 && (
              <div className="relative">
                <ShoppingCart className="h-6 w-6" />
                <span className="absolute -top-2 -right-2 bg-yellow-400 text-gray-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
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

        <div className="border-b p-4 space-y-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cerca prodotti..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="featured">In Evidenza</option>
              <option value="newest">Più Recenti</option>
              <option value="price-asc">Prezzo: Basso → Alto</option>
              <option value="price-desc">Prezzo: Alto → Basso</option>
            </select>
          </div>

          <div className="flex gap-2 overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="mr-2">{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {selectedProduct ? (
            <div className="max-w-4xl mx-auto">
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-rose-600 hover:text-rose-700 mb-6 flex items-center gap-2"
              >
                ← Torna ai prodotti
              </button>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className="w-full h-96 object-cover rounded-xl"
                  />
                  {selectedProduct.featured && (
                    <div className="mt-4 flex items-center gap-2 text-rose-600">
                      <TrendingUp className="h-5 w-5" />
                      <span className="font-semibold text-sm">Prodotto in evidenza</span>
                    </div>
                  )}
                </div>

                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    {selectedProduct.name}
                  </h1>

                  <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                    <div className="text-4xl font-bold text-rose-600">
                      €{selectedProduct.price.toFixed(2)}
                    </div>
                    {selectedProduct.stock > 0 ? (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
                        {selectedProduct.stock} disponibili
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-semibold rounded-full">
                        Esaurito
                      </span>
                    )}
                  </div>

                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Descrizione</h3>
                    <p className="text-gray-700 leading-relaxed">
                      {selectedProduct.description}
                    </p>
                  </div>

                  <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-2">Venditrice</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900 font-medium">
                        {selectedProduct.seller?.business_name || 'Venditrice Verificata'}
                      </span>
                      {selectedProduct.seller?.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm text-gray-600">
                            {selectedProduct.seller.rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => addToCart(selectedProduct.id)}
                    disabled={selectedProduct.stock === 0}
                    className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                      selectedProduct.stock > 0
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white hover:shadow-lg'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {selectedProduct.stock > 0 ? 'Aggiungi al Carrello' : 'Non Disponibile'}
                  </button>

                  {reviews.length > 0 && (
                    <div className="mt-8">
                      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        Recensioni ({reviews.length})
                      </h3>
                      <div className="space-y-4">
                        {reviews.map((review) => (
                          <div key={review.id} className="border-b pb-4">
                            <div className="flex items-start gap-3 mb-2">
                              {review.user?.avatar_url ? (
                                <img
                                  src={review.user.avatar_url}
                                  alt={review.user.full_name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold">
                                  {review.user?.full_name?.charAt(0) || 'D'}
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-semibold text-gray-900">
                                    {review.user?.full_name || 'Donna'}
                                  </span>
                                  <div className="flex items-center">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`h-4 w-4 ${
                                          i < review.rating
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                  {review.comment}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(review.created_at).toLocaleDateString('it-IT')}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between">
                <p className="text-gray-600">
                  {filteredProducts.length} prodotti trovati
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border rounded-xl overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
                    onClick={() => {
                      setSelectedProduct(product);
                      fetchReviews(product.id);
                    }}
                  >
                    <div className="relative">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-56 object-cover group-hover:scale-105 transition-transform"
                      />
                      {product.featured && (
                        <div className="absolute top-2 right-2 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          TOP
                        </div>
                      )}
                      {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="bg-white text-gray-900 px-4 py-2 rounded-full font-bold">
                            Esaurito
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-rose-600 transition-colors">
                        {product.name}
                      </h3>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {product.description}
                      </p>

                      {product.reviews_count > 0 && (
                        <div className="flex items-center gap-2 mb-3">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.round(product.average_rating || 0)
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            ({product.reviews_count})
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-rose-600">
                          €{product.price.toFixed(2)}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product.id);
                          }}
                          disabled={product.stock === 0}
                          className={`p-2 rounded-full transition-all ${
                            product.stock > 0
                              ? 'bg-rose-100 text-rose-600 hover:bg-rose-600 hover:text-white'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <ShoppingCart className="h-5 w-5" />
                        </button>
                      </div>

                      {product.seller?.business_name && (
                        <div className="mt-3 pt-3 border-t text-sm text-gray-600">
                          <span className="font-medium">{product.seller.business_name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="text-center py-16">
                  <ShoppingCart className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun prodotto trovato
                  </h3>
                  <p className="text-lg text-gray-600">
                    Prova a modificare i filtri di ricerca
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className={`bg-white rounded-2xl w-full overflow-y-auto ${
            isCreateFormFullscreen ? 'max-w-full h-full' : 'max-w-2xl max-h-[90vh]'
          }`}>
            <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
              <h2 className="text-2xl font-bold">Vendi un Prodotto</h2>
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
                  Nome Prodotto *
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="Es: Borsa in pelle artigianale"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Categoria *
                </label>
                <select
                  value={newProduct.product_type}
                  onChange={(e) => setNewProduct({ ...newProduct, product_type: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="moda">Moda & Accessori</option>
                  <option value="bellezza">Bellezza & Skincare</option>
                  <option value="benessere">Salute & Benessere</option>
                  <option value="casa">Casa & Lifestyle</option>
                  <option value="tech">Tech & Gadgets</option>
                  <option value="sport">Sport & Fitness</option>
                  <option value="business">Business & Ufficio</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Descrizione *
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Descrivi il tuo prodotto in dettaglio..."
                  rows={5}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Prezzo (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="29.99"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Quantità *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="10"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  URL Immagine (opzionale)
                </label>
                <input
                  type="url"
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                  placeholder="https://esempio.com/immagine.jpg"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Se non inserisci un'immagine, verrà usata un'immagine predefinita
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateProduct}
                  className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Pubblica Prodotto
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
