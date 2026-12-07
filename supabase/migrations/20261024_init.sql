-- VARTA: Supabase Database Migration with Row Level Security (RLS)
-- Enables strict multi-tenant isolation per authenticated user

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('personal', 'professional')),
  role TEXT,
  organisation TEXT,
  country TEXT,
  languages TEXT[] DEFAULT ARRAY['English', 'Hindi'],
  intended_use TEXT,
  save_history BOOLEAN DEFAULT true,
  mfa_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Analyses Table
CREATE TABLE IF NOT EXISTS public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('English', 'Hindi')),
  source_type TEXT NOT NULL CHECK (source_type IN ('paste', 'upload')),
  text TEXT,
  tuples JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_version TEXT NOT NULL DEFAULT 'v2.4-bilingual',
  latency_ms INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Analysis Edits Table (Audit & Human Review Tracking)
CREATE TABLE IF NOT EXISTS public.analysis_edits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tuples JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_edits ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can select own profile" 
  ON public.profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id) 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile" 
  ON public.profiles FOR DELETE 
  USING (auth.uid() = id);

-- Analyses Policies
CREATE POLICY "Users can select own analyses" 
  ON public.analyses FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses" 
  ON public.analyses FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses" 
  ON public.analyses FOR UPDATE 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses" 
  ON public.analyses FOR DELETE 
  USING (auth.uid() = user_id);

-- Analysis Edits Policies
CREATE POLICY "Users can select own edits" 
  ON public.analysis_edits FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own edits" 
  ON public.analysis_edits FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
