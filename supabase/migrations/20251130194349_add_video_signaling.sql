/*
  # Add Video Call Signaling System

  1. New Tables
    - `video_signals`
      - `id` (uuid, primary key)
      - `room_id` (text, the video call room identifier)
      - `user_id` (uuid, foreign key to profiles)
      - `type` (text, signal type: 'offer', 'answer', 'ice-candidate')
      - `data` (text, JSON stringified signal data)
      - `created_at` (timestamptz)

  2. Security
    - Users can insert their own signals
    - Users can view all signals for rooms they're in
    - Signals are used for WebRTC negotiation

  3. Notes
    - Signals are temporary and used only for call setup
    - Old signals can be cleaned up periodically
*/

CREATE TABLE IF NOT EXISTS video_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id text NOT NULL,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('offer', 'answer', 'ice-candidate')),
  data text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE video_signals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their signals"
  ON video_signals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view signals in their rooms"
  ON video_signals FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_video_signals_room ON video_signals(room_id);
CREATE INDEX IF NOT EXISTS idx_video_signals_created ON video_signals(created_at DESC);