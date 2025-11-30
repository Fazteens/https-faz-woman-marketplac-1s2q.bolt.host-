/*
  # Add Media Support to Posts

  1. Changes
    - Add `post_type` column to posts table (text, video, photo, live)
    - Add `video_url` column for video posts
    - Add `live_stream_url` column for live streaming
    - Add `live_stream_active` boolean for live status
    
  2. Details
    - Allows users to create different types of posts: text, photo, video, and live streams
    - Media URLs stored separately for better organization
*/

ALTER TABLE posts ADD COLUMN IF NOT EXISTS post_type text DEFAULT 'text';
ALTER TABLE posts ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS live_stream_url text;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS live_stream_active boolean DEFAULT false;
