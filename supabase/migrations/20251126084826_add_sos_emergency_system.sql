/*
  # Add SOS Emergency System

  1. New Tables
    - `emergency_contacts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `contact_name` (text) - Nome del contatto
      - `phone_number` (text) - Numero di telefono
      - `relationship` (text) - Relazione (madre, amica, etc)
      - `priority` (integer) - Ordine di chiamata (1, 2, 3)
      - `created_at` (timestamptz)

    - `sos_alerts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `alert_type` (text) - text, voice, panic_button
      - `message` (text) - Messaggio dell'utente
      - `location_lat` (decimal) - Latitudine
      - `location_lng` (decimal) - Longitudine
      - `location_address` (text) - Indirizzo leggibile
      - `language` (text) - Lingua usata
      - `status` (text) - active, resolved, false_alarm
      - `created_at` (timestamptz)
      - `resolved_at` (timestamptz)

    - `sos_notifications`
      - `id` (uuid, primary key)
      - `alert_id` (uuid, foreign key to sos_alerts)
      - `contact_id` (uuid, foreign key to emergency_contacts)
      - `notification_type` (text) - sms, call, app
      - `sent_at` (timestamptz)
      - `delivered` (boolean)

  2. Security
    - RLS policies per utenti autenticati
    - Gli utenti possono solo gestire i propri contatti e alert
    - Privacy e sicurezza massime

  3. Features
    - Fino a 3 contatti di emergenza
    - Tracking posizione GPS
    - Log completo di tutti gli alert
    - Multilingua
*/

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  contact_name text NOT NULL,
  phone_number text NOT NULL,
  relationship text,
  priority integer NOT NULL CHECK (priority BETWEEN 1 AND 3),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, priority)
);

ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own emergency contacts"
  ON emergency_contacts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own emergency contacts"
  ON emergency_contacts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emergency contacts"
  ON emergency_contacts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own emergency contacts"
  ON emergency_contacts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS sos_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  alert_type text NOT NULL,
  message text,
  location_lat decimal,
  location_lng decimal,
  location_address text,
  language text DEFAULT 'italiano',
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create SOS alerts"
  ON sos_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own SOS alerts"
  ON sos_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS sos_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES sos_alerts(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES emergency_contacts(id) ON DELETE SET NULL,
  notification_type text NOT NULL,
  sent_at timestamptz DEFAULT now(),
  delivered boolean DEFAULT false
);

ALTER TABLE sos_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view notifications for their alerts"
  ON sos_notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sos_alerts
      WHERE sos_alerts.id = alert_id
      AND sos_alerts.user_id = auth.uid()
    )
  );

CREATE POLICY "System can create notifications"
  ON sos_notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_user ON sos_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX IF NOT EXISTS idx_sos_notifications_alert ON sos_notifications(alert_id);
