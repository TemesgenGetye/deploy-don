-- ================================================================
-- VERIFICATION SYSTEM — Seed Data for All 6 Organization Types
-- Run AFTER 20250615000001_verification_core.sql
-- ================================================================

-- ================================================================
-- 1. ORGANIZATION TYPES
-- ================================================================
INSERT INTO org_types (name, slug, icon, description) VALUES
  ('Government', 'government', '🏛️', 'Citizen support verification for government agencies'),
  ('University', 'university', '🎓', 'Needy student verification for universities and colleges'),
  ('Hospital', 'hospital', '🏥', 'Medical support verification for hospitals and clinics'),
  ('School', 'school', '🏫', 'Scholarship and support verification for schools'),
  ('NGO', 'ngo', '🤝', 'Community support verification for non-profit organizations'),
  ('Company', 'company', '🏢', 'Employee and community assistance verification for companies')
ON CONFLICT (slug) DO NOTHING;

-- ================================================================
-- 2. FORM CONFIGS + SECTIONS + FIELDS
-- ================================================================
DO $$
DECLARE
  cfg_id uuid;
  sec_id uuid;
BEGIN

  -- ==============================================================
  -- A. UNIVERSITY — Needy Student Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('university', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Parent/Guardian Status (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'parent_guardian', 'Parent / Guardian Status', 'Information about the student''s parents or legal guardians', 1, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'parent_status', 'select', 'Parent Status', true,
    '[{"label": "Both alive", "value": "both_alive"}, {"label": "Father deceased", "value": "father_deceased"}, {"label": "Mother deceased", "value": "mother_deceased"}, {"label": "Both deceased", "value": "both_deceased"}, {"label": "Single guardian", "value": "single_guardian"}]',
    '[{"condition": "both_deceased", "score": 25}, {"condition": "father_deceased", "score": 15}, {"condition": "mother_deceased", "score": 15}, {"condition": "single_guardian", "score": 10}, {"condition": "both_alive", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'guardian_name', 'text', 'Guardian Name', true, 'Full name of guardian',
    '{"field_key": "parent_status", "not_in": ["both_alive"]}', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'guardian_relationship', 'text', 'Guardian Relationship', true, 'e.g. Uncle, Aunt, Grandparent',
    '{"field_key": "parent_status", "not_in": ["both_alive"]}', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, help_text, conditional_on, validation_rules, order_index) VALUES
  (sec_id, 'guardian_contact', 'phone', 'Guardian Contact Number', true, '+251 9XX XXX XXX', 'Must be a valid Ethiopian phone number',
    '{"field_key": "parent_status", "not_in": ["both_alive"]}',
    '{"pattern": "^\\+?251[0-9]{9}$", "min_length": 10}', 4);

  -- Section B: Disability Status (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'disability', 'Disability Status', 'Information about any disabilities', 2, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_disability', 'radio', 'Has Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 25}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'disability_type', 'text', 'Disability Type', true, 'e.g. Physical, Visual, Hearing',
    '{"field_key": "has_disability", "value": "yes"}', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'disability_document', 'file', 'Disability Supporting Document', true, 'Upload medical certificate or disability ID',
    '{"field_key": "has_disability", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- Section C: Bank Statement (max 20)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'bank_statement', 'Bank Statement', 'Bank account financial activity', 3, 20)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, help_text, validation_rules, order_index) VALUES
  (sec_id, 'bank_name', 'text', 'Bank Name', true, 'e.g. Commercial Bank of Ethiopia', '', '{}', 1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, document_accepted_formats, order_index) VALUES
  (sec_id, 'bank_statement_file', 'file', 'Bank Statement Upload', true, 'Statement must cover the last 6 months',
    '["pdf", "jpg", "png", "jpeg"]', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, help_text, validation_rules, order_index) VALUES
  (sec_id, 'statement_period', 'text', 'Statement Period', true, 'e.g. Jan 2026 – Jun 2026', 'Must cover at least the last 6 months',
    '{}', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'financial_activity', 'select', 'Financial Activity Level', true,
    '[{"label": "Very low activity (limited transactions)", "value": "very_low"}, {"label": "Moderate activity (regular transactions)", "value": "moderate"}, {"label": "High activity (frequent transactions)", "value": "high"}]',
    '[{"condition": "very_low", "score": 20}, {"condition": "moderate", "score": 10}, {"condition": "high", "score": 0}]',
    4);

  -- Section D: Health Condition (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'health', 'Health Condition', 'Information about the applicant''s health status', 4, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_health_condition', 'radio', 'Has Health Condition?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": null}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'health_condition_type', 'select', 'Health Condition Severity', true, '',
    '{"field_key": "has_health_condition", "value": "yes"}',
    2);
  UPDATE verification_form_fields SET options = '[{"label": "Critical condition", "value": "critical"}, {"label": "Chronic condition", "value": "chronic"}, {"label": "Minor condition", "value": "minor"}]',
    scoring_rules = '[{"condition": "critical", "score": 30}, {"condition": "chronic", "score": 20}, {"condition": "minor", "score": 10}]'
  WHERE field_key = 'health_condition_type' AND section_id = sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'health_description', 'textarea', 'Health Condition Description', true, 'Describe the health condition in detail',
    '{"field_key": "has_health_condition", "value": "yes"}', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'hospital_name', 'text', 'Hospital / Clinic Name', true, 'Name of treating hospital or clinic',
    '{"field_key": "has_health_condition", "value": "yes"}', 4);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'medical_proof', 'file', 'Medical Proof Document', true, 'Upload medical report, prescription, or doctor''s letter',
    '{"field_key": "has_health_condition", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 5);

  -- ==============================================================
  -- B. GOVERNMENT — Citizen Support Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('government', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Household & Family Status (max 20)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'household', 'Household & Family Status', 'Information about the household composition', 1, 20)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'household_size', 'select', 'Household Size', true,
    '[{"label": "1-2 members", "value": "1-2"}, {"label": "3-4 members", "value": "3-4"}, {"label": "5-6 members", "value": "5-6"}, {"label": "7+ members", "value": "7_plus"}]',
    '[{"condition": "7_plus", "score": 20}, {"condition": "5-6", "score": 15}, {"condition": "3-4", "score": 10}, {"condition": "1-2", "score": 5}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'dependents_count', 'select', 'Number of Dependents', true,
    '[{"label": "None", "value": "0"}, {"label": "1-2 dependents", "value": "1-2"}, {"label": "3-4 dependents", "value": "3-4"}, {"label": "5+ dependents", "value": "5_plus"}]',
    '[{"condition": "5_plus", "score": 20}, {"condition": "3-4", "score": 15}, {"condition": "1-2", "score": 10}, {"condition": "0", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'head_of_household', 'select', 'Head of Household Status', true,
    '[{"label": "Both parents present", "value": "both"}, {"label": "Single parent", "value": "single"}, {"label": "Orphan (no parents)", "value": "orphan"}, {"label": "Elderly-led household", "value": "elderly"}]',
    '[{"condition": "orphan", "score": 20}, {"condition": "elderly", "score": 15}, {"condition": "single", "score": 10}, {"condition": "both", "score": 0}]',
    3);

  -- Section B: Income & Employment (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'income', 'Income & Employment Status', 'Household income and employment information', 2, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'monthly_income', 'select', 'Monthly Household Income (ETB)', true,
    '[{"label": "Below 1,000 ETB", "value": "below_1000"}, {"label": "1,000 – 3,000 ETB", "value": "1000_3000"}, {"label": "3,000 – 7,000 ETB", "value": "3000_7000"}, {"label": "7,000 – 15,000 ETB", "value": "7000_15000"}, {"label": "Above 15,000 ETB", "value": "above_15000"}]',
    '[{"condition": "below_1000", "score": 25}, {"condition": "1000_3000", "score": 20}, {"condition": "3000_7000", "score": 10}, {"condition": "7000_15000", "score": 5}, {"condition": "above_15000", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, order_index) VALUES
  (sec_id, 'employment_status', 'select', 'Employment Status', true,
    '[{"label": "Unemployed", "value": "unemployed"}, {"label": "Daily laborer", "value": "daily_labor"}, {"label": "Part-time employed", "value": "part_time"}, {"label": "Full-time employed", "value": "full_time"}, {"label": "Retired", "value": "retired"}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, document_accepted_formats, order_index) VALUES
  (sec_id, 'income_proof', 'file', 'Income Proof Document', false, 'Upload proof of income or unemployment certificate',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- Section C: Disability Status (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'disability', 'Disability Status', 'Disability information', 3, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_disability', 'radio', 'Has Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 25}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'disability_type', 'text', 'Disability Type', true, 'e.g. Physical, Visual, Hearing',
    '{"field_key": "has_disability", "value": "yes"}', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'disability_document', 'file', 'Disability Certificate', true,
    '{"field_key": "has_disability", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- Section D: Health Condition (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'health', 'Health Condition', 'Health status of household members', 4, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_health_condition', 'radio', 'Has Chronic Health Condition?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": null}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, conditional_on, scoring_rules, order_index) VALUES
  (sec_id, 'health_severity', 'select', 'Health Condition Severity', true,
    '[{"label": "Critical / Life-threatening", "value": "critical"}, {"label": "Chronic (long-term)", "value": "chronic"}, {"label": "Minor (short-term)", "value": "minor"}]',
    '{"field_key": "has_health_condition", "value": "yes"}',
    '[{"condition": "critical", "score": 30}, {"condition": "chronic", "score": 20}, {"condition": "minor", "score": 10}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'medical_document', 'file', 'Medical Document', true,
    '{"field_key": "has_health_condition", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- Section E: Residency Status (max 10)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'residency', 'Residency Status', 'Proof of residency', 5, 10)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'residency_type', 'select', 'Residency Type', true,
    '[{"label": "Displaced / Refugee", "value": "displaced"}, {"label": "Rural low-income area", "value": "rural_low"}, {"label": "Urban low-income area", "value": "urban_low"}, {"label": "Permanent resident", "value": "permanent"}]',
    '[{"condition": "displaced", "score": 10}, {"condition": "rural_low", "score": 7}, {"condition": "urban_low", "score": 5}, {"condition": "permanent", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'residency_region', 'text', 'Region / Zone', true, 'e.g. Oromia, Amhara, SNNPR', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'residency_woreda', 'text', 'Woreda / District', true, 'Woreda name', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, document_accepted_formats, order_index) VALUES
  (sec_id, 'residency_document', 'file', 'Residency Proof (Optional)', false,
    '["pdf", "jpg", "png", "jpeg"]', 4);

  -- ==============================================================
  -- C. HOSPITAL — Medical Support Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('hospital', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Patient Condition (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'patient_condition', 'Patient Condition', 'Details about the patient''s medical condition', 1, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'condition_severity', 'select', 'Condition Severity', true,
    '[{"label": "Critical / Emergency", "value": "critical"}, {"label": "Chronic (long-term treatment needed)", "value": "chronic"}, {"label": "Moderate (regular treatment)", "value": "moderate"}, {"label": "Minor (one-time treatment)", "value": "minor"}]',
    '[{"condition": "critical", "score": 30}, {"condition": "chronic", "score": 25}, {"condition": "moderate", "score": 15}, {"condition": "minor", "score": 5}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'diagnosis', 'textarea', 'Diagnosis / Medical Condition', true, 'Describe the diagnosed condition', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'treatment_required', 'textarea', 'Required Treatment', true, 'Describe the treatment or procedure needed', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'estimated_cost', 'number', 'Estimated Treatment Cost (ETB)', true, 'e.g. 50000', 4);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, document_accepted_formats, order_index) VALUES
  (sec_id, 'medical_reports', 'file', 'Medical Reports', true, 'Upload doctor''s letter, test results, and medical reports',
    '["pdf", "jpg", "png", "jpeg"]', 5);

  -- Section B: Financial Status (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'financial', 'Financial Status', 'Patient/family financial situation', 2, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'monthly_income', 'select', 'Monthly Household Income (ETB)', true,
    '[{"label": "Below 1,000 ETB", "value": "below_1000"}, {"label": "1,000 – 3,000 ETB", "value": "1000_3000"}, {"label": "3,000 – 7,000 ETB", "value": "3000_7000"}, {"label": "7,000 – 15,000 ETB", "value": "7000_15000"}, {"label": "Above 15,000 ETB", "value": "above_15000"}]',
    '[{"condition": "below_1000", "score": 30}, {"condition": "1000_3000", "score": 25}, {"condition": "3000_7000", "score": 15}, {"condition": "7000_15000", "score": 10}, {"condition": "above_15000", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, order_index) VALUES
  (sec_id, 'insurance_status', 'select', 'Health Insurance Status', true,
    '[{"label": "No insurance", "value": "none"}, {"label": "Partial insurance (covers <50%)", "value": "partial"}, {"label": "Full insurance (covers 50-80%)", "value": "full"}, {"label": "Comprehensive (covers >80%)", "value": "comprehensive"}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'ability_to_pay', 'select', 'Ability to Pay for Treatment', true,
    '[{"label": "Cannot pay at all", "value": "cannot"}, {"label": "Can pay partially (<25%)", "value": "partial_25"}, {"label": "Can pay half (50%)", "value": "half"}, {"label": "Can pay most (>75%)", "value": "most"}]',
    '[{"condition": "cannot", "score": 30}, {"condition": "partial_25", "score": 20}, {"condition": "half", "score": 10}, {"condition": "most", "score": 0}]',
    3);

  -- Section C: Special Factors (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'special_factors', 'Special Factors', 'Additional vulnerability factors', 3, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'is_disabled', 'radio', 'Patient Has Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 15}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'is_minor_or_elderly', 'radio', 'Is Patient a Minor (under 18) or Elderly (over 65)?', true,
    '[{"label": "Yes – Minor", "value": "minor"}, {"label": "Yes – Elderly", "value": "elderly"}, {"label": "No", "value": "no"}]',
    '[{"condition": "minor", "score": 10}, {"condition": "elderly", "score": 10}, {"condition": "no", "score": 0}]',
    2);

  -- Section D: Supporting Documents (max 15)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'documents', 'Supporting Documents', 'Additional supporting documentation', 4, 15)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, document_accepted_formats, order_index) VALUES
  (sec_id, 'referral_letter', 'file', 'Referral Letter (if applicable)', false,
    '["pdf", "jpg", "png", "jpeg"]', 1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, document_accepted_formats, order_index) VALUES
  (sec_id, 'additional_docs', 'file', 'Additional Supporting Documents', false,
    '["pdf", "jpg", "png", "jpeg"]', 2);

  -- ==============================================================
  -- D. SCHOOL — Scholarship / Support Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('school', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Family Background (max 20)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'family_background', 'Family Background', 'Information about the student''s family', 1, 20)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'parent_status', 'select', 'Parent Status', true,
    '[{"label": "Both parents alive", "value": "both_alive"}, {"label": "Single parent", "value": "single"}, {"label": "Orphan (both deceased)", "value": "orphan"}, {"label": "Living with guardian", "value": "guardian"}]',
    '[{"condition": "orphan", "score": 20}, {"condition": "single", "score": 15}, {"condition": "guardian", "score": 10}, {"condition": "both_alive", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'siblings_in_school', 'select', 'Number of Siblings in School', true,
    '[{"label": "None", "value": "0"}, {"label": "1 sibling", "value": "1"}, {"label": "2 siblings", "value": "2"}, {"label": "3 or more siblings", "value": "3_plus"}]',
    '[{"condition": "3_plus", "score": 15}, {"condition": "2", "score": 10}, {"condition": "1", "score": 5}, {"condition": "0", "score": 0}]',
    2);

  -- Section B: Academic Status (max 10)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'academic', 'Academic Status', 'Student academic information', 2, 10)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'grade_level', 'text', 'Grade / Class Level', true, 'e.g. Grade 8, Year 2, Form 4', 1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'academic_performance', 'select', 'Academic Performance', true,
    '[{"label": "Excellent (top 10%)", "value": "excellent"}, {"label": "Good (above average)", "value": "good"}, {"label": "Average", "value": "average"}, {"label": "Below average", "value": "below_average"}]',
    '[{"condition": "excellent", "score": 10}, {"condition": "good", "score": 7}, {"condition": "average", "score": 5}, {"condition": "below_average", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, document_accepted_formats, order_index) VALUES
  (sec_id, 'report_card', 'file', 'Recent Report Card', true, 'Upload the most recent academic report',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- Section C: Financial Need (max 40)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'financial_need', 'Financial Need', 'Household financial situation', 3, 40)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'guardian_income', 'select', 'Guardian Monthly Income (ETB)', true,
    '[{"label": "Below 1,000 ETB", "value": "below_1000"}, {"label": "1,000 – 3,000 ETB", "value": "1000_3000"}, {"label": "3,000 – 7,000 ETB", "value": "3000_7000"}, {"label": "7,000 – 15,000 ETB", "value": "7000_15000"}, {"label": "Above 15,000 ETB", "value": "above_15000"}]',
    '[{"condition": "below_1000", "score": 40}, {"condition": "1000_3000", "score": 30}, {"condition": "3000_7000", "score": 20}, {"condition": "7000_15000", "score": 10}, {"condition": "above_15000", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'guardian_employment', 'select', 'Guardian Employment Status', true,
    '[{"label": "Unemployed", "value": "unemployed"}, {"label": "Daily laborer", "value": "daily_labor"}, {"label": "Self-employed (small business)", "value": "self_employed"}, {"label": "Formally employed", "value": "formally_employed"}]',
    '[{"condition": "unemployed", "score": 25}, {"condition": "daily_labor", "score": 20}, {"condition": "self_employed", "score": 10}, {"condition": "formally_employed", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, order_index) VALUES
  (sec_id, 'has_scholarship', 'radio', 'Currently Receiving Any Scholarship?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, conditional_on, order_index) VALUES
  (sec_id, 'scholarship_details', 'textarea', 'Scholarship Details', false, 'If yes, provide details',
    '{"field_key": "has_scholarship", "value": "yes"}', 4);

  -- Section D: Health & Disability (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'health_disability', 'Health & Disability', 'Health and disability information', 4, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_disability', 'radio', 'Student Has Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 20}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'disability_document', 'file', 'Disability Supporting Document', true,
    '{"field_key": "has_disability", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_chronic_illness', 'radio', 'Student Has Chronic Illness?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 10}, {"condition": "no", "score": 0}]',
    3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'medical_certificate', 'file', 'Medical Certificate', true,
    '{"field_key": "has_chronic_illness", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 4);

  -- ==============================================================
  -- E. NGO — Community Support Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('ngo', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Family Composition (max 20)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'family_composition', 'Family Composition', 'Household family structure', 1, 20)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'family_type', 'select', 'Family Type', true,
    '[{"label": "Two-parent family", "value": "two_parent"}, {"label": "Single-parent family", "value": "single_parent"}, {"label": "Child-headed household", "value": "child_headed"}, {"label": "Elderly-headed household", "value": "elderly_headed"}, {"label": "Orphanage / group home", "value": "group_home"}]',
    '[{"condition": "child_headed", "score": 20}, {"condition": "group_home", "score": 18}, {"condition": "elderly_headed", "score": 15}, {"condition": "single_parent", "score": 10}, {"condition": "two_parent", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'household_size', 'select', 'Household Size', true,
    '[{"label": "1-2 members", "value": "1-2"}, {"label": "3-4 members", "value": "3-4"}, {"label": "5-6 members", "value": "5-6"}, {"label": "7+ members", "value": "7_plus"}]',
    '[{"condition": "7_plus", "score": 20}, {"condition": "5-6", "score": 15}, {"condition": "3-4", "score": 10}, {"condition": "1-2", "score": 5}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'dependents', 'select', 'Number of Dependents', true,
    '[{"label": "None", "value": "0"}, {"label": "1-2 dependents", "value": "1-2"}, {"label": "3-4 dependents", "value": "3-4"}, {"label": "5+ dependents", "value": "5_plus"}]',
    '[{"condition": "5_plus", "score": 20}, {"condition": "3-4", "score": 15}, {"condition": "1-2", "score": 10}, {"condition": "0", "score": 0}]',
    3);

  -- Section B: Economic Status (max 30)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'economic', 'Economic Status', 'Economic and livelihood assessment', 2, 30)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'monthly_income', 'select', 'Monthly Household Income (ETB)', true,
    '[{"label": "Below 500 ETB", "value": "below_500"}, {"label": "500 – 2,000 ETB", "value": "500_2000"}, {"label": "2,000 – 5,000 ETB", "value": "2000_5000"}, {"label": "5,000 – 10,000 ETB", "value": "5000_10000"}, {"label": "Above 10,000 ETB", "value": "above_10000"}]',
    '[{"condition": "below_500", "score": 30}, {"condition": "500_2000", "score": 25}, {"condition": "2000_5000", "score": 15}, {"condition": "5000_10000", "score": 10}, {"condition": "above_10000", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'livelihood_source', 'select', 'Primary Livelihood Source', true,
    '[{"label": "No income / charity dependent", "value": "none"}, {"label": "Daily labor", "value": "daily_labor"}, {"label": "Small-scale farming", "value": "farming"}, {"label": "Small business / trade", "value": "small_business"}, {"label": "Formal employment", "value": "formal"}]',
    '[{"condition": "none", "score": 25}, {"condition": "daily_labor", "score": 20}, {"condition": "farming", "score": 15}, {"condition": "small_business", "score": 10}, {"condition": "formal", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'food_security', 'select', 'Food Security Status', true,
    '[{"label": "Severe food insecurity", "value": "severe"}, {"label": "Moderate food insecurity", "value": "moderate"}, {"label": "Food secure", "value": "secure"}]',
    '[{"condition": "severe", "score": 20}, {"condition": "moderate", "score": 10}, {"condition": "secure", "score": 0}]',
    3);

  -- Section C: Housing Condition (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'housing', 'Housing Condition', 'Current housing and living conditions', 3, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'housing_type', 'select', 'Housing Type', true,
    '[{"label": "Homeless / no shelter", "value": "homeless"}, {"label": "Temporary shelter / camp", "value": "temporary"}, {"label": "Rented (single room)", "value": "rented_room"}, {"label": "Rented (house/apartment)", "value": "rented_house"}, {"label": "Own home", "value": "own"}]',
    '[{"condition": "homeless", "score": 25}, {"condition": "temporary", "score": 20}, {"condition": "rented_room", "score": 15}, {"condition": "rented_house", "score": 10}, {"condition": "own", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, order_index) VALUES
  (sec_id, 'access_to_water', 'radio', 'Access to Clean Water?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, order_index) VALUES
  (sec_id, 'access_to_electricity', 'radio', 'Access to Electricity?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    3);

  -- Section D: Health & Disability (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'health', 'Health & Disability', 'Health and disability status', 4, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_disability', 'radio', 'Any Household Member Has Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 15}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_chronic_illness', 'radio', 'Any Household Member Has Chronic Illness?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 10}, {"condition": "no", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, help_text, document_accepted_formats, order_index) VALUES
  (sec_id, 'supporting_docs', 'file', 'Supporting Documents', false, 'Upload any relevant supporting documents',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  -- ==============================================================
  -- F. COMPANY — Employee/Community Assistance Verification
  -- ==============================================================
  INSERT INTO verification_form_configs (org_type_slug, version, is_active)
  VALUES ('company', 1, true) RETURNING id INTO cfg_id;

  -- Section A: Employment Status (max 15)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'employment', 'Employment Status', 'Current employment situation', 1, 15)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'employment_type', 'select', 'Employment Type', true,
    '[{"label": "Unemployed / seeking work", "value": "unemployed"}, {"label": "Daily / contract worker", "value": "contract"}, {"label": "Part-time employee", "value": "part_time"}, {"label": "Full-time employee", "value": "full_time"}, {"label": "Self-employed", "value": "self_employed"}]',
    '[{"condition": "unemployed", "score": 15}, {"condition": "contract", "score": 12}, {"condition": "part_time", "score": 8}, {"condition": "self_employed", "score": 5}, {"condition": "full_time", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'employer_name', 'text', 'Employer / Company Name', false, 'Current or last employer', 2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'job_position', 'text', 'Job Position / Role', false, 'e.g. Security guard, cleaner, operator', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'months_unemployed', 'select', 'If Unemployed, Duration', false,
    '[{"label": "Less than 3 months", "value": "less_3"}, {"label": "3-6 months", "value": "3_6"}, {"label": "6-12 months", "value": "6_12"}, {"label": "Over 1 year", "value": "over_1yr"}]',
    '[{"condition": "over_1yr", "score": 15}, {"condition": "6_12", "score": 12}, {"condition": "3_6", "score": 8}, {"condition": "less_3", "score": 5}]',
    4);

  -- Section B: Financial Need (max 35)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'financial', 'Financial Need', 'Current financial circumstances', 2, 35)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'monthly_income', 'select', 'Monthly Income (ETB)', true,
    '[{"label": "Below 1,000 ETB", "value": "below_1000"}, {"label": "1,000 – 3,000 ETB", "value": "1000_3000"}, {"label": "3,000 – 7,000 ETB", "value": "3000_7000"}, {"label": "7,000 – 15,000 ETB", "value": "7000_15000"}, {"label": "Above 15,000 ETB", "value": "above_15000"}]',
    '[{"condition": "below_1000", "score": 35}, {"condition": "1000_3000", "score": 25}, {"condition": "3000_7000", "score": 15}, {"condition": "7000_15000", "score": 10}, {"condition": "above_15000", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'financial_distress', 'select', 'Current Financial Distress Level', true,
    '[{"label": "Severe (cannot meet basic needs)", "value": "severe"}, {"label": "Moderate (struggling with bills)", "value": "moderate"}, {"label": "Mild (some financial strain)", "value": "mild"}, {"label": "Stable (no distress)", "value": "stable"}]',
    '[{"condition": "severe", "score": 30}, {"condition": "moderate", "score": 20}, {"condition": "mild", "score": 10}, {"condition": "stable", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, placeholder, order_index) VALUES
  (sec_id, 'assistance_purpose', 'textarea', 'Purpose of Assistance', true, 'What specific help is needed and why?', 3);

  -- Section C: Family Dependents (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'dependents', 'Family Dependents', 'Information about dependents', 3, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'dependents_count', 'select', 'Number of Dependents', true,
    '[{"label": "None", "value": "0"}, {"label": "1-2 dependents", "value": "1-2"}, {"label": "3-4 dependents", "value": "3-4"}, {"label": "5+ dependents", "value": "5_plus"}]',
    '[{"condition": "5_plus", "score": 25}, {"condition": "3-4", "score": 20}, {"condition": "1-2", "score": 10}, {"condition": "0", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_special_needs_dependent', 'radio', 'Any Dependent with Special Needs / Disability?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 15}, {"condition": "no", "score": 0}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_elderly_dependent', 'radio', 'Caring for Elderly Family Member?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": 10}, {"condition": "no", "score": 0}]',
    3);

  -- Section D: Health Condition (max 25)
  INSERT INTO verification_form_sections (form_config_id, section_key, section_label, section_description, order_index, max_score)
  VALUES (cfg_id, 'health', 'Health Condition', 'Health status', 4, 25)
  RETURNING id INTO sec_id;

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, scoring_rules, order_index) VALUES
  (sec_id, 'has_health_condition', 'radio', 'Has Health Condition?', true,
    '[{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}]',
    '[{"condition": "yes", "score": null}, {"condition": "no", "score": 0}]',
    1);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, options, conditional_on, scoring_rules, order_index) VALUES
  (sec_id, 'health_severity', 'select', 'Health Condition Severity', true,
    '[{"label": "Critical / Life-threatening", "value": "critical"}, {"label": "Chronic (long-term)", "value": "chronic"}, {"label": "Minor (short-term)", "value": "minor"}]',
    '{"field_key": "has_health_condition", "value": "yes"}',
    '[{"condition": "critical", "score": 25}, {"condition": "chronic", "score": 15}, {"condition": "minor", "score": 5}]',
    2);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, conditional_on, document_accepted_formats, order_index) VALUES
  (sec_id, 'medical_document', 'file', 'Medical Document', true,
    '{"field_key": "has_health_condition", "value": "yes"}',
    '["pdf", "jpg", "png", "jpeg"]', 3);

  INSERT INTO verification_form_fields (section_id, field_key, field_type, label, required, document_accepted_formats, order_index) VALUES
  (sec_id, 'additional_document', 'file', 'Additional Supporting Document', false,
    '["pdf", "jpg", "png", "jpeg"]', 4);

END $$;
