
-- ═══════════════════════════════════════════════════
-- VALIDATION & REGULATORY SCHEMA
-- ═══════════════════════════════════════════════════

-- Validation dataset status enum
CREATE TYPE public.validation_status AS ENUM ('draft', 'in_review', 'approved', 'archived');
CREATE TYPE public.evidence_status AS ENUM ('draft', 'pending_review', 'approved', 'rejected');
CREATE TYPE public.risk_severity AS ENUM ('negligible', 'minor', 'serious', 'critical');
CREATE TYPE public.risk_probability AS ENUM ('improbable', 'remote', 'occasional', 'probable', 'frequent');

-- 1. validation_datasets
CREATE TABLE public.validation_datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  modality TEXT NOT NULL DEFAULT 'cephalometric',
  annotation_type TEXT NOT NULL DEFAULT 'landmarks',
  case_count INT NOT NULL DEFAULT 0,
  status validation_status NOT NULL DEFAULT 'draft',
  version INT NOT NULL DEFAULT 1,
  frozen BOOLEAN NOT NULL DEFAULT false,
  reviewer_ids TEXT[] DEFAULT '{}',
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.validation_datasets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own validation_datasets" ON public.validation_datasets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2. validation_cases
CREATE TABLE public.validation_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES public.validation_datasets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_ref TEXT NOT NULL,
  ground_truth JSONB DEFAULT '{}',
  ai_output JSONB DEFAULT '{}',
  reviewer_annotations JSONB DEFAULT '[]',
  consensus_result JSONB,
  reviewer_confidence NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.validation_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own validation_cases" ON public.validation_cases FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. validation_reviews
CREATE TABLE public.validation_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES public.validation_datasets(id) ON DELETE CASCADE,
  case_id UUID REFERENCES public.validation_cases(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'reviewer',
  verdict TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  annotations JSONB DEFAULT '{}',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.validation_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own validation_reviews" ON public.validation_reviews FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 4. evaluation_runs
CREATE TABLE public.evaluation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  model_version TEXT NOT NULL,
  dataset_id UUID REFERENCES public.validation_datasets(id) ON DELETE SET NULL,
  provider TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  metrics JSONB DEFAULT '{}',
  comparison_target TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.evaluation_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own evaluation_runs" ON public.evaluation_runs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5. failure_cases
CREATE TABLE public.failure_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  evaluation_id UUID REFERENCES public.evaluation_runs(id) ON DELETE SET NULL,
  case_ref TEXT NOT NULL,
  error_category TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  expected_output JSONB DEFAULT '{}',
  actual_output JSONB DEFAULT '{}',
  root_cause TEXT,
  action_taken TEXT,
  reviewer_notes TEXT,
  send_to_retrain BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
ALTER TABLE public.failure_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own failure_cases" ON public.failure_cases FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 6. evidence_items
CREATE TABLE public.evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  model_version TEXT,
  dataset_ref TEXT,
  report_ref TEXT,
  owner TEXT,
  status evidence_status NOT NULL DEFAULT 'draft',
  file_paths TEXT[] DEFAULT '{}',
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own evidence_items" ON public.evidence_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. model_claims
CREATE TABLE public.model_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  claim_text TEXT NOT NULL,
  intended_use TEXT,
  related_module TEXT,
  region_scope TEXT DEFAULT 'global',
  linked_evidence_ids UUID[] DEFAULT '{}',
  status evidence_status NOT NULL DEFAULT 'draft',
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at TIMESTAMPTZ
);
ALTER TABLE public.model_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own model_claims" ON public.model_claims FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 8. risk_items
CREATE TABLE public.risk_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hazard TEXT NOT NULL,
  severity risk_severity NOT NULL DEFAULT 'minor',
  probability risk_probability NOT NULL DEFAULT 'remote',
  mitigation TEXT,
  residual_risk TEXT,
  linked_feature TEXT,
  linked_test_evidence UUID[] DEFAULT '{}',
  linked_failure_ids UUID[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.risk_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own risk_items" ON public.risk_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 9. change_control_records
CREATE TABLE public.change_control_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  software_version TEXT NOT NULL,
  model_version TEXT,
  dataset_version TEXT,
  release_notes TEXT,
  validation_report_ref TEXT,
  risk_impact TEXT,
  training_date TIMESTAMPTZ,
  validation_accuracy NUMERIC,
  approved_by TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  rollback_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at TIMESTAMPTZ
);
ALTER TABLE public.change_control_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own change_control_records" ON public.change_control_records FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 10. post_market_events
CREATE TABLE public.post_market_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  model_version TEXT,
  description TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'low',
  source TEXT,
  resolution TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
ALTER TABLE public.post_market_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own post_market_events" ON public.post_market_events FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
