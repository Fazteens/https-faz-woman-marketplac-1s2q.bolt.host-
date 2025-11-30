/*
  # Add All Users to Demo Chat

  1. Purpose
    - Add all existing users to the demo chat room
    - This ensures everyone can see and participate in the general chat
    - Makes the chat immediately usable for all users
  
  2. Changes
    - Insert chat_room_members for all users who aren't already members
    - Only add users who don't already have membership
*/

-- Add all users to the existing demo chat room (if they're not already members)
DO $$
DECLARE
  demo_room_id uuid;
BEGIN
  -- Get the demo chat room ID
  SELECT id INTO demo_room_id
  FROM chat_rooms
  WHERE type = 'group'
  ORDER BY created_at DESC
  LIMIT 1;

  -- Only proceed if we found a demo room
  IF demo_room_id IS NOT NULL THEN
    -- Add all users who aren't already members
    INSERT INTO chat_room_members (room_id, user_id)
    SELECT demo_room_id, u.id
    FROM auth.users u
    WHERE NOT EXISTS (
      SELECT 1 FROM chat_room_members crm
      WHERE crm.room_id = demo_room_id
      AND crm.user_id = u.id
    )
    ON CONFLICT DO NOTHING;
  END IF;
END $$;