import { db } from "@/db/client"
import {
  contentRelationships,
  contentRelationshipTypes,
  contentEntries,
} from "@/db/schema"
import { aliasedTable, asc, eq } from "drizzle-orm"

export type RelationshipTypeRow = typeof contentRelationshipTypes.$inferSelect

export type RelatedEntry = {
  relationshipId: string
  relationshipType: string
  label: string
  notes: string | null
  metadata: unknown
  entry: { id: string; title: string; type: string }
}

export async function getRelationshipTypes(
  organizationId: string
): Promise<RelationshipTypeRow[]> {
  return db
    .select()
    .from(contentRelationshipTypes)
    .where(eq(contentRelationshipTypes.organizationId, organizationId))
    .orderBy(asc(contentRelationshipTypes.label))
}

// Outgoing relationships authored on this entry, plus incoming "backlinks" from
// other entries. Backlink labels use the relationship type's inverse label.
export async function getEntryRelationships(
  organizationId: string,
  entryId: string
): Promise<{ outgoing: RelatedEntry[]; backlinks: RelatedEntry[] }> {
  const types = await getRelationshipTypes(organizationId)
  const typeByKey = new Map(types.map((t) => [t.key, t]))

  const target = aliasedTable(contentEntries, "target")
  const source = aliasedTable(contentEntries, "source")

  const outgoingRows = await db
    .select({
      relationshipId: contentRelationships.id,
      relationshipType: contentRelationships.relationshipType,
      label: contentRelationships.label,
      notes: contentRelationships.notes,
      metadata: contentRelationships.metadata,
      entryId: target.id,
      entryTitle: target.title,
      entryType: target.type,
    })
    .from(contentRelationships)
    .innerJoin(target, eq(target.id, contentRelationships.targetEntryId))
    .where(eq(contentRelationships.sourceEntryId, entryId))

  const incomingRows = await db
    .select({
      relationshipId: contentRelationships.id,
      relationshipType: contentRelationships.relationshipType,
      label: contentRelationships.label,
      notes: contentRelationships.notes,
      metadata: contentRelationships.metadata,
      entryId: source.id,
      entryTitle: source.title,
      entryType: source.type,
    })
    .from(contentRelationships)
    .innerJoin(source, eq(source.id, contentRelationships.sourceEntryId))
    .where(eq(contentRelationships.targetEntryId, entryId))

  const outgoing = outgoingRows.map((r) => ({
    relationshipId: r.relationshipId,
    relationshipType: r.relationshipType,
    label:
      r.label || typeByKey.get(r.relationshipType)?.label || r.relationshipType,
    notes: r.notes,
    metadata: r.metadata,
    entry: { id: r.entryId, title: r.entryTitle, type: r.entryType },
  }))

  const backlinks = incomingRows.map((r) => ({
    relationshipId: r.relationshipId,
    relationshipType: r.relationshipType,
    label:
      typeByKey.get(r.relationshipType)?.inverseLabel ||
      r.label ||
      r.relationshipType,
    notes: r.notes,
    metadata: r.metadata,
    entry: { id: r.entryId, title: r.entryTitle, type: r.entryType },
  }))

  return { outgoing, backlinks }
}
