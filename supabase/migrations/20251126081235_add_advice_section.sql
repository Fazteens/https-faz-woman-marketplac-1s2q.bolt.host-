/*
  # Add Advice Section

  1. New Tables
    - `advice`
      - `id` (uuid, primary key)
      - `author_id` (uuid, foreign key to profiles)
      - `title` (text)
      - `content` (text)
      - `category` (text)
      - `tags` (text array)
      - `likes_count` (integer, default 0)
      - `featured` (boolean, default false)
      - `published` (boolean, default true)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `advice_likes`
      - `id` (uuid, primary key)
      - `advice_id` (uuid, foreign key)
      - `user_id` (uuid, foreign key)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Advice is readable by everyone
    - Only authors can update/delete their advice
    - Users can manage their own likes

  3. Notes
    - Categories: Carriera, Business, Benessere, Relazioni, Finanze
    - Featured advice for homepage
    - Like system for engagement
*/

CREATE TABLE IF NOT EXISTS advice (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL,
  tags text[] DEFAULT ARRAY[]::text[],
  likes_count integer DEFAULT 0,
  featured boolean DEFAULT false,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS advice_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  advice_id uuid NOT NULL REFERENCES advice(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(advice_id, user_id)
);

ALTER TABLE advice ENABLE ROW LEVEL SECURITY;
ALTER TABLE advice_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Advice is viewable by everyone"
  ON advice FOR SELECT
  TO authenticated, anon
  USING (published = true);

CREATE POLICY "Authors can insert their own advice"
  ON advice FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own advice"
  ON advice FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own advice"
  ON advice FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Users can view all advice likes"
  ON advice_likes FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can like advice"
  ON advice_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike advice"
  ON advice_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_advice_author ON advice(author_id);
CREATE INDEX IF NOT EXISTS idx_advice_category ON advice(category);
CREATE INDEX IF NOT EXISTS idx_advice_featured ON advice(featured);
CREATE INDEX IF NOT EXISTS idx_advice_created_at ON advice(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_advice_likes_advice ON advice_likes(advice_id);
CREATE INDEX IF NOT EXISTS idx_advice_likes_user ON advice_likes(user_id);
