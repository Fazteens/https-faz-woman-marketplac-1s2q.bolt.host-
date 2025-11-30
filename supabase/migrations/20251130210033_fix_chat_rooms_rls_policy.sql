/*
  # Fix Chat Rooms RLS Policy

  1. Changes
    - Add policy to allow users to view rooms they just created
    - This fixes the issue where users cannot see the room immediately after creation
    - The existing policy only allows viewing rooms where user is a member
    - But the membership is added AFTER room creation
  
  2. Security
    - Users can view rooms they created
    - Users can view rooms where they are members
    - Both conditions are safe and prevent unauthorized access
*/

-- Drop the old policy
DROP POLICY IF EXISTS "Users can view rooms they are members of" ON chat_rooms;

-- Create a new policy that allows viewing rooms either as member OR as creator
CREATE POLICY "Users can view their rooms"
  ON chat_rooms
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = chat_rooms.id
      AND chat_room_members.user_id = auth.uid()
    )
  );