import { db } from "@/db/client"
import { contentFieldValues } from "@/db/schema"
import { eq } from "drizzle-orm"
import type { ContentTypeFieldRow } from "@/features/content-types/queries"
import {
  NUMERIC_FIELD_TYPES,
  REFERENCE_FIELD_TYPES,
} from "@/features/content-types/definitions"

type NewFieldValue = typeof contentFieldValues.$inferInsert

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Rewrites the normalized field-value index for one entry. Only fields marked
// filterable or sortable are mirrored; content_entries.structuredData remains
// the display source of truth. Safe to call on every create/update.
export async function syncFieldValues(params: {
  organizationId: string
  contentEntryId: string
  fields: Record<string, unknown>
  fieldDefs: ContentTypeFieldRow[]
}) {
  const { organizationId, contentEntryId, fields, fieldDefs } = params

  await db
    .delete(contentFieldValues)
    .where(eq(contentFieldValues.contentEntryId, contentEntryId))

  const rows: NewFieldValue[] = []

  for (const def of fieldDefs) {
    if (!def.filterable && !def.sortable) continue
    const raw = fields[def.key]
    if (raw === undefined || raw === null || raw === "") continue

    const values = Array.isArray(raw) ? raw : [raw]
    for (const value of values) {
      if (value === undefined || value === null || value === "") continue
      rows.push(buildRow(organizationId, contentEntryId, def, value))
    }
  }

  if (rows.length) await db.insert(contentFieldValues).values(rows)
}

function buildRow(
  organizationId: string,
  contentEntryId: string,
  def: ContentTypeFieldRow,
  value: unknown
): NewFieldValue {
  const base = {
    organizationId,
    contentEntryId,
    fieldId: def.id,
    fieldKey: def.key,
  }

  if (def.fieldType === "boolean") {
    return { ...base, valueBoolean: value === true || value === "true" || value === "on" }
  }
  if (NUMERIC_FIELD_TYPES.includes(def.fieldType as never)) {
    const n = typeof value === "number" ? value : parseFloat(String(value))
    return { ...base, valueNumber: Number.isFinite(n) ? n : null, valueText: String(value) }
  }
  if (REFERENCE_FIELD_TYPES.includes(def.fieldType as never)) {
    const str = String(value)
    return { ...base, valueRef: UUID_RE.test(str) ? str : null, valueText: str }
  }
  return { ...base, valueText: String(value) }
}
