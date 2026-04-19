import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { approveJob, rejectJob } from '../actions'
import { Briefcase, CheckCircle, XCircle, MapPin, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function ModerationPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') redirect('/')

  const { data: pendingJobs } = await supabase
    .from('job_postings')
    .select(`*, employer_profiles:employer_id ( company_name, logo_url )`)
    .eq('status', 'pending_approval')
    .order('created_at', { ascending: true })

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Moderation Queue</h1>
          <p className="mt-1 text-slate-500 text-sm">{pendingJobs?.length ?? 0} job(s) awaiting review</p>
        </div>
        <Link href="/admin" className="text-sm text-slate-500 hover:text-slate-700">← Back to Dashboard</Link>
      </div>

      {!pendingJobs || pendingJobs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <CheckCircle className="mx-auto h-12 w-12 text-green-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">All clear!</h3>
          <p className="mt-2 text-sm text-slate-500">No job postings are pending review at this time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingJobs.map((job) => {
            const employer = Array.isArray(job.employer_profiles) ? job.employer_profiles[0] : job.employer_profiles
            return (
              <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 border border-slate-200">
                    {employer?.logo_url
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={employer.logo_url} alt="" className="h-full w-full object-contain rounded-lg" />
                      : <Briefcase size={20} className="text-slate-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-slate-900">{job.title}</h2>
                    <p className="text-sm text-slate-500">{employer?.company_name}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><MapPin size={11} />{job.is_remote ? 'Remote' : job.location || '—'}</span>
                      <span className="inline-flex items-center gap-1 capitalize"><Clock size={11} />{job.job_type?.replace('-', ' ')}</span>
                      <span>Submitted {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div className="mt-3 p-3 bg-slate-50 rounded-lg text-sm text-slate-600 line-clamp-3">
                      {job.description}
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex flex-col gap-2">
                    <form action={approveJob.bind(null, job.id)}>
                      <button type="submit" className="w-full flex items-center gap-2 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-500 transition-colors">
                        <CheckCircle size={14} /> Approve
                      </button>
                    </form>
                    <form action={rejectJob.bind(null, job.id)}>
                      <button type="submit" className="w-full flex items-center gap-2 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-500 transition-colors">
                        <XCircle size={14} /> Reject
                      </button>
                    </form>
                    <Link href={`/jobs/${job.id}`} className="text-center text-xs text-blue-600 hover:underline">Preview</Link>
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
