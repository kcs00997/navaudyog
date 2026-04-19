import Link from 'next/link'

export default function EmployerDashboard() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Employer Dashboard</h1>
      <p className="mt-4 text-slate-600">
        Welcome to your company dashboard. Manage your job postings and track candidates here.
      </p>
      
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Link href="/employer/profile" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Company Profile</h3>
          <p className="text-slate-600 mt-2 text-sm">Update your company details and logo.</p>
        </Link>
        <Link href="/employer/jobs" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Job Postings</h3>
          <p className="text-slate-600 mt-2 text-sm">Create and manage your open roles.</p>
        </Link>
        <Link href="/employer/pipeline" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Candidate Pipeline</h3>
          <p className="text-slate-600 mt-2 text-sm">Review applications via the Kanban board.</p>
        </Link>
      </div>
    </div>
  )
}
