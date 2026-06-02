import { Typography } from "@/components/ui/typography"
import { EvaluationOutcome } from "@/lib/evaluation"
import { AlertCircle, Sparkles } from "lucide-react"
import { use } from "react"

interface Props {
  pageNum: number
  evaluationPromise: Promise<EvaluationOutcome>
}

export function PageEvaluationSummary({ pageNum, evaluationPromise }: Props) {
  const result = use(evaluationPromise)

  if (result.status === "error") {
    return (
      <aside className="min-h-0 rounded-md border bg-muted/20 p-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4 text-destructive" />
          <Typography variant="subtitle1" weight="semibold">
            Page note unavailable
          </Typography>
        </div>
        <Typography variant="body2" color="muted-foreground" className="mt-3">
          {result.message}
        </Typography>
      </aside>
    )
  }

  const pageEvaluation = result.evaluation.perPage.find(
    (page) => page.pageNum === pageNum
  )

  return (
    <aside className="min-h-0 overflow-auto rounded-md border bg-muted/20 p-4">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 text-primary" />
        <Typography variant="subtitle1" weight="semibold">
          Page evaluation
        </Typography>
      </div>

      <Typography variant="body2" className="mt-2">
        {pageEvaluation?.observation ?? "No page-specific note was returned."}
      </Typography>
    </aside>
  )
}
