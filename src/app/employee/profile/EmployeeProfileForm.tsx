'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Loader2, UploadCloud, FileText } from 'lucide-react'
import { updateEmployeeProfile } from './actions'

type EmployeeProfileFormProps = {
  user: any
  initialProfile: any
}

export function EmployeeProfileForm({ user, initialProfile }: EmployeeProfileFormProps) {
  const router = useRouter()
  const supabase = createClient()
  
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeUrl, setResumeUrl] = useState<string | null>(initialProfile?.resume_url || null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0])
    }
  }

  const uploadResume = async () => {
    if (!resumeFile) return resumeUrl

    setIsUploading(true)
    const fileExt = resumeFile.name.split('.').pop()
    const filePath = `${user.id}/${Math.random()}.${fileExt}`

    try {
      const { error: uploadError, data } = await supabase.storage
        .from('resumes')
        .upload(filePath, resumeFile, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('resumes')
        .getPublicUrl(filePath)

      setResumeUrl(publicUrl)
      return publicUrl
    } catch (err: any) {
      setError(err.message || 'Error uploading resume')
      return null
    } finally {
      setIsUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsPending(true)
    setError(null)
    setSuccess(null)
    
    const formData = new FormData(e.currentTarget)
    
    // Upload resume if a new file was selected
    let finalResumeUrl = resumeUrl
    if (resumeFile) {
      const uploadedUrl = await uploadResume()
      if (uploadedUrl) {
        finalResumeUrl = uploadedUrl
        formData.set('resume_url', uploadedUrl)
      } else {
        setIsPending(false)
        return // upload failed, error already set
      }
    } else if (finalResumeUrl) {
       formData.set('resume_url', finalResumeUrl)
    }

    const result = await updateEmployeeProfile(formData)
    
    if (result?.error) {
      setError(result.error)
    } else {
      setSuccess('Profile updated successfully!')
      router.refresh()
    }
    
    setIsPending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="px-4 py-6 sm:p-8 space-y-8">
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-700 font-medium">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
        <div className="sm:col-span-3">
          <label htmlFor="first_name" className="block text-sm font-medium leading-6 text-slate-900">
            First name
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="first_name"
              id="first_name"
              required
              defaultValue={initialProfile?.first_name || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="last_name" className="block text-sm font-medium leading-6 text-slate-900">
            Last name
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="last_name"
              id="last_name"
              required
              defaultValue={initialProfile?.last_name || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="col-span-full">
          <label htmlFor="headline" className="block text-sm font-medium leading-6 text-slate-900">
            Professional Headline
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="headline"
              id="headline"
              placeholder="e.g. Senior Software Engineer at Tech Corp"
              defaultValue={initialProfile?.headline || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="col-span-full">
          <label htmlFor="bio" className="block text-sm font-medium leading-6 text-slate-900">
            About You
          </label>
          <div className="mt-2">
            <textarea
              id="bio"
              name="bio"
              rows={4}
              defaultValue={initialProfile?.bio || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-500">Write a few sentences about your professional experience.</p>
        </div>

        <div className="col-span-full">
          <label htmlFor="skills" className="block text-sm font-medium leading-6 text-slate-900">
            Skills (comma separated)
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="skills"
              id="skills"
              placeholder="React, Node.js, Python"
              defaultValue={initialProfile?.skills ? initialProfile.skills.join(', ') : ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="col-span-full">
          <label className="block text-sm font-medium leading-6 text-slate-900">Resume Upload</label>
          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-slate-900/25 px-6 py-10">
            <div className="text-center">
              <UploadCloud className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
              <div className="mt-4 flex text-sm leading-6 text-slate-600 justify-center">
                <label
                  htmlFor="resume-upload"
                  className="relative cursor-pointer rounded-md bg-white font-semibold text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 hover:text-blue-500"
                >
                  <span>Upload a file</span>
                  <input id="resume-upload" name="resume-upload" type="file" className="sr-only" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs leading-5 text-slate-600">PDF, DOC up to 5MB</p>
              
              {resumeFile && (
                <div className="mt-4 flex items-center justify-center text-sm text-green-600 font-medium">
                  <FileText className="w-4 h-4 mr-2" />
                  {resumeFile.name}
                </div>
              )}
              
              {resumeUrl && !resumeFile && (
                <div className="mt-4">
                  <a href={resumeUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline inline-flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    View Current Resume
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-x-6 border-t border-slate-900/10 pt-6">
        <button type="button" className="text-sm font-semibold leading-6 text-slate-900" onClick={() => router.back()}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending || isUploading}
          className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-70 flex items-center"
        >
          {(isPending || isUploading) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Profile
        </button>
      </div>
    </form>
  )
}
