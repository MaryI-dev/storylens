import { BookOpenCheck } from "lucide-react"

import { BookUrlForm } from "./_components/book-url-form"
import { Typography } from "@/components/ui/typography"

export default function Page() {
  return (
    <div className="min-h-svh bg-[linear-gradient(180deg,var(--background),var(--muted))]">
      <div className="mx-auto flex min-h-svh w-full max-w-6xl items-center justify-center px-4 py-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(380px,520px)]">
          <section className="max-w-xl">
            <div className="mb-5 inline-flex size-11 items-center justify-center rounded-lg border bg-card shadow-sm">
              <BookOpenCheck className="size-5 text-primary" />
            </div>

            <Typography variant="h1" weight="semibold">
              Student book feedback teachers can read at a glance.
            </Typography>

            <Typography
              variant="body1"
              color="muted-foreground"
              className="mt-4 max-w-lg"
            >
              Review a student book across story coherence, spelling,
              picture-text match, and completeness with page-level notes.
            </Typography>
          </section>

          <BookUrlForm />
        </div>
      </div>
    </div>
  )
}
