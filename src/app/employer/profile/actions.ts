'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateEmployerProfile(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Handle website URL formatting
  let websiteUrl = formData.get('website') as string
  if (websiteUrl && !websiteUrl.startsWith('http://') && !websiteUrl.startsWith('https://')) {
    websiteUrl = `https://${websiteUrl}`
  }

  const profileData = {
    id: user.id,
    company_name: formData.get('company_name') as string,
    website: websiteUrl || null,
    industry: formData.get('industry') as string,
    description: formData.get('description') as string,
    logo_url: formData.get('logo_url') as string | null,
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('employer_profiles')
    .upsert(profileData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/employer/profile')
  return { success: true }
}
