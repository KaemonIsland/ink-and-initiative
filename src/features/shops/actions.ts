"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { shops, shopInventoryItems } from "@/db/schema"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { generateShop, type ShopGeneratorInput } from "@/lib/generators/shop-generator"

const shopGeneratorSchema = z.object({
  locationName: z.string().optional(),
  settlementSize: z.enum(["hamlet", "village", "town", "city", "metropolis"]),
  shopType: z.enum(["general", "weapon", "armor", "magic", "herbalist", "tavern", "curio", "blacksmith"]),
  partyLevel: z.coerce.number().int().min(1).max(20),
  partyGoldRange: z.enum(["poor", "modest", "comfortable", "wealthy", "loaded"]),
  tone: z.string().default("heroic"),
  spiciness: z.enum(["safe", "spicy", "cursed"]),
  rarityCap: z.enum(["common", "uncommon", "rare", "very_rare", "legendary"]),
})

export async function generateAndSaveShop(
  campaignId: string,
  campaignName: string,
  formData: FormData
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = shopGeneratorSchema.parse({
    locationName: formData.get("locationName") || undefined,
    settlementSize: formData.get("settlementSize"),
    shopType: formData.get("shopType"),
    partyLevel: formData.get("partyLevel") || 1,
    partyGoldRange: formData.get("partyGoldRange"),
    tone: formData.get("tone") || "heroic",
    spiciness: formData.get("spiciness"),
    rarityCap: formData.get("rarityCap"),
  })

  const generated = generateShop({ campaignName, ...parsed } as ShopGeneratorInput)

  const [shop] = await db
    .insert(shops)
    .values({
      campaignId,
      name: generated.name,
      shopType: generated.shopType,
      vibe: generated.vibe,
      shopkeeperName: generated.shopkeeperName,
      shopkeeperAppearance: generated.shopkeeperAppearance,
      shopkeeperPersonality: generated.shopkeeperPersonality,
      rumor: generated.rumor,
      complication: generated.complication,
      restockClock: generated.restockClock,
      savedToCanon: false,
    })
    .returning()

  if (generated.inventory.length > 0) {
    await db.insert(shopInventoryItems).values(
      generated.inventory.map((item, i) => ({
        shopId: shop.id,
        name: item.name,
        category: item.category,
        price: item.price,
        rarity: item.rarity,
        isHidden: item.isHidden,
        isPrivateReference: false,
        playerSafeDescription: item.playerSafeDescription,
        dmNotes: item.dmNotes ?? null,
        quantity: 1,
        sortOrder: i,
      }))
    )
  }

  revalidatePath(`/campaigns/${campaignId}/shops`)
  redirect(`/campaigns/${campaignId}/shops/${shop.id}`)
}

export async function saveShopToCanon(shopId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db
    .update(shops)
    .set({ savedToCanon: true, updatedAt: new Date() })
    .where(eq(shops.id, shopId))

  revalidatePath(`/campaigns/${campaignId}/shops/${shopId}`)
}

export async function deleteShop(shopId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(shops).where(eq(shops.id, shopId))
  revalidatePath(`/campaigns/${campaignId}/shops`)
  redirect(`/campaigns/${campaignId}/shops`)
}
