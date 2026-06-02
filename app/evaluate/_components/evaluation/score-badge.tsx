import { RUBRIC_SCORE_MAX } from "./constants"

export function ScoreBadge({ score }: { score: number }) {
  return (
    <span className="inline-flex h-7 min-w-10 items-center justify-center rounded-md bg-primary px-2 text-xs font-semibold text-primary-foreground">
      {score}/{RUBRIC_SCORE_MAX}
    </span>
  )
}
