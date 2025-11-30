/*
  # Add Media Support to Chat Messages

  1. Changes
    - Add `media_url` column to `chat_messages` table for storing image/video URLs
    - Add `media_type` column to specify if it's an image or video
    - Make `message` column nullable since users can send media without text

  2. Notes
    - Existing messages will have NULL media_url and media_type
    - Users can send text, media, or both
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'media_url'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN media_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'media_type'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN media_type text CHECK (media_type IN ('image', 'video'));
  END IF;
END $$;

ALTER TABLE chat_messages ALTER COLUMN message DROP NOT NULL;