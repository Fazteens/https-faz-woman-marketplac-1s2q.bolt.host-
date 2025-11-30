import { useState, useEffect } from 'react';
import { X, ShoppingCart, Heart, Star, ArrowLeft, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { ShopSettings } from './ShopCustomizer';

interface CustomShopViewProps {
  isOpen: boolean;
  onClose: () => void;
  sellerId?: string;
  previewSettings?: ShopSettings | null;
}

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
};

export default function CustomShopView({ isOpen, onClose, sellerId, previewSettings }: CustomShopViewProps) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (previewSettings) {
        setSettings(previewSettings);
        fetchProducts(sellerId || user?.id);
      } else if (sellerId) {
        fetchShopSettings(sellerId);
        fetchProducts(sellerId);
      }
    }
  }, [isOpen, sellerId, previewSettings, user]);

  const fetchShopSettings = async (id: string) => {
    const { data } = await supabase
      .from('seller_profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (data) {
      setSettings({
        shop_name: data.shop_name || data.business_name,
        shop_description: data.shop_description || data.bio,
        shop_logo_url: data.shop_logo_url,
        shop_banner_url: data.shop_banner_url,
        primary_color: data.primary_color,
        secondary_color: data.secondary_color,
        accent_color: data.accent_color,
        shop_layout: data.shop_layout,
        shop_font: data.shop_font,
        shop_slug: data.shop_slug
      });
    }
  };

  const fetchProducts = async (id?: string) => {
    if (!id) return;

    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', id)
      .order('created_at', { ascending: false });

    if (data) setProducts(data);
  };

  const addToCart = async (productId: string) => {
    if (!user) {
      alert('Devi essere loggata per aggiungere al carrello');
      return;
    }

    await supabase
      .from('cart_items')
      .upsert({
        user_id: user.id,
        product_id: productId,
        quantity: 1
      }, {
        onConflict: 'user_id,product_id'
      });

    alert('Prodotto aggiunto al carrello!');
  };

  if (!isOpen || !settings) return null;

  const renderProducts = () => {
    switch (settings.shop_layout) {
      case 'list':
        return (
          <div className="space-y-4">
            {products.map(product => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md overflow-hidden flex cursor-pointer hover:shadow-xl transition-all"
                onClick={() => setSelectedProduct(product)}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-48 h-48 object-cover"
                />
                <div className="flex-1 p-6">
                  <h3 className="text-xl font-bold mb-2" style={{ color: settings.primary_color }}>
                    {product.name}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold" style={{ color: settings.secondary_color }}>
                      €{product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id);
                      }}
                      className="px-6 py-2 rounded-lg text-white font-semibold"
                      style={{ background: `linear-gradient(to right, ${settings.primary_color}, ${settings.secondary_color})` }}
                    >
                      Aggiungi
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'masonry':
        return (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {products.map(product => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md overflow-hidden break-inside-avoid cursor-pointer hover:shadow-xl transition-all"
                onClick={() => setSelectedProduct(product)}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full object-cover"
                  style={{ height: `${200 + Math.random() * 150}px` }}
                />
                <div className="p-4">
                  <h3 className="font-bold mb-2" style={{ color: settings.primary_color }}>
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold" style={{ color: settings.secondary_color }}>
                      €{product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id);
                      }}
                      className="p-2 rounded-full"
                      style={{ backgroundColor: settings.accent_color }}
                    >
                      <ShoppingCart className="h-5 w-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map(product => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                onClick={() => setSelectedProduct(product)}
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-56 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-bold mb-2 line-clamp-1" style={{ color: settings.primary_color }}>
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold" style={{ color: settings.secondary_color }}>
                      €{product.price.toFixed(2)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product.id);
                      }}
                      className="p-2 rounded-full"
                      style={{ backgroundColor: settings.accent_color }}
                    >
                      <ShoppingCart className="h-5 w-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white rounded-2xl w-full flex flex-col ${
          isFullscreen ? 'max-w-full h-full' : 'max-w-7xl max-h-[90vh]'
        }`}
        style={{ fontFamily: settings.shop_font }}
      >
        {settings.shop_banner_url && (
          <div className="h-48 relative overflow-hidden">
            <img
              src={settings.shop_banner_url}
              alt="Shop Banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent, ${settings.primary_color}20)` }} />
          </div>
        )}

        <div className="border-b p-6" style={{ background: `linear-gradient(to right, ${settings.primary_color}, ${settings.secondary_color})` }}>
          <div className="flex justify-between items-center text-white">
            <div className="flex items-center gap-4">
              {settings.shop_logo_url && (
                <img
                  src={settings.shop_logo_url}
                  alt="Logo"
                  className="w-16 h-16 rounded-full bg-white p-2 object-contain"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold">{settings.shop_name}</h1>
                {settings.shop_description && (
                  <p className="text-sm opacity-90 mt-1">{settings.shop_description}</p>
                )}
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
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {selectedProduct ? (
            <div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="flex items-center gap-2 mb-6 font-semibold hover:opacity-80"
                style={{ color: settings.primary_color }}
              >
                <ArrowLeft className="h-5 w-5" />
                Torna allo shop
              </button>

              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className="w-full rounded-xl"
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-4" style={{ color: settings.primary_color }}>
                    {selectedProduct.name}
                  </h1>
                  <p className="text-gray-700 mb-6 leading-relaxed">
                    {selectedProduct.description}
                  </p>
                  <div className="text-4xl font-bold mb-6" style={{ color: settings.secondary_color }}>
                    €{selectedProduct.price.toFixed(2)}
                  </div>
                  <button
                    onClick={() => addToCart(selectedProduct.id)}
                    disabled={selectedProduct.stock === 0}
                    className="w-full py-4 rounded-xl text-white font-bold text-lg disabled:opacity-50"
                    style={{ background: `linear-gradient(to right, ${settings.primary_color}, ${settings.secondary_color})` }}
                  >
                    {selectedProduct.stock > 0 ? 'Aggiungi al Carrello' : 'Esaurito'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {previewSettings && (
                <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-xl">
                  <p className="text-yellow-800 font-semibold text-center">
                    🎨 Modalità Anteprima - Le modifiche non sono ancora salvate
                  </p>
                </div>
              )}
              {renderProducts()}
              {products.length === 0 && (
                <div className="text-center py-16">
                  <ShoppingCart className="h-24 w-24 mx-auto mb-4" style={{ color: settings.primary_color, opacity: 0.3 }} />
                  <h3 className="text-2xl font-bold mb-2" style={{ color: settings.primary_color }}>
                    Nessun prodotto disponibile
                  </h3>
                  <p className="text-gray-600">Aggiungi i tuoi primi prodotti per iniziare a vendere!</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
