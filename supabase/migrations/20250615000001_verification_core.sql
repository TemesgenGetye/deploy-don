-- ================================================================
-- VERIFICATION SYSTEM — Core Tables & Infrastructure
-- Paste this entire script into Supabase SQL Editor and click Run
-- ================================================================

-- ================================================================
-- ENUMS
-- ================================================================
DO $$ BEGIN CREATE TYPE org_type_slug AS ENUM ('government', 'university', 'hospital', 'school', 'ngo', 'company'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE field_type AS ENUM ('text', 'select', 'radio', 'file', 'textarea', 'number', 'date', 'email', 'phone'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected'); EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN CREATE TYPE priority_level AS ENUM ('high', 'medium', 'low'); EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ================================================================
-- TABLES
-- ================================================================

-- Organization types
CREATE TABLE IF NOT EXISTS org_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug org_type_slug UNIQUE NOT NULL,
  icon text NOT NULL DEFAULT '🏢',
  description text,
  created_at timestamptz DEFAULT now()
);

-- Verification form configurations per org type
CREATE TABLE IF NOT EXISTS verification_form_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_type_slug org_type_slug NOT NULL REFERENCES org_types(slug) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(org_type_slug, version)
);

-- Form sections (e.g., "Parent/Guardian Status", "Disability Status")
CREATE TABLE IF NOT EXISTS verification_form_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_config_id uuid NOT NULL REFERENCES verification_form_configs(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  section_label text NOT NULL,
  section_description text,
  order_index integer NOT NULL DEFAULT 0,
  max_score integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(form_config_id, section_key)
);

-- Form fields
CREATE TABLE IF NOT EXISTS verification_form_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES verification_form_sections(id) ON DELETE CASCADE,
  field_key text NOT NULL,
  field_type field_type NOT NULL,
  label text NOT NULL,
  placeholder text,
  help_text text,
  required boolean NOT NULL DEFAULT false,
  options jsonb,
  validation_rules jsonb DEFAULT '{}',
  conditional_on jsonb,
  scoring_rules jsonb DEFAULT '[]',
  document_accepted_formats jsonb,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(section_id, field_key)
);

-- Verification submissions (applications)
CREATE TABLE IF NOT EXISTS verification_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_type_slug org_type_slug NOT NULL,
  form_config_id uuid REFERENCES verification_form_configs(id),

  -- Company info
  company_name text NOT NULL,
  company_contact_email text NOT NULL,

  -- Applicant info
  applicant_name text NOT NULL,
  applicant_email text NOT NULL,
  applicant_phone text,

  -- Form data stored as JSONB for flexibility
  form_data jsonb NOT NULL DEFAULT '{}',
  document_urls jsonb DEFAULT '[]',

  -- Scoring
  total_score integer NOT NULL DEFAULT 0,
  section_scores jsonb DEFAULT '{}',
  priority_level priority_level,

  -- Status & review
  status submission_status NOT NULL DEFAULT 'pending',
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  review_notes text,

  -- Auto account creation
  auto_account_created boolean NOT NULL DEFAULT false,
  auto_account_email text,
  auto_account_password text,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Priority scores log (audit trail)
CREATE TABLE IF NOT EXISTS priority_score_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES verification_submissions(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  section_label text NOT NULL,
  section_score integer NOT NULL DEFAULT 0,
  section_max_score integer NOT NULL DEFAULT 0,
  scoring_details jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- ================================================================
-- INDEXES
-- ================================================================
CREATE INDEX IF NOT EXISTS idx_vsubmissions_status ON verification_submissions(status);
CREATE INDEX IF NOT EXISTS idx_vsubmissions_org ON verification_submissions(org_type_slug);
CREATE INDEX IF NOT EXISTS idx_vsubmissions_score ON verification_submissions(total_score DESC);
CREATE INDEX IF NOT EXISTS idx_vsubmissions_created ON verification_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vsubmissions_email ON verification_submissions(applicant_email);
CREATE INDEX IF NOT EXISTS idx_score_log_submission ON priority_score_log(submission_id);
CREATE INDEX IF NOT EXISTS idx_form_fields_section ON verification_form_fields(section_id);
CREATE INDEX IF NOT EXISTS idx_form_sections_config ON verification_form_sections(form_config_id);

-- ================================================================
-- TRIGGER: auto-update updated_at
-- ================================================================
CREATE OR REPLACE FUNCTION update_verification_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_verification_form_configs_updated_at ON verification_form_configs;
CREATE TRIGGER update_verification_form_configs_updated_at
  BEFORE UPDATE ON verification_form_configs
  FOR EACH ROW EXECUTE FUNCTION update_verification_updated_at();

DROP TRIGGER IF EXISTS update_verification_submissions_updated_at ON verification_submissions;
CREATE TRIGGER update_verification_submissions_updated_at
  BEFORE UPDATE ON verification_submissions
  FOR EACH ROW EXECUTE FUNCTION update_verification_updated_at();

-- ================================================================
-- FUNCTION: Calculate priority level from score
-- ================================================================
CREATE OR REPLACE FUNCTION calculate_priority_level(score integer)
RETURNS priority_level AS $$
BEGIN
  IF score >= 80 THEN RETURN 'high';
  ELSIF score >= 50 THEN RETURN 'medium';
  ELSE RETURN 'low';
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ================================================================
-- FUNCTION: Update submission priority on score change
-- ================================================================
CREATE OR REPLACE FUNCTION update_submission_priority()
RETURNS TRIGGER AS $$
BEGIN
  NEW.priority_level = calculate_priority_level(NEW.total_score);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_priority_on_submission ON verification_submissions;
CREATE TRIGGER set_priority_on_submission
  BEFORE INSERT OR UPDATE OF total_score ON verification_submissions
  FOR EACH ROW EXECUTE FUNCTION update_submission_priority();

-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================
ALTER TABLE org_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_form_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_form_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_form_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE priority_score_log ENABLE ROW LEVEL SECURITY;

-- Public read for org types and form configs (needed for submission form)
CREATE POLICY "org_types: public read"
  ON org_types FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "verification_form_configs: public read active"
  ON verification_form_configs FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "verification_form_sections: public read"
  ON verification_form_sections FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "verification_form_fields: public read"
  ON verification_form_fields FOR SELECT TO anon, authenticated
  USING (true);

-- Submissions: anon/authenticated can insert
CREATE POLICY "verification_submissions: insert"
  ON verification_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Submissions: admins can select all
CREATE POLICY "verification_submissions: admin select"
  ON verification_submissions FOR SELECT TO authenticated
  USING (is_admin());

-- Submissions: admins can update
CREATE POLICY "verification_submissions: admin update"
  ON verification_submissions FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Submissions: admins can delete
CREATE POLICY "verification_submissions: admin delete"
  ON verification_submissions FOR DELETE TO authenticated
  USING (is_admin());

-- Score log: admins only
CREATE POLICY "priority_score_log: admin all"
  ON priority_score_log FOR ALL TO authenticated
  USING (is_admin());

-- ================================================================
-- STORAGE BUCKET for verification documents
-- ================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification_docs', 'verification_docs', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "verification_docs: anon upload"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'verification_docs');

CREATE POLICY "verification_docs: public read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'verification_docs');

CREATE POLICY "verification_docs: admin delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'verification_docs' AND is_admin());

-- ================================================================
-- UPDATE CAMPAIGNS TABLE with priority fields
-- ================================================================
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS priority_score integer DEFAULT 0;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS priority_level priority_level;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS verification_submission_id uuid REFERENCES verification_submissions(id);
