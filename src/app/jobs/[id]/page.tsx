import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { MapPin, Wifi, Clock, Briefcase, IndianRupee } from 'lucide-react'
import { ApplyModal } from './ApplyModal'
import Link from 'next/link'

function formatSalary(min: number | null, max: number | null): string | null {
  if (!min && !max) return null
  const fmt = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`
  if (min && max) return `${fmt(min)} – ${fmt(max)} / year`
  if (min) return `From ${fmt(min)} / year`
  return `Up to ${fmt(max!)} / year`
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: job } = await supabase
    .from('job_postings')
    .select(`*, employer_profiles:employer_id ( company_name, logo_url, website, industry, description )`)
    .eq('id', id)
    .single()

  if (!job) notFound()

  const employer = Array.isArray(job.employer_profiles) ? job.employer_profiles[0] : job.employer_profiles
  const salary = formatSalary(job.salary_min, job.salary_max)

  // Check if user has already applied
  let hasApplied = false
  if (user) {
    const { data: existingApp } = await supabase
      .from('applications')
      .select('id')
      .eq('job_id', id)
      .eq('applicant_id', user.id)
      .single()
    hasApplied = !!existingApp
  }

  const isOwner = user?.id === job.employer_id
  const isEmployee = user && !isOwner
  const role = user?.user_metadata?.role

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="p-6 sm:p-8 border-b border-slate-100">
            <div className="flex items-start gap-5">
              <div className="h-16 w-16 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden border border-slate-200">
                {employer?.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={employer.logo_url} alt={employer.company_name} className="h-full w-full object-contain" />
                ) : (
                  <Briefcase size={24} className="text-slate-400" />
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
                <p className="text-slate-600 mt-1 font-medium">{employer?.company_name}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                    <MapPin size={11} />{job.is_remote ? 'Remote' : (job.location || 'Location TBD')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full capitalize">
                    <Clock size={11} />{job.job_type?.replace('-', ' ')}
                  </span>
                  {job.is_remote && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                      <Wifi size={11} />Remote
                    </span>
                  )}
                  {salary && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                      <IndianRupee size={11} />{salary}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-shrink-0">
                {isOwner ? (
                  <Link
                    href={`/employer/jobs/${job.id}/edit`}
                    className="inline-block rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-200 transition-colors"
                  >
                    Edit Posting
                  </Link>
                ) : isEmployee && role === 'employee' ? (
                  hasApplied ? (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-2 text-sm font-semibold text-green-700">
                      ✓ Applied
                    </span>
                  ) : (
                    <ApplyModal jobId={job.id} jobTitle={job.title} />
                  )
                ) : !user ? (
                  <Link
                    href="/login"
                    className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
                  >
                    Login to Apply
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-3">Job Description</h2>
                <div className="prose prose-slate prose-sm max-w-none text-slate-600 whitespace-pre-wrap">{job.description}</div>
              </div>
              {job.requirements && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">Requirements</h2>
                  <div className="prose prose-slate prose-sm max-w-none text-slate-600 whitespace-pre-wrap">{job.requirements}</div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4">About {employer?.company_name}</h3>
                {employer?.industry && (
                  <p className="text-sm text-slate-600 mb-2"><span className="font-medium">Industry:</span> {employer.industry}</p>
                )}
                {employer?.website && (
                  <a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline block mb-2">
                    {employer.website}
                  </a>
                )}
                {employer?.description && (
                  <p className="text-sm text-slate-600 mt-3 line-clamp-4">{employer.description}</p>
                )}
              </div>
              <div className="text-xs text-slate-400 text-center">
                Posted {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
