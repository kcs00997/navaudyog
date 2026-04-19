import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { KanbanBoard } from './KanbanBoard'

export default async function EmployerPipelinePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: applications } = await supabase
    .from('applications')
    .select(`
      *,
      job_postings ( title, id ),
      employee_profiles:applicant_id ( first_name, last_name, headline, resume_url )
    `)
    .in('job_postings.employer_id', [user.id])
    .order('created_at', { ascending: false })

  // Filter out applications where job doesn't belong to this employer
  const myApplications = (applications || []).filter(a => a.job_postings !== null)

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Candidate Pipeline</h1>
        <p className="mt-1 text-slate-500 text-sm">Drag candidates through your hiring stages</p>
      </div>
      <KanbanBoard applications={myApplications} />
    </div>
  )
}
