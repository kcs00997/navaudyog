import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { JobForm } from '../../JobForm'

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: job } = await supabase
    .from('job_postings')
    .select('*')
    .eq('id', id)
    .eq('employer_id', user.id)
    .single()

  if (!job) notFound()

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Edit Job Posting</h1>
        <p className="mt-1 text-sm text-slate-500">Update the details of your job listing.</p>
      </div>
      <div className="bg-white shadow-sm ring-1 ring-slate-900/5 rounded-xl">
        <JobForm job={job} />
      </div>
    </div>
  )
}
