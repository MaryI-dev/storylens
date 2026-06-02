import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="mx-auto min-h-svh w-full max-w-7xl bg-muted/30 px-4 py-8">
      <Skeleton className="h-6 w-44" />
      <Skeleton className="mt-4 h-10 w-80 max-w-full" />
    </div>
  )
}
