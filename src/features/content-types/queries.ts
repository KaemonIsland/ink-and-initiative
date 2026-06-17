import { db } from "@/db/client"
import { contentTypes, contentTypeFields } from "@/db/schema"
import { asc, eq } from "drizzle-orm"
import { ensureContentTaxonomy } from "./seed"

export type ContentTypeRow = typeof contentTypes.$inferSelect
export type ContentTypeFieldRow = typeof contentTypeFields.$inferSelect

export type ContentTypeWithFields = ContentTypeRow & {
  fields: ContentTypeFieldRow[]
}

// Returns every content type for the org (seeding the starter set on first use),
// each with its own field definitions, ordered for display.
export async function getContentTypes(
  organizationId: string
): Promise<ContentTypeWithFields[]> {
  await ensureContentTaxonomy(organizationId)

  const types = await db
    .select()
    .from(contentTypes)
    .where(eq(contentTypes.organizationId, organizationId))
    .orderBy(asc(contentTypes.sortOrder), asc(contentTypes.name))

  const allFields = await db
    .select()
    .from(contentTypeFields)
    .orderBy(asc(contentTypeFields.sortOrder))

  const fieldsByType = new Map<string, ContentTypeFieldRow[]>()
  for (const f of allFields) {
    const list = fieldsByType.get(f.contentTypeId) ?? []
    list.push(f)
    fieldsByType.set(f.contentTypeId, list)
  }

  return types.map((t) => ({ ...t, fields: fieldsByType.get(t.id) ?? [] }))
}

// Resolves the effective field set for a type, including fields inherited from
// ancestor types (parent fields first, child fields after; child keys win).
export function resolveTypeFields(
  type: ContentTypeWithFields,
  byId: Map<string, ContentTypeWithFields>
): ContentTypeFieldRow[] {
  const chain: ContentTypeWithFields[] = []
  let cursor: ContentTypeWithFields | undefined = type
  const seen = new Set<string>()
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id)
    chain.unshift(cursor)
    cursor = cursor.parentTypeId ? byId.get(cursor.parentTypeId) : undefined
  }

  const merged = new Map<string, ContentTypeFieldRow>()
  for (const t of chain) {
    for (const f of t.fields) merged.set(f.key, f)
  }
  return [...merged.values()]
}

// Plain, serializable shape for client components (field editor, pickers), with
// inherited fields already merged in.
export type ResolvedField = {
  id: string
  key: string
  label: string
  fieldType: string
  description: string | null
  required: boolean
  filterable: boolean
  config: { options?: string[]; referenceTypes?: string[] }
}
export type ResolvedContentType = {
  id: string
  key: string
  name: string
  icon: string | null
  parentTypeId: string | null
  fields: ResolvedField[]
}

export async function getResolvedContentTypes(
  organizationId: string
): Promise<ResolvedContentType[]> {
  const types = await getContentTypes(organizationId)
  const byId = new Map(types.map((t) => [t.id, t]))
  return types.map((t) => ({
    id: t.id,
    key: t.key,
    name: t.name,
    icon: t.icon,
    parentTypeId: t.parentTypeId,
    fields: resolveTypeFields(t, byId).map((f) => ({
      id: f.id,
      key: f.key,
      label: f.label,
      fieldType: f.fieldType,
      description: f.description,
      required: f.required,
      filterable: f.filterable,
      config: (f.config ?? {}) as ResolvedField["config"],
    })),
  }))
}

export async function getContentTypeById(
  organizationId: string,
  typeId: string
): Promise<ContentTypeWithFields | null> {
  const types = await getContentTypes(organizationId)
  return types.find((t) => t.id === typeId) ?? null
}

export async function getContentTypeByKey(
  organizationId: string,
  key: string
): Promise<ContentTypeWithFields | null> {
  const types = await getContentTypes(organizationId)
  return types.find((t) => t.key === key) ?? null
}
