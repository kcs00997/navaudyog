'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateEmployeeProfile(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const skillsString = formData.get('skills') as string
  const skillsArray = skillsString
    ? skillsString.split(',').map(s => s.trim()).filter(Boolean)
    : []

  const profileData = {
    id: user.id,
    first_name: formData.get('first_name') as string,
    last_name: formData.get('last_name') as string,
    headline: formData.get('headline') as string,
    bio: formData.get('bio') as string,
    skills: skillsArray,
    resume_url: formData.get('resume_url') as string | null,
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('employee_profiles')
    .upsert(profileData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/employee/profile')
  return { success: true }
}
