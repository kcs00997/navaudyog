import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { PlusCircle, Edit, Trash2, Eye, CheckCircle, Clock, XCircle, FileText } from 'lucide-react'
import { deleteJob, publishJob } from './actions'

const statusConfig: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  draft: { label: 'Draft', className: 'bg-slate-100 text-slate-700', icon: <FileText size={12} /> },
  pending_approval: { label: 'Pending', className: 'bg-amber-100 text-amber-700', icon: <Clock size={12} /> },
  active: { label: 'Active', className: 'bg-green-100 text-green-700', icon: <CheckCircle size={12} /> },
  closed: { label: 'Closed', className: 'bg-red-100 text-red-700', icon: <XCircle size={12} /> },
}

export default async function EmployerJobsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: jobs } = await supabase
    .from('job_postings')
    .select('*')
    .eq('employer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Job Postings</h1>
          <p className="mt-1 text-slate-500 text-sm">Manage and track all your job listings</p>
        </div>
        <Link
          href="/employer/jobs/new"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
        >
          <PlusCircle size={16} /> Post a Job
        </Link>
      </div>

      {!jobs || jobs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <FileText className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">No job postings yet</h3>
          <p className="mt-2 text-sm text-slate-500">Get started by creating your first job posting.</p>
          <Link href="/employer/jobs/new" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors">
            <PlusCircle size={16} /> Post a Job
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Job Title</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Location</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Posted</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => {
                const status = statusConfig[job.status] || statusConfig.draft
                return (
                  <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{job.title}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{job.is_remote ? 'Remote' : (job.location || '—')}</td>
                    <td className="px-6 py-4 text-slate-600 capitalize">{job.job_type?.replace('-', ' ') || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
                        {status.icon}{status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/jobs/${job.id}`} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="View">
                          <Eye size={16} />
                        </Link>
                        <Link href={`/employer/jobs/${job.id}/edit`} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors" title="Edit">
                          <Edit size={16} />
                        </Link>
                        {job.status === 'draft' && (
                          <form action={publishJob.bind(null, job.id)}>
                            <button type="submit" className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors" title="Publish">
                              <CheckCircle size={16} />
                            </button>
                          </form>
                        )}
                        <form action={deleteJob.bind(null, job.id)}>
                          <button type="submit" className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
