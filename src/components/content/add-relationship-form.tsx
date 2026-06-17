"use client"

import { useState } from "react"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { addRelationship } from "@/features/relationships/actions"
import type { EntryOption } from "@/components/forms/dynamic-entry-fields"

type RelType = { key: string; label: string }

// Inline form for linking the current entry to another via a relationship type.
export function AddRelationshipForm({
  sourceEntryId,
  revalidate,
  relationshipTypes,
  entryOptions,
}: {
  sourceEntryId: string
  revalidate: string
  relationshipTypes: RelType[]
  entryOptions: EntryOption[]
}) {
  const [open, setOpen] = useState(false)
  const targets = entryOptions.filter((o) => o.id !== sourceEntryId)

  if (!open) {
    return (
      <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
        + Add Relationship
      </Button>
    )
  }

  const action = addRelationship.bind(null, sourceEntryId, revalidate)

  return (
    <form action={action} className="flex flex-col gap-3 rounded border border-border-soft bg-paper p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Relationship"
          name="relationshipType"
          defaultValue="connected_to"
          options={relationshipTypes.map((t) => ({ value: t.key, label: t.label }))}
        />
        <Select
          label="Target"
          name="targetEntryId"
          placeholder={targets.length ? "Select content…" : "No other content yet"}
          options={targets.map((o) => ({ value: o.id, label: o.title }))}
        />
      </div>
      <Input label="Note (optional)" name="notes" placeholder="e.g. Drops when defeated" />
      <Input
        label="Metadata (optional JSON)"
        name="metadata"
        placeholder='{"quantity": 1, "lootable": true}'
        className="font-mono text-xs"
      />
      <div className="flex gap-2">
        <Button type="submit" variant="primary" size="sm">Link</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  )
}
