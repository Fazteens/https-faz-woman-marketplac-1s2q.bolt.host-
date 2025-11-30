import { useState, useEffect, useRef } from 'react';
import { Radio, Users, Clock, Eye, X, Play, Video, StopCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface LiveStream {
  id: string;
  user_id: string;
  title: string;
  description: string;
  stream_url: string;
  thumbnail_url: string;
  status: 'scheduled' | 'live' | 'ended';
  viewers_count: number;
  scheduled_at: string;
  started_at: string;
  ended_at: string;
  created_at: string;
  profile?: {
    full_name: string;
    avatar_url: string;
  };
}

export default function LiveStreams() {
  const { user } = useAuth();
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([]);
  const [scheduledStreams, setScheduledStreams] = useState<LiveStream[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStream, setSelectedStream] = useState<LiveStream | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStreamId, setCurrentStreamId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadStreams();
    const interval = setInterval(loadStreams, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const loadStreams = async () => {
    const { data: live } = await supabase
      .from('live_streams')
      .select(`
        *,
        profile:profiles(full_name, avatar_url)
      `)
      .eq('status', 'live')
      .order('started_at', { ascending: false });

    const { data: scheduled } = await supabase
      .from('live_streams')
      .select(`
        *,
        profile:profiles(full_name, avatar_url)
      `)
      .eq('status', 'scheduled')
      .order('scheduled_at', { ascending: true });

    setLiveStreams(live || []);
    setScheduledStreams(scheduled || []);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      return true;
    } catch (error) {
      console.error('Errore accesso camera:', error);
      alert('Impossibile accedere alla fotocamera. Verifica i permessi del browser.');
      return false;
    }
  };

  const createStream = async () => {
    if (!user || !title) return;

    if (!scheduledAt) {
      const cameraAccess = await startCamera();
      if (!cameraAccess) return;
    }

    setLoading(true);

    const streamData: any = {
      user_id: user.id,
      title: title,
      description: description,
      status: scheduledAt ? 'scheduled' : 'live',
    };

    if (scheduledAt) {
      streamData.scheduled_at = scheduledAt;
    } else {
      streamData.started_at = new Date().toISOString();
      streamData.stream_url = `live_${user.id}_${Date.now()}`;
    }

    const { data, error } = await supabase
      .from('live_streams')
      .insert(streamData)
      .select()
      .single();

    if (error) {
      console.error('Error creating stream:', error);
      alert('Errore nella creazione del live');
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    } else {
      if (!scheduledAt) {
        setIsStreaming(true);
        setCurrentStreamId(data.id);
      }
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setScheduledAt('');
      loadStreams();
    }

    setLoading(false);
  };

  const startStream = async (streamId: string) => {
    const cameraAccess = await startCamera();
    if (!cameraAccess) return;

    const { error } = await supabase
      .from('live_streams')
      .update({
        status: 'live',
        started_at: new Date().toISOString(),
        stream_url: `live_${user?.id}_${Date.now()}`,
      })
      .eq('id', streamId);

    if (!error) {
      setIsStreaming(true);
      setCurrentStreamId(streamId);
      loadStreams();
    }
  };

  const endStream = async () => {
    if (!currentStreamId) return;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    const { error } = await supabase
      .from('live_streams')
      .update({
        status: 'ended',
        ended_at: new Date().toISOString(),
      })
      .eq('id', currentStreamId);

    if (!error) {
      setIsStreaming(false);
      setCurrentStreamId(null);
      setShowViewModal(false);
      loadStreams();
    }
  };

  const joinStream = async (stream: LiveStream) => {
    setSelectedStream(stream);
    setShowViewModal(true);

    if (user) {
      await supabase.from('live_viewers').insert({
        stream_id: stream.id,
        user_id: user.id,
      });
    }
  };

  const leaveStream = async () => {
    if (selectedStream && user) {
      await supabase
        .from('live_viewers')
        .update({ left_at: new Date().toISOString() })
        .eq('stream_id', selectedStream.id)
        .eq('user_id', user.id)
        .is('left_at', null);
    }
    setShowViewModal(false);
    setSelectedStream(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
          Live Streaming
        </h2>
        {!isStreaming && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center gap-2"
          >
            <Radio className="h-5 w-5" />
            Inizia Live
          </button>
        )}
      </div>

      {isStreaming && (
        <div className="bg-white rounded-xl overflow-hidden shadow-xl">
          <div className="relative bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-[500px] object-cover"
            />
            <div className="absolute top-4 left-4 bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2 font-semibold animate-pulse">
              <div className="w-3 h-3 bg-white rounded-full" />
              LIVE
            </div>
            <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white px-4 py-2 rounded-full flex items-center gap-2">
              <Eye className="h-5 w-5" />
              <span>0 spettatori</span>
            </div>
          </div>
          <div className="p-6 bg-gradient-to-r from-red-50 to-pink-50">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Sei in diretta!</h3>
            <p className="text-gray-600 mb-4">
              La tua live è visibile a tutti gli utenti del social network
            </p>
            <button
              onClick={endStream}
              className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2"
            >
              <StopCircle className="h-5 w-5" />
              Termina Diretta
            </button>
          </div>
        </div>
      )}

      {!isStreaming && liveStreams.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <h3 className="text-lg font-bold">In Diretta Ora</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveStreams.map((stream) => (
              <div
                key={stream.id}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all cursor-pointer"
                onClick={() => joinStream(stream)}
              >
                <div className="relative">
                  {stream.thumbnail_url ? (
                    <img
                      src={stream.thumbnail_url}
                      alt={stream.title}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
                      <Play className="h-16 w-16 text-white" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full flex items-center gap-2 font-semibold text-sm">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    LIVE
                  </div>
                  <div className="absolute top-3 right-3 bg-black bg-opacity-75 text-white px-3 py-1 rounded-full flex items-center gap-1 text-sm">
                    <Eye className="h-4 w-4" />
                    {stream.viewers_count}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    {stream.profile?.avatar_url ? (
                      <img
                        src={stream.profile.avatar_url}
                        alt={stream.profile.full_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold">
                        {stream.profile?.full_name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-gray-900">{stream.title}</h4>
                      <p className="text-sm text-gray-600">
                        {stream.profile?.full_name || 'Utente'}
                      </p>
                    </div>
                  </div>
                  {stream.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {stream.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isStreaming && scheduledStreams.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-bold">Programmati</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scheduledStreams.map((stream) => (
              <div
                key={stream.id}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all"
              >
                <div className="relative">
                  {stream.thumbnail_url ? (
                    <img
                      src={stream.thumbnail_url}
                      alt={stream.title}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
                      <Clock className="h-16 w-16 text-white" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-blue-500 text-white px-3 py-1 rounded-full flex items-center gap-2 font-semibold text-sm">
                    <Clock className="h-4 w-4" />
                    PROGRAMMATO
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    {stream.profile?.avatar_url ? (
                      <img
                        src={stream.profile.avatar_url}
                        alt={stream.profile.full_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold">
                        {stream.profile?.full_name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-gray-900">{stream.title}</h4>
                      <p className="text-sm text-gray-600">
                        {stream.profile?.full_name || 'Utente'}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {new Date(stream.scheduled_at).toLocaleString('it-IT')}
                  </p>
                  {stream.user_id === user?.id && (
                    <button
                      onClick={() => startStream(stream.id)}
                      className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Video className="h-5 w-5" />
                      Inizia Live
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isStreaming && liveStreams.length === 0 && scheduledStreams.length === 0 && (
        <div className="text-center py-16">
          <Radio className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-700 mb-2">
            Nessun live in corso
          </h3>
          <p className="text-gray-600">
            Inizia un live streaming per connetterti con la tua community!
          </p>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Crea Live Stream</h2>
              <button onClick={() => setShowCreateModal(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Titolo
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Dai un titolo al tuo live"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Descrizione
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Di cosa parlerai nel live?"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Programma per dopo (opzionale)
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Nota:</strong> {scheduledAt ? 'Potrai iniziare il live all\'orario programmato.' : 'La fotocamera si attiverà quando clicchi "Inizia Live Ora".'}
                </p>
              </div>

              <button
                onClick={createStream}
                disabled={loading || !title}
                className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {scheduledAt ? <Clock className="h-5 w-5" /> : <Radio className="h-5 w-5" />}
                {loading
                  ? 'Creazione...'
                  : scheduledAt
                  ? 'Programma Live'
                  : 'Inizia Live Ora'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewModal && selectedStream && (
        <div className="fixed inset-0 bg-black z-50">
          <div className="h-full flex flex-col">
            <div className="p-4 flex justify-between items-center bg-gradient-to-b from-black to-transparent">
              <div className="flex items-center gap-3">
                <div className="bg-red-500 text-white px-3 py-1 rounded-full flex items-center gap-2 font-semibold text-sm">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  LIVE
                </div>
                <div className="text-white flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {selectedStream.viewers_count} spettatori
                </div>
              </div>
              <button onClick={leaveStream} className="text-white">
                <X className="h-8 w-8" />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-white">
                <Play className="h-24 w-24 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">{selectedStream.title}</h2>
                <p className="text-lg opacity-75 mb-4">
                  {selectedStream.profile?.full_name || 'Utente'}
                </p>
                {selectedStream.description && (
                  <p className="opacity-90 max-w-lg">{selectedStream.description}</p>
                )}
                <p className="text-sm opacity-75 mt-4">
                  Demo: Il video live apparirà qui
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
