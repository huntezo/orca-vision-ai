
-- Simulation scenarios table
CREATE TABLE public.simulation_scenarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE NOT NULL,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  notes TEXT,
  movement_params JSONB NOT NULL DEFAULT '{}'::jsonb,
  predicted_results JSONB DEFAULT '{}'::jsonb,
  skeletal_changes JSONB DEFAULT '{}'::jsonb,
  dental_changes JSONB DEFAULT '{}'::jsonb,
  soft_tissue_changes JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Simulation outputs table
CREATE TABLE public.simulation_outputs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID REFERENCES public.simulation_scenarios(id) ON DELETE CASCADE NOT NULL,
  user_id UUID NOT NULL,
  output_type TEXT NOT NULL DEFAULT 'prediction',
  provider TEXT DEFAULT 'local',
  model_version TEXT,
  measurements_before JSONB DEFAULT '{}'::jsonb,
  measurements_after JSONB DEFAULT '{}'::jsonb,
  landmarks_before JSONB DEFAULT '[]'::jsonb,
  landmarks_after JSONB DEFAULT '[]'::jsonb,
  confidence NUMERIC,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Simulation snapshots table
CREATE TABLE public.simulation_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID REFERENCES public.simulation_scenarios(id) ON DELETE CASCADE NOT NULL,
  user_id UUID NOT NULL,
  snapshot_type TEXT NOT NULL DEFAULT 'comparison',
  label TEXT,
  image_data TEXT,
  stage_index INTEGER NOT NULL DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.simulation_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulation_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users manage own simulation_scenarios" ON public.simulation_scenarios FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own simulation_outputs" ON public.simulation_outputs FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own simulation_snapshots" ON public.simulation_snapshots FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Updated_at triggers
CREATE TRIGGER update_simulation_scenarios_updated_at BEFORE UPDATE ON public.simulation_scenarios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
