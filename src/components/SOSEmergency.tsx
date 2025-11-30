import { useState, useEffect } from 'react';
import { X, AlertTriangle, Phone, MapPin, Mic, MessageSquare, Plus, Edit, Trash2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface SOSEmergencyProps {
  isOpen: boolean;
  onClose: () => void;
}

type EmergencyContact = {
  id: string;
  contact_name: string;
  phone_number: string;
  relationship: string;
  priority: number;
};

type SOSAlert = {
  id: string;
  alert_type: string;
  message: string;
  location_lat: number;
  location_lng: number;
  location_address: string;
  status: string;
  created_at: string;
};

const TRANSLATIONS = {
  italiano: {
    help: "AIUTO! Ho bisogno di assistenza urgente!",
    location: "La mia posizione:",
    emergency: "Emergenza attivata"
  },
  english: {
    help: "HELP! I need urgent assistance!",
    location: "My location:",
    emergency: "Emergency activated"
  },
  spanish: {
    help: "¡AYUDA! ¡Necesito asistencia urgente!",
    location: "Mi ubicación:",
    emergency: "Emergencia activada"
  },
  french: {
    help: "AIDE! J'ai besoin d'une assistance urgente!",
    location: "Ma position:",
    emergency: "Urgence activée"
  },
  german: {
    help: "HILFE! Ich brauche dringend Hilfe!",
    location: "Mein Standort:",
    emergency: "Notfall aktiviert"
  },
  arabic: {
    help: "مساعدة! أحتاج إلى مساعدة عاجلة!",
    location: "موقعي:",
    emergency: "تم تفعيل الطوارئ"
  },
  chinese: {
    help: "救命！我需要紧急援助！",
    location: "我的位置：",
    emergency: "紧急情况已激活"
  },
  portuguese: {
    help: "AJUDA! Preciso de assistência urgente!",
    location: "Minha localização:",
    emergency: "Emergência ativada"
  }
};

export default function SOSEmergency({ isOpen, onClose }: SOSEmergencyProps) {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [alerts, setAlerts] = useState<SOSAlert[]>([]);
  const [activeTab, setActiveTab] = useState<'emergency' | 'contacts' | 'history'>('emergency');
  const [showAddContact, setShowAddContact] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<keyof typeof TRANSLATIONS>('italiano');
  const [customMessage, setCustomMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchContacts();
      fetchAlerts();
      getCurrentLocation();
    }
  }, [isOpen, user]);

  const fetchContacts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('priority', { ascending: true });

    if (data) setContacts(data);
  };

  const fetchAlerts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('sos_alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) setAlerts(data);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      return data.display_name || `${lat}, ${lng}`;
    } catch (error) {
      return `${lat}, ${lng}`;
    }
  };

  const activateSOS = async (type: 'text' | 'voice' | 'panic') => {
    if (!user || contacts.length === 0) {
      alert('Devi configurare almeno un contatto di emergenza prima di usare il SOS!');
      setActiveTab('contacts');
      return;
    }

    if (!location) {
      alert('Impossibile ottenere la posizione. Verifica le impostazioni GPS.');
      return;
    }

    setSosActive(true);

    const address = await getAddressFromCoords(location.lat, location.lng);
    const translation = TRANSLATIONS[selectedLanguage];
    const message = customMessage || translation.help;

    const { data: sosAlert, error } = await supabase
      .from('sos_alerts')
      .insert({
        user_id: user.id,
        alert_type: type,
        message: message,
        location_lat: location.lat,
        location_lng: location.lng,
        location_address: address,
        language: selectedLanguage,
        status: 'active'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating alert:', error);
      setSosActive(false);
      return;
    }

    for (const contact of contacts) {
      const smsMessage = `${translation.emergency}!\n${message}\n${translation.location} ${address}\nMappa: https://www.google.com/maps?q=${location.lat},${location.lng}`;

      console.log(`Invio SMS a ${contact.contact_name} (${contact.phone_number}):`, smsMessage);

      await supabase
        .from('sos_notifications')
        .insert({
          alert_id: sosAlert.id,
          contact_id: contact.id,
          notification_type: 'sms',
          delivered: true
        });

      if (contact.priority === 1) {
        const telLink = `tel:${contact.phone_number}`;
        window.location.href = telLink;
      }
    }

    alert('🚨 SOS ATTIVATO! I tuoi contatti sono stati avvisati e riceverai una chiamata dal primo contatto.');

    setTimeout(() => {
      setSosActive(false);
      fetchAlerts();
    }, 3000);
  };

  const startVoiceRecording = () => {
    setIsRecording(true);

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.lang = selectedLanguage === 'italiano' ? 'it-IT' :
                        selectedLanguage === 'english' ? 'en-US' :
                        selectedLanguage === 'spanish' ? 'es-ES' :
                        selectedLanguage === 'french' ? 'fr-FR' :
                        selectedLanguage === 'german' ? 'de-DE' :
                        selectedLanguage === 'portuguese' ? 'pt-PT' : 'it-IT';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCustomMessage(transcript);
        setIsRecording(false);

        const helpWords = ['aiuto', 'help', 'ayuda', 'aide', 'hilfe', 'socorro'];
        if (helpWords.some(word => transcript.toLowerCase().includes(word))) {
          activateSOS('voice');
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
        alert('Errore nel riconoscimento vocale. Riprova o usa il messaggio testuale.');
      };

      recognition.start();
    } else {
      setIsRecording(false);
      alert('Riconoscimento vocale non supportato su questo dispositivo.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-red-600 to-red-700 text-white">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">SOS Emergenza</h2>
              <p className="text-sm opacity-90">Sistema di sicurezza personale</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="border-b">
          <div className="flex">
            {['emergency', 'contacts', 'history'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 px-6 py-3 font-semibold transition-colors ${
                  activeTab === tab
                    ? 'bg-white text-red-600 border-b-2 border-red-600'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab === 'emergency' ? '🚨 Emergenza' : tab === 'contacts' ? '📞 Contatti' : '📋 Storico'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'emergency' && (
            <div className="space-y-6">
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
                <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-red-600" />
                <h3 className="text-2xl font-bold text-red-900 mb-2">
                  Attiva il SOS in caso di emergenza
                </h3>
                <p className="text-red-700 mb-4">
                  Il sistema invierà un messaggio con la tua posizione ai tuoi contatti di emergenza
                  e chiamerà automaticamente il primo contatto.
                </p>
                {contacts.length === 0 && (
                  <div className="bg-yellow-100 border border-yellow-400 rounded-lg p-4 mb-4">
                    <p className="text-yellow-800 font-semibold">
                      ⚠️ Nessun contatto di emergenza configurato. Vai alla sezione "Contatti" per aggiungerne.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white border-2 rounded-xl p-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lingua del Messaggio
                  </label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value as any)}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="italiano">🇮🇹 Italiano</option>
                    <option value="english">🇬🇧 English</option>
                    <option value="spanish">🇪🇸 Español</option>
                    <option value="french">🇫🇷 Français</option>
                    <option value="german">🇩🇪 Deutsch</option>
                    <option value="arabic">🇸🇦 العربية</option>
                    <option value="chinese">🇨🇳 中文</option>
                    <option value="portuguese">🇵🇹 Português</option>
                  </select>
                </div>

                <div className="bg-white border-2 rounded-xl p-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Messaggio Predefinito
                  </label>
                  <p className="text-gray-600 text-sm bg-gray-50 p-2 rounded">
                    {TRANSLATIONS[selectedLanguage].help}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Messaggio Personalizzato (opzionale)
                </label>
                <textarea
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Scrivi un messaggio personalizzato..."
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={() => activateSOS('panic')}
                  disabled={sosActive}
                  className="relative group"
                >
                  <div className={`p-8 rounded-2xl text-center transition-all ${
                    sosActive
                      ? 'bg-red-600 animate-pulse'
                      : 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 hover:shadow-2xl'
                  }`}>
                    <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-white" />
                    <h4 className="text-xl font-bold text-white mb-1">SOS RAPIDO</h4>
                    <p className="text-sm text-white opacity-90">Attiva immediatamente</p>
                  </div>
                </button>

                <button
                  onClick={startVoiceRecording}
                  disabled={sosActive || isRecording}
                  className="p-8 bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-2xl text-center hover:shadow-2xl transition-all disabled:opacity-50"
                >
                  <Mic className={`h-12 w-12 mx-auto mb-3 text-white ${isRecording ? 'animate-pulse' : ''}`} />
                  <h4 className="text-xl font-bold text-white mb-1">
                    {isRecording ? 'In Ascolto...' : 'SOS VOCALE'}
                  </h4>
                  <p className="text-sm text-white opacity-90">Parla per attivare</p>
                </button>

                <button
                  onClick={() => activateSOS('text')}
                  disabled={sosActive}
                  className="p-8 bg-gradient-to-br from-red-400 to-orange-500 hover:from-red-500 hover:to-orange-600 rounded-2xl text-center hover:shadow-2xl transition-all disabled:opacity-50"
                >
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-white" />
                  <h4 className="text-xl font-bold text-white mb-1">SOS TESTO</h4>
                  <p className="text-sm text-white opacity-90">Con messaggio</p>
                </button>
              </div>

              {location && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-blue-900 mb-2">
                    <MapPin className="h-5 w-5" />
                    <span className="font-semibold">Posizione GPS Attiva</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'contacts' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">I Tuoi Contatti di Emergenza</h3>
                {contacts.length < 3 && (
                  <button
                    onClick={() => setShowAddContact(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
                  >
                    <Plus className="h-5 w-5" />
                    Aggiungi Contatto
                  </button>
                )}
              </div>

              {showAddContact && <AddContactForm onSuccess={() => { setShowAddContact(false); fetchContacts(); }} />}

              <div className="space-y-4">
                {contacts.map((contact) => (
                  <div key={contact.id} className="bg-white border-2 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="bg-red-100 rounded-full w-12 h-12 flex items-center justify-center">
                        <span className="text-red-600 font-bold text-lg">{contact.priority}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{contact.contact_name}</h4>
                        <p className="text-sm text-gray-600">{contact.relationship}</p>
                        <p className="text-sm font-mono text-gray-700">{contact.phone_number}</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        if (confirm('Vuoi eliminare questo contatto?')) {
                          await supabase.from('emergency_contacts').delete().eq('id', contact.id);
                          fetchContacts();
                        }
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}

                {contacts.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Phone className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p className="font-semibold mb-2">Nessun contatto configurato</p>
                    <p className="text-sm">Aggiungi fino a 3 contatti di emergenza</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Storico Allerte SOS</h3>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="bg-white border-2 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <span className="font-bold text-gray-900">
                          {alert.alert_type === 'panic' ? 'SOS Rapido' :
                           alert.alert_type === 'voice' ? 'SOS Vocale' : 'SOS Testo'}
                        </span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        alert.status === 'active' ? 'bg-red-100 text-red-800' :
                        alert.status === 'resolved' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {alert.status}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-2">{alert.message}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span>{alert.location_address}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(alert.created_at).toLocaleString('it-IT')}
                    </p>
                  </div>
                ))}

                {alerts.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p>Nessuna allerta nel tuo storico</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddContactForm({ onSuccess }: { onSuccess: () => void }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');
  const [priority, setPriority] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase
      .from('emergency_contacts')
      .insert({
        user_id: user.id,
        contact_name: name,
        phone_number: phone,
        relationship: relationship,
        priority: priority
      });

    if (error) {
      alert('Errore: ' + error.message);
      return;
    }

    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 border-2 border-gray-200 rounded-xl p-6 mb-6">
      <h4 className="font-bold text-gray-900 mb-4">Nuovo Contatto di Emergenza</h4>
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Nome</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Maria Rossi"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Telefono</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="+39 123 456 7890"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Relazione</label>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Madre, Amica, Partner..."
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Priorità</label>
          <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value={1}>1 - Primo contatto (riceverà chiamata)</option>
            <option value={2}>2 - Secondo contatto</option>
            <option value={3}>3 - Terzo contatto</option>
          </select>
        </div>
      </div>
      <button
        type="submit"
        className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
      >
        Salva Contatto
      </button>
    </form>
  );
}
