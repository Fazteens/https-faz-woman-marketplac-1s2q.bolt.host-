/*
  # Add Podcasts Feature

  1. New Tables
    - `podcasts`
      - `id` (uuid, primary key)
      - `creator_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `description` (text)
      - `cover_image_url` (text)
      - `audio_url` (text)
      - `duration_seconds` (integer)
      - `episode_number` (integer, nullable)
      - `season_number` (integer, nullable)
      - `category` (text)
      - `tags` (text array)
      - `play_count` (integer, default 0)
      - `featured` (boolean, default false)
      - `published` (boolean, default true)
      - `published_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `podcast_likes`
      - `id` (uuid, primary key)
      - `podcast_id` (uuid, foreign key)
      - `user_id` (uuid, foreign key)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Podcasts are readable by everyone
    - Only creators can update/delete their podcasts
    - Users can manage their own likes

  3. Notes
    - Podcasts can be organized by seasons and episodes
    - Support for categories and tags for discovery
    - Track play counts for analytics
    - Featured flag for homepage showcase
*/

CREATE TABLE IF NOT EXISTS podcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  cover_image_url text DEFAULT '',
  audio_url text NOT NULL,
  duration_seconds integer DEFAULT 0,
  episode_number integer,
  season_number integer,
  category text NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  play_count integer DEFAULT 0,
  featured boolean DEFAULT false,
  published boolean DEFAULT true,
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS podcast_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  podcast_id uuid NOT NULL REFERENCES podcasts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(podcast_id, user_id)
);

ALTER TABLE podcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE podcast_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Podcasts are viewable by everyone"
  ON podcasts FOR SELECT
  TO authenticated, anon
  USING (published = true);

CREATE POLICY "Creators can insert their own podcasts"
  ON podcasts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own podcasts"
  ON podcasts FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own podcasts"
  ON podcasts FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id);

CREATE POLICY "Users can view all podcast likes"
  ON podcast_likes FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can like podcasts"
  ON podcast_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike podcasts"
  ON podcast_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_podcasts_creator ON podcasts(creator_id);
CREATE INDEX IF NOT EXISTS idx_podcasts_category ON podcasts(category);
CREATE INDEX IF NOT EXISTS idx_podcasts_featured ON podcasts(featured);
CREATE INDEX IF NOT EXISTS idx_podcasts_published_at ON podcasts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_podcast_likes_podcast ON podcast_likes(podcast_id);
CREATE INDEX IF NOT EXISTS idx_podcast_likes_user ON podcast_likes(user_id);
