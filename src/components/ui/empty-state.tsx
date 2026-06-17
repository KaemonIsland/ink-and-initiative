import { type ReactNode } from "react"

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      {icon && <div className="text-4xl text-ink-muted/40">{icon}</div>}
      <div>
        <p className="font-serif text-lg font-semibold text-ink">{title}</p>
        {description && (
          <p className="mt-1 text-sm text-ink-muted font-sans max-w-sm mx-auto">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
