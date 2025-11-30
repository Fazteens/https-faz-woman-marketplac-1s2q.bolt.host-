import { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, Eye, Upload, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Story {
  id: string;
  user_id: string;
  media_url: string;
  media_type: 'image' | 'video';
  caption: string;
  views_count: number;
  created_at: string;
  expires_at: string;
  profile?: {
    full_name: string;
    avatar_url: string;
  };
}

export default function Stories() {
  const { user } = useAuth();
  const [stories, setStories] = useState<{ [userId: string]: Story[] }>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentUserStories, setCurrentUserStories] = useState<Story[]>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadStories();
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const loadStories = async () => {
    const { data, error } = await supabase
      .from('stories')
      .select(`
        *,
        profile:profiles(full_name, avatar_url)
      `)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading stories:', error);
      return;
    }

    const grouped = data.reduce((acc: { [key: string]: Story[] }, story: any) => {
      if (!acc[story.user_id]) {
        acc[story.user_id] = [];
      }
      acc[story.user_id].push(story);
      return acc;
    }, {});

    setStories(grouped);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 720 },
          height: { ideal: 1280 },
          facingMode: 'user'
        },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setIsCapturing(true);
    } catch (error) {
      console.error('Errore accesso camera:', error);
      alert('Impossibile accedere alla fotocamera. Verifica i permessi del browser.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        setMediaUrl(url);
        setMediaType('image');
        setIsCapturing(false);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      }
    }, 'image/jpeg');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      alert('Per favore seleziona un file immagine o video');
      return;
    }

    setMediaType(isVideo ? 'video' : 'image');

    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const createStory = async () => {
    if (!user || !mediaUrl) return;

    setLoading(true);

    const { error } = await supabase.from('stories').insert({
      user_id: user.id,
      media_url: mediaUrl,
      media_type: mediaType,
      caption: caption,
    });

    if (error) {
      console.error('Error creating story:', error);
      alert('Errore nella creazione della storia');
    } else {
      setShowCreateModal(false);
      setMediaUrl('');
      setCaption('');
      setIsCapturing(false);
      loadStories();
    }

    setLoading(false);
  };

  const viewStory = async (userId: string, storyIndex: number = 0) => {
    const userStories = stories[userId];
    if (!userStories || !userStories[storyIndex]) return;

    setCurrentUserStories(userStories);
    setCurrentStoryIndex(storyIndex);
    setShowViewModal(true);

    if (userId !== user?.id) {
      await supabase.from('story_views').insert({
        story_id: userStories[storyIndex].id,
        viewer_id: user?.id,
      });
    }
  };

  const nextStory = () => {
    if (currentStoryIndex < currentUserStories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      const userIds = Object.keys(stories);
      const currentUserId = currentUserStories[0]?.user_id;
      const currentUserIndex = userIds.indexOf(currentUserId);
      if (currentUserIndex < userIds.length - 1) {
        viewStory(userIds[currentUserIndex + 1], 0);
      } else {
        setShowViewModal(false);
      }
    }
  };

  const previousStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    }
  };

  const currentStory = currentUserStories[currentStoryIndex];

  return (
    <div className="mb-6 px-6 pt-4">
      <div className="flex items-center gap-4 overflow-x-auto pb-2">
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex-shrink-0 flex flex-col items-center gap-2 group"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white hover:scale-105 transition-transform">
            <Plus className="h-8 w-8" />
          </div>
          <span className="text-xs font-medium text-gray-700">La tua storia</span>
        </button>

        {Object.entries(stories).map(([userId, userStories]) => (
          <button
            key={userId}
            onClick={() => viewStory(userId)}
            className="flex-shrink-0 flex flex-col items-center gap-2 group"
          >
            <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
              <div className="w-full h-full rounded-full bg-white p-1">
                {userStories[0].profile?.avatar_url ? (
                  <img
                    src={userStories[0].profile.avatar_url}
                    alt={userStories[0].profile.full_name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold">
                    {userStories[0].profile?.full_name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
            </div>
            <span className="text-xs font-medium text-gray-700 max-w-[80px] truncate">
              {userStories[0].profile?.full_name || 'Utente'}
            </span>
          </button>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Crea Storia</h2>
              <button onClick={() => {
                setShowCreateModal(false);
                setIsCapturing(false);
                if (streamRef.current) {
                  streamRef.current.getTracks().forEach(track => track.stop());
                }
              }}>
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {!mediaUrl && !isCapturing && (
                <div className="space-y-3">
                  <button
                    onClick={startCamera}
                    className="w-full border-2 border-dashed border-rose-300 rounded-lg p-8 hover:border-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Camera className="h-12 w-12 mx-auto text-rose-500 mb-2" />
                    <p className="text-gray-700 font-medium">Scatta una foto</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Usa la fotocamera per creare la tua storia
                    </p>
                  </button>

                  <div className="text-center text-gray-500 font-medium">oppure</div>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600 font-medium">
                      Carica foto o video
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      La storia sparirà dopo 24 ore
                    </p>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              )}

              {isCapturing && (
                <div className="space-y-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-96 object-cover rounded-lg bg-black"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <button
                    onClick={capturePhoto}
                    className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Camera className="h-5 w-5" />
                    Scatta Foto
                  </button>
                </div>
              )}

              {mediaUrl && !isCapturing && (
                <>
                  <div className="relative">
                    {mediaType === 'image' ? (
                      <img
                        src={mediaUrl}
                        alt="Preview"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    ) : (
                      <video
                        src={mediaUrl}
                        controls
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    )}
                  </div>

                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Aggiungi una didascalia..."
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    rows={3}
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => setMediaUrl('')}
                      className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                    >
                      Riprova
                    </button>
                    <button
                      onClick={createStory}
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'Pubblicazione...' : 'Pubblica Storia'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showViewModal && currentStory && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
          <button
            onClick={() => setShowViewModal(false)}
            className="absolute top-4 right-4 text-white z-10"
          >
            <X className="h-8 w-8" />
          </button>

          {currentStoryIndex > 0 && (
            <button
              onClick={previousStory}
              className="absolute left-4 text-white z-10"
            >
              <ChevronLeft className="h-12 w-12" />
            </button>
          )}

          {currentStoryIndex < currentUserStories.length - 1 && (
            <button
              onClick={nextStory}
              className="absolute right-4 text-white z-10"
            >
              <ChevronRight className="h-12 w-12" />
            </button>
          )}

          <div className="w-full max-w-lg">
            <div className="flex gap-1 mb-4 px-4">
              {currentUserStories.map((_, index) => (
                <div
                  key={index}
                  className={`flex-1 h-1 rounded ${
                    index === currentStoryIndex
                      ? 'bg-white'
                      : index < currentStoryIndex
                      ? 'bg-gray-400'
                      : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3 px-4 mb-4">
              {currentStory.profile?.avatar_url ? (
                <img
                  src={currentStory.profile.avatar_url}
                  alt={currentStory.profile.full_name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold">
                  {currentStory.profile?.full_name?.charAt(0) || 'U'}
                </div>
              )}
              <div className="text-white">
                <p className="font-semibold">
                  {currentStory.profile?.full_name || 'Utente'}
                </p>
                <p className="text-sm opacity-75">
                  {new Date(currentStory.created_at).toLocaleDateString('it-IT', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            {currentStory.media_type === 'image' ? (
              <img
                src={currentStory.media_url}
                alt="Story"
                className="w-full h-[70vh] object-contain"
              />
            ) : (
              <video
                src={currentStory.media_url}
                controls
                autoPlay
                className="w-full h-[70vh] object-contain"
              />
            )}

            {currentStory.caption && (
              <div className="px-4 mt-4">
                <p className="text-white">{currentStory.caption}</p>
              </div>
            )}

            <div className="flex items-center gap-2 px-4 mt-4 text-white">
              <Eye className="h-5 w-5" />
              <span>{currentStory.views_count} visualizzazioni</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
