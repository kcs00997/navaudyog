import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { JobForm } from '../JobForm'

export default async function NewJobPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Post a New Job</h1>
        <p className="mt-1 text-sm text-slate-500">Fill in the details to attract the best candidates.</p>
      </div>
      <div className="bg-white shadow-sm ring-1 ring-slate-900/5 rounded-xl">
        <JobForm />
      </div>
    </div>
  )
}
