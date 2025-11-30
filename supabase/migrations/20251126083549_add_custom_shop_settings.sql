/*
  # Add Custom Shop Settings

  1. Schema Changes
    - Add shop customization columns to seller_profiles table
      - `shop_name` (text) - Custom shop name
      - `shop_description` (text) - Shop description
      - `shop_logo_url` (text) - Logo URL
      - `shop_banner_url` (text) - Banner image URL
      - `primary_color` (text) - Primary brand color (hex)
      - `secondary_color` (text) - Secondary brand color (hex)
      - `accent_color` (text) - Accent color (hex)
      - `shop_layout` (text) - Layout style (grid, list, masonry)
      - `shop_font` (text) - Font family
      - `shop_slug` (text, unique) - URL slug for shop
      - `social_links` (jsonb) - Social media links
      - `shop_policies` (jsonb) - Return/shipping policies
      - `custom_css` (text) - Optional custom CSS

  2. Features
    - Fully customizable shop appearance
    - Unique shop URL
    - Brand colors and fonts
    - Social media integration
    - Custom policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_name'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_description'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_description text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_logo_url'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_logo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_banner_url'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_banner_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'primary_color'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN primary_color text DEFAULT '#ec4899';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'secondary_color'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN secondary_color text DEFAULT '#f43f5e';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'accent_color'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN accent_color text DEFAULT '#fbbf24';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_layout'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_layout text DEFAULT 'grid';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_font'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_font text DEFAULT 'Inter';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_slug'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_slug text UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'social_links'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN social_links jsonb DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'shop_policies'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN shop_policies jsonb DEFAULT '{}'::jsonb;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'seller_profiles' AND column_name = 'custom_css'
  ) THEN
    ALTER TABLE seller_profiles ADD COLUMN custom_css text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_seller_profiles_shop_slug ON seller_profiles(shop_slug);

UPDATE seller_profiles
SET
  shop_name = business_name,
  shop_slug = LOWER(REGEXP_REPLACE(business_name, '[^a-zA-Z0-9]+', '-', 'g')),
  primary_color = '#ec4899',
  secondary_color = '#f43f5e',
  accent_color = '#fbbf24'
WHERE shop_name IS NULL;
