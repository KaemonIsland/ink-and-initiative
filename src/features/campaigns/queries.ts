import { db } from "@/db/client"
import { campaigns, campaignMembers, organizations, organizationMembers } from "@/db/schema"
import { eq, and, desc } from "drizzle-orm"

export async function getCampaignsForUser(userId: string) {
  return db
    .select({
      campaign: campaigns,
      role: campaignMembers.role,
    })
    .from(campaigns)
    .innerJoin(campaignMembers, eq(campaignMembers.campaignId, campaigns.id))
    .where(eq(campaignMembers.userId, userId))
    .orderBy(desc(campaigns.updatedAt))
}

export async function getCampaignById(campaignId: string, userId: string) {
  const rows = await db
    .select({
      campaign: campaigns,
      role: campaignMembers.role,
    })
    .from(campaigns)
    .innerJoin(
      campaignMembers,
      and(
        eq(campaignMembers.campaignId, campaigns.id),
        eq(campaignMembers.userId, userId)
      )
    )
    .where(eq(campaigns.id, campaignId))
    .limit(1)

  return rows[0] ?? null
}

export async function getOrCreatePersonalOrg(userId: string) {
  const existing = await db
    .select({ org: organizations })
    .from(organizations)
    .innerJoin(
      organizationMembers,
      and(
        eq(organizationMembers.organizationId, organizations.id),
        eq(organizationMembers.userId, userId),
        eq(organizationMembers.role, "owner")
      )
    )
    .limit(1)

  if (existing[0]) return existing[0].org

  const [org] = await db
    .insert(organizations)
    .values({
      name: "My Workspace",
      slug: `user-${userId.slice(0, 8)}`,
    })
    .returning()

  await db.insert(organizationMembers).values({
    organizationId: org.id,
    userId,
    role: "owner",
  })

  return org
}
