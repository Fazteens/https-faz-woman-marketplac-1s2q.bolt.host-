/*
  # Fix Services RLS Policies for Public Viewing

  1. Changes
    - Drop existing restrictive SELECT policy on services
    - Create new policy allowing everyone (authenticated and anonymous) to view active services
    - This enables the marketplace to show services to all visitors

  2. Security
    - Only active services are visible
    - Create/Update/Delete policies remain restricted to service owners
*/

DROP POLICY IF EXISTS "Services are viewable by everyone" ON services;
DROP POLICY IF EXISTS "Users can view all services" ON services;
DROP POLICY IF EXISTS "Anyone can view active services" ON services;

CREATE POLICY "Anyone can view active services"
  ON services FOR SELECT
  TO authenticated, anon
  USING (active = true);
