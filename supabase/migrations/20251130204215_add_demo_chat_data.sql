/*
  # Add Demo Chat Data

  1. Demo Data
    - Creates demo chat rooms for testing
    - Adds example messages to encourage users
    - Shows how the chat works with real examples
  
  2. Purpose
    - Help users understand how chat works
    - Provide conversation examples
    - Encourage users to start chatting
*/

-- Create a demo chat room for public discussion
DO $$
DECLARE
  demo_room_id uuid;
  first_user_id uuid;
  second_user_id uuid;
BEGIN
  -- Get first two users (if they exist)
  SELECT id INTO first_user_id FROM auth.users LIMIT 1;
  SELECT id INTO second_user_id FROM auth.users OFFSET 1 LIMIT 1;

  -- Only create demo data if we have at least one user
  IF first_user_id IS NOT NULL THEN
    -- Create a general chat room
    INSERT INTO chat_rooms (type, created_by, name)
    VALUES ('group', first_user_id, 'Chat Generale')
    RETURNING id INTO demo_room_id;

    -- Add the first user as member
    INSERT INTO chat_room_members (room_id, user_id)
    VALUES (demo_room_id, first_user_id);

    -- Add the second user if exists
    IF second_user_id IS NOT NULL THEN
      INSERT INTO chat_room_members (room_id, user_id)
      VALUES (demo_room_id, second_user_id);
    END IF;

    -- Add demo messages to inspire users
    INSERT INTO chat_messages (room_id, sender_id, message) VALUES
    (demo_room_id, first_user_id, 'Ciao a tutte! 👋 Benvenute nella chat!'),
    (demo_room_id, first_user_id, 'Qui possiamo scambiarci consigli, idee e supporto 💕'),
    (demo_room_id, first_user_id, 'Sentitevi libere di condividere le vostre esperienze!'),
    (demo_room_id, first_user_id, 'Potete anche condividere foto e video usando i pulsanti qui sotto 📸🎥');

  END IF;
END $$;