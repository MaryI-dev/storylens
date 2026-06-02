"use client"

import { useCallback, useEffect, useState } from "react"
import { Expand } from "lucide-react"

import { BOOK_PREVIEW_KEYS, PAGE_NAVIGATION_STEP } from "./constants"
import { PagePreviewDialog } from "./page-preview-dialog"
import { RenderedBookPage } from "./rendered-book-page"
import { Typography } from "@/components/ui/typography"
import type { BookPage } from "@/lib/book"
import type { EvaluationOutcome } from "@/lib/evaluation"

export function BookGallery({
  pages,
  evaluationPromise,
}: {
  pages: BookPage[]
  evaluationPromise: Promise<EvaluationOutcome>
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selectedPage = selectedIndex === null ? null : pages[selectedIndex]

  const goPrevious = useCallback(() => {
    setSelectedIndex((current) =>
      current === null
        ? current
        : (current - PAGE_NAVIGATION_STEP + pages.length) % pages.length
    )
  }, [pages.length])

  const goNext = useCallback(() => {
    setSelectedIndex((current) =>
      current === null
        ? current
        : (current + PAGE_NAVIGATION_STEP) % pages.length
    )
  }, [pages.length])

  useEffect(() => {
    if (selectedIndex === null) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === BOOK_PREVIEW_KEYS.previous) {
        goPrevious()
      }

      if (event.key === BOOK_PREVIEW_KEYS.next) {
        goNext()
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => window.removeEventListener("keydown", onKeyDown)
  }, [goNext, goPrevious, selectedIndex])

  return (
    <>
      <section aria-label="Book pages" className="space-y-3">
        <Typography variant="h5" weight="semibold">
          Book pages
        </Typography>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pages.map((page, index) => (
            <button
              key={page.pageNum}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="group min-w-0 text-left"
            >
              <div className="relative">
                <RenderedBookPage page={page} compact />
                <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-background/90 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Expand className="size-3.5" />
                </span>
              </div>

              <Typography variant="caption" weight="medium" className="mt-2">
                Page {page.pageNum}
              </Typography>
            </button>
          ))}
        </div>
      </section>

      <PagePreviewDialog
        page={selectedPage}
        evaluationPromise={evaluationPromise}
        open={selectedPage !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedIndex(null)
          }
        }}
        onPrevious={goPrevious}
        onNext={goNext}
      />
    </>
  )
}
