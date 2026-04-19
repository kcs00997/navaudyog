import { TableSkeleton } from '@/components/Skeletons'

export default function Loading() {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8 animate-pulse">
        <div>
          <div className="h-8 bg-slate-200 rounded w-48 mb-2" />
          <div className="h-4 bg-slate-200 rounded w-32" />
        </div>
        <div className="h-10 w-28 bg-slate-200 rounded-lg" />
      </div>
      <TableSkeleton rows={6} />
    </div>
  )
}
