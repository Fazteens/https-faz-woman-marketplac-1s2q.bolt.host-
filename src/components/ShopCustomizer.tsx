import { useState, useEffect } from 'react';
import { X, Palette, Type, Layout, Image as ImageIcon, Save, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ShopCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  onPreview: (settings: ShopSettings) => void;
}

export type ShopSettings = {
  shop_name: string;
  shop_description: string;
  shop_logo_url: string;
  shop_banner_url: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  shop_layout: 'grid' | 'list' | 'masonry';
  shop_font: string;
  shop_slug: string;
};

const fonts = [
  'Inter',
  'Roboto',
  'Playfair Display',
  'Montserrat',
  'Lora',
  'Poppins',
  'Dancing Script',
  'Cinzel'
];

const layouts = [
  { id: 'grid', name: 'Griglia', description: 'Layout a griglia classico' },
  { id: 'list', name: 'Lista', description: 'Vista dettagliata a lista' },
  { id: 'masonry', name: 'Masonry', description: 'Layout dinamico Pinterest-style' }
];

export default function ShopCustomizer({ isOpen, onClose, onPreview }: ShopCustomizerProps) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<ShopSettings>({
    shop_name: '',
    shop_description: '',
    shop_logo_url: '',
    shop_banner_url: '',
    primary_color: '#ec4899',
    secondary_color: '#f43f5e',
    accent_color: '#fbbf24',
    shop_layout: 'grid',
    shop_font: 'Inter',
    shop_slug: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      loadSettings();
    }
  }, [isOpen, user]);

  const loadSettings = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('seller_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setSettings({
        shop_name: data.shop_name || data.business_name || '',
        shop_description: data.shop_description || data.bio || '',
        shop_logo_url: data.shop_logo_url || '',
        shop_banner_url: data.shop_banner_url || '',
        primary_color: data.primary_color || '#ec4899',
        secondary_color: data.secondary_color || '#f43f5e',
        accent_color: data.accent_color || '#fbbf24',
        shop_layout: data.shop_layout || 'grid',
        shop_font: data.shop_font || 'Inter',
        shop_slug: data.shop_slug || ''
      });
    }
  };

  const saveSettings = async () => {
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from('seller_profiles')
      .update({
        shop_name: settings.shop_name,
        shop_description: settings.shop_description,
        shop_logo_url: settings.shop_logo_url,
        shop_banner_url: settings.shop_banner_url,
        primary_color: settings.primary_color,
        secondary_color: settings.secondary_color,
        accent_color: settings.accent_color,
        shop_layout: settings.shop_layout,
        shop_font: settings.shop_font,
        shop_slug: settings.shop_slug
      })
      .eq('id', user.id);

    setLoading(false);

    if (error) {
      alert('Errore nel salvataggio: ' + error.message);
      return;
    }

    alert('Impostazioni salvate con successo!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <Palette className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Personalizza il Tuo Shop</h2>
              <p className="text-sm opacity-90">Crea un'esperienza unica per i tuoi clienti</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-rose-600" />
              Identità del Brand
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome dello Shop
                </label>
                <input
                  type="text"
                  value={settings.shop_name}
                  onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  placeholder="Es: Boutique Eleganza"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Slug URL (senza spazi)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">fazwoman.com/shop/</span>
                  <input
                    type="text"
                    value={settings.shop_slug}
                    onChange={(e) => setSettings({ ...settings, shop_slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="boutique-eleganza"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Descrizione
                </label>
                <textarea
                  value={settings.shop_description}
                  onChange={(e) => setSettings({ ...settings, shop_description: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  rows={3}
                  placeholder="Descrivi il tuo shop e cosa lo rende speciale..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    URL Logo
                  </label>
                  <input
                    type="url"
                    value={settings.shop_logo_url}
                    onChange={(e) => setSettings({ ...settings, shop_logo_url: e.target.value })}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    URL Banner
                  </label>
                  <input
                    type="url"
                    value={settings.shop_banner_url}
                    onChange={(e) => setSettings({ ...settings, shop_banner_url: e.target.value })}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Palette className="h-5 w-5 text-purple-600" />
              Palette Colori
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Colore Primario
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="h-12 w-12 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Colore Secondario
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                    className="h-12 w-12 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Colore Accento
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={settings.accent_color}
                    onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                    className="h-12 w-12 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.accent_color}
                    onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 p-4 rounded-lg" style={{ background: `linear-gradient(to right, ${settings.primary_color}, ${settings.secondary_color})` }}>
              <p className="text-white font-semibold text-center">Anteprima Gradiente</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Type className="h-5 w-5 text-blue-600" />
              Tipografia
            </h3>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Font del Brand
              </label>
              <select
                value={settings.shop_font}
                onChange={(e) => setSettings({ ...settings, shop_font: e.target.value })}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                style={{ fontFamily: settings.shop_font }}
              >
                {fonts.map(font => (
                  <option key={font} value={font} style={{ fontFamily: font }}>
                    {font}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-gray-600" style={{ fontFamily: settings.shop_font }}>
                Questo è un esempio di testo con il font {settings.shop_font}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Layout className="h-5 w-5 text-green-600" />
              Layout Shop
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {layouts.map(layout => (
                <button
                  key={layout.id}
                  onClick={() => setSettings({ ...settings, shop_layout: layout.id as any })}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    settings.shop_layout === layout.id
                      ? 'border-rose-500 bg-rose-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-bold text-gray-900 mb-1">{layout.name}</h4>
                  <p className="text-sm text-gray-600">{layout.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t p-6 bg-gray-50 flex gap-3 justify-end">
          <button
            onClick={() => onPreview(settings)}
            className="flex items-center gap-2 px-6 py-3 border border-rose-500 text-rose-600 rounded-lg font-semibold hover:bg-rose-50 transition-all"
          >
            <Eye className="h-5 w-5" />
            Anteprima
          </button>
          <button
            onClick={saveSettings}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Save className="h-5 w-5" />
            {loading ? 'Salvataggio...' : 'Salva Modifiche'}
          </button>
        </div>
      </div>
    </div>
  );
}
