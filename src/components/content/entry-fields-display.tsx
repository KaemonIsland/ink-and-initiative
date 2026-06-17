import Link from "next/link"
import type { ResolvedField } from "@/features/content-types/queries"

// Renders an entry's stored field values as a labelled list, formatted by field
// type. Reference values are resolved to entry titles + links via `refTitles`.
export function EntryFieldsDisplay({
  fields,
  values,
  refTitles,
  hrefBase,
}: {
  fields: ResolvedField[]
  values: Record<string, unknown>
  refTitles: Record<string, string>
  hrefBase: string
}) {
  const visible = fields.filter((f) => {
    const v = values[f.key]
    return v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)
  })

  if (visible.length === 0) return null

  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-sm font-sans">
      {visible.map((field) => (
        <div key={field.key} className={isWide(field.fieldType) ? "sm:col-span-2" : ""}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted mb-0.5">
            {field.label}
          </dt>
          <dd className="text-ink leading-relaxed">
            {renderValue(field, values[field.key], refTitles, hrefBase)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function isWide(fieldType: string) {
  return ["long_text", "rich_text", "table", "json"].includes(fieldType)
}

function renderValue(
  field: ResolvedField,
  value: unknown,
  refTitles: Record<string, string>,
  hrefBase: string
) {
  if (field.fieldType === "boolean") return value ? "Yes" : "No"
  if (field.fieldType === "currency") return `${value} gp`

  if (field.fieldType === "reference") {
    const id = String(value)
    return (
      <Link href={`${hrefBase}/${id}`} className="text-leather hover:underline">
        {refTitles[id] ?? "Linked entry"}
      </Link>
    )
  }

  if (field.fieldType === "reference_list") {
    const ids = Array.isArray(value) ? value.map(String) : [String(value)]
    return (
      <span className="flex flex-wrap gap-1.5">
        {ids.map((id) => (
          <Link
            key={id}
            href={`${hrefBase}/${id}`}
            className="rounded bg-paper-deep px-2 py-0.5 text-xs text-leather hover:underline"
          >
            {refTitles[id] ?? "Linked entry"}
          </Link>
        ))}
      </span>
    )
  }

  if (field.fieldType === "multi_select" && Array.isArray(value)) {
    return (
      <span className="flex flex-wrap gap-1.5">
        {value.map((v) => (
          <span key={String(v)} className="rounded bg-paper-deep px-2 py-0.5 text-xs">
            {String(v)}
          </span>
        ))}
      </span>
    )
  }

  return <span className="whitespace-pre-wrap">{String(value)}</span>
}
