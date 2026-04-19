'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Loader2, UploadCloud, ImageIcon } from 'lucide-react'
import { updateEmployerProfile } from './actions'

type EmployerProfileFormProps = {
  user: any
  initialProfile: any
}

export function EmployerProfileForm({ user, initialProfile }: EmployerProfileFormProps) {
  const router = useRouter()
  const supabase = createClient()
  
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoUrl, setLogoUrl] = useState<string | null>(initialProfile?.logo_url || null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0])
    }
  }

  const uploadLogo = async () => {
    if (!logoFile) return logoUrl

    setIsUploading(true)
    const fileExt = logoFile.name.split('.').pop()
    const filePath = `${user.id}/${Math.random()}.${fileExt}`

    try {
      const { error: uploadError, data } = await supabase.storage
        .from('logos')
        .upload(filePath, logoFile, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath)

      setLogoUrl(publicUrl)
      return publicUrl
    } catch (err: any) {
      setError(err.message || 'Error uploading logo')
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
    
    // Upload logo if a new file was selected
    let finalLogoUrl = logoUrl
    if (logoFile) {
      const uploadedUrl = await uploadLogo()
      if (uploadedUrl) {
        finalLogoUrl = uploadedUrl
        formData.set('logo_url', uploadedUrl)
      } else {
        setIsPending(false)
        return // upload failed, error already set
      }
    } else if (finalLogoUrl) {
       formData.set('logo_url', finalLogoUrl)
    }

    const result = await updateEmployerProfile(formData)
    
    if (result?.error) {
      setError(result.error)
    } else {
      setSuccess('Company profile updated successfully!')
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
        <div className="sm:col-span-4">
          <label htmlFor="company_name" className="block text-sm font-medium leading-6 text-slate-900">
            Company Name
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="company_name"
              id="company_name"
              required
              defaultValue={initialProfile?.company_name || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="website" className="block text-sm font-medium leading-6 text-slate-900">
            Website URL
          </label>
          <div className="mt-2 flex rounded-md shadow-sm ring-1 ring-inset ring-slate-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-600 sm:max-w-md">
            <span className="flex select-none items-center pl-3 text-slate-500 sm:text-sm">https://</span>
            <input
              type="text"
              name="website"
              id="website"
              placeholder="www.example.com"
              defaultValue={initialProfile?.website?.replace(/^https?:\/\//, '') || ''}
              className="block flex-1 border-0 bg-transparent py-1.5 pl-1 text-slate-900 placeholder:text-slate-400 focus:ring-0 sm:text-sm sm:leading-6"
            />
          </div>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="industry" className="block text-sm font-medium leading-6 text-slate-900">
            Industry
          </label>
          <div className="mt-2">
            <input
              type="text"
              name="industry"
              id="industry"
              placeholder="e.g. Technology, Healthcare, Finance"
              defaultValue={initialProfile?.industry || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
        </div>

        <div className="col-span-full">
          <label htmlFor="description" className="block text-sm font-medium leading-6 text-slate-900">
            Company Description
          </label>
          <div className="mt-2">
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={initialProfile?.description || ''}
              className="block w-full rounded-md border-0 py-1.5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6 px-3"
            />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-500">Describe your company's mission, culture, and what you do.</p>
        </div>

        <div className="col-span-full">
          <label className="block text-sm font-medium leading-6 text-slate-900">Company Logo</label>
          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-slate-900/25 px-6 py-10">
            <div className="text-center">
              {logoUrl || logoFile ? (
                <div className="mb-4 flex justify-center">
                  <div className="relative h-24 w-24 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoFile ? URL.createObjectURL(logoFile) : logoUrl!}
                      alt="Company Logo Preview"
                      className="object-contain h-full w-full"
                    />
                  </div>
                </div>
              ) : (
                <UploadCloud className="mx-auto h-12 w-12 text-slate-300" aria-hidden="true" />
              )}
              
              <div className="mt-4 flex text-sm leading-6 text-slate-600 justify-center">
                <label
                  htmlFor="logo-upload"
                  className="relative cursor-pointer rounded-md bg-white font-semibold text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 hover:text-blue-500"
                >
                  <span>Upload a file</span>
                  <input id="logo-upload" name="logo-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs leading-5 text-slate-600">PNG, JPG, GIF up to 2MB</p>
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
