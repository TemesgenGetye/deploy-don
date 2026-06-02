-- ================================================================
-- VERIFICATION SYSTEM — Switch to Supabase Auth Invite Flow
-- Run AFTER 20250615000004_email_integration.sql
--
-- Instead of creating auth users in the database trigger (which
-- had SMTP/email complications), we now let Supabase Auth handle
-- user creation via its built-in invite email (free Resend tier).
-- The API route calls inviteUserByEmail(), Supabase sends the
-- invite, user sets own password. The trigger just marks the
-- submission as ready for invite processing.
-- ================================================================

-- ================================================================
-- REPLACE: auto_create_account()
-- No longer creates auth users or profiles directly.
-- Marks the submission for invite processing (API route handles
-- the rest: inviteUserByEmail → create profile → update campaigns)
-- ================================================================
CREATE OR REPLACE FUNCTION auto_create_account()
RETURNS TRIGGER AS $$
DECLARE
  existing_user_id uuid;
  user_exists boolean;
BEGIN
  -- Only proceed if status changed to 'approved' and not already processed
  IF NEW.status = 'approved' AND OLD.status != 'approved' AND NOT NEW.auto_account_created THEN
    SELECT EXISTS (SELECT 1 FROM auth.users WHERE email = NEW.applicant_email) INTO user_exists;

    IF user_exists THEN
      -- User already registered independently — just link and mark done
      SELECT id INTO existing_user_id FROM auth.users WHERE email = NEW.applicant_email;

      UPDATE campaigns
      SET
        priority_score = NEW.total_score,
        priority_level = NEW.priority_level,
        verification_submission_id = NEW.id
      WHERE recipient_id = existing_user_id;

      NEW.auto_account_created := true;
      NEW.auto_account_email := NEW.applicant_email;
    ELSE
      -- User doesn't exist yet — store email for the invite flow
      NEW.auto_account_email := NEW.applicant_email;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
