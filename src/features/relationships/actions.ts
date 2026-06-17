"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db/client"
import {
  contentRelationships,
  contentRelationshipTypes,
  contentEntries,
} from "@/db/schema"
import { and, eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"

async function requireOrg() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")
  const org = await getOrCreatePersonalOrg(session.user.id)
  return org.id
}

function keyify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")
}

export async function addRelationship(
  sourceEntryId: string,
  revalidate: string,
  formData: FormData
) {
  const organizationId = await requireOrg()

  const targetEntryId = formData.get("targetEntryId") as string
  const relationshipType = (formData.get("relationshipType") as string) || "connected_to"
  if (!targetEntryId || targetEntryId === sourceEntryId) return

  // Confirm both entries belong to this org before linking.
  const entries = await db
    .select({ id: contentEntries.id })
    .from(contentEntries)
    .where(eq(contentEntries.organizationId, organizationId))
  const owned = new Set(entries.map((e) => e.id))
  if (!owned.has(sourceEntryId) || !owned.has(targetEntryId)) return

  const metadataRaw = (formData.get("metadata") as string) || ""
  let metadata: unknown = {}
  if (metadataRaw.trim()) {
    try {
      metadata = JSON.parse(metadataRaw)
    } catch {
      metadata = { note: metadataRaw }
    }
  }

  await db.insert(contentRelationships).values({
    organizationId,
    sourceEntryId,
    targetEntryId,
    relationshipType,
    label: (formData.get("label") as string) || null,
    notes: (formData.get("notes") as string) || null,
    visibility: (formData.get("visibility") as string) || "campaign",
    metadata: metadata as Record<string, unknown>,
  })

  revalidatePath(revalidate)
}

export async function removeRelationship(
  relationshipId: string,
  revalidate: string
) {
  const organizationId = await requireOrg()
  await db
    .delete(contentRelationships)
    .where(
      and(
        eq(contentRelationships.id, relationshipId),
        eq(contentRelationships.organizationId, organizationId)
      )
    )
  revalidatePath(revalidate)
}

export async function createRelationshipType(formData: FormData) {
  const organizationId = await requireOrg()
  const label = (formData.get("label") as string)?.trim()
  if (!label) return
  await db
    .insert(contentRelationshipTypes)
    .values({
      organizationId,
      key: keyify(label),
      label,
      inverseLabel: (formData.get("inverseLabel") as string) || label,
      isSystem: false,
    })
    .onConflictDoNothing()
  revalidatePath("/vault")
}
