import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { TrendingUp, Users, Briefcase, ClipboardList, CheckCircle } from 'lucide-react'

export default async function AdminAnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') redirect('/')

  const [
    { count: employees },
    { count: employers },
    { count: totalJobs },
    { count: activeJobs },
    { count: draftJobs },
    { count: closedJobs },
    { count: totalApps },
    { count: hiredApps },
    { count: rejectedApps },
    { data: recentJobs },
  ] = await Promise.all([
    supabase.from('employee_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('employer_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }).eq('status', 'closed'),
    supabase.from('applications').select('*', { count: 'exact', head: true }),
    supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'hired'),
    supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
    supabase.from('job_postings').select('title, status, created_at, employer_profiles:employer_id(company_name)').order('created_at', { ascending: false }).limit(5),
  ])

  const conversionRate = totalApps && totalApps > 0 ? ((hiredApps ?? 0) / totalApps * 100).toFixed(1) : '0'

  const jobBreakdown = [
    { label: 'Active', count: activeJobs ?? 0, color: 'bg-green-500', pct: totalJobs ? (((activeJobs ?? 0) / totalJobs) * 100) : 0 },
    { label: 'Draft', count: draftJobs ?? 0, color: 'bg-slate-400', pct: totalJobs ? (((draftJobs ?? 0) / totalJobs) * 100) : 0 },
    { label: 'Closed', count: closedJobs ?? 0, color: 'bg-red-400', pct: totalJobs ? (((closedJobs ?? 0) / totalJobs) * 100) : 0 },
  ]

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Platform Analytics</h1>
          <p className="mt-1 text-slate-500 text-sm">Insights into platform growth and activity</p>
        </div>
        <Link href="/admin" className="text-sm text-slate-500 hover:text-slate-700">← Back to Dashboard</Link>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Employees', value: employees ?? 0, icon: <Users size={18} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Employers', value: employers ?? 0, icon: <Briefcase size={18} />, color: 'text-purple-600 bg-purple-50' },
          { label: 'Total Applications', value: totalApps ?? 0, icon: <ClipboardList size={18} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Hire Rate', value: `${conversionRate}%`, icon: <CheckCircle size={18} />, color: 'text-green-600 bg-green-50' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className={`inline-flex items-center justify-center h-9 w-9 rounded-lg ${s.color} mb-3`}>{s.icon}</div>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Job Breakdown */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <TrendingUp size={16} className="text-slate-400" /> Job Status Breakdown
          </h2>
          <div className="space-y-4">
            {jobBreakdown.map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold text-slate-900">{item.count}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-700`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-4">Total: {totalJobs ?? 0} job postings</p>
        </div>

        {/* Application Funnel */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-5">Application Outcomes</h2>
          <div className="space-y-3">
            {[
              { label: 'Total Applications', value: totalApps ?? 0, color: 'bg-blue-500' },
              { label: 'Hired', value: hiredApps ?? 0, color: 'bg-green-500' },
              { label: 'Rejected', value: rejectedApps ?? 0, color: 'bg-red-400' },
              { label: 'In Progress', value: Math.max(0, (totalApps ?? 0) - (hiredApps ?? 0) - (rejectedApps ?? 0)), color: 'bg-amber-400' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full ${item.color} flex-shrink-0`} />
                <span className="text-sm text-slate-600 flex-1">{item.label}</span>
                <span className="font-semibold text-slate-900 text-sm">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-green-50 rounded-lg text-center">
            <p className="text-xs text-green-700">Hire Conversion Rate</p>
            <p className="text-2xl font-bold text-green-700">{conversionRate}%</p>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:col-span-2">
          <h2 className="font-semibold text-slate-900 mb-4">Recently Posted Jobs</h2>
          {!recentJobs || recentJobs.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No jobs posted yet</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentJobs.map((job: any) => {
                const employer = Array.isArray(job.employer_profiles) ? job.employer_profiles[0] : job.employer_profiles
                const statusColors: Record<string, string> = {
                  active: 'bg-green-100 text-green-700',
                  draft: 'bg-slate-100 text-slate-600',
                  pending_approval: 'bg-amber-100 text-amber-700',
                  closed: 'bg-red-100 text-red-700',
                }
                return (
                  <div key={job.id} className="py-3 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 text-sm">{job.title}</p>
                      <p className="text-xs text-slate-500">{employer?.company_name}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[job.status] || 'bg-slate-100 text-slate-600'}`}>
                      {job.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(job.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
