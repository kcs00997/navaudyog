'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('job_postings')
    .update({ status: 'active', updated_at: new Date().toISOString() })
    .eq('id', jobId)

  if (error) return { error: error.message }
  revalidatePath('/admin')
  revalidatePath('/admin/moderation')
  return { success: true }
}

export async function rejectJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('job_postings')
    .update({ status: 'closed', updated_at: new Date().toISOString() })
    .eq('id', jobId)

  if (error) return { error: error.message }
  revalidatePath('/admin')
  revalidatePath('/admin/moderation')
  return { success: true }
}

export async function updateUserRole(userId: string, role: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') return { error: 'Unauthorized' }

  const { error } = await supabase.auth.admin.updateUserById(userId, {
    user_metadata: { role },
  })

  if (error) return { error: error.message }
  revalidatePath('/admin/users')
  return { success: true }
}
