/*
  # Optimize RLS Policies - Part 5: Workshops, Stories, Reels, Live Streams

  1. Purpose
    - Final batch of RLS policy optimizations with (select auth.uid())
    - Covers workshops, stories, reels, and live streaming features
  
  2. Tables Updated
    - workshops
    - workshop_bookings
    - workshop_reviews
    - instructor_profiles (id is the user_id)
    - stories
    - story_views
    - reels
    - reel_likes
    - reel_comments
    - live_streams
    - live_viewers
*/

-- Workshops
DROP POLICY IF EXISTS "Authenticated users can create workshops" ON workshops;
CREATE POLICY "Authenticated users can create workshops"
  ON workshops
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = instructor_id);

DROP POLICY IF EXISTS "Instructors can view their own workshops" ON workshops;
CREATE POLICY "Instructors can view their own workshops"
  ON workshops
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = instructor_id);

DROP POLICY IF EXISTS "Instructors can update their own workshops" ON workshops;
CREATE POLICY "Instructors can update their own workshops"
  ON workshops
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = instructor_id)
  WITH CHECK ((select auth.uid()) = instructor_id);

DROP POLICY IF EXISTS "Instructors can delete their own workshops" ON workshops;
CREATE POLICY "Instructors can delete their own workshops"
  ON workshops
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = instructor_id);

-- Workshop Bookings
DROP POLICY IF EXISTS "Users can view their own bookings" ON workshop_bookings;
CREATE POLICY "Users can view their own bookings"
  ON workshop_bookings
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Instructors can view bookings for their workshops" ON workshop_bookings;
CREATE POLICY "Instructors can view bookings for their workshops"
  ON workshop_bookings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workshops
      WHERE workshops.id = workshop_bookings.workshop_id
      AND workshops.instructor_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Authenticated users can create bookings" ON workshop_bookings;
CREATE POLICY "Authenticated users can create bookings"
  ON workshop_bookings
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own bookings" ON workshop_bookings;
CREATE POLICY "Users can update their own bookings"
  ON workshop_bookings
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Workshop Reviews
DROP POLICY IF EXISTS "Users can create reviews for completed bookings" ON workshop_reviews;
CREATE POLICY "Users can create reviews for completed bookings"
  ON workshop_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own reviews" ON workshop_reviews;
CREATE POLICY "Users can update their own reviews"
  ON workshop_reviews
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete their own reviews" ON workshop_reviews;
CREATE POLICY "Users can delete their own reviews"
  ON workshop_reviews
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Instructor Profiles (id column is the user_id foreign key)
DROP POLICY IF EXISTS "Users can create their own instructor profile" ON instructor_profiles;
CREATE POLICY "Users can create their own instructor profile"
  ON instructor_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update their own instructor profile" ON instructor_profiles;
CREATE POLICY "Users can update their own instructor profile"
  ON instructor_profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can delete their own instructor profile" ON instructor_profiles;
CREATE POLICY "Users can delete their own instructor profile"
  ON instructor_profiles
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = id);

-- Stories
DROP POLICY IF EXISTS "Users can create own stories" ON stories;
CREATE POLICY "Users can create own stories"
  ON stories
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own stories" ON stories;
CREATE POLICY "Users can delete own stories"
  ON stories
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Story Views
DROP POLICY IF EXISTS "Users can record own story views" ON story_views;
CREATE POLICY "Users can record own story views"
  ON story_views
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = viewer_id);

DROP POLICY IF EXISTS "Story owners can see who viewed" ON story_views;
CREATE POLICY "Story owners can see who viewed"
  ON story_views
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM stories
      WHERE stories.id = story_views.story_id
      AND stories.user_id = (select auth.uid())
    )
  );

-- Reels
DROP POLICY IF EXISTS "Users can create own reels" ON reels;
CREATE POLICY "Users can create own reels"
  ON reels
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own reels" ON reels;
CREATE POLICY "Users can update own reels"
  ON reels
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own reels" ON reels;
CREATE POLICY "Users can delete own reels"
  ON reels
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Reel Likes
DROP POLICY IF EXISTS "Users can like reels" ON reel_likes;
CREATE POLICY "Users can like reels"
  ON reel_likes
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can unlike reels" ON reel_likes;
CREATE POLICY "Users can unlike reels"
  ON reel_likes
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Reel Comments
DROP POLICY IF EXISTS "Users can comment on reels" ON reel_comments;
CREATE POLICY "Users can comment on reels"
  ON reel_comments
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own comments" ON reel_comments;
CREATE POLICY "Users can delete own comments"
  ON reel_comments
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Live Streams
DROP POLICY IF EXISTS "Users can create own live streams" ON live_streams;
CREATE POLICY "Users can create own live streams"
  ON live_streams
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own live streams" ON live_streams;
CREATE POLICY "Users can update own live streams"
  ON live_streams
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own live streams" ON live_streams;
CREATE POLICY "Users can delete own live streams"
  ON live_streams
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Live Viewers
DROP POLICY IF EXISTS "Users can join live streams" ON live_viewers;
CREATE POLICY "Users can join live streams"
  ON live_viewers
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own viewer record" ON live_viewers;
CREATE POLICY "Users can update own viewer record"
  ON live_viewers
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);