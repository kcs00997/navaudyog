import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Briefcase, Clock, CheckCircle, XCircle, Search, FileText } from 'lucide-react'

const statusConfig: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  applied: { label: 'Applied', className: 'bg-blue-100 text-blue-700', icon: <FileText size={12} /> },
  reviewing: { label: 'Reviewing', className: 'bg-amber-100 text-amber-700', icon: <Clock size={12} /> },
  interviewing: { label: 'Interviewing', className: 'bg-purple-100 text-purple-700', icon: <Search size={12} /> },
  offered: { label: 'Offered', className: 'bg-teal-100 text-teal-700', icon: <CheckCircle size={12} /> },
  hired: { label: 'Hired 🎉', className: 'bg-green-100 text-green-700', icon: <CheckCircle size={12} /> },
  rejected: { label: 'Not Selected', className: 'bg-red-100 text-red-700', icon: <XCircle size={12} /> },
}

export default async function EmployeeApplicationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: applications } = await supabase
    .from('applications')
    .select(`
      *,
      job_postings (
        id, title, location, is_remote, job_type,
        employer_profiles:employer_id ( company_name, logo_url )
      )
    `)
    .eq('applicant_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
        <p className="mt-1 text-slate-500 text-sm">Track the status of all your job applications</p>
      </div>

      {!applications || applications.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <Briefcase className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">No applications yet</h3>
          <p className="mt-2 text-sm text-slate-500">Start exploring jobs and apply to your dream roles.</p>
          <Link href="/jobs" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = Array.isArray(app.job_postings) ? app.job_postings[0] : app.job_postings
            const employer = job ? (Array.isArray(job.employer_profiles) ? job.employer_profiles[0] : job.employer_profiles) : null
            const status = statusConfig[app.status] || statusConfig.applied

            return (
              <div key={app.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden border border-slate-200">
                    {employer?.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={employer.logo_url} alt={employer.company_name} className="h-full w-full object-contain" />
                    ) : (
                      <Briefcase size={20} className="text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/jobs/${job?.id}`} className="font-semibold text-slate-900 hover:text-blue-600 transition-colors">
                      {job?.title || 'Job Posting'}
                    </Link>
                    <p className="text-sm text-slate-500">{employer?.company_name}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Applied {new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium flex-shrink-0 ${status.className}`}>
                    {status.icon}{status.label}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex gap-1">
                    {['applied', 'reviewing', 'interviewing', 'offered', 'hired'].map((s, i) => {
                      const stages = ['applied', 'reviewing', 'interviewing', 'offered', 'hired']
                      const currentIdx = stages.indexOf(app.status)
                      const isRejected = app.status === 'rejected'
                      const isFilled = !isRejected && currentIdx >= i
                      return (
                        <div
                          key={s}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${isRejected ? 'bg-red-200' : isFilled ? 'bg-blue-500' : 'bg-slate-200'}`}
                        />
                      )
                    })}
                  </div>
                  <div className="flex justify-between mt-1">
                    {['Applied', 'Reviewing', 'Interview', 'Offer', 'Hired'].map((s) => (
                      <span key={s} className="text-[10px] text-slate-400">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
