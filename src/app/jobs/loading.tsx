import { JobListSkeleton } from '@/components/Skeletons'

export default function Loading() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-48 mb-2" />
        <div className="h-4 bg-slate-200 rounded w-32" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-8 animate-pulse h-24" />
      <JobListSkeleton count={6} />
    </div>
  )
}
