import { useState, useRef, useEffect } from 'react';
import { X, Video, Mic, Square, Play, Pause, RotateCw } from 'lucide-react';

interface PodcastRecorderProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (videoBlob: Blob, thumbnailBlob: Blob) => void;
}

export default function PodcastRecorder({ isOpen, onClose, onSave }: PodcastRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPreview, setIsPreview] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState<string>('floral');

  const videoRef = useRef<HTMLVideoElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const designs = {
    floral: {
      name: 'Design Floreale',
      background: 'linear-gradient(135deg, #ffeef8 0%, #ffe8f5 100%)',
      overlay: '🌸',
      border: '8px solid #ff69b4'
    },
    elegant: {
      name: 'Elegante Rosa',
      background: 'linear-gradient(135deg, #fff0f5 0%, #ffe4f1 100%)',
      overlay: '✨',
      border: '8px solid #ff1493'
    },
    butterfly: {
      name: 'Farfalle',
      background: 'linear-gradient(135deg, #fef5ff 0%, #f8e8ff 100%)',
      overlay: '🦋',
      border: '8px solid #da70d6'
    },
    hearts: {
      name: 'Cuori',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffe8ee 100%)',
      overlay: '💕',
      border: '8px solid #ff69b4'
    },
    stars: {
      name: 'Stelle',
      background: 'linear-gradient(135deg, #fffbf0 0%, #fff4e0 100%)',
      overlay: '⭐',
      border: '8px solid #ffd700'
    },
    rose: {
      name: 'Rose Garden',
      background: 'linear-gradient(135deg, #ffeef0 0%, #ffe0e5 100%)',
      overlay: '🌹',
      border: '8px solid #dc143c'
    }
  };

  useEffect(() => {
    if (isOpen) {
      initializeCamera();
    }
    return () => {
      cleanup();
    };
  }, [isOpen]);

  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  const initializeCamera = async () => {
    try {
      const constraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error: any) {
      console.error('Error accessing camera/microphone:', error);

      let errorMessage = 'Impossibile accedere a camera/microfono. ';

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage += 'Permessi negati. Verifica le impostazioni del browser.';
      } else if (error.name === 'NotFoundError') {
        errorMessage += 'Camera o microfono non trovati.';
      } else if (error.name === 'NotReadableError') {
        errorMessage += 'Camera o microfono già in uso.';
      } else if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        errorMessage += 'Richiede connessione HTTPS.';
      }

      alert(errorMessage + '\n\nPer ora i podcast possono essere pubblicati caricando file già registrati tramite il form di pubblicazione.');
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      setIsPreview(true);

      if (previewVideoRef.current) {
        previewVideoRef.current.src = URL.createObjectURL(blob);
      }
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
    setRecordingTime(0);
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const resetRecording = () => {
    setRecordedBlob(null);
    setIsPreview(false);
    setRecordingTime(0);
    chunksRef.current = [];
    initializeCamera();
  };

  const captureThumbnail = (): Promise<Blob> => {
    return new Promise((resolve) => {
      const video = previewVideoRef.current || videoRef.current;
      if (!video) return;

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
      }, 'image/jpeg', 0.9);
    });
  };

  const handleSave = async () => {
    if (!recordedBlob) return;

    const thumbnail = await captureThumbnail();
    onSave(recordedBlob, thumbnail);
    cleanup();
    onClose();
  };

  const cleanup = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRecording(false);
    setIsPaused(false);
    setRecordedBlob(null);
    setRecordingTime(0);
    setIsPreview(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  const currentDesign = designs[selectedDesign as keyof typeof designs];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden flex flex-col m-4">
        <div className="p-6 border-b bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Registra il Tuo Podcast</h2>
              <p className="text-sm opacity-90">Video + Audio professionale</p>
            </div>
            <button onClick={() => { cleanup(); onClose(); }} className="text-white hover:text-gray-200">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!isPreview ? (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Scegli il Tuo Design</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(designs).map(([key, design]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedDesign(key)}
                      className={`p-4 rounded-xl border-4 transition-all ${
                        selectedDesign === key
                          ? 'border-rose-500 shadow-xl scale-105'
                          : 'border-gray-200 hover:border-rose-300'
                      }`}
                      style={{ background: design.background }}
                    >
                      <div className="text-4xl mb-2">{design.overlay}</div>
                      <p className="font-semibold text-gray-900 text-sm">{design.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden" style={{ background: currentDesign.background }}>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="text-9xl opacity-10">{currentDesign.overlay}</div>
                </div>

                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video object-cover transform scale-x-[-1]"
                  style={{ border: currentDesign.border }}
                />

                <div className="absolute top-4 left-4 right-4 z-20">
                  <div className="bg-black bg-opacity-60 rounded-full px-4 py-2 text-white font-bold text-center inline-block">
                    {isRecording ? (
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${isPaused ? 'bg-yellow-400' : 'bg-red-500 animate-pulse'}`} />
                        {formatTime(recordingTime)}
                      </div>
                    ) : (
                      'Pronta a registrare'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-4">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
                  >
                    <Video className="h-6 w-6" />
                    Inizia Registrazione
                  </button>
                ) : (
                  <>
                    {!isPaused ? (
                      <button
                        onClick={pauseRecording}
                        className="flex items-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-full font-semibold hover:shadow-xl transition-all"
                      >
                        <Pause className="h-5 w-5" />
                        Pausa
                      </button>
                    ) : (
                      <button
                        onClick={resumeRecording}
                        className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold hover:shadow-xl transition-all"
                      >
                        <Play className="h-5 w-5" />
                        Riprendi
                      </button>
                    )}
                    <button
                      onClick={stopRecording}
                      className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-full font-semibold hover:shadow-xl transition-all"
                    >
                      <Square className="h-5 w-5" />
                      Stop
                    </button>
                  </>
                )}
              </div>

              <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Mic className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-blue-900 mb-2">Consigli per una Registrazione Perfetta</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>✓ Trova un ambiente silenzioso</li>
                      <li>✓ Assicurati di avere una buona illuminazione</li>
                      <li>✓ Posiziona la camera all'altezza degli occhi</li>
                      <li>✓ Parla chiaramente verso il microfono</li>
                      <li>✓ Sorridi e sii te stessa!</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Anteprima Registrazione</h3>

                <video
                  ref={previewVideoRef}
                  controls
                  className="w-full aspect-video rounded-xl object-cover shadow-lg"
                  style={{ border: currentDesign.border }}
                />

                <div className="mt-4 text-center text-gray-700">
                  <p className="font-semibold">Durata: {formatTime(recordingTime)}</p>
                  <p className="text-sm">Design: {currentDesign.name}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={resetRecording}
                  className="flex-1 flex items-center justify-center gap-2 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  <RotateCw className="h-5 w-5" />
                  Registra di Nuovo
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-xl transition-all"
                >
                  Salva e Continua
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
