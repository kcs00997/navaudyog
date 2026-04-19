'use client'

import { useState, useTransition } from 'react'
import { updateApplicationStatus } from '../jobs/actions'
import { User, FileText, Briefcase, ChevronDown } from 'lucide-react'

type Application = {
  id: string
  status: string
  cover_letter: string | null
  created_at: string
  resume_url_snapshot: string | null
  job_postings: { title: string; id: string } | null
  employee_profiles: { first_name: string; last_name: string; headline: string | null; resume_url: string | null } | null
}

const COLUMNS = [
  { key: 'applied', label: 'Applied', color: 'bg-blue-50 border-blue-200', headerColor: 'bg-blue-500' },
  { key: 'reviewing', label: 'Reviewing', color: 'bg-amber-50 border-amber-200', headerColor: 'bg-amber-500' },
  { key: 'interviewing', label: 'Interviewing', color: 'bg-purple-50 border-purple-200', headerColor: 'bg-purple-500' },
  { key: 'offered', label: 'Offered', color: 'bg-teal-50 border-teal-200', headerColor: 'bg-teal-500' },
  { key: 'hired', label: 'Hired', color: 'bg-green-50 border-green-200', headerColor: 'bg-green-500' },
  { key: 'rejected', label: 'Rejected', color: 'bg-red-50 border-red-200', headerColor: 'bg-red-500' },
]

const NEXT_STATUSES: Record<string, string[]> = {
  applied: ['reviewing', 'rejected'],
  reviewing: ['interviewing', 'rejected'],
  interviewing: ['offered', 'rejected'],
  offered: ['hired', 'rejected'],
  hired: [],
  rejected: [],
}

function ApplicationCard({ app }: { app: Application }) {
  const [isPending, startTransition] = useTransition()
  const profile = app.employee_profiles
  const nextStatuses = NEXT_STATUSES[app.status] || []

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-slate-200 p-4 transition-all ${isPending ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
          <User size={16} className="text-slate-400" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm text-slate-900 truncate">
            {profile ? `${profile.first_name} ${profile.last_name}` : 'Unknown Applicant'}
          </p>
          {profile?.headline && (
            <p className="text-xs text-slate-500 truncate">{profile.headline}</p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
        <Briefcase size={12} />
        <span className="truncate">{app.job_postings?.title || 'Unknown Job'}</span>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        <span>{new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        {(app.resume_url_snapshot || profile?.resume_url) && (
          <a
            href={app.resume_url_snapshot || profile?.resume_url || '#'}
            target="_blank" rel="noopener noreferrer"
            className="ml-auto flex items-center gap-1 text-blue-600 hover:underline"
          >
            <FileText size={12} /> Resume
          </a>
        )}
      </div>

      {nextStatuses.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <ChevronDown size={12} className="text-slate-400" />
            <span className="text-xs text-slate-400">Move to:</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {nextStatuses.map((s) => {
              const col = COLUMNS.find(c => c.key === s)
              return (
                <button
                  key={s}
                  disabled={isPending}
                  onClick={() => startTransition(() => updateApplicationStatus(app.id, s))}
                  className={`text-xs px-2 py-1 rounded font-medium ${col?.headerColor || 'bg-slate-500'} text-white hover:opacity-80 transition-opacity disabled:cursor-wait`}
                >
                  {col?.label || s}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export function KanbanBoard({ applications }: { applications: Application[] }) {
  if (applications.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
        <User className="mx-auto h-12 w-12 text-slate-300" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">No applications yet</h3>
        <p className="mt-2 text-sm text-slate-500">Applications to your job postings will appear here.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4 min-w-max">
        {COLUMNS.map((col) => {
          const colApps = applications.filter(a => a.status === col.key)
          return (
            <div key={col.key} className={`w-64 rounded-xl border ${col.color} flex flex-col`}>
              <div className={`${col.headerColor} text-white rounded-t-xl px-4 py-2.5 flex items-center justify-between`}>
                <span className="font-semibold text-sm">{col.label}</span>
                <span className="bg-white/25 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {colApps.length}
                </span>
              </div>
              <div className="flex-1 p-3 space-y-3 min-h-[200px]">
                {colApps.map((app) => (
                  <ApplicationCard key={app.id} app={app} />
                ))}
                {colApps.length === 0 && (
                  <p className="text-center text-xs text-slate-400 pt-6">No candidates</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
