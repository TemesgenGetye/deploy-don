CREATE OR REPLACE FUNCTION auto_complete_campaign()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.goal_amount IS NOT NULL
     AND NEW.collected_amount >= NEW.goal_amount
     AND NEW.status = 'active' THEN
    NEW.status := 'completed';
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS auto_complete_campaign_trigger ON campaigns;

CREATE TRIGGER auto_complete_campaign_trigger
  BEFORE UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION auto_complete_campaign();
