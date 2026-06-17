import { db } from "@/db/client"
import { campaignSessions, sessionSections, sessionContentLinks, contentEntries } from "@/db/schema"
import { eq, asc, desc } from "drizzle-orm"

export async function getSessionsForCampaign(campaignId: string) {
  return db
    .select()
    .from(campaignSessions)
    .where(eq(campaignSessions.campaignId, campaignId))
    .orderBy(desc(campaignSessions.createdAt))
}

export async function getSessionWithSections(sessionId: string) {
  const session = await db
    .select()
    .from(campaignSessions)
    .where(eq(campaignSessions.id, sessionId))
    .limit(1)

  if (!session[0]) return null

  const sections = await db
    .select()
    .from(sessionSections)
    .where(eq(sessionSections.sessionId, sessionId))
    .orderBy(asc(sessionSections.sortOrder))

  const links = await db
    .select({ link: sessionContentLinks, entry: contentEntries })
    .from(sessionContentLinks)
    .innerJoin(contentEntries, eq(contentEntries.id, sessionContentLinks.contentEntryId))
    .where(eq(sessionContentLinks.sessionId, sessionId))

  return { session: session[0], sections, links }
}

export const SESSION_SECTION_TYPES = [
  { type: "strong_start", title: "Strong Start", icon: "⚡", order: 0 },
  { type: "scenes", title: "Likely Scenes", icon: "🎭", order: 1 },
  { type: "secrets", title: "Secrets & Clues", icon: "🔍", order: 2 },
  { type: "npcs", title: "NPCs", icon: "🧙", order: 3 },
  { type: "locations", title: "Locations", icon: "🗺", order: 4 },
  { type: "encounters", title: "Encounters", icon: "⚔", order: 5 },
  { type: "shops", title: "Shops", icon: "🏪", order: 6 },
  { type: "loot", title: "Loot & Rewards", icon: "💎", order: 7 },
  { type: "threads", title: "Open Threads", icon: "🧵", order: 8 },
  { type: "recap", title: "Player Recap", icon: "📖", order: 9 },
  { type: "dm_notes", title: "DM Notes", icon: "📝", order: 10 },
  { type: "panic", title: "Panic Drawer", icon: "🚨", order: 11 },
]
