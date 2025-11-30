/*
  # Create Admin System

  1. New Tables
    - `admin_users`
      - `id` (uuid, primary key, references profiles)
      - `role` (text) - admin role (super_admin, moderator, etc.)
      - `permissions` (jsonb) - specific permissions
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on admin_users
    - Only admins can view admin_users table
    - System manages admin assignments
  
  3. Initial Data
    - Add your email as super admin
*/

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin',
  permissions jsonb DEFAULT '{"manage_users": true, "manage_products": true, "manage_services": true, "view_analytics": true}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Admin policies - only admins can see admin table
CREATE POLICY "Admins can view admin_users"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select auth.uid())
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- Add your admin account (use your actual email)
-- You'll need to register first with this email, then this will give you admin access
DO $$
DECLARE
  admin_email text := 'faz.commercio@gmail.com';
  admin_user_id uuid;
BEGIN
  -- Get user ID by email
  SELECT id INTO admin_user_id
  FROM auth.users
  WHERE email = admin_email;
  
  -- If user exists, make them admin
  IF admin_user_id IS NOT NULL THEN
    INSERT INTO admin_users (id, role, permissions)
    VALUES (
      admin_user_id,
      'super_admin',
      '{"manage_users": true, "manage_products": true, "manage_services": true, "manage_content": true, "view_analytics": true, "manage_admins": true}'::jsonb
    )
    ON CONFLICT (id) DO UPDATE
    SET role = 'super_admin',
        permissions = '{"manage_users": true, "manage_products": true, "manage_services": true, "manage_content": true, "view_analytics": true, "manage_admins": true}'::jsonb;
  END IF;
END $$;