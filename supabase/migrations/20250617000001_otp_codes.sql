-- ================================================================
-- OTP CODES TABLE for donor registration email verification
-- Run this in Supabase SQL Editor
-- ================================================================

CREATE TABLE IF NOT EXISTS otp_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  otp text NOT NULL,
  purpose text NOT NULL DEFAULT 'registration' CHECK (purpose IN ('registration', 'password_reset')),
  expires_at timestamptz NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_otp_codes_email ON otp_codes(email);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires ON otp_codes(expires_at);

ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "otp_codes: service role only"
  ON otp_codes FOR ALL
  TO authenticated
  USING (is_admin());
