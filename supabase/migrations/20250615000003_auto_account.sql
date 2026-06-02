-- ================================================================
-- VERIFICATION SYSTEM — Auto Account Creation & Email
-- Run AFTER 20250615000002_verification_seed.sql
-- ================================================================

-- ================================================================
-- FUNCTION: generate_temp_password()
-- Creates a secure random 12-character password
-- ================================================================
CREATE OR REPLACE FUNCTION generate_temp_password()
RETURNS text AS $$
DECLARE
  chars text := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  result text := '';
  i integer;
BEGIN
  FOR i IN 1..12 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- FUNCTION: auto_create_account()
-- Called when admin approves a verification submission.
-- Creates auth user and profile, then records credentials.
-- ================================================================
CREATE OR REPLACE FUNCTION auto_create_account()
RETURNS TRIGGER AS $$
DECLARE
  temp_password text;
  new_user_id uuid;
  user_exists boolean;
BEGIN
  -- Only proceed if status is changed to 'approved' and account not already created
  IF NEW.status = 'approved' AND OLD.status != 'approved' AND NOT NEW.auto_account_created THEN
    -- Check if user already exists with this email
    SELECT EXISTS (SELECT 1 FROM auth.users WHERE email = NEW.applicant_email) INTO user_exists;

    IF NOT user_exists THEN
      temp_password := generate_temp_password();

      -- Create auth user using Supabase's internal function
      -- Note: This requires admin-level access. In production, use supabase admin API.
      new_user_id := gen_random_uuid();
      INSERT INTO auth.users (
        id,
        instance_id,
        email,
        encrypted_password,
        email_confirmed_at,
        confirmation_sent_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        role,
        aud,
        confirmation_token,
        email_change,
        phone,
        is_sso_user,
        is_anonymous
      ) VALUES (
        new_user_id,
        '00000000-0000-0000-0000-000000000000',
        NEW.applicant_email,
        crypt(temp_password, gen_salt('bf')),
        now(),
        now(),
        '{"provider":"email","providers":["email"]}',
        jsonb_build_object('full_name', NEW.applicant_name, 'phone', NEW.applicant_phone),
        now(),
        now(),
        'authenticated',
        'authenticated',
        '',
        '',
        NEW.applicant_phone,
        false,
        false
      );

      -- Create profile for the new user
      INSERT INTO profiles (
        id,
        email,
        full_name,
        phone,
        role,
        recipient_status
      ) VALUES (
        new_user_id,
        NEW.applicant_email,
        NEW.applicant_name,
        NEW.applicant_phone,
        'recipient',
        'approved'
      );

      -- Store generated credentials in the submission record
      NEW.auto_account_created := true;
      NEW.auto_account_email := NEW.applicant_email;
      NEW.auto_account_password := temp_password;

      -- Link campaigns to this verification submission
      UPDATE campaigns
      SET
        priority_score = NEW.total_score,
        priority_level = NEW.priority_level,
        verification_submission_id = NEW.id
      WHERE recipient_id = new_user_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ================================================================
-- TRIGGER: Execute auto-account creation on submission approval
-- ================================================================
DROP TRIGGER IF EXISTS trigger_auto_create_account ON verification_submissions;
CREATE TRIGGER trigger_auto_create_account
  BEFORE UPDATE OF status ON verification_submissions
  FOR EACH ROW
  WHEN (NEW.status = 'approved' AND OLD.status != 'approved')
  EXECUTE FUNCTION auto_create_account();

