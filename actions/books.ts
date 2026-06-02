"use server"

import { redirect } from "next/navigation"

import { BOOK_URL_ERROR_MESSAGE, BookUrlSchema } from "@/app/_components"

export type SubmitBookState = {
  error?: string
}

export async function submitBook(
  _prevState: SubmitBookState,
  formData: FormData
): Promise<SubmitBookState> {
  const rawUrl = formData.get("url")
  const result = BookUrlSchema.safeParse(rawUrl)

  if (!result.success) {
    return {
      error: BOOK_URL_ERROR_MESSAGE,
    }
  }

  redirect(`/evaluate?url=${encodeURIComponent(result.data)}`)
}
