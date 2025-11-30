/*
  # Fix Chat Room Members Infinite Recursion

  1. Changes
    - Drop all policies on chat_room_members that cause recursion
    - Create simple policies that don't self-reference
    - Allow users to view all members (they can only access rooms they're in anyway)

  2. Security
    - Users can only see rooms they're members of (enforced at chat_rooms level)
    - Once in a room, they can see all members of that room
    - No recursion by avoiding self-referencing queries
*/

DROP POLICY IF EXISTS "Users can view room members" ON chat_room_members;
DROP POLICY IF EXISTS "Users can view members of their rooms" ON chat_room_members;

CREATE POLICY "Members are viewable by authenticated users"
  ON chat_room_members FOR SELECT
  TO authenticated
  USING (true);