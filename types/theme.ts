export const TEXT_COLORS = {
  foreground: "text-foreground",
  "muted-foreground": "text-muted-foreground",
  primary: "text-primary",
  "primary-foreground": "text-primary-foreground",
  destructive: "text-destructive",
  "card-foreground": "text-card-foreground",
} as const

export type Colors = keyof typeof TEXT_COLORS

export type TypographyVariants =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "body1"
  | "body2"
  | "caption"
  | "subtitle1"
