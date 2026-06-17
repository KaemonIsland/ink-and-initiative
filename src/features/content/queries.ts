import { db } from "@/db/client"
import {
  contentEntries,
  contentSources,
  contentTypes,
  contentFieldValues,
  contentRelationships,
  organizationMembers,
} from "@/db/schema"
import { eq, and, desc, sql, inArray } from "drizzle-orm"

export type ContentEntryRow = typeof contentEntries.$inferSelect
export type ContentTypeRef = {
  id: string
  key: string
  name: string
  icon: string | null
}

export type ContentEntryListItem = {
  entry: ContentEntryRow
  source: typeof contentSources.$inferSelect | null
  contentType: ContentTypeRef | null
}

export async function getContentEntries(params: {
  organizationId?: string
  campaignId?: string
  type?: string // legacy type key
  contentTypeId?: string
  search?: string
  visibility?: string
  sourceId?: string
  // Filter to entries that have this field value (filterable custom fields).
  fieldKey?: string
  fieldValue?: string
  // Filter to entries referenced by (target of a relationship from) this entry.
  referencedById?: string
  collectionId?: string
  limit?: number
  offset?: number
}): Promise<ContentEntryListItem[]> {
  const {
    organizationId,
    campaignId,
    type,
    contentTypeId,
    search,
    visibility,
    sourceId,
    fieldKey,
    fieldValue,
    referencedById,
    limit = 100,
    offset = 0,
  } = params

  const conditions = []
  if (organizationId) conditions.push(eq(contentEntries.organizationId, organizationId))
  if (campaignId) conditions.push(eq(contentEntries.campaignId, campaignId))
  if (type) conditions.push(eq(contentEntries.type, type))
  if (contentTypeId) conditions.push(eq(contentEntries.contentTypeId, contentTypeId))
  if (visibility) conditions.push(eq(contentEntries.visibility, visibility))
  if (sourceId) conditions.push(eq(contentEntries.sourceId, sourceId))
  if (search) {
    conditions.push(
      sql`${contentEntries.searchVector} @@ plainto_tsquery('english', ${search})`
    )
  }

  // Sub-filter: entries matching a normalized custom field value.
  if (fieldKey && fieldValue) {
    const matching = db
      .select({ id: contentFieldValues.contentEntryId })
      .from(contentFieldValues)
      .where(
        and(
          eq(contentFieldValues.fieldKey, fieldKey),
          eq(contentFieldValues.valueText, fieldValue)
        )
      )
    conditions.push(inArray(contentEntries.id, matching))
  }

  // Sub-filter: entries that the given entry has a relationship to.
  if (referencedById) {
    const targets = db
      .select({ id: contentRelationships.targetEntryId })
      .from(contentRelationships)
      .where(eq(contentRelationships.sourceEntryId, referencedById))
    conditions.push(inArray(contentEntries.id, targets))
  }

  return db
    .select({
      entry: contentEntries,
      source: contentSources,
      contentType: {
        id: contentTypes.id,
        key: contentTypes.key,
        name: contentTypes.name,
        icon: contentTypes.icon,
      },
    })
    .from(contentEntries)
    .leftJoin(contentSources, eq(contentSources.id, contentEntries.sourceId))
    .leftJoin(contentTypes, eq(contentTypes.id, contentEntries.contentTypeId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(contentEntries.updatedAt))
    .limit(limit)
    .offset(offset)
}

export async function getContentEntryById(entryId: string) {
  const rows = await db
    .select({
      entry: contentEntries,
      source: contentSources,
      contentType: {
        id: contentTypes.id,
        key: contentTypes.key,
        name: contentTypes.name,
        icon: contentTypes.icon,
      },
    })
    .from(contentEntries)
    .leftJoin(contentSources, eq(contentSources.id, contentEntries.sourceId))
    .leftJoin(contentTypes, eq(contentTypes.id, contentEntries.contentTypeId))
    .where(eq(contentEntries.id, entryId))
    .limit(1)
  return rows[0] ?? null
}

// Lightweight list for reference pickers and relationship targets.
export async function getEntryOptions(organizationId: string) {
  return db
    .select({
      id: contentEntries.id,
      title: contentEntries.title,
      type: contentEntries.type,
    })
    .from(contentEntries)
    .where(eq(contentEntries.organizationId, organizationId))
    .orderBy(desc(contentEntries.updatedAt))
}

export async function getOrgForUser(userId: string) {
  const rows = await db
    .select({ organizationId: organizationMembers.organizationId })
    .from(organizationMembers)
    .where(eq(organizationMembers.userId, userId))
    .limit(1)
  return rows[0]?.organizationId ?? null
}
