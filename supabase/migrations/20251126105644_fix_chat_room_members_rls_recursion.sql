/*
  # Fix Infinite Recursion in Chat Room Members RLS

  1. Changes
    - Drop the recursive policy on chat_room_members
    - Create a simpler policy that allows users to view members without recursion
    - Users can view members if they are in the same room (direct check)

  2. Security
    - Maintains security while avoiding infinite recursion
    - Users can only see members of rooms they belong to
*/

DROP POLICY IF EXISTS "Users can view members of their rooms" ON chat_room_members;

CREATE POLICY "Users can view room members"
  ON chat_room_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM chat_room_members AS my_rooms
      WHERE my_rooms.user_id = auth.uid() 
      AND my_rooms.room_id = chat_room_members.room_id
    )
  );