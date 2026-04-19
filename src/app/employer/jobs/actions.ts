'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createOrUpdateJob(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const jobId = formData.get('job_id') as string | null
  const submitType = formData.get('submit_type') as string

  const jobData = {
    employer_id: user.id,
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    requirements: formData.get('requirements') as string,
    location: formData.get('location') as string || null,
    is_remote: formData.get('is_remote') === 'on',
    job_type: formData.get('job_type') as string,
    salary_min: formData.get('salary_min') ? parseInt(formData.get('salary_min') as string) : null,
    salary_max: formData.get('salary_max') ? parseInt(formData.get('salary_max') as string) : null,
    status: submitType === 'publish' ? 'pending_approval' : 'draft',
    updated_at: new Date().toISOString(),
  }

  let error
  if (jobId) {
    const result = await supabase.from('job_postings').update(jobData).eq('id', jobId).eq('employer_id', user.id)
    error = result.error
  } else {
    const result = await supabase.from('job_postings').insert(jobData)
    error = result.error
  }

  if (error) return { error: error.message }

  revalidatePath('/employer/jobs')
  redirect('/employer/jobs')
}

export async function deleteJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('job_postings').delete().eq('id', jobId).eq('employer_id', user.id)
  revalidatePath('/employer/jobs')
}

export async function publishJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase
    .from('job_postings')
    .update({ status: 'pending_approval', updated_at: new Date().toISOString() })
    .eq('id', jobId)
    .eq('employer_id', user.id)

  revalidatePath('/employer/jobs')
}

export async function updateApplicationStatus(applicationId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('applications')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', applicationId)

  if (error) return { error: error.message }

  revalidatePath('/employer/pipeline')
  return { success: true }
}
