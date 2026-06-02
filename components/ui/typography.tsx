import { forwardRef } from "react"

import { cn } from "@/lib/utils"
import { TEXT_COLORS, type Colors, type TypographyVariants } from "@/types/theme"

const TEXT_SIZE: Record<TypographyVariants, string> = {
  h1: "text-4xl",
  h2: "text-3xl",
  h3: "text-2xl",
  h4: "text-xl",
  h5: "text-lg",
  h6: "text-base",
  body1: "text-base",
  body2: "text-sm",
  caption: "text-xs",
  subtitle1: "text-lg",
}

const LEADING: Record<TypographyVariants, string> = {
  h1: "leading-tight",
  h2: "leading-tight",
  h3: "leading-snug",
  h4: "leading-snug",
  h5: "leading-snug",
  h6: "leading-normal",
  body1: "leading-7",
  body2: "leading-6",
  caption: "leading-5",
  subtitle1: "leading-7",
}

const WEIGHT = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
} as const

const ELEMENTS = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  body1: "p",
  body2: "p",
  caption: "p",
  subtitle1: "p",
} as const

type TypographyWeight = keyof typeof WEIGHT

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariants
  color?: Colors
  weight?: TypographyWeight
}

export const Typography = forwardRef<HTMLElement, TypographyProps>(
  function Typography(
    {
      children,
      variant = "body1",
      className,
      color = "foreground",
      weight = "normal",
      ...rest
    },
    ref
  ) {
    const Component = ELEMENTS[variant]

    return (
      <Component
        ref={ref as never}
        className={cn(
          TEXT_SIZE[variant],
          LEADING[variant],
          WEIGHT[weight],
          TEXT_COLORS[color],
          variant.startsWith("h") && "font-heading tracking-normal",
          className
        )}
        {...rest}
      >
        {children}
      </Component>
    )
  }
)
