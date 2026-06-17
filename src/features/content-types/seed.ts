import { db } from "@/db/client"
import {
  contentTypes,
  contentTypeFields,
  contentRelationshipTypes,
  contentEntries,
} from "@/db/schema"
import { and, eq, isNull, inArray } from "drizzle-orm"
import {
  CONTENT_TYPE_DEFINITIONS,
  RELATIONSHIP_TYPE_DEFINITIONS,
} from "./definitions"

// Installs the starter content-type taxonomy and relationship types for an
// organization the first time they're needed, then backfills any legacy
// content entries onto their matching type. Idempotent and safe to call often.
export async function ensureContentTaxonomy(organizationId: string) {
  await ensureContentTypes(organizationId)
  await ensureRelationshipTypes(organizationId)
  await backfillLegacyEntryTypes(organizationId)
}

async function ensureContentTypes(organizationId: string) {
  const existing = await db
    .select({ id: contentTypes.id })
    .from(contentTypes)
    .where(eq(contentTypes.organizationId, organizationId))
    .limit(1)

  if (existing.length > 0) return

  // Pass 1: insert every type without a parent so we can resolve key → id.
  const inserted = await db
    .insert(contentTypes)
    .values(
      CONTENT_TYPE_DEFINITIONS.map((def, i) => ({
        organizationId,
        key: def.key,
        name: def.name,
        pluralName: def.pluralName ?? null,
        icon: def.icon ?? null,
        color: def.color ?? null,
        description: def.description ?? null,
        isSystem: true,
        behaviors: def.behaviors ?? {},
        sortOrder: i,
      }))
    )
    .onConflictDoNothing()
    .returning({ id: contentTypes.id, key: contentTypes.key })

  const idByKey = new Map(inserted.map((r) => [r.key, r.id]))

  // Pass 2: wire up parents and insert field definitions.
  for (const def of CONTENT_TYPE_DEFINITIONS) {
    const typeId = idByKey.get(def.key)
    if (!typeId) continue

    if (def.parentKey) {
      const parentId = idByKey.get(def.parentKey)
      if (parentId) {
        await db
          .update(contentTypes)
          .set({ parentTypeId: parentId })
          .where(eq(contentTypes.id, typeId))
      }
    }

    if (def.fields?.length) {
      await db
        .insert(contentTypeFields)
        .values(
          def.fields.map((f, i) => ({
            contentTypeId: typeId,
            label: f.label,
            key: f.key,
            fieldType: f.fieldType,
            description: f.description ?? null,
            required: f.required ?? false,
            filterable: f.filterable ?? false,
            sortable: f.sortable ?? false,
            playerVisibleDefault: f.playerVisibleDefault ?? false,
            config: f.config ?? {},
            sortOrder: i,
          }))
        )
        .onConflictDoNothing()
    }
  }
}

async function ensureRelationshipTypes(organizationId: string) {
  await db
    .insert(contentRelationshipTypes)
    .values(
      RELATIONSHIP_TYPE_DEFINITIONS.map((r) => ({
        organizationId,
        key: r.key,
        label: r.label,
        inverseLabel: r.inverseLabel,
        isSystem: true,
      }))
    )
    .onConflictDoNothing()
}

// Map legacy `content_entries.type` text onto the new content types.
async function backfillLegacyEntryTypes(organizationId: string) {
  const orphans = await db
    .select({ id: contentEntries.id, type: contentEntries.type })
    .from(contentEntries)
    .where(
      and(
        eq(contentEntries.organizationId, organizationId),
        isNull(contentEntries.contentTypeId)
      )
    )

  if (orphans.length === 0) return

  const types = await db
    .select({ id: contentTypes.id, key: contentTypes.key })
    .from(contentTypes)
    .where(eq(contentTypes.organizationId, organizationId))

  const idByKey = new Map(types.map((t) => [t.key, t.id]))

  // Build alias → type key lookup from the definitions.
  const keyByAlias = new Map<string, string>()
  for (const def of CONTENT_TYPE_DEFINITIONS) {
    keyByAlias.set(def.key, def.key)
    for (const alias of def.legacyAliases ?? []) keyByAlias.set(alias, def.key)
  }

  const genericId = idByKey.get("generic")
  const updates = new Map<string, string[]>() // typeId → entryIds

  for (const entry of orphans) {
    const typeKey = keyByAlias.get(entry.type) ?? "generic"
    const typeId = idByKey.get(typeKey) ?? genericId
    if (!typeId) continue
    const list = updates.get(typeId) ?? []
    list.push(entry.id)
    updates.set(typeId, list)
  }

  for (const [typeId, entryIds] of updates) {
    await db
      .update(contentEntries)
      .set({ contentTypeId: typeId })
      .where(inArray(contentEntries.id, entryIds))
  }
}

// Keep the legacy `type` column in sync when an entry is created/updated, so
// existing generators and filters that read it directly keep working.
export async function legacyTypeKeyForContentType(
  contentTypeId: string
): Promise<string> {
  const rows = await db
    .select({ key: contentTypes.key })
    .from(contentTypes)
    .where(eq(contentTypes.id, contentTypeId))
    .limit(1)
  return rows[0]?.key ?? "generic"
}
