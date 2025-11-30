/*
  # Fix Admin Login with Extensions Schema

  1. Purpose
    - Fix verify_admin_login to use extensions.crypt properly
    - Recreate admin account with proper password hash
    - Ensure function has correct search path
  
  2. Security
    - Uses bcrypt for password hashing via extensions.crypt
    - SECURITY DEFINER for safe execution
*/

-- Drop and recreate verify_admin_login with proper schema reference
DROP FUNCTION IF EXISTS verify_admin_login(text, text);

CREATE OR REPLACE FUNCTION verify_admin_login(
  p_email text,
  p_password text
)
RETURNS jsonb
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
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
  
  -- Verify password using extensions.crypt
  SELECT (v_admin.password_hash = extensions.crypt(p_password, v_admin.password_hash))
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

-- Recreate admin account with proper hash using extensions schema
DELETE FROM admin_credentials WHERE email = 'faz.commercio@gmail.com';

INSERT INTO admin_credentials (email, password_hash, full_name, role)
VALUES (
  'faz.commercio@gmail.com',
  extensions.crypt('Admin2024!', extensions.gen_salt('bf')),
  'Amministratore Faz Woman',
  'super_admin'
);