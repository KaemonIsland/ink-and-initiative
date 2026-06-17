"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { db } from "@/db/client"
import { contentCollections, contentCollectionEntries } from "@/db/schema"
import { and, eq, max } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"

async function requireOrg() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")
  const org = await getOrCreatePersonalOrg(session.user.id)
  return org.id
}

export async function createCollection(
  options: { campaignId?: string; redirectTo?: string },
  formData: FormData
) {
  const organizationId = await requireOrg()
  const name = z.string().min(1).max(120).parse(formData.get("name"))

  const [collection] = await db
    .insert(contentCollections)
    .values({
      organizationId,
      campaignId: options.campaignId ?? null,
      name,
      description: (formData.get("description") as string) || null,
    })
    .returning()

  revalidatePath("/vault/collections")
  redirect(options.redirectTo ?? `/vault/collections/${collection.id}`)
}

export async function updateCollectionMetadata(
  collectionId: string,
  formData: FormData
) {
  const organizationId = await requireOrg()
  const metadataRaw = (formData.get("metadata") as string) || ""
  let metadata: Record<string, unknown> = {}
  if (metadataRaw.trim()) {
    try {
      metadata = JSON.parse(metadataRaw)
    } catch {
      metadata = { notes: metadataRaw }
    }
  }

  await db
    .update(contentCollections)
    .set({
      name: (formData.get("name") as string) || undefined,
      description: (formData.get("description") as string) || null,
      metadata,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contentCollections.id, collectionId),
        eq(contentCollections.organizationId, organizationId)
      )
    )

  revalidatePath(`/vault/collections/${collectionId}`)
}

export async function addEntryToCollection(
  collectionId: string,
  revalidate: string,
  formData: FormData
) {
  await requireOrg()
  const contentEntryId = formData.get("contentEntryId") as string
  if (!contentEntryId) return

  const [{ value: maxOrder }] = await db
    .select({ value: max(contentCollectionEntries.sortOrder) })
    .from(contentCollectionEntries)
    .where(eq(contentCollectionEntries.collectionId, collectionId))

  await db
    .insert(contentCollectionEntries)
    .values({
      collectionId,
      contentEntryId,
      sortOrder: (maxOrder ?? 0) + 1,
    })
    .onConflictDoNothing()

  revalidatePath(revalidate)
}

export async function removeEntryFromCollection(
  membershipId: string,
  revalidate: string
) {
  await requireOrg()
  await db
    .delete(contentCollectionEntries)
    .where(eq(contentCollectionEntries.id, membershipId))
  revalidatePath(revalidate)
}

export async function deleteCollection(collectionId: string) {
  const organizationId = await requireOrg()
  await db
    .delete(contentCollections)
    .where(
      and(
        eq(contentCollections.id, collectionId),
        eq(contentCollections.organizationId, organizationId)
      )
    )
  revalidatePath("/vault/collections")
  redirect("/vault/collections")
}
