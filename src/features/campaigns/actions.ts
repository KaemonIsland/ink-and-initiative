"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { campaigns, campaignMembers } from "@/db/schema"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "./queries"

const createCampaignSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  system: z.enum(["dnd_5e", "dnd_2024", "system_agnostic"]),
  tone: z.enum(["heroic", "grim", "cozy", "weird", "deadly"]),
  magicLevel: z.enum(["low", "standard", "high", "ridiculous"]),
  economyLevel: z.enum(["stingy", "standard", "generous"]),
})

export async function createCampaign(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = createCampaignSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    system: formData.get("system"),
    tone: formData.get("tone"),
    magicLevel: formData.get("magicLevel"),
    economyLevel: formData.get("economyLevel"),
  })

  const org = await getOrCreatePersonalOrg(session.user.id)

  const [campaign] = await db
    .insert(campaigns)
    .values({
      organizationId: org.id,
      name: parsed.name,
      description: parsed.description,
      system: parsed.system,
      tone: parsed.tone,
      magicLevel: parsed.magicLevel,
      economyLevel: parsed.economyLevel,
    })
    .returning()

  await db.insert(campaignMembers).values({
    campaignId: campaign.id,
    userId: session.user.id,
    role: "owner",
  })

  redirect(`/campaigns/${campaign.id}`)
}

const updateCampaignSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  system: z.enum(["dnd_5e", "dnd_2024", "system_agnostic"]),
  tone: z.enum(["heroic", "grim", "cozy", "weird", "deadly"]),
  magicLevel: z.enum(["low", "standard", "high", "ridiculous"]),
  economyLevel: z.enum(["stingy", "standard", "generous"]),
  defaultVisibility: z.enum(["private", "campaign", "public"]),
})

export async function updateCampaign(campaignId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = updateCampaignSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    system: formData.get("system"),
    tone: formData.get("tone"),
    magicLevel: formData.get("magicLevel"),
    economyLevel: formData.get("economyLevel"),
    defaultVisibility: formData.get("defaultVisibility"),
  })

  await db
    .update(campaigns)
    .set({ ...parsed, updatedAt: new Date() })
    .where(eq(campaigns.id, campaignId))

  revalidatePath(`/campaigns/${campaignId}`)
  revalidatePath(`/campaigns/${campaignId}/settings`)
}

export async function deleteCampaign(campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(campaigns).where(eq(campaigns.id, campaignId))
  redirect("/campaigns")
}
