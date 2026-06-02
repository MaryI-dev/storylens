import { Skeleton } from "@/components/ui/skeleton"

export function PageEvaluationLoading() {
  return (
    <aside className="min-h-0 rounded-md border bg-muted/20 p-4">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-5 h-3 w-20" />
      <Skeleton className="mt-3 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-4/5" />
    </aside>
  )
}
