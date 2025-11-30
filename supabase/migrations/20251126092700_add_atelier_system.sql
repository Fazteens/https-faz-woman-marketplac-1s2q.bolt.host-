/*
  # Atelier Workshop System - Women Teaching Women

  1. New Tables
    - `workshops`
      - `id` (uuid, primary key)
      - `instructor_id` (uuid, references profiles)
      - `title` (text) - Workshop title
      - `description` (text) - Workshop description
      - `category` (text) - Category (Arte, Cucina, Moda, Tecnologia, Business, Benessere, etc.)
      - `skill_level` (text) - Beginner, Intermediate, Advanced
      - `max_participants` (integer) - Maximum number of participants
      - `duration_hours` (integer) - Duration in hours
      - `price` (numeric) - Price per participant
      - `image_url` (text) - Workshop image
      - `schedule` (jsonb) - Array of scheduled dates and times
      - `location_type` (text) - Online, In-Person, Hybrid
      - `location_address` (text) - Physical address if applicable
      - `materials_needed` (text[]) - List of materials participants need
      - `what_you_learn` (text[]) - Key learning outcomes
      - `published` (boolean) - Whether workshop is published
      - `featured` (boolean) - Featured workshop
      - `total_bookings` (integer) - Total number of bookings
      - `average_rating` (numeric) - Average rating
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `workshop_bookings`
      - `id` (uuid, primary key)
      - `workshop_id` (uuid, references workshops)
      - `user_id` (uuid, references profiles)
      - `session_date` (timestamptz) - Selected session date
      - `status` (text) - pending, confirmed, completed, cancelled
      - `payment_status` (text) - pending, paid, refunded
      - `amount_paid` (numeric)
      - `notes` (text) - Special requests or notes
      - `created_at` (timestamptz)

    - `workshop_reviews`
      - `id` (uuid, primary key)
      - `workshop_id` (uuid, references workshops)
      - `user_id` (uuid, references profiles)
      - `booking_id` (uuid, references workshop_bookings)
      - `rating` (integer) - 1-5 stars
      - `comment` (text)
      - `created_at` (timestamptz)

    - `instructor_profiles`
      - `id` (uuid, primary key, references profiles)
      - `bio` (text) - Instructor biography
      - `specialties` (text[]) - Areas of expertise
      - `certifications` (text[]) - Certifications and qualifications
      - `years_experience` (integer)
      - `total_students` (integer)
      - `video_intro_url` (text) - Introduction video
      - `portfolio_images` (text[]) - Portfolio images
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public can view published workshops
    - Instructors can manage their own workshops
    - Users can book workshops and leave reviews
    - Only users who completed workshops can leave reviews
*/

-- Workshops table
CREATE TABLE IF NOT EXISTS workshops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  skill_level text DEFAULT 'Beginner',
  max_participants integer DEFAULT 10,
  duration_hours integer DEFAULT 2,
  price numeric DEFAULT 0,
  image_url text,
  schedule jsonb DEFAULT '[]'::jsonb,
  location_type text DEFAULT 'Online',
  location_address text,
  materials_needed text[] DEFAULT ARRAY[]::text[],
  what_you_learn text[] DEFAULT ARRAY[]::text[],
  published boolean DEFAULT false,
  featured boolean DEFAULT false,
  total_bookings integer DEFAULT 0,
  average_rating numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Workshop bookings table
