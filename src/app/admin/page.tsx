export default function AdminDashboard() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-4 text-slate-600">
        Platform moderation and analytics overview.
      </p>
      
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-semibold text-lg text-slate-900">Users</h3>
          <p className="text-slate-600 mt-2 text-sm">Manage user accounts and roles.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-semibold text-lg text-slate-900">Moderation Queue</h3>
          <p className="text-slate-600 mt-2 text-sm">Review pending job postings.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-semibold text-lg text-slate-900">Analytics</h3>
          <p className="text-slate-600 mt-2 text-sm">View platform statistics and activity.</p>
        </div>
      </div>
    </div>
  )
}
