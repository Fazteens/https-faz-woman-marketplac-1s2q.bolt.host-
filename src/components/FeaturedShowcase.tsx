import { useState, useEffect } from 'react';
import { Star, TrendingUp, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function FeaturedShowcase() {
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchFeaturedItems();
  }, []);

  const fetchFeaturedItems = async () => {
    const { data: servicesData } = await supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .limit(3);

    const { data: productsData } = await supabase
      .from('products')
      .select('*')
      .eq('product_type', 'digital')
      .eq('featured', true)
      .limit(3);

    if (servicesData) setServices(servicesData);
    if (productsData) setProducts(productsData);
  };

  return (
    <div className="space-y-16 mb-16">
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-rose-600" />
              Servizi in Evidenza
            </h2>
            <p className="text-lg text-gray-600">
              Scopri le consulenze e i corsi più richiesti
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer group"
            >
              <div className="relative">
                <img
                  src={service.image_url}
                  alt={service.title}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 right-3 bg-white rounded-full px-3 py-1 shadow-lg">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-bold">
                      {service.seller_profile?.rating?.toFixed(1) || '5.0'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-3">
                  <span className="inline-block px-3 py-1 bg-rose-100 text-rose-700 text-xs font-semibold rounded-full">
                    {service.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-rose-600 transition-colors">
                  {service.title}
                </h3>

                <p className="text-sm text-gray-600 mb-3">
                  by {service.seller_profile?.business_name}
                </p>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {service.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-rose-600">
                    €{service.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {service.duration_minutes} min
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-rose-600" />
              Prodotti Digitali Bestseller
            </h2>
            <p className="text-lg text-gray-600">
              E-book, guide e corsi più venduti della settimana
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer group"
            >
              <div className="relative">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 left-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full px-3 py-1 text-xs font-bold shadow-lg">
                  BESTSELLER
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-rose-600 transition-colors">
                  {product.name}
                </h3>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {product.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-rose-600">
                    €{product.price.toFixed(2)}
                  </span>
                  <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                    Digitale
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
