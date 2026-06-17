"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { campaignSessions, sessionSections } from "@/db/schema"
import { eq, and } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { SESSION_SECTION_TYPES } from "./queries"

const sessionSchema = z.object({
  title: z.string().min(1).max(200),
  sessionNumber: z.coerce.number().int().positive().optional(),
  status: z.enum(["draft", "prepped", "played", "archived"]).default("draft"),
  recap: z.string().optional(),
  dmNotes: z.string().optional(),
})

export async function createSession(campaignId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = sessionSchema.parse({
    title: formData.get("title"),
    sessionNumber: formData.get("sessionNumber") || undefined,
    status: "draft",
  })

  const [created] = await db
    .insert(campaignSessions)
    .values({
      campaignId,
      ...parsed,
      sessionNumber: parsed.sessionNumber ?? null,
    })
    .returning()

  await db.insert(sessionSections).values(
    SESSION_SECTION_TYPES.map((st) => ({
      sessionId: created.id,
      sectionType: st.type,
      title: st.title,
      sortOrder: st.order,
      content: "",
    }))
  )

  revalidatePath(`/campaigns/${campaignId}/sessions`)
  redirect(`/campaigns/${campaignId}/sessions/${created.id}`)
}

export async function updateSession(
  sessionId: string,
  campaignId: string,
  formData: FormData
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const parsed = sessionSchema.parse({
    title: formData.get("title"),
    sessionNumber: formData.get("sessionNumber") || undefined,
    status: formData.get("status") || "draft",
    recap: formData.get("recap") || undefined,
    dmNotes: formData.get("dmNotes") || undefined,
  })

  await db
    .update(campaignSessions)
    .set({ ...parsed, sessionNumber: parsed.sessionNumber ?? null, updatedAt: new Date() })
    .where(eq(campaignSessions.id, sessionId))

  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}`)
}

export async function updateSessionSection(
  sectionId: string,
  sessionId: string,
  campaignId: string,
  formData: FormData
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const content = (formData.get("content") as string) ?? ""

  await db
    .update(sessionSections)
    .set({ content })
    .where(eq(sessionSections.id, sectionId))

  revalidatePath(`/campaigns/${campaignId}/sessions/${sessionId}`)
}

export async function deleteSession(sessionId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db.delete(campaignSessions).where(eq(campaignSessions.id, sessionId))
  revalidatePath(`/campaigns/${campaignId}/sessions`)
  redirect(`/campaigns/${campaignId}/sessions`)
}
