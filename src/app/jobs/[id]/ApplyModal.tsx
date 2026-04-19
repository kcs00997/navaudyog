'use client'

import { useState, useTransition } from 'react'
import { applyToJob } from '../actions'
import { Loader2, X, Send } from 'lucide-react'

export function ApplyModal({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<{ error?: string; success?: boolean } | null>(null)

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await applyToJob(formData)
      setResult(res)
      if (res?.success) {
        setTimeout(() => setOpen(false), 1500)
      }
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-colors shadow-sm"
      >
        <Send size={14} /> Apply Now
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Apply for Position</h2>
                <p className="text-sm text-slate-500 mt-0.5">{jobTitle}</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <form action={handleSubmit} className="p-6 space-y-5">
              <input type="hidden" name="job_id" value={jobId} />

              <div>
                <label htmlFor="cover_letter" className="block text-sm font-medium text-slate-900 mb-1.5">
                  Cover Letter <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  id="cover_letter"
                  name="cover_letter"
                  rows={6}
                  placeholder="Tell the employer why you're a great fit for this role..."
                  className="block w-full rounded-lg border border-slate-300 py-2.5 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1.5 text-xs text-slate-500">Your profile resume will be automatically attached to this application.</p>
              </div>

              {result?.error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{result.error}</div>
              )}
              {result?.success && (
                <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700 font-medium">
                  ✓ Application submitted successfully!
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-70"
                >
                  {isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
