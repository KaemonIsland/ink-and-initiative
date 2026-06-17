import { type ReactNode } from "react"

type BadgeVariant = "default" | "leather" | "moss" | "wine" | "brass" | "blue"

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-paper-deep text-ink-muted border-border-soft",
  leather: "bg-leather/10 text-leather border-leather/20",
  moss: "bg-moss/10 text-moss border-moss/20",
  wine: "bg-wine/10 text-wine border-wine/20",
  brass: "bg-brass/10 text-brass border-brass/20",
  blue: "bg-blue-ink/10 text-blue-ink border-blue-ink/20",
}

type BadgeProps = {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium font-sans",
        variantClasses[variant],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  )
}
