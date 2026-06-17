"use client"

import { type TextareaHTMLAttributes, forwardRef } from "react"

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = "", id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-")
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          {...props}
          className={[
            "rounded border border-border bg-paper px-3 py-2 text-sm text-ink font-sans placeholder:text-ink-muted/50 focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/20 disabled:opacity-50 resize-y min-h-[80px]",
            error ? "border-wine" : "",
            className,
          ].join(" ")}
        />
        {hint && !error && <p className="text-xs text-ink-muted font-sans">{hint}</p>}
        {error && <p className="text-xs text-wine font-sans">{error}</p>}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"
