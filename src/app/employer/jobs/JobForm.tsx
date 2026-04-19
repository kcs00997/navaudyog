'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { createOrUpdateJob } from './actions'

type JobFormProps = {
  job?: {
    id: string
    title: string
    description: string
    requirements: string
    location: string
    is_remote: boolean
    job_type: string
    salary_min: number | null
    salary_max: number | null
  }
}

export function JobForm({ job }: JobFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={async (formData) => {
        startTransition(async () => {
          await createOrUpdateJob(formData)
        })
      }}
      className="px-4 py-6 sm:p-8 space-y-8"
    >
      {job && <input type="hidden" name="job_id" value={job.id} />}

      <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">
        {/* Title */}
        <div className="col-span-full">
          <label htmlFor="title" className="block text-sm font-medium text-slate-900">Job Title <span className="text-red-500">*</span></label>
          <input
            type="text" name="title" id="title" required
            defaultValue={job?.title || ''}
            placeholder="e.g. Senior Software Engineer"
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>

        {/* Description */}
        <div className="col-span-full">
          <label htmlFor="description" className="block text-sm font-medium text-slate-900">Job Description <span className="text-red-500">*</span></label>
          <textarea
            name="description" id="description" rows={6} required
            defaultValue={job?.description || ''}
            placeholder="Describe the role, responsibilities, and what you're looking for..."
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>

        {/* Requirements */}
        <div className="col-span-full">
          <label htmlFor="requirements" className="block text-sm font-medium text-slate-900">Requirements</label>
          <textarea
            name="requirements" id="requirements" rows={4}
            defaultValue={job?.requirements || ''}
            placeholder="List must-have skills, qualifications, experience..."
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>

        {/* Job Type */}
        <div className="sm:col-span-3">
          <label htmlFor="job_type" className="block text-sm font-medium text-slate-900">Job Type</label>
          <select
            name="job_type" id="job_type"
            defaultValue={job?.job_type || 'full-time'}
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          >
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>

        {/* Location */}
        <div className="sm:col-span-3">
          <label htmlFor="location" className="block text-sm font-medium text-slate-900">Location</label>
          <input
            type="text" name="location" id="location"
            defaultValue={job?.location || ''}
            placeholder="e.g. Mumbai, Delhi, Bangalore"
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>

        {/* Remote */}
        <div className="col-span-full flex items-center gap-3">
          <input
            type="checkbox" name="is_remote" id="is_remote"
            defaultChecked={job?.is_remote || false}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <label htmlFor="is_remote" className="text-sm font-medium text-slate-900">This is a remote position</label>
        </div>

        {/* Salary */}
        <div className="sm:col-span-3">
          <label htmlFor="salary_min" className="block text-sm font-medium text-slate-900">Min Salary (₹/year)</label>
          <input
            type="number" name="salary_min" id="salary_min"
            defaultValue={job?.salary_min || ''}
            placeholder="e.g. 500000"
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="salary_max" className="block text-sm font-medium text-slate-900">Max Salary (₹/year)</label>
          <input
            type="number" name="salary_max" id="salary_max"
            defaultValue={job?.salary_max || ''}
            placeholder="e.g. 1200000"
            className="mt-2 block w-full rounded-md border-0 py-2 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-x-4 border-t border-slate-900/10 pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm font-semibold text-slate-900 hover:text-slate-600"
        >
          Cancel
        </button>
        <button
          type="submit"
          name="submit_type"
          value="draft"
          disabled={isPending}
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-200 disabled:opacity-70 flex items-center gap-2"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Save as Draft
        </button>
        <button
          type="submit"
          name="submit_type"
          value="publish"
          disabled={isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-70 flex items-center gap-2"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Submit for Review
        </button>
      </div>
    </form>
  )
}
