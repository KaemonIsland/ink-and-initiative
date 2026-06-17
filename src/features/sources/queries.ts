import { db } from "@/db/client"
import { contentSources, organizationMembers } from "@/db/schema"
import { eq, and, desc } from "drizzle-orm"

export async function getSourcesForUser(userId: string) {
  return db
    .select({ source: contentSources })
    .from(contentSources)
    .innerJoin(
      organizationMembers,
      and(
        eq(organizationMembers.organizationId, contentSources.organizationId),
        eq(organizationMembers.userId, userId)
      )
    )
    .orderBy(desc(contentSources.createdAt))
}

export async function getSourceById(sourceId: string) {
  const rows = await db
    .select()
    .from(contentSources)
    .where(eq(contentSources.id, sourceId))
    .limit(1)
  return rows[0] ?? null
}
