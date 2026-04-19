import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Users, Briefcase, ClipboardList, TrendingUp, CheckCircle, Clock, XCircle } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'admin') redirect('/')

  // Fetch stats in parallel
  const [
    { count: totalUsers },
    { count: totalJobs },
    { count: activeJobs },
    { count: pendingJobs },
    { count: totalApplications },
  ] = await Promise.all([
    supabase.from('employee_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('job_postings').select('*', { count: 'exact', head: true }).eq('status', 'pending_approval'),
    supabase.from('applications').select('*', { count: 'exact', head: true }),
  ])

  const stats = [
    { label: 'Total Employees', value: totalUsers ?? 0, icon: <Users size={20} />, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Jobs', value: totalJobs ?? 0, icon: <Briefcase size={20} />, color: 'text-slate-600 bg-slate-50' },
    { label: 'Active Jobs', value: activeJobs ?? 0, icon: <CheckCircle size={20} />, color: 'text-green-600 bg-green-50' },
    { label: 'Pending Review', value: pendingJobs ?? 0, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
    { label: 'Applications', value: totalApplications ?? 0, icon: <ClipboardList size={20} />, color: 'text-purple-600 bg-purple-50' },
  ]

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-slate-500 text-sm">Platform moderation and analytics overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className={`inline-flex items-center justify-center h-10 w-10 rounded-lg ${s.color} mb-3`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-slate-900">{s.value.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Nav */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/users" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <Users size={18} />
            </div>
            <h3 className="font-semibold text-slate-900">User Management</h3>
          </div>
          <p className="text-sm text-slate-500">View, ban, and manage user roles across the platform.</p>
        </Link>

        <Link href="/admin/moderation" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-amber-300 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock size={18} />
            </div>
            <h3 className="font-semibold text-slate-900">Moderation Queue</h3>
            {(pendingJobs ?? 0) > 0 && (
              <span className="ml-auto bg-amber-500 text-white text-xs font-bold rounded-full px-2 py-0.5">{pendingJobs}</span>
            )}
          </div>
          <p className="text-sm text-slate-500">Review and approve pending job postings before they go live.</p>
        </Link>

        <Link href="/admin/analytics" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-purple-300 transition-all">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
              <TrendingUp size={18} />
            </div>
            <h3 className="font-semibold text-slate-900">Analytics</h3>
          </div>
          <p className="text-sm text-slate-500">Explore platform growth metrics and activity trends.</p>
        </Link>
      </div>
    </div>
  )
}
