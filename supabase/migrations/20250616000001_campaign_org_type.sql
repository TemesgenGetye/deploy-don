-- ================================================================
-- ADD org_type TO campaigns TABLE + UPDATE TRIGGERS
-- Run this in Supabase SQL Editor
-- ================================================================

-- Add org_type column to campaigns
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS org_type text;

-- Update function: apply_priority_to_new_campaign (BEFORE INSERT trigger)
-- Also copies org_type_slug from the recipient's verified submission
CREATE OR REPLACE FUNCTION apply_priority_to_new_campaign()
RETURNS TRIGGER AS $$
DECLARE
  ver_sub RECORD;
BEGIN
  SELECT vs.total_score, vs.priority_level, vs.id, vs.org_type_slug
  INTO ver_sub
  FROM verification_submissions vs
  WHERE vs.applicant_email IN (SELECT email FROM profiles WHERE id = NEW.recipient_id)
    AND vs.status = 'approved'
  ORDER BY vs.updated_at DESC
  LIMIT 1;

  IF ver_sub.id IS NOT NULL THEN
    NEW.priority_score := ver_sub.total_score;
    NEW.priority_level := ver_sub.priority_level;
    NEW.verification_submission_id := ver_sub.id;
    NEW.org_type := ver_sub.org_type_slug;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Update function: auto_create_account (invite flow version)
-- Does NOT create auth users directly — just links campaigns and stores email.
-- The API route handles actual user creation via admin.createUser().
CREATE OR REPLACE FUNCTION auto_create_account()
RETURNS TRIGGER AS $$
DECLARE
  existing_user_id uuid;
  user_exists boolean;
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' AND NOT NEW.auto_account_created THEN
    SELECT EXISTS (SELECT 1 FROM auth.users WHERE email = NEW.applicant_email) INTO user_exists;

    IF user_exists THEN
      SELECT id INTO existing_user_id FROM auth.users WHERE email = NEW.applicant_email;

      UPDATE campaigns
      SET
        priority_score = NEW.total_score,
        priority_level = NEW.priority_level,
        verification_submission_id = NEW.id,
        org_type = NEW.org_type_slug
      WHERE recipient_id = existing_user_id;

      NEW.auto_account_created := true;
      NEW.auto_account_email := NEW.applicant_email;
    ELSE
      NEW.auto_account_email := NEW.applicant_email;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update function: auto_update_campaign_priority
-- Also sets org_type when updating campaign priority
CREATE OR REPLACE FUNCTION auto_update_campaign_priority()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE campaigns
    SET
      priority_score = NEW.total_score,
      priority_level = NEW.priority_level,
      verification_submission_id = NEW.id,
      org_type = NEW.org_type_slug
    WHERE
      recipient_id IN (SELECT id FROM profiles WHERE email = NEW.applicant_email)
      AND verification_submission_id IS NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
