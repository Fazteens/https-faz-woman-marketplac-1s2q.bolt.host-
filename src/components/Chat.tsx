import { useState, useEffect, useRef } from 'react';
import { X, Send, MessageCircle, User, Image, Video, Paperclip, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ChatProps {
  isOpen: boolean;
  onClose: () => void;
  onStartVideo: (roomId: string) => void;
}

type Profile = {
  id: string;
  full_name: string;
  avatar_url: string;
};

type ChatRoom = {
  id: string;
  name: string;
  type: string;
  created_by: string;
  other_user?: Profile;
  last_message?: {
    message: string;
    created_at: string;
  };
};

type Message = {
  id: string;
  room_id: string;
  sender_id: string;
  message: string;
  media_url?: string;
  media_type?: 'image' | 'video';
  created_at: string;
  sender?: Profile;
};

export default function Chat({ isOpen, onClose }: ChatProps) {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [users, setUsers] = useState<Profile[]>([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchRooms();
      fetchUsers();
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (selectedRoom && user) {
      fetchMessages(selectedRoom.id);
      subscribeToMessages(selectedRoom.id);
    }
  }, [selectedRoom, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .neq('id', user?.id || '');

    if (data) setUsers(data);
  };

  const fetchRooms = async () => {
    if (!user) return;

    const { data: memberData } = await supabase
      .from('chat_room_members')
      .select('room_id')
      .eq('user_id', user.id);

    if (!memberData) return;

    const roomIds = memberData.map((m) => m.room_id);

    if (roomIds.length === 0) {
      setRooms([]);
      return;
    }

    const { data: roomsData } = await supabase
      .from('chat_rooms')
      .select('*')
      .in('id', roomIds)
      .order('updated_at', { ascending: false });

    if (!roomsData) return;

    const roomsWithDetails = await Promise.all(
      roomsData.map(async (room) => {
        const { data: members } = await supabase
          .from('chat_room_members')
          .select('user_id')
          .eq('room_id', room.id);

        const otherUserId = members?.find((m) => m.user_id !== user.id)?.user_id;

        let otherUser = undefined;
        if (otherUserId) {
          const { data: userData } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url')
            .eq('id', otherUserId)
            .maybeSingle();

          if (userData) otherUser = userData;
        }

        const { data: lastMsg } = await supabase
          .from('chat_messages')
          .select('message, created_at')
          .eq('room_id', room.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return {
          ...room,
          other_user: otherUser,
          last_message: lastMsg || undefined,
        };
      })
    );

    setRooms(roomsWithDetails);
  };

  const fetchMessages = async (roomId: string) => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (data) {
      const messagesWithSenders = await Promise.all(
        data.map(async (msg) => {
          const { data: senderData } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url')
            .eq('id', msg.sender_id)
            .maybeSingle();

          return {
            ...msg,
            sender: senderData || undefined,
          };
        })
      );

      setMessages(messagesWithSenders);
    }
  };

  const subscribeToMessages = (roomId: string) => {
    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          const { data: senderData } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url')
            .eq('id', payload.new.sender_id)
            .maybeSingle();

          const newMsg = {
            ...payload.new,
            sender: senderData || undefined,
          } as Message;

          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const createRoom = async (otherUserId: string) => {
    if (!user) return;

    const { data: existingMembers } = await supabase
      .from('chat_room_members')
      .select('room_id')
      .in('user_id', [user.id, otherUserId]);

    if (existingMembers) {
      const roomCounts = existingMembers.reduce((acc: { [key: string]: number }, member) => {
        acc[member.room_id] = (acc[member.room_id] || 0) + 1;
        return acc;
      }, {});

      const existingRoomId = Object.keys(roomCounts).find((roomId) => roomCounts[roomId] === 2);

      if (existingRoomId) {
        const existingRoom = rooms.find((r) => r.id === existingRoomId);
        if (existingRoom) {
          setSelectedRoom(existingRoom);
          setShowNewChat(false);
          return;
        }
      }
    }

    const { data: newRoom, error: roomError } = await supabase
      .from('chat_rooms')
      .insert({
        type: 'direct',
        created_by: user.id,
      })
      .select()
      .single();

    if (roomError || !newRoom) {
      console.error('Error creating room:', roomError);
      alert('Errore nella creazione della chat: ' + (roomError?.message || 'Sconosciuto'));
      return;
    }

    const { error: memberError } = await supabase.from('chat_room_members').insert([
      { room_id: newRoom.id, user_id: user.id },
      { room_id: newRoom.id, user_id: otherUserId },
    ]);

    if (memberError) {
      console.error('Error adding members:', memberError);
      alert('Errore nell\'aggiungere i membri alla chat');
      return;
    }

    const { data: otherUserData } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .eq('id', otherUserId)
      .maybeSingle();

    const roomWithDetails = {
      ...newRoom,
      other_user: otherUserData || undefined,
    };

    setSelectedRoom(roomWithDetails);
    setShowNewChat(false);
    fetchRooms();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      alert('Puoi caricare solo immagini o video');
      return;
    }

    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const removeMedia = () => {
    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    setMediaFile(null);
    setMediaPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sendMessage = async () => {
    if (!user || !selectedRoom || (!newMessage.trim() && !mediaFile)) return;

    let mediaUrl = null;
    let mediaType = null;

    if (mediaFile) {
      const reader = new FileReader();
      await new Promise<void>((resolve) => {
        reader.onload = () => {
          mediaUrl = reader.result as string;
          mediaType = mediaFile.type.startsWith('image/') ? 'image' : 'video';
          resolve();
        };
        reader.readAsDataURL(mediaFile);
      });
    }

    await supabase.from('chat_messages').insert({
      room_id: selectedRoom.id,
      sender_id: user.id,
      message: newMessage.trim() || null,
      media_url: mediaUrl,
      media_type: mediaType,
    });

    await supabase
      .from('chat_rooms')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', selectedRoom.id);

    setNewMessage('');
    removeMedia();
    fetchRooms();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-hidden flex ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-6xl h-[80vh]'
      }`}>
        <div className="w-80 border-r flex flex-col">
          <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-6 w-6" />
                <h2 className="text-xl font-bold">Chat</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="text-white hover:text-gray-200 transition-all"
                  title={isFullscreen ? 'Riduci' : 'Ingrandisci'}
                >
                  {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                </button>
                <button onClick={onClose} className="text-white hover:text-gray-200">
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 border-b">
            <button
              onClick={() => setShowNewChat(!showNewChat)}
              className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              + Nuova Chat
            </button>
          </div>

          {showNewChat && (
            <div className="p-4 border-b bg-gray-50">
              <h3 className="font-semibold mb-3 text-gray-900">Inizia una chat con:</h3>
              {users.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <User className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">Nessun altro utente registrato al momento</p>
                  <p className="text-xs mt-2 text-gray-400">Invita altre persone a iscriversi!</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => createRoom(u.id)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-white rounded-lg transition-all"
                  >
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt={u.full_name} className="w-10 h-10 rounded-full" />
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-white" />
                      </div>
                    )}
                    <span className="font-medium text-gray-900">{u.full_name || 'Utente'}</span>
                  </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {rooms.length === 0 && !showNewChat && (
              <div className="p-6 text-center text-gray-500">
                <MessageCircle className="h-16 w-16 mx-auto mb-3 text-gray-300" />
                <p className="font-semibold text-gray-700 mb-2">Nessuna chat ancora</p>
                <p className="text-sm mb-4">
                  <strong>Per iniziare a chattare:</strong><br />
                  1. Clicca su "Nuova Chat" qui sopra<br />
                  2. Scegli un'utente dalla lista<br />
                  3. Inizia a scrivere messaggi!
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-left space-y-1">
                  <p className="font-semibold text-blue-900">✨ Suggerimenti:</p>
                  <p className="text-blue-800">• Presenta te stessa</p>
                  <p className="text-blue-800">• Chiedi consigli</p>
                  <p className="text-blue-800">• Condividi esperienze</p>
                  <p className="text-blue-800">• Supporta altre donne</p>
                </div>
              </div>
            )}
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => {
                  setSelectedRoom(room);
                  setShowNewChat(false);
                }}
                className={`w-full p-4 border-b hover:bg-gray-50 transition-all text-left ${
                  selectedRoom?.id === room.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  {room.other_user?.avatar_url ? (
                    <img
                      src={room.other_user.avatar_url}
                      alt={room.other_user.full_name}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-white" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {room.type === 'group' ? (room.name || 'Chat di Gruppo') : (room.other_user?.full_name || 'Chat')}
                    </h3>
                    {room.last_message && (
                      <p className="text-sm text-gray-600 truncate">{room.last_message.message}</p>
                    )}
                  </div>
                </div>
              </button>
            ))}

            {rooms.length === 0 && !showNewChat && (
              <div className="p-8 text-center text-gray-500">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p>Nessuna chat ancora</p>
                <p className="text-sm mt-2">Inizia una nuova conversazione</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {selectedRoom ? (
            <>
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center gap-3">
                  {selectedRoom.other_user?.avatar_url ? (
                    <img
                      src={selectedRoom.other_user.avatar_url}
                      alt={selectedRoom.other_user.full_name}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <h3 className="font-bold text-gray-900">
                    {selectedRoom.type === 'group' ? (selectedRoom.name || 'Chat di Gruppo') : (selectedRoom.other_user?.full_name || 'Chat')}
                  </h3>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.length === 0 && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center max-w-md p-6">
                      <div className="bg-white rounded-xl shadow-sm p-6 mb-4">
                        <MessageCircle className="h-12 w-12 mx-auto mb-3 text-blue-500" />
                        <p className="text-lg font-semibold text-gray-800 mb-2">Inizia la conversazione!</p>
                        <p className="text-sm text-gray-600 mb-4">
                          Questa è l'inizio della vostra chat. Rompi il ghiaccio!
                        </p>
                      </div>
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 text-left space-y-2">
                        <p className="font-semibold text-gray-800 mb-2">💬 Idee per iniziare:</p>
                        <div className="space-y-2 text-sm text-gray-700">
                          <p className="bg-white rounded-lg p-2">👋 "Ciao! Come va?"</p>
                          <p className="bg-white rounded-lg p-2">✨ "Ho visto il tuo profilo, mi piacerebbe conoscerti!"</p>
                          <p className="bg-white rounded-lg p-2">💡 "Hai qualche consiglio su...?"</p>
                          <p className="bg-white rounded-lg p-2">🎯 "Che progetti hai in corso?"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {messages.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex gap-2 max-w-md ${isMe ? 'flex-row-reverse' : ''}`}>
                        {!isMe && msg.sender?.avatar_url ? (
                          <img
                            src={msg.sender.avatar_url}
                            alt={msg.sender.full_name}
                            className="w-8 h-8 rounded-full"
                          />
                        ) : !isMe ? (
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-4 w-4 text-white" />
                          </div>
                        ) : null}
                        <div
                          className={`px-4 py-2 rounded-2xl ${
                            isMe
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                              : 'bg-white text-gray-900 border'
                          }`}
                        >
                          {msg.media_url && (
                            <div className="mb-2">
                              {msg.media_type === 'image' ? (
                                <img
                                  src={msg.media_url}
                                  alt="Immagine condivisa"
                                  className="max-w-xs rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={() => window.open(msg.media_url, '_blank')}
                                />
                              ) : msg.media_type === 'video' ? (
                                <video
                                  src={msg.media_url}
                                  controls
                                  className="max-w-xs rounded-lg"
                                />
                              ) : null}
                            </div>
                          )}
                          {msg.message && (
                            <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                          )}
                          <p
                            className={`text-xs mt-1 ${
                              isMe ? 'text-blue-100' : 'text-gray-500'
                            }`}
                          >
                            {new Date(msg.created_at).toLocaleTimeString('it-IT', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t bg-white">
                {mediaPreview && (
                  <div className="mb-3 relative inline-block">
                    <div className="relative rounded-lg overflow-hidden border-2 border-blue-500">
                      {mediaFile?.type.startsWith('image/') ? (
                        <img src={mediaPreview} alt="Anteprima" className="max-h-32" />
                      ) : (
                        <video src={mediaPreview} className="max-h-32" />
                      )}
                      <button
                        onClick={removeMedia}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 border border-blue-500 text-blue-600 rounded-full hover:bg-blue-50 transition-all"
                    title="Carica foto o video"
                  >
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Scrivi un messaggio..."
                    className="flex-1 px-4 py-3 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() && !mediaFile}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 p-8">
              <div className="text-center max-w-md">
                <MessageCircle className="h-24 w-24 mx-auto mb-6 text-blue-300" />
                <p className="text-2xl font-bold mb-3 text-gray-800">Seleziona o crea una chat</p>
                <p className="text-gray-600 mb-6">
                  Per iniziare a scrivere messaggi, devi prima aprire una conversazione
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left space-y-3">
                  <p className="font-semibold text-blue-900 mb-2">💡 Passi da seguire:</p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                      <p className="text-sm text-blue-800">Clicca sul pulsante <strong>"+ Nuova Chat"</strong> nella barra a sinistra</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                      <p className="text-sm text-blue-800">Scegli un'utente con cui chattare dalla lista</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                      <p className="text-sm text-blue-800">Scrivi il tuo messaggio e premi Invio o clicca l'icona di invio</p>
                    </div>
                  </div>
                  <div className="border-t border-blue-200 pt-3 mt-3">
                    <p className="text-xs text-blue-700">📸 Puoi anche condividere foto e video usando il pulsante graffetta!</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
