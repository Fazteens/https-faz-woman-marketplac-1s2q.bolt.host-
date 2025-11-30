import { useState, useEffect, useRef } from 'react';
import { X, Heart, MessageCircle, Send, Image as ImageIcon, Video, Radio, Upload, Users, Maximize2, Minimize2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Stories from './Stories';
import Reels from './Reels';
import LiveStreams from './LiveStreams';

interface SocialFeedProps {
  isOpen: boolean;
  onClose: () => void;
}

type Post = {
  id: string;
  author_id: string;
  content: string;
  image_url: string | null;
  post_type: string;
  video_url: string | null;
  live_stream_url: string | null;
  live_stream_active: boolean;
  likes_count: number;
  comments_count: number;
  created_at: string;
  author?: {
    full_name: string;
    avatar_url?: string;
  };
  is_liked?: boolean;
};

type Comment = {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: {
    full_name: string;
  };
};

export default function SocialFeed({ isOpen, onClose }: SocialFeedProps) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newCommentContent, setNewCommentContent] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postType, setPostType] = useState<'text' | 'photo' | 'video' | 'live'>('text');
  const [mediaUrl, setMediaUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'reels' | 'live'>('feed');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchPosts();
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (selectedPost) {
      fetchComments(selectedPost.id);
    }
  }, [selectedPost]);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(
          full_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching posts:', error);
      return;
    }

    if (!data) {
      setPosts([]);
      return;
    }

    if (user) {
      const postIds = data.map(p => p.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id)
        .in('post_id', postIds);

      const likedIds = new Set(likes?.map(l => l.post_id));

      const postsWithLikes = data.map(p => ({
        ...p,
        is_liked: likedIds.has(p.id)
      }));

      setPosts(postsWithLikes);
    } else {
      setPosts(data.map(p => ({ ...p, is_liked: false })));
    }
  };

  const fetchComments = async (postId: string) => {
    const { data, error } = await supabase
      .from('post_comments')
      .select(`
        *,
        author:profiles!post_comments_author_id_fkey(
          full_name
        )
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching comments:', error);
      return;
    }

    setComments(data || []);
  };

  const createPost = async () => {
    if (!user || !newPostContent.trim()) return;

    const postData: any = {
      author_id: user.id,
      content: newPostContent,
      post_type: postType
    };

    if (postType === 'photo' && mediaUrl) {
      postData.image_url = mediaUrl;
    } else if (postType === 'video' && mediaUrl) {
      postData.video_url = mediaUrl;
    } else if (postType === 'live' && mediaUrl) {
      postData.live_stream_url = mediaUrl;
      postData.live_stream_active = true;
    }

    const { error } = await supabase
      .from('posts')
      .insert(postData);

    if (error) {
      console.error('Error creating post:', error);
      alert('Errore nella creazione del post');
      return;
    }

    setNewPostContent('');
    setMediaUrl('');
    setPostType('text');
    setShowCreatePost(false);
    fetchPosts();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const toggleLike = async (postId: string) => {
    if (!user) {
      alert('Devi essere loggata per mettere mi piace');
      return;
    }

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    if (post.is_liked) {
      await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);

      await supabase
        .from('posts')
        .update({ likes_count: post.likes_count - 1 })
        .eq('id', postId);
    } else {
      await supabase
        .from('post_likes')
        .insert({ post_id: postId, user_id: user.id });

      await supabase
        .from('posts')
        .update({ likes_count: post.likes_count + 1 })
        .eq('id', postId);
    }

    fetchPosts();
  };

  const addComment = async () => {
    if (!user || !selectedPost || !newCommentContent.trim()) return;

    const { error } = await supabase
      .from('post_comments')
      .insert({
        post_id: selectedPost.id,
        author_id: user.id,
        content: newCommentContent
      });

    if (error) {
      console.error('Error adding comment:', error);
      return;
    }

    await supabase
      .from('posts')
      .update({ comments_count: selectedPost.comments_count + 1 })
      .eq('id', selectedPost.id);

    setNewCommentContent('');
    fetchComments(selectedPost.id);
    fetchPosts();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m fa`;
    if (diffHours < 24) return `${diffHours}h fa`;
    if (diffDays < 7) return `${diffDays}g fa`;
    return date.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl w-full overflow-hidden flex flex-col ${
        isFullscreen ? 'max-w-full h-full' : 'max-w-4xl max-h-[90vh]'
      }`}>
        <div className="border-b p-6 flex justify-between items-center bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8" />
            <div>
              <h2 className="text-2xl font-bold">Social Donne</h2>
              <p className="text-sm opacity-90">Connettiti con la community</p>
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

        <div className="border-b">
          <div className="flex">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex-1 px-6 py-3 font-semibold transition-colors ${
                activeTab === 'feed'
                  ? 'bg-white text-rose-600 border-b-2 border-rose-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Feed
            </button>
            <button
              onClick={() => setActiveTab('reels')}
              className={`flex-1 px-6 py-3 font-semibold transition-colors ${
                activeTab === 'reels'
                  ? 'bg-white text-rose-600 border-b-2 border-rose-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Reels
            </button>
            <button
              onClick={() => setActiveTab('live')}
              className={`flex-1 px-6 py-3 font-semibold transition-colors ${
                activeTab === 'live'
                  ? 'bg-white text-rose-600 border-b-2 border-rose-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Live
            </button>
          </div>
        </div>

        {activeTab === 'feed' && (
        <div className="flex-1 overflow-y-auto flex flex-col">
        <Stories />

        {user && !selectedPost && (
          <div className="border-b p-4">
            {showCreatePost ? (
              <div className="space-y-3">
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => setPostType('text')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      postType === 'text'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Testo
                  </button>
                  <button
                    onClick={() => {
                      setPostType('photo');
                      fileInputRef.current?.click();
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      postType === 'photo'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <ImageIcon className="h-4 w-4" />
                    Foto
                  </button>
                  <button
                    onClick={() => {
                      setPostType('video');
                      fileInputRef.current?.click();
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      postType === 'video'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Video className="h-4 w-4" />
                    Video
                  </button>
                  <button
                    onClick={() => setPostType('live')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      postType === 'live'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Radio className="h-4 w-4" />
                    Live
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={postType === 'photo' ? 'image/*' : 'video/*'}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder={`Cosa vuoi condividere con la community?${
                    postType === 'live' ? ' (Inserisci link streaming nella casella sotto)' : ''
                  }`}
                  className="w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-rose-500"
                  rows={4}
                />
                {(postType === 'photo' || postType === 'video' || postType === 'live') && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      placeholder={`Inserisci URL ${postType === 'photo' ? 'foto' : postType === 'video' ? 'video' : 'streaming live'} o carica un file`}
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    {mediaUrl && postType === 'photo' && (
                      <img src={mediaUrl} alt="Preview" className="w-full rounded-lg max-h-60 object-cover" />
                    )}
                    {mediaUrl && postType === 'video' && (
                      <video src={mediaUrl} controls className="w-full rounded-lg max-h-60" />
                    )}
                  </div>
                )}
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => {
                      setShowCreatePost(false);
                      setNewPostContent('');
                      setMediaUrl('');
                      setPostType('text');
                    }}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Annulla
                  </button>
                  <button
                    onClick={createPost}
                    disabled={!newPostContent.trim()}
                    className="px-6 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
                  >
                    Pubblica
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowCreatePost(true)}
                className="w-full p-4 text-left text-gray-500 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cosa vuoi condividere oggi?
              </button>
            )}
          </div>
        )}

          {selectedPost ? (
            <div className="p-6">
              <button
                onClick={() => setSelectedPost(null)}
                className="text-rose-600 hover:text-rose-700 mb-6 flex items-center gap-2"
              >
                ← Torna al feed
              </button>

              <div className="bg-white border rounded-xl p-6 mb-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                    {selectedPost.author?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {selectedPost.author?.full_name || 'Utente'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatTimeAgo(selectedPost.created_at)}
                    </div>
                  </div>
                </div>

                <p className="text-gray-800 mb-4 whitespace-pre-wrap leading-relaxed">
                  {selectedPost.content}
                </p>

                {selectedPost.post_type === 'photo' && selectedPost.image_url && (
                  <img
                    src={selectedPost.image_url}
                    alt="Post"
                    className="w-full rounded-lg mb-4"
                  />
                )}

                {selectedPost.post_type === 'video' && selectedPost.video_url && (
                  <video
                    src={selectedPost.video_url}
                    controls
                    className="w-full rounded-lg mb-4"
                  />
                )}

                {selectedPost.post_type === 'live' && selectedPost.live_stream_url && (
                  <div className="bg-gradient-to-r from-red-500 to-pink-600 rounded-lg p-6 mb-4 text-white">
                    <div className="flex items-center gap-2 mb-3">
                      <Radio className="h-5 w-5 animate-pulse" />
                      <span className="font-bold uppercase text-sm">Live Streaming</span>
                    </div>
                    <iframe
                      src={selectedPost.live_stream_url}
                      className="w-full aspect-video rounded-lg"
                      allowFullScreen
                    />
                  </div>
                )}

                <div className="flex items-center gap-6 pt-4 border-t">
                  <button
                    onClick={() => toggleLike(selectedPost.id)}
                    className="flex items-center gap-2 text-gray-600 hover:text-rose-600 transition-colors"
                  >
                    <Heart className={`h-5 w-5 ${selectedPost.is_liked ? 'fill-rose-600 text-rose-600' : ''}`} />
                    <span className="font-semibold">{selectedPost.likes_count}</span>
                  </button>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MessageCircle className="h-5 w-5" />
                    <span className="font-semibold">{selectedPost.comments_count}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 text-lg">
                  Commenti ({comments.length})
                </h3>

                {user && (
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                      {user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={newCommentContent}
                        onChange={(e) => setNewCommentContent(e.target.value)}
                        placeholder="Scrivi un commento..."
                        className="w-full p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-rose-500"
                        rows={2}
                      />
                      <button
                        onClick={addComment}
                        disabled={!newCommentContent.trim()}
                        className="mt-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        Commenta
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-rose-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        {comment.author?.full_name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-lg p-3">
                        <div className="font-semibold text-gray-900 text-sm mb-1">
                          {comment.author?.full_name || 'Utente'}
                        </div>
                        <p className="text-gray-700 text-sm">{comment.content}</p>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatTimeAgo(comment.created_at)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {comments.length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    Nessun commento ancora. Sii la prima a commentare!
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white border rounded-xl p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                      {post.author?.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">
                        {post.author?.full_name || 'Utente'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatTimeAgo(post.created_at)}
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-800 mb-4 whitespace-pre-wrap leading-relaxed">
                    {post.content}
                  </p>

                  {post.post_type === 'photo' && post.image_url && (
                    <img
                      src={post.image_url}
                      alt="Post"
                      className="w-full rounded-lg mb-4 cursor-pointer hover:opacity-95 transition-opacity"
                      onClick={() => setSelectedPost(post)}
                    />
                  )}

                  {post.post_type === 'video' && post.video_url && (
                    <video
                      src={post.video_url}
                      controls
                      className="w-full rounded-lg mb-4"
                    />
                  )}

                  {post.post_type === 'live' && post.live_stream_url && (
                    <div className="bg-gradient-to-r from-red-500 to-pink-600 rounded-lg p-4 mb-4 text-white cursor-pointer" onClick={() => setSelectedPost(post)}>
                      <div className="flex items-center gap-2 mb-2">
                        <Radio className="h-5 w-5 animate-pulse" />
                        <span className="font-bold uppercase text-sm">Live Streaming</span>
                      </div>
                      <p className="text-sm opacity-90">Clicca per guardare la diretta</p>
                    </div>
                  )}

                  <div className="flex items-center gap-6 pt-4 border-t">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className="flex items-center gap-2 text-gray-600 hover:text-rose-600 transition-colors"
                    >
                      <Heart className={`h-5 w-5 ${post.is_liked ? 'fill-rose-600 text-rose-600' : ''}`} />
                      <span className="font-semibold">{post.likes_count}</span>
                    </button>
                    <button
                      onClick={() => setSelectedPost(post)}
                      className="flex items-center gap-2 text-gray-600 hover:text-rose-600 transition-colors"
                    >
                      <MessageCircle className="h-5 w-5" />
                      <span className="font-semibold">{post.comments_count}</span>
                    </button>
                  </div>
                </div>
              ))}

              {posts.length === 0 && (
                <div className="text-center py-16">
                  <Users className="h-24 w-24 mx-auto mb-6 text-gray-300" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    Nessun post disponibile
                  </h3>
                  <p className="text-lg text-gray-600">
                    {user ? 'Sii la prima a condividere qualcosa!' : 'Accedi per vedere i post'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {activeTab === 'reels' && (
          <div className="flex-1 overflow-y-auto">
            <Reels />
          </div>
        )}

        {activeTab === 'live' && (
          <div className="flex-1 overflow-y-auto p-6">
            <LiveStreams />
          </div>
        )}
      </div>
    </div>
  );
}
