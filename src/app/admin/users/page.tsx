import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { User, Shield, Briefcase } from 'lucide-react'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') redirect('/')

  // Fetch all employee profiles (joined with auth user data via edge function is ideal;
  // here we read employee_profiles and employer_profiles as a proxy for users)
  const [{ data: employees }, { data: employers }] = await Promise.all([
    supabase.from('employee_profiles').select('id, first_name, last_name, headline, created_at').order('created_at', { ascending: false }),
    supabase.from('employer_profiles').select('id, company_name, industry, created_at').order('created_at', { ascending: false }),
  ])

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
          <p className="mt-1 text-slate-500 text-sm">{(employees?.length ?? 0) + (employers?.length ?? 0)} registered users</p>
        </div>
        <Link href="/admin" className="text-sm text-slate-500 hover:text-slate-700">← Back to Dashboard</Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Employees */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <User size={18} className="text-blue-500" /> Employees ({employees?.length ?? 0})
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {!employees || employees.length === 0 ? (
              <p className="text-center text-slate-400 py-10 text-sm">No employees registered yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Headline</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{emp.first_name} {emp.last_name}</td>
                      <td className="px-4 py-3 text-slate-500 truncate max-w-[150px]">{emp.headline || '—'}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(emp.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Employers */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Briefcase size={18} className="text-purple-500" /> Employers ({employers?.length ?? 0})
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {!employers || employers.length === 0 ? (
              <p className="text-center text-slate-400 py-10 text-sm">No employers registered yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Company</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Industry</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employers.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{emp.company_name}</td>
                      <td className="px-4 py-3 text-slate-500">{emp.industry || '—'}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{new Date(emp.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
