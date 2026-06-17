import { db } from "@/db/client"
import {
  contentCollections,
  contentCollectionEntries,
  contentEntries,
} from "@/db/schema"
import { asc, desc, eq } from "drizzle-orm"

export type CollectionRow = typeof contentCollections.$inferSelect

export async function getCollections(
  organizationId: string,
  campaignId?: string
): Promise<Array<CollectionRow & { entryCount: number }>> {
  const collections = await db
    .select()
    .from(contentCollections)
    .where(eq(contentCollections.organizationId, organizationId))
    .orderBy(desc(contentCollections.updatedAt))

  const filtered = campaignId
    ? collections.filter((c) => c.campaignId === campaignId)
    : collections

  const counts = await db
    .select({
      collectionId: contentCollectionEntries.collectionId,
      count: contentCollectionEntries.id,
    })
    .from(contentCollectionEntries)

  const countByCollection = new Map<string, number>()
  for (const row of counts) {
    countByCollection.set(
      row.collectionId,
      (countByCollection.get(row.collectionId) ?? 0) + 1
    )
  }

  return filtered.map((c) => ({
    ...c,
    entryCount: countByCollection.get(c.id) ?? 0,
  }))
}

export async function getCollectionById(
  organizationId: string,
  collectionId: string
) {
  const [collection] = await db
    .select()
    .from(contentCollections)
    .where(eq(contentCollections.id, collectionId))
    .limit(1)

  if (!collection || collection.organizationId !== organizationId) return null

  const entries = await db
    .select({
      membershipId: contentCollectionEntries.id,
      sortOrder: contentCollectionEntries.sortOrder,
      notes: contentCollectionEntries.notes,
      entry: contentEntries,
    })
    .from(contentCollectionEntries)
    .innerJoin(
      contentEntries,
      eq(contentEntries.id, contentCollectionEntries.contentEntryId)
    )
    .where(eq(contentCollectionEntries.collectionId, collectionId))
    .orderBy(asc(contentCollectionEntries.sortOrder))

  return { collection, entries }
}

// Collections an entry belongs to — surfaced on the entry detail page.
export async function getCollectionsForEntry(entryId: string) {
  return db
    .select({
      membershipId: contentCollectionEntries.id,
      collection: contentCollections,
    })
    .from(contentCollectionEntries)
    .innerJoin(
      contentCollections,
      eq(contentCollections.id, contentCollectionEntries.collectionId)
    )
    .where(eq(contentCollectionEntries.contentEntryId, entryId))
}
