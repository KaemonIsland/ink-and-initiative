"use client"

import { type ButtonHTMLAttributes, forwardRef } from "react"

type Variant = "primary" | "secondary" | "ghost" | "danger"
type Size = "sm" | "md" | "lg"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-leather text-paper-soft hover:bg-leather-deep border-leather-deep shadow-xs",
  secondary:
    "bg-paper border-border text-ink hover:bg-paper-deep shadow-xs",
  ghost:
    "bg-transparent border-transparent text-ink-muted hover:text-ink hover:bg-paper-deep",
  danger:
    "bg-wine text-paper-soft hover:bg-wine/90 border-wine/80 shadow-xs",
}

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-2.5 text-base",
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "secondary", size = "md", className = "", ...props }, ref) => {
    return (
      <button
        ref={ref}
        {...props}
        className={[
          "inline-flex items-center justify-center gap-2 rounded border font-sans font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/60 disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className,
        ].join(" ")}
      />
    )
  }
)
Button.displayName = "Button"
