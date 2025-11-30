/*
  # Create Admin Credentials System

  1. New Tables
    - `admin_credentials`
      - `id` (uuid, primary key)
      - `email` (text, unique) - admin email
      - `password_hash` (text) - hashed password
      - `full_name` (text) - admin name
      - `role` (text) - admin role
      - `active` (boolean) - if admin is active
      - `last_login` (timestamptz)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on admin_credentials
    - Only authenticated admins can view (after login)
    - No public access
  
  3. Initial Admin Account
    - Email: faz.commercio@gmail.com
    - Password: Admin2024! (you should change this immediately after first login)
    - Role: super_admin
*/

-- Create admin_credentials table
CREATE TABLE IF NOT EXISTS admin_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  active boolean DEFAULT true,
  last_login timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;

-- Only allow access through functions (no direct access)
CREATE POLICY "No direct access to admin_credentials"
  ON admin_credentials
  FOR ALL
  TO authenticated
  USING (false);

-- Create function to verify admin login
CREATE OR REPLACE FUNCTION verify_admin_login(
  p_email text,
  p_password text
)
RETURNS jsonb
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  v_admin admin_credentials;
  v_password_match boolean;
BEGIN
  -- Get admin by email
  SELECT * INTO v_admin
  FROM admin_credentials
  WHERE email = p_email
  AND active = true;
  
  -- If admin not found
  IF v_admin.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Credenziali non valide'
    );
  END IF;
  
  -- Verify password (using crypt extension)
  SELECT (v_admin.password_hash = crypt(p_password, v_admin.password_hash))
  INTO v_password_match;
  
  -- If password doesn't match
  IF NOT v_password_match THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Credenziali non valide'
    );
  END IF;
  
  -- Update last login
  UPDATE admin_credentials
  SET last_login = now()
  WHERE id = v_admin.id;
  
  -- Return success with admin info
  RETURN jsonb_build_object(
    'success', true,
    'admin', jsonb_build_object(
      'id', v_admin.id,
      'email', v_admin.email,
      'full_name', v_admin.full_name,
      'role', v_admin.role
    )
  );
END;
$$;

-- Create function to check if session is valid admin
CREATE OR REPLACE FUNCTION check_admin_session(p_admin_id uuid)
RETURNS boolean
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_credentials
    WHERE id = p_admin_id
    AND active = true
  );
END;
$$;

-- Insert default admin account
-- Password: Admin2024! (CHANGE THIS AFTER FIRST LOGIN!)
INSERT INTO admin_credentials (email, password_hash, full_name, role)
VALUES (
  'faz.commercio@gmail.com',
  crypt('Admin2024!', gen_salt('bf')),
  'Amministratore Faz Woman',
  'super_admin'
)
ON CONFLICT (email) DO UPDATE
SET password_hash = crypt('Admin2024!', gen_salt('bf'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_admin_credentials_email ON admin_credentials(email);
CREATE INDEX IF NOT EXISTS idx_admin_credentials_active ON admin_credentials(active);