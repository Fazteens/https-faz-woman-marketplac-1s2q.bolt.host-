/*
  # Optimize RLS Policies - Part 2: Seller Profiles, Services, Bookings

  1. Purpose
    - Continue optimizing RLS policies with (select auth.uid())
    - Improves performance for seller and booking related tables
  
  2. Tables Updated
    - seller_profiles (id is the user_id)
    - services  
    - bookings
    - seller_reviews
    - purchased_digital_products
*/

-- Seller Profiles (id column is the user_id foreign key)
DROP POLICY IF EXISTS "Users can create own seller profile" ON seller_profiles;
CREATE POLICY "Users can create own seller profile"
  ON seller_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Sellers can update own profile" ON seller_profiles;
CREATE POLICY "Sellers can update own profile"
  ON seller_profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- Services
DROP POLICY IF EXISTS "Sellers can create services" ON services;
CREATE POLICY "Sellers can create services"
  ON services
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = seller_id);

DROP POLICY IF EXISTS "Sellers can update own services" ON services;
CREATE POLICY "Sellers can update own services"
  ON services
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = seller_id)
  WITH CHECK ((select auth.uid()) = seller_id);

DROP POLICY IF EXISTS "Sellers can delete own services" ON services;
CREATE POLICY "Sellers can delete own services"
  ON services
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = seller_id);

-- Bookings
DROP POLICY IF EXISTS "Buyers can view own bookings" ON bookings;
CREATE POLICY "Buyers can view own bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = buyer_id);

DROP POLICY IF EXISTS "Buyers can create bookings" ON bookings;
CREATE POLICY "Buyers can create bookings"
  ON bookings
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = buyer_id);

DROP POLICY IF EXISTS "Buyers and sellers can update bookings" ON bookings;
CREATE POLICY "Buyers and sellers can update bookings"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (
    (select auth.uid()) = buyer_id
    OR EXISTS (
      SELECT 1 FROM services
      WHERE services.id = bookings.service_id
      AND services.seller_id = (select auth.uid())
    )
  )
  WITH CHECK (
    (select auth.uid()) = buyer_id
    OR EXISTS (
      SELECT 1 FROM services
      WHERE services.id = bookings.service_id
      AND services.seller_id = (select auth.uid())
    )
  );

-- Seller Reviews
DROP POLICY IF EXISTS "Buyers can create reviews" ON seller_reviews;
CREATE POLICY "Buyers can create reviews"
  ON seller_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = buyer_id);

DROP POLICY IF EXISTS "Buyers can update own reviews" ON seller_reviews;
CREATE POLICY "Buyers can update own reviews"
  ON seller_reviews
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = buyer_id)
  WITH CHECK ((select auth.uid()) = buyer_id);

DROP POLICY IF EXISTS "Buyers can delete own reviews" ON seller_reviews;
CREATE POLICY "Buyers can delete own reviews"
  ON seller_reviews
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = buyer_id);

-- Purchased Digital Products
DROP POLICY IF EXISTS "Users can view own purchased digital products" ON purchased_digital_products;
CREATE POLICY "Users can view own purchased digital products"
  ON purchased_digital_products
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create own purchased digital products" ON purchased_digital_products;
CREATE POLICY "Users can create own purchased digital products"
  ON purchased_digital_products
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own purchased digital products" ON purchased_digital_products;
CREATE POLICY "Users can update own purchased digital products"
  ON purchased_digital_products
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);