CREATE TABLE IF NOT EXISTS workshop_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workshop_id uuid REFERENCES workshops(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  session_date timestamptz NOT NULL,
  status text DEFAULT 'pending',
  payment_status text DEFAULT 'pending',
  amount_paid numeric DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Workshop reviews table
CREATE TABLE IF NOT EXISTS workshop_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workshop_id uuid REFERENCES workshops(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  booking_id uuid REFERENCES workshop_bookings(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(booking_id)
);

-- Instructor profiles table
CREATE TABLE IF NOT EXISTS instructor_profiles (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  bio text,
  specialties text[] DEFAULT ARRAY[]::text[],
  certifications text[] DEFAULT ARRAY[]::text[],
  years_experience integer DEFAULT 0,
  total_students integer DEFAULT 0,
  video_intro_url text,
  portfolio_images text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshop_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshop_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructor_profiles ENABLE ROW LEVEL SECURITY;

-- Workshops policies
CREATE POLICY "Anyone can view published workshops"
  ON workshops FOR SELECT
  USING (published = true);

CREATE POLICY "Instructors can view their own workshops"
  ON workshops FOR SELECT
  TO authenticated
  USING (auth.uid() = instructor_id);

CREATE POLICY "Authenticated users can create workshops"
  ON workshops FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can update their own workshops"
  ON workshops FOR UPDATE
  TO authenticated
  USING (auth.uid() = instructor_id)
  WITH CHECK (auth.uid() = instructor_id);

CREATE POLICY "Instructors can delete their own workshops"
  ON workshops FOR DELETE
  TO authenticated
  USING (auth.uid() = instructor_id);

-- Workshop bookings policies
CREATE POLICY "Users can view their own bookings"
  ON workshop_bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Instructors can view bookings for their workshops"
  ON workshop_bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM workshops
      WHERE workshops.id = workshop_bookings.workshop_id
      AND workshops.instructor_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create bookings"
  ON workshop_bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings"
  ON workshop_bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Workshop reviews policies
CREATE POLICY "Anyone can view reviews"
  ON workshop_reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews for completed bookings"
  ON workshop_reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM workshop_bookings
      WHERE workshop_bookings.id = workshop_reviews.booking_id
      AND workshop_bookings.user_id = auth.uid()
      AND workshop_bookings.status = 'completed'
    )
  );

CREATE POLICY "Users can update their own reviews"
  ON workshop_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews"
  ON workshop_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Instructor profiles policies
CREATE POLICY "Anyone can view instructor profiles"
  ON instructor_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own instructor profile"
  ON instructor_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own instructor profile"
  ON instructor_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete their own instructor profile"
  ON instructor_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_workshops_instructor ON workshops(instructor_id);
CREATE INDEX IF NOT EXISTS idx_workshops_category ON workshops(category);
CREATE INDEX IF NOT EXISTS idx_workshops_published ON workshops(published);
CREATE INDEX IF NOT EXISTS idx_workshop_bookings_user ON workshop_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_workshop_bookings_workshop ON workshop_bookings(workshop_id);
CREATE INDEX IF NOT EXISTS idx_workshop_reviews_workshop ON workshop_reviews(workshop_id);

-- Function to update workshop average rating
CREATE OR REPLACE FUNCTION update_workshop_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE workshops
  SET average_rating = (
    SELECT COALESCE(AVG(rating), 0)
    FROM workshop_reviews
    WHERE workshop_id = COALESCE(NEW.workshop_id, OLD.workshop_id)
  )
  WHERE id = COALESCE(NEW.workshop_id, OLD.workshop_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_workshop_rating_trigger
AFTER INSERT OR UPDATE OR DELETE ON workshop_reviews
FOR EACH ROW
EXECUTE FUNCTION update_workshop_rating();

-- Function to update workshop total bookings
CREATE OR REPLACE FUNCTION update_workshop_bookings_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE workshops
  SET total_bookings = (
    SELECT COUNT(*)
    FROM workshop_bookings
    WHERE workshop_id = COALESCE(NEW.workshop_id, OLD.workshop_id)
    AND status IN ('confirmed', 'completed')
  )
  WHERE id = COALESCE(NEW.workshop_id, OLD.workshop_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_workshop_bookings_count_trigger
AFTER INSERT OR UPDATE OR DELETE ON workshop_bookings
FOR EACH ROW
EXECUTE FUNCTION update_workshop_bookings_count();