-- ================================================================
-- FUNCTION: notify_new_account()
-- Sends a notification email when an account is auto-created.
-- Uses pg_net to call a webhook or Supabase Edge Function.
-- NOTE: Replace the URL with your actual email service endpoint.
-- ================================================================
CREATE OR REPLACE FUNCTION notify_new_account()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.auto_account_created AND NOT OLD.auto_account_created THEN
    -- Store notification in a queue table for processing
    INSERT INTO notification_queue (
      recipient_email,
      recipient_name,
      subject,
      body,
      status
    ) VALUES (
      NEW.auto_account_email,
      NEW.applicant_name,
      'Your DonationVerify Account Has Been Created',
      format(
        'Dear %s,%s%sYour account has been verified and created successfully.%s%sLogin Credentials:%sEmail: %s%sPassword: %s%s%sPlease log in to the donation app using these credentials.%sYou can change your password after logging in.%s%sBest regards,%sThe DonationVerify Team',
        NEW.applicant_name, E'\n\n',
        E'\n',
        E'\n\n',
        E'\n',
        E'\n',
        NEW.auto_account_email,
        E'\n',
        NEW.auto_account_password,
        E'\n\n',
        E'\n',
        E'\n',
        E'\n\n',
        E'\n'
      ),
      'pending'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- TABLE: notification_queue
-- Queues outbound notifications for processing
-- ================================================================
CREATE TABLE IF NOT EXISTS notification_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email text NOT NULL,
  recipient_name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_message text,
  created_at timestamptz DEFAULT now(),
  sent_at timestamptz
);

ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notification_queue: admin only" ON notification_queue;
CREATE POLICY "notification_queue: admin only"
  ON notification_queue FOR ALL TO authenticated
  USING (is_admin());

-- Trigger: queue notification on account creation
DROP TRIGGER IF EXISTS trigger_notify_new_account ON verification_submissions;
CREATE TRIGGER trigger_notify_new_account
  AFTER UPDATE OF auto_account_created ON verification_submissions
  FOR EACH ROW
  WHEN (NEW.auto_account_created = true AND OLD.auto_account_created = false)
  EXECUTE FUNCTION notify_new_account();

-- ================================================================
-- FUNCTION: auto_update_campaign_priority()
-- Updates campaign priority when a submission is approved
-- ================================================================
CREATE OR REPLACE FUNCTION auto_update_campaign_priority()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    -- The auto_create_account trigger handles campaign updates
    -- This is a safety net for cases where the profile already exists
    UPDATE campaigns
    SET
      priority_score = NEW.total_score,
      priority_level = NEW.priority_level,
      verification_submission_id = NEW.id
    WHERE
      recipient_id IN (SELECT id FROM profiles WHERE email = NEW.applicant_email)
      AND verification_submission_id IS NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_campaign_priority ON verification_submissions;
CREATE TRIGGER trigger_update_campaign_priority
  AFTER UPDATE OF status ON verification_submissions
  FOR EACH ROW
  WHEN (NEW.status = 'approved')
  EXECUTE FUNCTION auto_update_campaign_priority();

-- ================================================================
-- FUNCTION: validate_submission_score()
-- ================================================================
CREATE OR REPLACE FUNCTION validate_submission_score()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.total_score < 0 THEN
    NEW.total_score := 0;
  END IF;
  IF NEW.total_score > 100 THEN
    NEW.total_score := 100;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS validate_submission_score ON verification_submissions;
CREATE TRIGGER validate_submission_score
  BEFORE INSERT OR UPDATE OF total_score ON verification_submissions
  FOR EACH ROW
  EXECUTE FUNCTION validate_submission_score();

-- ================================================================
-- FUNCTION: apply_priority_to_new_campaign()
-- Applies priority score from the recipient's verification submission
-- when a new campaign is created.
-- ================================================================
CREATE OR REPLACE FUNCTION apply_priority_to_new_campaign()
RETURNS TRIGGER AS $$
DECLARE
  ver_sub RECORD;
BEGIN
  -- Find the most recent approved verification submission for this recipient
  SELECT vs.total_score, vs.priority_level, vs.id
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
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS apply_priority_to_new_campaign ON campaigns;
CREATE TRIGGER apply_priority_to_new_campaign
  BEFORE INSERT ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION apply_priority_to_new_campaign();
