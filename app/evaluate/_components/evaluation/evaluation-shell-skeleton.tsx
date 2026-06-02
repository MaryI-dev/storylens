import { Skeleton } from "@/components/ui/skeleton"

const SKELETON_PAGE_COUNT = 4

export function EvaluationShellSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b pb-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-3 h-9 w-72" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(420px,1fr)]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: SKELETON_PAGE_COUNT }).map((_, index) => (
            <Skeleton key={index} className="aspect-[3/4] rounded-md" />
          ))}
        </div>
        <Skeleton className="h-[420px] rounded-lg" />
      </div>
    </div>
  )
}
