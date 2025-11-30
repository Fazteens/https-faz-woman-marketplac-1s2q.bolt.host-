import { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Share2, Upload, X, Play, Pause, Video } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Reel {
  id: string;
  user_id: string;
  video_url: string;
  thumbnail_url: string;
  caption: string;
  likes_count: number;
  comments_count: number;
  views_count: number;
  created_at: string;
  profile?: {
    full_name: string;
    avatar_url: string;
  };
  is_liked?: boolean;
}

export default function Reels() {
  const { user } = useAuth();
  const [reels, setReels] = useState<Reel[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recordingVideoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    loadReels();
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, currentReelIndex]);

  const loadReels = async () => {
    const { data, error } = await supabase
      .from('reels')
      .select(`
        *,
        profile:profiles(full_name, avatar_url)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading reels:', error);
      return;
    }

    if (user) {
      const { data: likes } = await supabase
        .from('reel_likes')
        .select('reel_id')
        .eq('user_id', user.id);

      const likedIds = new Set(likes?.map((l) => l.reel_id) || []);
      setReels(
        data.map((reel: any) => ({
          ...reel,
          is_liked: likedIds.has(reel.id),
        }))
      );
    } else {
      setReels(data);
    }
  };

  const startCameraRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Il tuo browser non supporta l\'accesso alla fotocamera. Usa un browser moderno come Chrome, Firefox o Safari.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 720 },
          height: { ideal: 1280 },
          facingMode: 'user'
        },
        audio: true
      });

      if (recordingVideoRef.current) {
        recordingVideoRef.current.srcObject = stream;
        await recordingVideoRef.current.play();
      }

      let mimeType = 'video/webm;codecs=vp8,opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'video/mp4';
        }
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });

      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error: any) {
      console.error('Errore accesso camera:', error);

      let errorMessage = 'Impossibile accedere alla fotocamera. ';

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage += 'Permesso negato. Clicca sull\'icona della fotocamera nella barra degli indirizzi e consenti l\'accesso.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage += 'Nessuna fotocamera trovata. Verifica che sia collegata e funzionante.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage += 'La fotocamera è già in uso da un\'altra applicazione.';
      } else if (error.name === 'OverconstrainedError') {
        errorMessage += 'Le impostazioni richieste non sono supportate dalla tua fotocamera.';
      } else if (error.name === 'SecurityError') {
        errorMessage += 'Accesso negato per motivi di sicurezza. Verifica che il sito sia in HTTPS.';
      } else {
        errorMessage += error.message || 'Errore sconosciuto.';
      }

      alert(errorMessage + '\n\nSuggerimento: Prova a caricare un video dal tuo dispositivo invece di registrare.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      alert('Per favore seleziona un file video');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setVideoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const createReel = async () => {
    if (!user || !videoUrl) return;

    setLoading(true);

    const { error } = await supabase.from('reels').insert({
      user_id: user.id,
      video_url: videoUrl,
      caption: caption,
    });

    if (error) {
      console.error('Error creating reel:', error);
      alert('Errore nella creazione del reel');
    } else {
      setShowCreateModal(false);
      setVideoUrl('');
      setCaption('');
      loadReels();
    }

    setLoading(false);
  };

  const toggleLike = async (reelId: string, isLiked: boolean) => {
    if (!user) return;

    if (isLiked) {
      await supabase
        .from('reel_likes')
        .delete()
        .eq('reel_id', reelId)
        .eq('user_id', user.id);
    } else {
      await supabase.from('reel_likes').insert({
        reel_id: reelId,
        user_id: user.id,
      });
    }

    loadReels();
  };

  const scrollToReel = (index: number) => {
    setCurrentReelIndex(index);
    setIsPlaying(true);
  };

  const handleVideoClick = () => {
    setIsPlaying(!isPlaying);
  };

  const currentReel = reels[currentReelIndex];

  return (
    <div className="h-full">
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
          Reels
        </h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-rose-500 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Upload className="h-5 w-5" />
          Crea Reel
        </button>
      </div>

      <div className="relative h-[calc(100vh-200px)] bg-black rounded-2xl overflow-hidden">
        {currentReel && (
          <div className="h-full relative">
            <video
              ref={videoRef}
              src={currentReel.video_url}
              className="w-full h-full object-contain cursor-pointer"
              loop
              autoPlay
              onClick={handleVideoClick}
            />

            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                <Play className="h-20 w-20 text-white" />
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {currentReel.profile?.avatar_url ? (
                      <img
                        src={currentReel.profile.avatar_url}
                        alt={currentReel.profile.full_name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-white"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold border-2 border-white">
                        {currentReel.profile?.full_name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <span className="text-white font-semibold">
                      {currentReel.profile?.full_name || 'Utente'}
                    </span>
                  </div>
                  <p className="text-white">{currentReel.caption}</p>
                </div>

                <div className="flex flex-col gap-6">
                  <button
                    onClick={() => toggleLike(currentReel.id, currentReel.is_liked || false)}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div
                      className={`p-3 rounded-full ${
                        currentReel.is_liked
                          ? 'bg-rose-500'
                          : 'bg-white bg-opacity-20 hover:bg-opacity-30'
                      } transition-all`}
                    >
                      <Heart
                        className={`h-6 w-6 ${
                          currentReel.is_liked ? 'fill-white' : ''
                        } text-white`}
                      />
                    </div>
                    <span className="text-white text-sm font-semibold">
                      {currentReel.likes_count}
                    </span>
                  </button>

                  <button className="flex flex-col items-center gap-1 group">
                    <div className="p-3 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all">
                      <MessageCircle className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-white text-sm font-semibold">
                      {currentReel.comments_count}
                    </span>
                  </button>

                  <button className="flex flex-col items-center gap-1 group">
                    <div className="p-3 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all">
                      <Share2 className="h-6 w-6 text-white" />
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
              {reels.map((_, index) => (
                <button
                  key={index}
                  onClick={() => scrollToReel(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentReelIndex
                      ? 'bg-white w-3 h-3'
                      : 'bg-white bg-opacity-50'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {reels.length === 0 && (
          <div className="flex items-center justify-center h-full text-white">
            <div className="text-center">
              <Play className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl font-semibold">Nessun reel disponibile</p>
              <p className="text-sm opacity-75 mt-2">
                Sii il primo a creare un reel!
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {reels.map((reel, index) => (
          <button
            key={reel.id}
            onClick={() => scrollToReel(index)}
            className={`flex-shrink-0 w-24 h-32 rounded-lg overflow-hidden border-2 transition-all ${
              index === currentReelIndex
                ? 'border-rose-500 scale-105'
                : 'border-transparent'
            }`}
          >
            <video
              src={reel.video_url}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Crea Reel</h2>
              <button onClick={() => {
                setShowCreateModal(false);
                if (isRecording) stopRecording();
              }}>
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {!videoUrl && !isRecording && (
                <div className="space-y-3">
                  <button
                    onClick={startCameraRecording}
                    className="w-full border-2 border-dashed border-rose-300 rounded-lg p-8 hover:border-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Video className="h-12 w-12 mx-auto text-rose-500 mb-2" />
                    <p className="text-gray-700 font-medium">Registra con la fotocamera</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Crea un video breve e coinvolgente
                    </p>
                  </button>

                  <div className="text-center text-gray-500 font-medium">oppure</div>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600 font-medium">Carica video dal dispositivo</p>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              )}

              {isRecording && (
                <div className="space-y-4">
                  <video
                    ref={recordingVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-64 object-cover rounded-lg bg-black"
                  />
                  <button
                    onClick={stopRecording}
                    className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Pause className="h-5 w-5" />
                    Ferma Registrazione
                  </button>
                </div>
              )}

              {videoUrl && !isRecording && (
                <>
                  <video
                    src={videoUrl}
                    controls
                    className="w-full h-64 object-cover rounded-lg"
                  />

                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Descrivi il tuo reel..."
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    rows={3}
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => setVideoUrl('')}
                      className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                    >
                      Riprova
                    </button>
                    <button
                      onClick={createReel}
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Pubblicazione...' : 'Pubblica Reel'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
