'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function applyToJob(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const jobId = formData.get('job_id') as string
  const coverLetter = formData.get('cover_letter') as string

  // Get applicant's current resume URL
  const { data: profile } = await supabase
    .from('employee_profiles')
    .select('resume_url')
    .eq('id', user.id)
    .single()

  const { error } = await supabase.from('applications').insert({
    job_id: jobId,
    applicant_id: user.id,
    cover_letter: coverLetter || null,
    resume_url_snapshot: profile?.resume_url || null,
    status: 'applied',
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'You have already applied to this job.' }
    }
    return { error: error.message }
  }

  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/employee/applications')
  return { success: true }
}
