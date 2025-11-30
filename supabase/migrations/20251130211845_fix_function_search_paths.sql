/*
  # Fix Function Search Paths

  1. Purpose
    - Set immutable search paths for database functions
    - Prevents security vulnerabilities from search_path manipulation
    - Functions affected: update_workshop_rating, update_workshop_bookings_count
  
  2. Security Impact
    - Prevents potential SQL injection through search_path manipulation
    - Ensures functions always reference the correct schema
    - Required for production security best practices
  
  3. Changes
    - Drop and recreate functions with explicit search_path
*/

-- Drop existing functions
DROP FUNCTION IF EXISTS update_workshop_rating() CASCADE;
DROP FUNCTION IF EXISTS update_workshop_bookings_count() CASCADE;

-- Recreate update_workshop_rating with secure search_path
CREATE OR REPLACE FUNCTION update_workshop_rating()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE workshops
  SET 
    average_rating = (
      SELECT COALESCE(AVG(rating), 0)
      FROM workshop_reviews
      WHERE workshop_id = NEW.workshop_id
    ),
    reviews_count = (
      SELECT COUNT(*)
      FROM workshop_reviews
      WHERE workshop_id = NEW.workshop_id
    )
  WHERE id = NEW.workshop_id;
  
  RETURN NEW;
END;
$$;

-- Recreate trigger
DROP TRIGGER IF EXISTS update_workshop_rating_trigger ON workshop_reviews;
CREATE TRIGGER update_workshop_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON workshop_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_workshop_rating();

-- Recreate update_workshop_bookings_count with secure search_path
CREATE OR REPLACE FUNCTION update_workshop_bookings_count()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE workshops
  SET bookings_count = (
    SELECT COUNT(*)
    FROM workshop_bookings
    WHERE workshop_id = NEW.workshop_id
    AND status = 'confirmed'
  )
  WHERE id = NEW.workshop_id;
  
  RETURN NEW;
END;
$$;

-- Recreate trigger
DROP TRIGGER IF EXISTS update_workshop_bookings_count_trigger ON workshop_bookings;
CREATE TRIGGER update_workshop_bookings_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON workshop_bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_workshop_bookings_count();