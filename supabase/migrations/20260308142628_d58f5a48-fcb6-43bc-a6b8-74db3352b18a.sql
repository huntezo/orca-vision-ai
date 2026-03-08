
-- Treatment plans table
CREATE TABLE public.treatment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id text NOT NULL,
  user_id uuid NOT NULL,
  plan_name text NOT NULL,
  plan_type text NOT NULL DEFAULT 'ai_assisted',
  status text NOT NULL DEFAULT 'draft',
  mode text NOT NULL DEFAULT 'hybrid',
  strategy_category text,
  suitability_score numeric,
  summary text,
  pros text[] DEFAULT '{}',
  cons text[] DEFAULT '{}',
  contraindications text[] DEFAULT '{}',
  estimated_duration_months integer,
  complexity text DEFAULT 'moderate',
  risk_flags text[] DEFAULT '{}',
  predicted_outcomes jsonb DEFAULT '{}',
  stages jsonb DEFAULT '[]',
  recommended_appliances jsonb DEFAULT '[]',
  doctor_preferences jsonb DEFAULT '{}',
  diagnosis_input jsonb DEFAULT '{}',
  measurements_input jsonb DEFAULT '{}',
  ai_response jsonb,
  ai_provider text,
  ai_model text,
  ai_model_version text,
  ai_processing_time_ms integer,
  doctor_edits jsonb,
  doctor_notes text,
  approved_at timestamp with time zone,
  approved_by uuid,
  is_selected boolean DEFAULT false,
  version integer DEFAULT 1,
  parent_plan_id uuid REFERENCES public.treatment_plans(id),
  patient_summary text,
  patient_summary_language text DEFAULT 'en',
  warnings jsonb DEFAULT '[]',
  explanation jsonb DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.treatment_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own treatment plans"
  ON public.treatment_plans FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_treatment_plans_updated_at
  BEFORE UPDATE ON public.treatment_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Treatment templates table
CREATE TABLE public.treatment_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  scope text NOT NULL DEFAULT 'personal',
  case_type text,
  strategy_category text,
  template_data jsonb NOT NULL DEFAULT '{}',
  usage_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.treatment_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own templates"
  ON public.treatment_templates FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view clinic-wide templates"
  ON public.treatment_templates FOR SELECT TO authenticated
  USING (scope = 'clinic');

CREATE TRIGGER update_treatment_templates_updated_at
  BEFORE UPDATE ON public.treatment_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Treatment analytics events
CREATE TABLE public.treatment_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  event_type text NOT NULL,
  plan_id uuid REFERENCES public.treatment_plans(id) ON DELETE SET NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.treatment_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own analytics"
  ON public.treatment_analytics FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
