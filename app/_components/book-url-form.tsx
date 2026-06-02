"use client"

import { SubmitEvent, useActionState, useState } from "react"
import { ArrowRight, LoaderCircle } from "lucide-react"

import { submitBook, type SubmitBookState } from "@/actions/books"
import { BOOK_URL_ERROR_MESSAGE, BookUrlSchema } from "./validation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Typography } from "@/components/ui/typography"

const INITIAL_STATE: SubmitBookState = {}

export function BookUrlForm() {
  const [clientError, setClientError] = useState<string | null>(null)
  const [state, formAction, isPending] = useActionState(
    submitBook,
    INITIAL_STATE
  )
  const error = clientError ?? state.error

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget)
    const result = BookUrlSchema.safeParse(data.get("url"))

    if (result.success) {
      setClientError(null)
      return
    }

    event.preventDefault()
    setClientError(BOOK_URL_ERROR_MESSAGE)
  }

  return (
    <Card className="w-full max-w-xl py-8">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">AI Book Evaluator</CardTitle>
        <CardDescription>
          Paste a student book URL to get a structured literacy review.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label htmlFor="url" className="text-sm font-medium">
              Book URL
            </label>
            <Input
              id="url"
              name="url"
              type="url"
              placeholder="https://myf2b.com/cab2s/1201474_1739996447267"
              required
              disabled={isPending}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "url-error" : undefined}
              onChange={() => setClientError(null)}
            />
            {error && (
              <Typography id="url-error" variant="body2" color="destructive">
                {error}
              </Typography>
            )}
          </div>

          <Button type="submit" disabled={isPending} className="h-10 w-full">
            {isPending ? (
              <>
                <LoaderCircle className="animate-spin" />
                Loading
              </>
            ) : (
              <>
                Evaluate Book
                <ArrowRight data-icon="inline-end" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
