-- ============================================================
-- Phase 3-5: Job Postings, Applications, and Admin features
-- ============================================================

-- Create Job Postings Table
CREATE TABLE IF NOT EXISTS public.job_postings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  location TEXT,
  is_remote BOOLEAN DEFAULT false,
  job_type TEXT CHECK (job_type IN ('full-time', 'part-time', 'contract', 'internship')) DEFAULT 'full-time',
  salary_min INTEGER,
  salary_max INTEGER,
  salary_currency TEXT DEFAULT 'INR',
  status TEXT CHECK (status IN ('draft', 'pending_approval', 'active', 'closed')) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Applications Table
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES public.job_postings(id) ON DELETE CASCADE NOT NULL,
  applicant_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  cover_letter TEXT,
  resume_url_snapshot TEXT,
  status TEXT CHECK (status IN ('applied', 'reviewing', 'interviewing', 'offered', 'hired', 'rejected')) DEFAULT 'applied',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (job_id, applicant_id)
);

-- Enable RLS
ALTER TABLE public.job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- ---- Job Postings Policies ----
-- Anyone can view active jobs
CREATE POLICY "Active jobs are viewable by everyone."
  ON public.job_postings FOR SELECT
  USING (status = 'active');

-- Employers can see all their own jobs (any status)
CREATE POLICY "Employers can view their own jobs."
  ON public.job_postings FOR SELECT
  USING (auth.uid() = employer_id);

-- Employers can insert jobs
CREATE POLICY "Employers can insert their own jobs."
  ON public.job_postings FOR INSERT
  WITH CHECK (auth.uid() = employer_id);

-- Employers can update their own jobs
CREATE POLICY "Employers can update their own jobs."
  ON public.job_postings FOR UPDATE
  USING (auth.uid() = employer_id);

-- Employers can delete their own jobs
CREATE POLICY "Employers can delete their own jobs."
  ON public.job_postings FOR DELETE
  USING (auth.uid() = employer_id);

-- ---- Applications Policies ----
-- Employees can view their own applications
CREATE POLICY "Employees can view their own applications."
  ON public.applications FOR SELECT
  USING (auth.uid() = applicant_id);

-- Employers can view applications to their jobs
CREATE POLICY "Employers can view applications to their jobs."
  ON public.applications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.job_postings
      WHERE id = applications.job_id AND employer_id = auth.uid()
    )
  );

-- Employees can apply to jobs
CREATE POLICY "Employees can submit applications."
  ON public.applications FOR INSERT
  WITH CHECK (auth.uid() = applicant_id);

-- Employers can update application status
CREATE POLICY "Employers can update application status."
  ON public.applications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.job_postings
      WHERE id = applications.job_id AND employer_id = auth.uid()
    )
  );

-- ---- Indices for performance ----
CREATE INDEX IF NOT EXISTS idx_job_postings_employer_id ON public.job_postings(employer_id);
CREATE INDEX IF NOT EXISTS idx_job_postings_status ON public.job_postings(status);
CREATE INDEX IF NOT EXISTS idx_job_postings_created_at ON public.job_postings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_applicant_id ON public.applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);

-- ---- Updated_at triggers ----
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER handle_job_postings_updated_at
  BEFORE UPDATE ON public.job_postings
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER handle_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
