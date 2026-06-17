import { type ReactNode } from "react"

type PageHeaderProps = {
  title: string
  subtitle?: string
  eyebrow?: string
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, eyebrow, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted font-sans">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-3xl font-semibold text-ink">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-ink-muted font-sans">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2 mt-1">{actions}</div>
      )}
    </div>
  )
}
