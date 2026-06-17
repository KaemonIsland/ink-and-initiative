import { db } from "@/db/client"
import { lootPools, lootPoolEntries, contentEntries, lootRollHistory } from "@/db/schema"
import { eq, desc } from "drizzle-orm"

export async function getLootPoolsForCampaign(campaignId: string) {
  return db
    .select()
    .from(lootPools)
    .where(eq(lootPools.campaignId, campaignId))
    .orderBy(desc(lootPools.updatedAt))
}

export async function getLootPoolWithEntries(poolId: string) {
  const [pool] = await db
    .select()
    .from(lootPools)
    .where(eq(lootPools.id, poolId))
    .limit(1)

  if (!pool) return null

  const entries = await db
    .select({
      entry: lootPoolEntries,
      content: contentEntries,
    })
    .from(lootPoolEntries)
    .innerJoin(contentEntries, eq(contentEntries.id, lootPoolEntries.contentEntryId))
    .where(eq(lootPoolEntries.lootPoolId, poolId))

  const history = await db
    .select()
    .from(lootRollHistory)
    .where(eq(lootRollHistory.lootPoolId, poolId))
    .orderBy(desc(lootRollHistory.rolledAt))
    .limit(10)

  return { pool, entries, history }
}
