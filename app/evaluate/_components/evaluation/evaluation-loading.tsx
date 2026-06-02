"use client"

import { LoaderCircle } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

const RUBRIC_SKELETON_COUNT = 4

export function EvaluationLoading() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <LoaderCircle className="size-4 animate-spin text-primary" />
          Building evaluation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: RUBRIC_SKELETON_COUNT }).map((_, index) => (
            <div key={index} className="rounded-md border p-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-4 h-8 w-12" />
              <Skeleton className="mt-3 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-4/5" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
