/*
  # Optimize RLS Policies - Part 4: Chat, Video, Emergency

  1. Purpose
    - Continue optimizing RLS policies with (select auth.uid())
    - Covers chat, video calls, and emergency systems
  
  2. Tables Updated
    - chat_rooms
    - chat_room_members
    - chat_messages
    - video_calls
    - video_signals
    - emergency_contacts
    - sos_alerts
    - sos_notifications
*/

-- Chat Rooms
DROP POLICY IF EXISTS "Authenticated users can create rooms" ON chat_rooms;
CREATE POLICY "Authenticated users can create rooms"
  ON chat_rooms
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = created_by);

DROP POLICY IF EXISTS "Room creators can update their rooms" ON chat_rooms;
CREATE POLICY "Room creators can update their rooms"
  ON chat_rooms
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = created_by)
  WITH CHECK ((select auth.uid()) = created_by);

DROP POLICY IF EXISTS "Users can view their rooms" ON chat_rooms;
CREATE POLICY "Users can view their rooms"
  ON chat_rooms
  FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = created_by
    OR EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = chat_rooms.id
      AND chat_room_members.user_id = (select auth.uid())
    )
  );

-- Chat Room Members
DROP POLICY IF EXISTS "Users can join rooms" ON chat_room_members;
CREATE POLICY "Users can join rooms"
  ON chat_room_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM chat_rooms
      WHERE chat_rooms.id = chat_room_members.room_id
      AND chat_rooms.created_by = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update own membership" ON chat_room_members;
CREATE POLICY "Users can update own membership"
  ON chat_room_members
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can leave rooms" ON chat_room_members;
CREATE POLICY "Users can leave rooms"
  ON chat_room_members
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Chat Messages
DROP POLICY IF EXISTS "Users can view messages in their rooms" ON chat_messages;
CREATE POLICY "Users can view messages in their rooms"
  ON chat_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = chat_messages.room_id
      AND chat_room_members.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can send messages to their rooms" ON chat_messages;
CREATE POLICY "Users can send messages to their rooms"
  ON chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = sender_id
    AND EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = chat_messages.room_id
      AND chat_room_members.user_id = (select auth.uid())
    )
  );

-- Video Calls
DROP POLICY IF EXISTS "Users can view calls in their rooms" ON video_calls;
CREATE POLICY "Users can view calls in their rooms"
  ON video_calls
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = video_calls.room_id
      AND chat_room_members.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Room members can initiate calls" ON video_calls;
CREATE POLICY "Room members can initiate calls"
  ON video_calls
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = initiated_by
    AND EXISTS (
      SELECT 1 FROM chat_room_members
      WHERE chat_room_members.room_id = video_calls.room_id
      AND chat_room_members.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Call initiators can update their calls" ON video_calls;
CREATE POLICY "Call initiators can update their calls"
  ON video_calls
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = initiated_by)
  WITH CHECK ((select auth.uid()) = initiated_by);

-- Video Signals
DROP POLICY IF EXISTS "Users can insert their signals" ON video_signals;
CREATE POLICY "Users can insert their signals"
  ON video_signals
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- Emergency Contacts
DROP POLICY IF EXISTS "Users can view own emergency contacts" ON emergency_contacts;
CREATE POLICY "Users can view own emergency contacts"
  ON emergency_contacts
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create own emergency contacts" ON emergency_contacts;
CREATE POLICY "Users can create own emergency contacts"
  ON emergency_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own emergency contacts" ON emergency_contacts;
CREATE POLICY "Users can update own emergency contacts"
  ON emergency_contacts
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own emergency contacts" ON emergency_contacts;
CREATE POLICY "Users can delete own emergency contacts"
  ON emergency_contacts
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- SOS Alerts
DROP POLICY IF EXISTS "Users can view own SOS alerts" ON sos_alerts;
CREATE POLICY "Users can view own SOS alerts"
  ON sos_alerts
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can create SOS alerts" ON sos_alerts;
CREATE POLICY "Users can create SOS alerts"
  ON sos_alerts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own SOS alerts" ON sos_alerts;
CREATE POLICY "Users can update own SOS alerts"
  ON sos_alerts
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- SOS Notifications
DROP POLICY IF EXISTS "Users can view notifications for their alerts" ON sos_notifications;
CREATE POLICY "Users can view notifications for their alerts"
  ON sos_notifications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sos_alerts
      WHERE sos_alerts.id = sos_notifications.alert_id
      AND sos_alerts.user_id = (select auth.uid())
    )
  );