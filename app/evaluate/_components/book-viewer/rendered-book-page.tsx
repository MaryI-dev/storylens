import Image from "next/image"

import type { BookPage } from "@/lib/book"
import { cn } from "@/lib/utils"

interface Props {
  page: BookPage
  compact?: boolean
}

export function RenderedBookPage({ page, compact = false }: Props) {
  return (
    <div className="h-full min-h-0 overflow-hidden rounded-md border bg-card shadow-sm">
      <div
        className={cn(
          "relative flex items-center justify-center bg-muted",
          compact ? "aspect-[4/3] p-1" : "h-full min-h-0 p-2"
        )}
      >
        <Image
          src={page.renderedImage}
          alt={`Book page ${page.pageNum}`}
          fill
          sizes={
            compact
              ? "(min-width: 640px) 180px, 50vw"
              : "(min-width: 1280px) 1120px, 92vw"
          }
          className="object-contain"
          loading={compact ? "lazy" : "eager"}
        />
      </div>
    </div>
  )
}
