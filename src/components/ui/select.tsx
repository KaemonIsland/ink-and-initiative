"use client"

import { type SelectHTMLAttributes, forwardRef } from "react"

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  error?: string
  hint?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, placeholder, className = "", id, ...props }, ref) => {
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
        <select
          ref={ref}
          id={inputId}
          {...props}
          className={[
            "rounded border border-border bg-paper px-3 py-2 text-sm text-ink font-sans focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/20 disabled:opacity-50",
            error ? "border-wine" : "",
            className,
          ].join(" ")}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {hint && !error && <p className="text-xs text-ink-muted font-sans">{hint}</p>}
        {error && <p className="text-xs text-wine font-sans">{error}</p>}
      </div>
    )
  }
)
Select.displayName = "Select"
