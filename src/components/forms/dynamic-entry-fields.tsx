"use client"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import type { ResolvedContentType } from "@/features/content-types/queries"

export type EntryOption = { id: string; title: string; type: string }

type Props = {
  types: ResolvedContentType[]
  initialTypeId: string
  entryOptions: EntryOption[]
  defaultValues?: Record<string, unknown>
  // Lock the type after creation? We still allow switching on edit.
}

// Renders the content-type selector plus the dynamic fields for the selected
// type. All field inputs are named `field_<key>`; the server action reads them
// back against the type's field definitions.
export function DynamicEntryFields({
  types,
  initialTypeId,
  entryOptions,
  defaultValues,
}: Props) {
  const [typeId, setTypeId] = useState(initialTypeId)
  const byId = useMemo(() => new Map(types.map((t) => [t.id, t])), [types])
  const type = byId.get(typeId)

  // Only seed default values when the active type matches the entry's type.
  const values = typeId === initialTypeId ? defaultValues ?? {} : {}

  return (
    <div className="flex flex-col gap-4">
      <Select
        label="Content Type"
        name="contentTypeId"
        value={typeId}
        onChange={(e) => setTypeId(e.target.value)}
        options={types.map((t) => ({
          value: t.id,
          label: `${t.icon ?? ""} ${t.name}`.trim(),
        }))}
      />

      {type && type.fields.length > 0 && (
        <div className="flex flex-col gap-4 rounded-card border border-border-soft bg-paper/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans">
            {type.name} fields
          </p>
          {type.fields.map((field) => (
            <FieldInput
              key={field.key}
              field={field}
              value={values[field.key]}
              entryOptions={entryOptions}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function FieldInput({
  field,
  value,
  entryOptions,
}: {
  field: ResolvedContentType["fields"][number]
  value: unknown
  entryOptions: EntryOption[]
}) {
  const name = `field_${field.key}`
  const options = field.config.options ?? []
  const refOptions = filterRefs(entryOptions, field.config.referenceTypes)
  const str = value == null ? "" : String(value)
  const arr = Array.isArray(value) ? value.map(String) : []

  switch (field.fieldType) {
    case "long_text":
      return <Textarea label={field.label} name={name} defaultValue={str} rows={2} hint={field.description ?? undefined} />
    case "rich_text":
      return <Textarea label={field.label} name={name} defaultValue={str} rows={4} hint={field.description ?? undefined} />
    case "table":
      return <Textarea label={field.label} name={name} defaultValue={str} rows={3} hint={field.description ?? "One row per line"} />
    case "json":
      return <Textarea label={field.label} name={name} defaultValue={str} rows={3} hint={field.description ?? "Advanced data"} className="font-mono text-xs" />
    case "number":
      return <Input label={field.label} name={name} type="number" defaultValue={str} hint={field.description ?? undefined} />
    case "currency":
      return <Input label={field.label} name={name} type="number" min="0" defaultValue={str} hint={field.description ?? "Amount in gp"} />
    case "dice_formula":
      return <Input label={field.label} name={name} defaultValue={str} placeholder="2d6+3" hint={field.description ?? undefined} />
    case "date":
      return <Input label={field.label} name={name} type="date" defaultValue={str} hint={field.description ?? undefined} />
    case "image":
      return <Input label={field.label} name={name} type="url" defaultValue={str} placeholder="https://…" hint={field.description ?? undefined} />
    case "boolean":
      return (
        <label className="flex items-center gap-2 text-sm font-sans text-ink">
          <input type="checkbox" name={name} defaultChecked={value === true || value === "true"} className="h-4 w-4 rounded border-border accent-leather" />
          {field.label}
        </label>
      )
    case "select":
      return (
        <Select
          label={field.label}
          name={name}
          defaultValue={str}
          placeholder="—"
          options={options.map((o) => ({ value: o, label: o }))}
          hint={field.description ?? undefined}
        />
      )
    case "multi_select":
      return (
        <CheckboxGroup label={field.label} name={name} options={options.map((o) => ({ value: o, label: o }))} selected={arr} hint={field.description} />
      )
    case "reference":
      return (
        <Select
          label={field.label}
          name={name}
          defaultValue={str}
          placeholder="No reference"
          options={refOptions.map((o) => ({ value: o.id, label: o.title }))}
          hint={field.description ?? undefined}
        />
      )
    case "reference_list":
      return (
        <CheckboxGroup label={field.label} name={name} options={refOptions.map((o) => ({ value: o.id, label: o.title }))} selected={arr} hint={field.description ?? "Select related content"} empty="No content to reference yet." />
      )
    default:
      return <Input label={field.label} name={name} defaultValue={str} hint={field.description ?? undefined} />
  }
}

function CheckboxGroup({
  label,
  name,
  options,
  selected,
  hint,
  empty,
}: {
  label: string
  name: string
  options: { value: string; label: string }[]
  selected: string[]
  hint?: string | null
  empty?: string
}) {
  const set = new Set(selected)
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans">{label}</span>
      {options.length === 0 ? (
        <p className="text-xs text-ink-muted/70 font-sans italic">{empty ?? "No options."}</p>
      ) : (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded border border-border-soft bg-paper px-3 py-2 max-h-44 overflow-auto">
          {options.map((o) => (
            <label key={o.value} className="flex items-center gap-1.5 text-sm font-sans text-ink">
              <input type="checkbox" name={name} value={o.value} defaultChecked={set.has(o.value)} className="h-3.5 w-3.5 rounded border-border accent-leather" />
              {o.label}
            </label>
          ))}
        </div>
      )}
      {hint && <p className="text-xs text-ink-muted font-sans">{hint}</p>}
    </div>
  )
}

function filterRefs(options: EntryOption[], referenceTypes?: string[]) {
  if (!referenceTypes || referenceTypes.length === 0) return options
  const allowed = new Set(referenceTypes)
  return options.filter((o) => allowed.has(o.type))
}
