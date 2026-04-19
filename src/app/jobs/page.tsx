import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Search, MapPin, Wifi, Briefcase, Clock } from 'lucide-react'

type SearchParams = {
  q?: string
  location?: string
  remote?: string
  type?: string
}

function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return ''
  const fmt = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : `₹${(n / 1000).toFixed(0)}K`
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${fmt(min)}`
  return `Up to ${fmt(max!)}`
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('job_postings')
    .select(`*, employer_profiles:employer_id ( company_name, logo_url, industry )`)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`)
  }
  if (params.location) {
    query = query.ilike('location', `%${params.location}%`)
  }
  if (params.remote === 'true') {
    query = query.eq('is_remote', true)
  }
  if (params.type) {
    query = query.eq('job_type', params.type)
  }

  const { data: jobs } = await query

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Find Your Next Role</h1>
        <p className="mt-1 text-slate-500 text-sm">Browse {jobs?.length || 0} open positions</p>
      </div>

      {/* Search & Filters */}
      <form method="GET" className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text" name="q"
              defaultValue={params.q || ''}
              placeholder="Job title, keywords..."
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text" name="location"
              defaultValue={params.location || ''}
              placeholder="City or state..."
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <select
              name="type"
              defaultValue={params.type || ''}
              className="flex-1 px-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-500 transition-colors"
            >
              Search
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" name="remote" value="true" defaultChecked={params.remote === 'true'} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
            Remote only
          </label>
          {(params.q || params.location || params.remote || params.type) && (
            <Link href="/jobs" className="ml-auto text-sm text-blue-600 hover:underline">Clear filters</Link>
          )}
        </div>
      </form>

      {/* Job Cards */}
      {!jobs || jobs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <Briefcase className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">No jobs found</h3>
          <p className="mt-2 text-sm text-slate-500">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const employer = Array.isArray(job.employer_profiles) ? job.employer_profiles[0] : job.employer_profiles
            const salary = formatSalary(job.salary_min, job.salary_max)
            return (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="block bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:border-blue-300 transition-all"
              >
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
                    <h2 className="font-semibold text-slate-900 text-lg leading-tight">{job.title}</h2>
                    <p className="text-sm text-slate-500 mt-0.5">{employer?.company_name || 'Company'}</p>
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
                          {salary}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="hidden sm:block text-right text-xs text-slate-400 flex-shrink-0">
                    {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
