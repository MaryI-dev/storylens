export type BookPage = {
  pageNum: number
  renderedImage: string
  text: string | null
}

export type Book = {
  title: string
  sourceUrl: string
  pages: BookPage[]
}

export type RenderedPage = {
  screenshot: string
  text: string | null
}

export type PreparedReaderPage = {
  text: string | null
}
