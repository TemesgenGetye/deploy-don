-- ================================================================
-- DONATION APP — Complete Supabase Setup
-- Paste this entire script into Supabase SQL Editor and click Run
-- Project: https://qvjcpofkpnumjsoxngtm.supabase.co
-- ================================================================


-- ================================================================
-- ENUMS
-- ================================================================
DO $$ BEGIN CREATE TYPE user_role AS ENUM ('donor', 'recipient', 'admin'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE donation_status AS ENUM ('pending', 'available', 'claimed', 'completed', 'rejected'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE campaign_status AS ENUM ('pending', 'active', 'paused', 'completed', 'rejected'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE request_status AS ENUM ('pending', 'approved', 'rejected'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE report_type AS ENUM ('user', 'donation', 'campaign', 'request'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'dismissed'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE recipient_status AS ENUM ('unrequested', 'requested', 'approved'); EXCEPTION WHEN duplicate_object THEN null; END $$;


-- ================================================================
-- TABLES
-- ================================================================

-- profiles (1-to-1 with auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id                     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                  text UNIQUE NOT NULL,
  full_name              text NOT NULL,
  phone                  text,
  role                   user_role        NOT NULL DEFAULT 'recipient',
  avatar_url             text,
  location               text,
  verification_image_url text,
  recipient_status       recipient_status NOT NULL DEFAULT 'unrequested',
  blocked                boolean          NOT NULL DEFAULT false,
  created_at             timestamptz DEFAULT now(),
  updated_at             timestamptz DEFAULT now()
);

-- donations
CREATE TABLE IF NOT EXISTS donations (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id    uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       text NOT NULL,
  description text NOT NULL,
  category    text NOT NULL,
  location    text NOT NULL,
  latitude    double precision,
  longitude   double precision,
  image_url   text,
  status      donation_status NOT NULL DEFAULT 'pending',
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title            text NOT NULL,
  description      text NOT NULL,
  goal_amount      numeric,
  collected_amount numeric DEFAULT 0,
  category         text NOT NULL,
  location         text NOT NULL,
  latitude         double precision,
  longitude        double precision,
  image_url        text,
  status           campaign_status NOT NULL DEFAULT 'pending',
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now()
);

-- requests (recipient requests a donation item)
CREATE TABLE IF NOT EXISTS requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id  uuid NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message      text NOT NULL,
  status       request_status NOT NULL DEFAULT 'pending',
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now(),
  UNIQUE(donation_id, recipient_id)
);

-- ratings
CREATE TABLE IF NOT EXISTS ratings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id  uuid NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  donor_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating       integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment      text,
  created_at   timestamptz DEFAULT now(),
  UNIQUE(donation_id, recipient_id)
);

-- reports (reported_id has no FK — can be a user, donation, campaign, or request id)
CREATE TABLE IF NOT EXISTS reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id uuid NOT NULL,
  type        report_type   NOT NULL,
  reason      text          NOT NULL,
  description text,
  status      report_status NOT NULL DEFAULT 'pending',
  created_at  timestamptz DEFAULT now()
);

-- messages (in-app chat linked to a campaign or donation)
CREATE TABLE IF NOT EXISTS messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES campaigns(id) ON DELETE CASCADE,
  donation_id uuid REFERENCES donations(id) ON DELETE CASCADE,
  sender_id   uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content     text    NOT NULL,
  read        boolean NOT NULL DEFAULT false,
  created_at  timestamptz DEFAULT now()
);


-- ================================================================
-- INDEXES
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_donations_donor_id  ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_status     ON donations(status);
CREATE INDEX IF NOT EXISTS idx_donations_category   ON donations(category);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaigns_recipient  ON campaigns(recipient_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status     ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_requests_donation    ON requests(donation_id);
CREATE INDEX IF NOT EXISTS idx_requests_recipient   ON requests(recipient_id);
CREATE INDEX IF NOT EXISTS idx_requests_status      ON requests(status);
CREATE INDEX IF NOT EXISTS idx_ratings_donation     ON ratings(donation_id);
CREATE INDEX IF NOT EXISTS idx_reports_reporter     ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_status       ON reports(status);
CREATE INDEX IF NOT EXISTS idx_messages_sender      ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver    ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_campaign    ON messages(campaign_id);
CREATE INDEX IF NOT EXISTS idx_messages_donation    ON messages(donation_id);


-- ================================================================
-- FUNCTIONS & TRIGGERS
-- ================================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donations_updated_at
  BEFORE UPDATE ON donations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_requests_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- is_admin() — SECURITY DEFINER bypasses RLS to avoid infinite recursion
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================
ALTER TABLE profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests  ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports   ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages  ENABLE ROW LEVEL SECURITY;

-- ── profiles ──────────────────────────────────────────────────
CREATE POLICY "profiles: read own or admin"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR is_admin());

CREATE POLICY "profiles: insert own"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles: update own or admin"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

CREATE POLICY "profiles: admin delete"
  ON profiles FOR DELETE TO authenticated
  USING (is_admin());

-- ── donations ─────────────────────────────────────────────────
CREATE POLICY "donations: read available or own or admin"
  ON donations FOR SELECT TO authenticated
  USING (status = 'available' OR donor_id = auth.uid() OR is_admin());

CREATE POLICY "donations: donor insert"
  ON donations FOR INSERT TO authenticated
  WITH CHECK (donor_id = auth.uid());

CREATE POLICY "donations: donor update own or admin"
  ON donations FOR UPDATE TO authenticated
  USING (donor_id = auth.uid() OR is_admin())
  WITH CHECK (donor_id = auth.uid() OR is_admin());

CREATE POLICY "donations: donor delete own or admin"
  ON donations FOR DELETE TO authenticated
  USING (donor_id = auth.uid() OR is_admin());

-- ── campaigns ─────────────────────────────────────────────────
CREATE POLICY "campaigns: read active or own or admin"
  ON campaigns FOR SELECT TO authenticated
  USING (status = 'active' OR recipient_id = auth.uid() OR is_admin());

CREATE POLICY "campaigns: recipient insert"
  ON campaigns FOR INSERT TO authenticated
  WITH CHECK (recipient_id = auth.uid());

-- Recipients manage their own; donors can update collected_amount; admins manage all
CREATE POLICY "campaigns: recipient or donor update or admin"
  ON campaigns FOR UPDATE TO authenticated
  USING (
    recipient_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'donor') OR
    is_admin()
  )
  WITH CHECK (
    recipient_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'donor') OR
    is_admin()
  );

