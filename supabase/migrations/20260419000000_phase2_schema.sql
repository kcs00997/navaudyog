-- Create Employee Profiles Table
CREATE TABLE public.employee_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  headline TEXT,
  bio TEXT,
  resume_url TEXT,
  skills TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Employer Profiles Table
CREATE TABLE public.employer_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  company_name TEXT NOT NULL,
  website TEXT,
  industry TEXT,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.employee_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;

-- Employee Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone." 
ON public.employee_profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile." 
ON public.employee_profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile." 
ON public.employee_profiles FOR UPDATE USING (auth.uid() = id);

-- Employer Profiles Policies
CREATE POLICY "Public company profiles are viewable by everyone." 
ON public.employer_profiles FOR SELECT USING (true);

CREATE POLICY "Employers can insert their own profile." 
ON public.employer_profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Employers can update own profile." 
ON public.employer_profiles FOR UPDATE USING (auth.uid() = id);

-- Create Storage Bucket for Resumes (if not exists)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO NOTHING;

-- Create Storage Bucket for Company Logos (if not exists)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('logos', 'logos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for Resumes
CREATE POLICY "Users can upload their own resume" 
ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own resume"
ON storage.objects FOR UPDATE USING (
  bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own resume" 
ON storage.objects FOR SELECT USING (
  bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow employers to view resumes 
CREATE POLICY "Employers can view resumes" 
ON storage.objects FOR SELECT USING (
  bucket_id = 'resumes' AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'employer' 
  -- Assuming roles are in metadata, adjust based on how you implemented role checks
);

-- Storage Policies for Logos
CREATE POLICY "Public logos are viewable by everyone." 
ON storage.objects FOR SELECT USING (bucket_id = 'logos');

CREATE POLICY "Employers can upload their own logo" 
ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'logos' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Employers can update their own logo"
ON storage.objects FOR UPDATE USING (
  bucket_id = 'logos' AND auth.uid()::text = (storage.foldername(name))[1]
);
