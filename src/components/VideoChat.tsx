import { useEffect, useRef, useState } from 'react';
import { X, Mic, MicOff, Video, VideoOff, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface VideoChatProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
}

export default function VideoChat({ isOpen, onClose, roomId }: VideoChatProps) {
  const { user } = useAuth();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      initializeCall();
    }

    return () => {
      cleanup();
    };
  }, [isOpen, user, roomId]);

  const initializeCall = async () => {
    try {
      const constraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      setLocalStream(stream);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const configuration: RTCConfiguration = {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      };

      const peerConnection = new RTCPeerConnection(configuration);
      peerConnectionRef.current = peerConnection;

      stream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, stream);
      });

      peerConnection.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
        setIsConnecting(false);
      };

      peerConnection.onicecandidate = async (event) => {
        if (event.candidate) {
          await supabase.from('video_signals').insert({
            room_id: roomId,
            user_id: user?.id,
            type: 'ice-candidate',
            data: JSON.stringify(event.candidate),
          });
        }
      };

      subscribeToSignals(peerConnection);

      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      await supabase.from('video_signals').insert({
        room_id: roomId,
        user_id: user?.id,
        type: 'offer',
        data: JSON.stringify(offer),
      });
    } catch (error: any) {
      console.error('Error initializing call:', error);
      setIsConnecting(false);

      let errorMessage = 'Impossibile accedere a camera/microfono. ';

      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage += 'Permessi negati. Verifica le impostazioni del browser.';
      } else if (error.name === 'NotFoundError') {
        errorMessage += 'Camera o microfono non trovati.';
      } else if (error.name === 'NotReadableError') {
        errorMessage += 'Camera o microfono già in uso.';
      } else if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        errorMessage += 'Richiede connessione HTTPS.';
      } else {
        errorMessage += error.message || 'Errore sconosciuto.';
      }

      alert(errorMessage);
      onClose();
    }
  };

  const subscribeToSignals = (peerConnection: RTCPeerConnection) => {
    const channel = supabase
      .channel(`video-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'video_signals',
          filter: `room_id=eq.${roomId}`,
        },
        async (payload: any) => {
          if (payload.new.user_id === user?.id) return;

          const signal = payload.new;
          const data = JSON.parse(signal.data);

          try {
            if (signal.type === 'offer') {
              await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
              const answer = await peerConnection.createAnswer();
              await peerConnection.setLocalDescription(answer);

              await supabase.from('video_signals').insert({
                room_id: roomId,
                user_id: user?.id,
                type: 'answer',
                data: JSON.stringify(answer),
              });
            } else if (signal.type === 'answer') {
              await peerConnection.setRemoteDescription(new RTCSessionDescription(data));
            } else if (signal.type === 'ice-candidate') {
              await peerConnection.addIceCandidate(new RTCIceCandidate(data));
            }
          } catch (error) {
            console.error('Error handling signal:', error);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const endCall = () => {
    cleanup();
    onClose();
  };

  const cleanup = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    setLocalStream(null);
    setRemoteStream(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="absolute top-4 right-4 z-10">
        <button onClick={endCall} className="text-white bg-red-600 p-3 rounded-full hover:bg-red-700 transition-all">
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="flex-1 relative">
        {isConnecting && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-xl">Connessione in corso...</p>
            </div>
          </div>
        )}

        {remoteStream ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover transform scale-x-[-1]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-900">
            <p className="text-white text-xl">In attesa dell'altro partecipante...</p>
          </div>
        )}

        <div className="absolute bottom-24 right-4 w-32 h-24 sm:w-48 sm:h-36 rounded-lg overflow-hidden border-2 border-white shadow-2xl">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform scale-x-[-1]"
          />
        </div>
      </div>

      <div className="bg-gray-900 p-6 flex justify-center items-center gap-4">
        <button
          onClick={toggleMute}
          className={`p-4 rounded-full transition-all ${
            isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-700 hover:bg-gray-600'
          }`}
        >
          {isMuted ? <MicOff className="h-6 w-6 text-white" /> : <Mic className="h-6 w-6 text-white" />}
        </button>

        <button
          onClick={toggleVideo}
          className={`p-4 rounded-full transition-all ${
            isVideoOff ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-700 hover:bg-gray-600'
          }`}
        >
          {isVideoOff ? <VideoOff className="h-6 w-6 text-white" /> : <Video className="h-6 w-6 text-white" />}
        </button>

        <button
          onClick={endCall}
          className="p-4 bg-red-600 rounded-full hover:bg-red-700 transition-all"
        >
          <Phone className="h-6 w-6 text-white transform rotate-135" />
        </button>
      </div>
    </div>
  );
}
