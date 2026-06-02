-- ================================================================
-- EMAIL INTEGRATION — Send credentials via Supabase Edge Function
-- Run AFTER 20250615000003_auto_account.sql
-- ================================================================

-- ================================================================
-- FUNCTION: send_credentials_email()
-- Calls the Supabase Edge Function to send the email.
-- Uses pg_net if available, otherwise relies on client-side fallback.
-- ================================================================
CREATE OR REPLACE FUNCTION send_credentials_email()
RETURNS TRIGGER AS $$
DECLARE
  edge_function_url text := 'http://localhost:54321/functions/v1/send-credentials';
  payload jsonb;
  status_code integer;
BEGIN
  IF NEW.auto_account_created AND NOT OLD.auto_account_created THEN
    payload := jsonb_build_object(
      'submission_id', NEW.id,
      'applicant_name', NEW.applicant_name,
      'applicant_email', NEW.auto_account_email,
      'applicant_phone', NEW.applicant_phone,
      'company_name', NEW.company_name,
      'org_type', NEW.org_type_slug::text,
      'username', NEW.auto_account_email,
      'password', NEW.auto_account_password,
      'score', NEW.total_score,
      'priority_level', NEW.priority_level::text
    );

    -- Try using pg_net (async HTTP call)
    BEGIN
      PERFORM net.http_post(
        url := edge_function_url,
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
        ),
        body := payload::text
      );

      -- Mark notification as sent via pg_net
      UPDATE notification_queue
      SET status = 'sent', sent_at = now()
      WHERE recipient_email = NEW.auto_account_email
        AND status = 'pending'
        AND created_at = (SELECT MAX(created_at) FROM notification_queue WHERE recipient_email = NEW.auto_account_email);
    EXCEPTION WHEN OTHERS THEN
      -- pg_net not available — notification will be handled client-side
      NULL;
    END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- TRIGGER: Call edge function when account is auto-created
-- ================================================================
DROP TRIGGER IF EXISTS trigger_send_credentials_email ON verification_submissions;
CREATE TRIGGER trigger_send_credentials_email
  AFTER UPDATE OF auto_account_created ON verification_submissions
  FOR EACH ROW
  WHEN (NEW.auto_account_created = true AND OLD.auto_account_created = false)
  EXECUTE FUNCTION send_credentials_email();

-- ================================================================
-- UPDATE: Add service_role_key setting for pg_net auth
-- ================================================================
-- NOTE: Set this in Supabase dashboard:
-- Settings → API → service_role key
-- Then run:
-- ALTER DATABASE postgres SET app.settings.service_role_key TO 'your-service-role-key';
-- SELECT pg_reload_conf();

-- ================================================================
-- FUNCTION: retry_failed_notifications()
-- Retries sending emails for failed notifications
-- ================================================================
CREATE OR REPLACE FUNCTION retry_failed_notifications()
RETURNS TABLE (
  id uuid,
  recipient_email text,
  status text,
  retried boolean
) AS $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT * FROM notification_queue
    WHERE status = 'failed'
      AND created_at > now() - interval '7 days'
    LIMIT 50
  LOOP
    -- Reset to pending for next processing attempt
    UPDATE notification_queue
    SET status = 'pending', error_message = NULL
    WHERE id = rec.id;

    id := rec.id;
    recipient_email := rec.recipient_email;
    status := 'pending';
    retried := true;

    RETURN NEXT;
  END LOOP;
END;
$$ LANGUAGE plpgsql;
