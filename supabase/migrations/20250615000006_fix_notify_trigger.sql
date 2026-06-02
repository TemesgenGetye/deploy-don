-- ================================================================
-- Fix notify_new_account — the format() call had mismatched %
-- placeholders vs arguments. Replace with simpler plain-text body.
-- ================================================================

CREATE OR REPLACE FUNCTION notify_new_account()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.auto_account_created AND NOT OLD.auto_account_created THEN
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
      'Dear ' || NEW.applicant_name || E'\n\n' ||
      'Your account has been verified and created successfully.' || E'\n\n' ||
      'Login Credentials:' || E'\n' ||
      'Email: ' || NEW.auto_account_email || E'\n' ||
      'Password: ' || COALESCE(NEW.auto_account_password, '(set via invite)') || E'\n\n' ||
      'Please log in to the donation app using these credentials.' || E'\n' ||
      'You can change your password after logging in.' || E'\n\n' ||
      'Best regards,' || E'\n' ||
      'The DonationVerify Team',
      'pending'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
