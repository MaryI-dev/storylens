import { AlertCircle, Sparkles } from "lucide-react"
import { Suspense, use } from "react"

import { DIMENSION_LABELS } from "./constants"
import { EvaluationLoading } from "./evaluation-loading"
import { ScoreBadge } from "./score-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Typography } from "@/components/ui/typography"
import type { EvaluationOutcome, EvaluationResult } from "@/lib/evaluation"

export function EvaluationResult({
  evaluationPromise,
}: {
  evaluationPromise: Promise<EvaluationOutcome>
}) {
  return (
    <Suspense fallback={<EvaluationLoading />}>
      <EvaluationResultSlot evaluationPromise={evaluationPromise} />
    </Suspense>
  )
}

function EvaluationResultSlot({
  evaluationPromise,
}: {
  evaluationPromise: Promise<EvaluationOutcome>
}) {
  const result = use(evaluationPromise)

  if (result.status === "success") {
    return <EvaluationResultPanel evaluation={result.evaluation} />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <AlertCircle className="size-4 text-destructive" />
          Evaluation unavailable
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Typography variant="body2" color="muted-foreground">
          The book preview loaded, but the AI evaluation could not be completed.
        </Typography>
        <div className="rounded-md border bg-muted/30 p-3">
          <Typography variant="body2">{result.message}</Typography>
        </div>
      </CardContent>
    </Card>
  )
}

export function EvaluationResultPanel({
  evaluation,
}: {
  evaluation: EvaluationResult
}) {
  const rubricEntries = Object.entries(evaluation.rubric) as [
    keyof EvaluationResult["rubric"],
    { score: number; note: string },
  ][]
  const averageScore =
    rubricEntries.reduce((total, [, value]) => total + value.score, 0) /
    rubricEntries.length

  const getOverallLabel = (averageScore: number) => {
    if (averageScore >= 3.5) {
      return "Exceeding"
    }

    if (averageScore >= 2.5) {
      return "Meeting"
    }

    if (averageScore >= 1.5) {
      return "Developing"
    }

    return "Not yet"
  }

  const summaryCards = [
    {
      label: "Inferred title",
      value: evaluation.title,
    },
    {
      label: "Reading level",
      value: evaluation.readingLevel,
    },
    {
      label: "Overall",
      value: getOverallLabel(averageScore),
    },
  ]

  return (
    <section className="space-y-4" aria-label="Evaluation result">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="size-4 text-primary" />
            Evaluation
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {summaryCards.map((card) => (
              <div key={card.label} className="rounded-md border p-4">
                <Typography
                  variant="caption"
                  color="muted-foreground"
                  weight="medium"
                  className="uppercase"
                >
                  {card.label}
                </Typography>
                <Typography
                  variant="subtitle1"
                  weight="semibold"
                  className="mt-2"
                >
                  {card.value}
                </Typography>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {rubricEntries.map(([key, value]) => (
              <div key={key} className="rounded-md border p-4">
                <div className="flex items-center justify-between gap-3">
                  <Typography variant="body1" weight="medium">
                    {DIMENSION_LABELS[key]}
                  </Typography>
                  <ScoreBadge score={value.score} />
                </div>
                <Typography
                  variant="body2"
                  color="muted-foreground"
                  className="mt-3"
                >
                  {value.note}
                </Typography>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Teacher summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Typography variant="body2">{evaluation.teacherSummary}</Typography>
        </CardContent>
      </Card>
    </section>
  )
}
