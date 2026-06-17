"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { contentSources } from "@/db/schema"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"

const sourceSchema = z.object({
  name: z.string().min(1).max(100),
  sourceType: z.enum([
    "srd",
    "original_homebrew",
    "private_reference",
    "third_party_private",
    "licensed_partner",
    "external_link",
  ]),
  licenseType: z.string().default("personal"),
  visibilityDefault: z.enum(["private", "campaign", "public"]).default("private"),
  publicSharingAllowed: z.boolean().default(false),
  attributionText: z.string().max(500).optional(),
  externalUrl: z.string().url().optional().or(z.literal("")),
})

export async function createSource(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = sourceSchema.parse({
    name: formData.get("name"),
    sourceType: formData.get("sourceType"),
    licenseType: formData.get("licenseType") || "personal",
    visibilityDefault: formData.get("visibilityDefault") || "private",
    publicSharingAllowed: formData.get("publicSharingAllowed") === "true",
    attributionText: formData.get("attributionText") || undefined,
    externalUrl: formData.get("externalUrl") || undefined,
  })

  const org = await getOrCreatePersonalOrg(session.user.id)

  await db.insert(contentSources).values({
    organizationId: org.id,
    ...parsed,
    externalUrl: parsed.externalUrl || null,
    attributionText: parsed.attributionText || null,
  })

  revalidatePath("/sources")
  redirect("/sources")
}

export async function updateSource(sourceId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = sourceSchema.parse({
    name: formData.get("name"),
    sourceType: formData.get("sourceType"),
    licenseType: formData.get("licenseType") || "personal",
    visibilityDefault: formData.get("visibilityDefault") || "private",
    publicSharingAllowed: formData.get("publicSharingAllowed") === "true",
    attributionText: formData.get("attributionText") || undefined,
    externalUrl: formData.get("externalUrl") || undefined,
  })

  await db
    .update(contentSources)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(contentSources.id, sourceId))

  revalidatePath("/sources")
  revalidatePath(`/sources/${sourceId}`)
  redirect(`/sources/${sourceId}`)
}

export async function deleteSource(sourceId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(contentSources).where(eq(contentSources.id, sourceId))
  revalidatePath("/sources")
  redirect("/sources")
}
