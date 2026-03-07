-- ═══════════════════════════════════════════════════════════════
-- ORCA CLINICAL PLATFORM DATABASE SCHEMA
-- ═══════════════════════════════════════════════════════════════

-- Timestamp update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  specialty TEXT,
  clinic_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Cases
CREATE TABLE public.cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  case_code TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  patient_id TEXT,
  age TEXT,
  gender TEXT,
  chief_complaint TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own cases" ON public.cases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own cases" ON public.cases FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cases" ON public.cases FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own cases" ON public.cases FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON public.cases FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tooth Measurements
CREATE TABLE public.tooth_measurements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  arch TEXT NOT NULL CHECK (arch IN ('upper', 'lower')),
  tooth_number TEXT NOT NULL,
  width NUMERIC NOT NULL,
  edited BOOLEAN NOT NULL DEFAULT false,
  arch_perimeter NUMERIC,
  required_space NUMERIC,
  discrepancy NUMERIC,
  irregularity_index NUMERIC,
  classification TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tooth_measurements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their tooth measurements" ON public.tooth_measurements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their tooth measurements" ON public.tooth_measurements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their tooth measurements" ON public.tooth_measurements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their tooth measurements" ON public.tooth_measurements FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_tooth_measurements_updated_at BEFORE UPDATE ON public.tooth_measurements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Facial Measurements
CREATE TABLE public.facial_measurements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  measurement_name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  unit TEXT NOT NULL DEFAULT '°',
  category TEXT NOT NULL,
  edited BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.facial_measurements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their facial measurements" ON public.facial_measurements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their facial measurements" ON public.facial_measurements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their facial measurements" ON public.facial_measurements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their facial measurements" ON public.facial_measurements FOR DELETE USING (auth.uid() = user_id);
CREATE TRIGGER update_facial_measurements_updated_at BEFORE UPDATE ON public.facial_measurements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Reports
CREATE TABLE public.reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('occlusogram', 'facial', 'cephalometric')),
  title TEXT NOT NULL,
  file_path TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their reports" ON public.reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their reports" ON public.reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their reports" ON public.reports FOR DELETE USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_cases_user_id ON public.cases(user_id);
CREATE INDEX idx_tooth_measurements_case ON public.tooth_measurements(case_id);
CREATE INDEX idx_facial_measurements_case ON public.facial_measurements(case_id);
CREATE INDEX idx_reports_case ON public.reports(case_id);

-- Storage bucket for reports
INSERT INTO storage.buckets (id, name, public) VALUES ('reports', 'reports', false);
CREATE POLICY "Users can view their own reports" ON storage.objects FOR SELECT USING (bucket_id = 'reports' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can upload their own reports" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'reports' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own reports" ON storage.objects FOR DELETE USING (bucket_id = 'reports' AND auth.uid()::text = (storage.foldername(name))[1]);