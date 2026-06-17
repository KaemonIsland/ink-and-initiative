"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { lootPools, lootPoolEntries, lootRollHistory } from "@/db/schema"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"

const poolSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  minLevel: z.coerce.number().int().min(1).max(20).optional(),
  maxLevel: z.coerce.number().int().min(1).max(20).optional(),
})

export async function createLootPool(campaignId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = poolSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    minLevel: formData.get("minLevel") || undefined,
    maxLevel: formData.get("maxLevel") || undefined,
  })

  const [pool] = await db
    .insert(lootPools)
    .values({
      campaignId,
      ...parsed,
      minLevel: parsed.minLevel ?? null,
      maxLevel: parsed.maxLevel ?? null,
    })
    .returning()

  revalidatePath(`/campaigns/${campaignId}/loot`)
  redirect(`/campaigns/${campaignId}/loot/${pool.id}`)
}

export async function addEntryToPool(poolId: string, campaignId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const contentEntryId = formData.get("contentEntryId") as string
  const weight = Number(formData.get("weight") ?? 1)
  const minQuantity = Number(formData.get("minQuantity") ?? 1)
  const maxQuantity = Number(formData.get("maxQuantity") ?? 1)
  const notes = (formData.get("notes") as string) || null

  await db.insert(lootPoolEntries).values({
    lootPoolId: poolId,
    contentEntryId,
    weight,
    minQuantity,
    maxQuantity,
    notes,
  })

  revalidatePath(`/campaigns/${campaignId}/loot/${poolId}`)
}

export async function removeEntryFromPool(entryId: string, poolId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(lootPoolEntries).where(eq(lootPoolEntries.id, entryId))
  revalidatePath(`/campaigns/${campaignId}/loot/${poolId}`)
}

type RolledItem = { contentEntryId: string; quantity: number; reason: string }

export async function rollLoot(poolId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const entries = await db
    .select()
    .from(lootPoolEntries)
    .where(eq(lootPoolEntries.lootPoolId, poolId))

  const eligible = entries.filter((e) => !e.excluded)
  if (eligible.length === 0) return

  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0)
  let roll = Math.floor(Math.random() * totalWeight)
  let selected = eligible[0]

  for (const entry of eligible) {
    roll -= entry.weight
    if (roll < 0) {
      selected = entry
      break
    }
  }

  const quantity =
    selected.minQuantity === selected.maxQuantity
      ? selected.minQuantity
      : selected.minQuantity +
        Math.floor(Math.random() * (selected.maxQuantity - selected.minQuantity + 1))

  const rolledItems: RolledItem[] = [
    {
      contentEntryId: selected.contentEntryId,
      quantity,
      reason: `Rolled from pool (weight ${selected.weight}/${totalWeight})`,
    },
  ]

  await db.insert(lootRollHistory).values({
    lootPoolId: poolId,
    rolledItems,
  })

  revalidatePath(`/campaigns/${campaignId}/loot/${poolId}`)
}

export async function deleteLootPool(poolId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(lootPools).where(eq(lootPools.id, poolId))
  revalidatePath(`/campaigns/${campaignId}/loot`)
  redirect(`/campaigns/${campaignId}/loot`)
}
