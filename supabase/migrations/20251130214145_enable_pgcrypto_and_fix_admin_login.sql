/*
  # Enable pgcrypto and Fix Admin Login

  1. Purpose
    - Enable pgcrypto extension for password hashing
    - Recreate admin login function with proper encryption
    - Add default admin account
  
  2. Security
    - Uses bcrypt for password hashing
    - Secure function with SECURITY DEFINER
    - Protected against SQL injection
*/

-- Enable pgcrypto extension for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Drop existing function if exists
DROP FUNCTION IF EXISTS verify_admin_login(text, text);

-- Recreate verify_admin_login function with pgcrypto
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
  
  -- Verify password using crypt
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

-- Update or insert default admin account with proper password hash
DELETE FROM admin_credentials WHERE email = 'faz.commercio@gmail.com';

INSERT INTO admin_credentials (email, password_hash, full_name, role)
VALUES (
  'faz.commercio@gmail.com',
  crypt('Admin2024!', gen_salt('bf')),
  'Amministratore Faz Woman',
  'super_admin'
);