CREATE POLICY "campaigns: recipient delete own or admin"
  ON campaigns FOR DELETE TO authenticated
  USING (recipient_id = auth.uid() OR is_admin());

-- ── requests ──────────────────────────────────────────────────
CREATE POLICY "requests: read own or related donor or admin"
  ON requests FOR SELECT TO authenticated
  USING (
    recipient_id = auth.uid() OR
    donation_id IN (SELECT id FROM donations WHERE donor_id = auth.uid()) OR
    is_admin()
  );

CREATE POLICY "requests: recipient insert"
  ON requests FOR INSERT TO authenticated
  WITH CHECK (recipient_id = auth.uid());

CREATE POLICY "requests: donor update for own donations or admin"
  ON requests FOR UPDATE TO authenticated
  USING (
    donation_id IN (SELECT id FROM donations WHERE donor_id = auth.uid()) OR
    is_admin()
  );

CREATE POLICY "requests: admin delete"
  ON requests FOR DELETE TO authenticated
  USING (is_admin());

-- ── ratings ───────────────────────────────────────────────────
CREATE POLICY "ratings: read if involved"
  ON ratings FOR SELECT TO authenticated
  USING (
    recipient_id = auth.uid() OR donor_id = auth.uid() OR
    donation_id IN (SELECT id FROM donations WHERE donor_id = auth.uid())
  );

CREATE POLICY "ratings: recipient insert for approved requests"
  ON ratings FOR INSERT TO authenticated
  WITH CHECK (
    recipient_id = auth.uid() AND
    donation_id IN (
      SELECT d.id FROM donations d
      JOIN requests r ON d.id = r.donation_id
      WHERE r.recipient_id = auth.uid() AND r.status = 'approved'
    )
  );

-- ── reports ───────────────────────────────────────────────────
CREATE POLICY "reports: insert own"
  ON reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "reports: admin select all"
  ON reports FOR SELECT TO authenticated
  USING (reporter_id = auth.uid() OR is_admin());

CREATE POLICY "reports: admin update"
  ON reports FOR UPDATE TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "reports: admin delete"
  ON reports FOR DELETE TO authenticated
  USING (is_admin());

-- ── messages ──────────────────────────────────────────────────
CREATE POLICY "messages: read own"
  ON messages FOR SELECT TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "messages: sender insert"
  ON messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "messages: receiver marks read"
  ON messages FOR UPDATE TO authenticated
  USING (receiver_id = auth.uid());


-- ================================================================
-- STORAGE BUCKETS
-- ================================================================

-- donations — public (item photos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('donations', 'donations', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "donations bucket: authenticated upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'donations');

CREATE POLICY "donations bucket: public read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'donations');

CREATE POLICY "donations bucket: owner update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'donations' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "donations bucket: owner delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'donations' AND auth.uid()::text = (storage.foldername(name))[1]);

-- verification — public read (admin reviews recipient ID images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification', 'verification', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "verification bucket: authenticated upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification');

CREATE POLICY "verification bucket: public read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'verification');

CREATE POLICY "verification bucket: authenticated update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'verification')
  WITH CHECK (bucket_id = 'verification');

CREATE POLICY "verification bucket: owner or admin delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'verification' AND
    (auth.uid()::text = (storage.foldername(name))[1] OR is_admin())
  );

-- avatars — public (profile pictures)
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "avatars bucket: authenticated upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "avatars bucket: public read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'avatars');

CREATE POLICY "avatars bucket: owner delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);


-- ================================================================
-- REALTIME
-- ================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE donations;
ALTER PUBLICATION supabase_realtime ADD TABLE campaigns;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE reports;
ALTER PUBLICATION supabase_realtime ADD TABLE requests;
