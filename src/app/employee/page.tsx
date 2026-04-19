import Link from 'next/link'

export default function EmployeeDashboard() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Employee Dashboard</h1>
      <p className="mt-4 text-slate-600">
        Welcome to your dashboard. This space will allow you to manage your profile, view saved jobs, and track your applications.
      </p>
      
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <Link href="/employee/profile" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Profile</h3>
          <p className="text-slate-600 mt-2 text-sm">Update your resume and skills to stand out.</p>
        </Link>
        <Link href="/employee/applications" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Applications</h3>
          <p className="text-slate-600 mt-2 text-sm">Track your ongoing job applications.</p>
        </Link>
        <Link href="/jobs" className="block bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-500 transition-all">
          <h3 className="font-semibold text-lg text-slate-900">Job Search</h3>
          <p className="text-slate-600 mt-2 text-sm">Find new opportunities tailored for you.</p>
        </Link>
      </div>
    </div>
  )
}
