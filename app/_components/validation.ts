import { z } from "zod"

export const BOOK_URL_ERROR_MESSAGE = "Enter a valid myf2b.com/cab2s book URL."

export const BookUrlSchema = z
  .preprocess(
    (value) => (typeof value === "string" ? value.trim() : value),
    z.url(BOOK_URL_ERROR_MESSAGE)
  )
  .refine((value) => {
    try {
      const parsed = new URL(value)

      return (
        parsed.protocol === "https:" &&
        parsed.hostname === "myf2b.com" &&
        parsed.pathname.startsWith("/cab2s/")
      )
    } catch {
      return false
    }
  }, BOOK_URL_ERROR_MESSAGE)
