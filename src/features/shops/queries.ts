import { db } from "@/db/client"
import { shops, shopInventoryItems } from "@/db/schema"
import { eq, desc } from "drizzle-orm"

export async function getShopsForCampaign(campaignId: string) {
  return db
    .select()
    .from(shops)
    .where(eq(shops.campaignId, campaignId))
    .orderBy(desc(shops.updatedAt))
}

export async function getShopWithInventory(shopId: string) {
  const [shop] = await db
    .select()
    .from(shops)
    .where(eq(shops.id, shopId))
    .limit(1)

  if (!shop) return null

  const inventory = await db
    .select()
    .from(shopInventoryItems)
    .where(eq(shopInventoryItems.shopId, shopId))
    .orderBy(shopInventoryItems.sortOrder)

  return { shop, inventory }
}
