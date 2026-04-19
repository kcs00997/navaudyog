import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { EmployerProfileForm } from './EmployerProfileForm'

export default async function EmployerProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch existing profile if it exists
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-slate-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Company Profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Update your company information and logo to attract the best talent.
          </p>
        </div>
      </div>
      
      <div className="bg-white shadow-sm ring-1 ring-slate-900/5 sm:rounded-xl md:col-span-2">
        <EmployerProfileForm user={user} initialProfile={profile} />
      </div>
    </div>
  )
}
