/*
  # Optimize RLS Policies - Part 3: Podcasts, Advice, Social Features

  1. Purpose
    - Continue optimizing RLS policies with (select auth.uid())
    - Covers content creation and social interaction tables
  
  2. Tables Updated
    - podcasts
    - podcast_likes
    - advice
    - advice_likes
    - posts
    - post_likes
    - post_comments
    - follows
    - books
*/

-- Podcasts
DROP POLICY IF EXISTS "Creators can insert their own podcasts" ON podcasts;
CREATE POLICY "Creators can insert their own podcasts"
  ON podcasts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = creator_id);

DROP POLICY IF EXISTS "Creators can update their own podcasts" ON podcasts;
CREATE POLICY "Creators can update their own podcasts"
  ON podcasts
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = creator_id)
  WITH CHECK ((select auth.uid()) = creator_id);

DROP POLICY IF EXISTS "Creators can delete their own podcasts" ON podcasts;
CREATE POLICY "Creators can delete their own podcasts"
  ON podcasts
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = creator_id);

-- Podcast Likes
DROP POLICY IF EXISTS "Users can like podcasts" ON podcast_likes;
CREATE POLICY "Users can like podcasts"
  ON podcast_likes
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can unlike podcasts" ON podcast_likes;
CREATE POLICY "Users can unlike podcasts"
  ON podcast_likes
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Advice
DROP POLICY IF EXISTS "Authors can insert their own advice" ON advice;
CREATE POLICY "Authors can insert their own advice"
  ON advice
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = author_id);

DROP POLICY IF EXISTS "Authors can update their own advice" ON advice;
CREATE POLICY "Authors can update their own advice"
  ON advice
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = author_id)
  WITH CHECK ((select auth.uid()) = author_id);

DROP POLICY IF EXISTS "Authors can delete their own advice" ON advice;
CREATE POLICY "Authors can delete their own advice"
  ON advice
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = author_id);

-- Advice Likes
DROP POLICY IF EXISTS "Users can like advice" ON advice_likes;
CREATE POLICY "Users can like advice"
  ON advice_likes
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can unlike advice" ON advice_likes;
CREATE POLICY "Users can unlike advice"
  ON advice_likes
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Posts
DROP POLICY IF EXISTS "Users can create posts" ON posts;
CREATE POLICY "Users can create posts"
  ON posts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = author_id);

DROP POLICY IF EXISTS "Users can update their posts" ON posts;
CREATE POLICY "Users can update their posts"
  ON posts
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = author_id)
  WITH CHECK ((select auth.uid()) = author_id);

DROP POLICY IF EXISTS "Users can delete their posts" ON posts;
CREATE POLICY "Users can delete their posts"
  ON posts
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = author_id);

-- Post Likes
DROP POLICY IF EXISTS "Users can like posts" ON post_likes;
CREATE POLICY "Users can like posts"
  ON post_likes
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can unlike posts" ON post_likes;
CREATE POLICY "Users can unlike posts"
  ON post_likes
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Post Comments
DROP POLICY IF EXISTS "Users can create comments" ON post_comments;
CREATE POLICY "Users can create comments"
  ON post_comments
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = author_id);

DROP POLICY IF EXISTS "Users can delete their comments" ON post_comments;
CREATE POLICY "Users can delete their comments"
  ON post_comments
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = author_id);

-- Follows
DROP POLICY IF EXISTS "Users can follow others" ON follows;
CREATE POLICY "Users can follow others"
  ON follows
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = follower_id);

DROP POLICY IF EXISTS "Users can unfollow" ON follows;
CREATE POLICY "Users can unfollow"
  ON follows
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = follower_id);

-- Books
DROP POLICY IF EXISTS "Sellers can create books" ON books;
CREATE POLICY "Sellers can create books"
  ON books
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = seller_id);

DROP POLICY IF EXISTS "Sellers can update their books" ON books;
CREATE POLICY "Sellers can update their books"
  ON books
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = seller_id)
  WITH CHECK ((select auth.uid()) = seller_id);

DROP POLICY IF EXISTS "Sellers can delete their books" ON books;
CREATE POLICY "Sellers can delete their books"
  ON books
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = seller_id);