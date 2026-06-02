import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense, use } from "react"
import { ArrowLeft } from "lucide-react"

import { BookGallery } from "./_components/book-viewer"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { fetchBook, type Book } from "@/lib/book"
import { evaluateBook, type EvaluationOutcome } from "@/lib/evaluation"
import {
  EvaluationResult,
  EvaluationShellSkeleton,
} from "./_components/evaluation"

export default async function EvaluatePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>
}) {
  const { url } = await searchParams

  if (!url) {
    notFound()
  }

  const bookPromise = fetchBook(decodeURIComponent(url))
  const evaluationPromise = bookPromise.then(evaluateBook)

  return (
    <div className="min-h-svh bg-muted/30">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:py-8">
        <Button asChild variant="ghost" className="mb-5">
          <Link href="/">
            <ArrowLeft data-icon="inline-start" />
            New book
          </Link>
        </Button>
        <Suspense fallback={<EvaluationShellSkeleton />}>
          <EvaluationShell
            bookPromise={bookPromise}
            evaluationPromise={evaluationPromise}
          />
        </Suspense>
      </div>
    </div>
  )
}

function EvaluationShell({
  bookPromise,
  evaluationPromise,
}: {
  bookPromise: Promise<Book>
  evaluationPromise: Promise<EvaluationOutcome>
}) {
  const book = use(bookPromise)

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-center justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end">
        <div>
          <Typography variant="body2" color="muted-foreground">
            Live book preview
          </Typography>
          <Typography variant="h2" weight="semibold" className="mt-1">
            {book.title}
          </Typography>
          <Typography
            variant="body2"
            color="muted-foreground"
            className="mt-2 max-w-3xl truncate"
          >
            {book.sourceUrl}
          </Typography>
        </div>

        <div className="flex items-center gap-2">
          <Typography variant="body2" color="muted-foreground">
            Pages
          </Typography>
          <Typography variant="h3" weight="semibold" className="mt-1">
            {book.pages.length}
          </Typography>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(420px,1fr)]">
        <BookGallery pages={book.pages} evaluationPromise={evaluationPromise} />
        <EvaluationResult evaluationPromise={evaluationPromise} />
      </div>
    </div>
  )
}
