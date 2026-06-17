import { type ReactNode } from "react"

type PaperCardProps = {
  title?: string
  eyebrow?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  noPad?: boolean
}

export function PaperCard({ title, eyebrow, actions, children, className = "", noPad }: PaperCardProps) {
  return (
    <section
      className={[
        "rounded-card border border-border-soft bg-paper-soft shadow-soft",
        noPad ? "" : "p-5",
        className,
      ].join(" ")}
    >
      {(eyebrow || title || actions) && (
        <div className={["flex items-start justify-between gap-4", noPad ? "px-5 pt-5 pb-0" : "mb-4"].join(" ")}>
          <div>
            {eyebrow && (
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted font-sans">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={noPad && (eyebrow || title || actions) ? "mt-4" : ""}>{children}</div>
    </section>
  )
}
