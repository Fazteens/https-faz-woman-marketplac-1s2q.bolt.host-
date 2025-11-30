import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
};

export type SellerProfile = {
  id: string;
  business_name: string;
  bio: string;
  specializations: string[];
  verified: boolean;
  rating: number;
  total_sales: number;
  created_at: string;
  updated_at: string;
};

export type Service = {
  id: string;
  seller_id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  duration_minutes: number;
  delivery_type: 'video_call' | 'chat' | 'digital' | 'in_person';
  image_url: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  seller_profile?: SellerProfile & { profile?: Profile };
};

export type Booking = {
  id: string;
  service_id: string;
  buyer_id: string;
  seller_id: string;
  scheduled_at: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'refunded';
  amount: number;
  notes: string;
  created_at: string;
  updated_at: string;
  service?: Service;
  buyer?: Profile;
  seller?: Profile;
};

export type SellerReview = {
  id: string;
  seller_id: string;
  service_id: string | null;
  buyer_id: string;
  rating: number;
  comment: string;
  created_at: string;
  buyer?: Profile;
};

export type Product = {
  id: string;
  seller_id: string | null;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  images: string[];
  stock: number;
  featured: boolean;
  product_type: 'physical' | 'digital';
  created_at: string;
  updated_at: string;
};

export type ChatRoom = {
  id: string;
  type: 'direct' | 'group';
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  room_id: string;
  sender_id: string;
  message: string;
  attachment_url: string;
  created_at: string;
  sender?: Profile;
};

export type Podcast = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  cover_image_url: string;
  audio_url: string;
  duration_seconds: number;
  episode_number: number | null;
  season_number: number | null;
  category: string;
  tags: string[];
  play_count: number;
  featured: boolean;
  published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
  creator?: Profile;
};
