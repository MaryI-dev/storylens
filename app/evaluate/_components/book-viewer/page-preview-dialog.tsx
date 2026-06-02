"use client"

import { Suspense } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { RenderedBookPage } from "./rendered-book-page"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { BookPage } from "@/lib/book"
import type { EvaluationOutcome } from "@/lib/evaluation/types"
import { PageEvaluationSummary } from "./page-evaluation-summary"
import { PageEvaluationLoading } from "./page-evaluation-loading"

interface Props {
  page: BookPage | null
  evaluationPromise: Promise<EvaluationOutcome>
  open: boolean
  onOpenChange: (open: boolean) => void
  onPrevious: () => void
  onNext: () => void
}

export function PagePreviewDialog({
  page,
  evaluationPromise,
  open,
  onOpenChange,
  onPrevious,
  onNext,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[76svh] w-[92vw] flex-col gap-3 overflow-hidden rounded-lg bg-background p-3 sm:max-w-[88vw] lg:max-w-[78vw]"
        showCloseButton
      >
        {page && (
          <>
            <DialogHeader>
              <DialogTitle>Page {page.pageNum}</DialogTitle>
            </DialogHeader>

            <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label="Previous page"
                onClick={onPrevious}
              >
                <ChevronLeft />
              </Button>

              <div className="grid h-full min-h-0 w-full grid-rows-[minmax(0,1fr)_minmax(0,0.43fr)] gap-3 lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.43fr)]">
                <div className="mx-auto h-full min-h-0 w-full">
                  <RenderedBookPage page={page} />
                </div>

                <Suspense fallback={<PageEvaluationLoading />}>
                  <PageEvaluationSummary
                    pageNum={page.pageNum}
                    evaluationPromise={evaluationPromise}
                  />
                </Suspense>
              </div>

              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label="Next page"
                onClick={onNext}
              >
                <ChevronRight />
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
