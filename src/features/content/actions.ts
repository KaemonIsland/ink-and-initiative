"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { db } from "@/db/client"
import { contentEntries } from "@/db/schema"
import { eq, sql } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import {
  getContentTypes,
  resolveTypeFields,
  type ContentTypeFieldRow,
  type ContentTypeWithFields,
} from "@/features/content-types/queries"
import { MULTI_VALUE_FIELD_TYPES } from "@/features/content-types/definitions"
import { syncFieldValues } from "./field-sync"

function determineInitialSafetyStatus(params: {
  sourceType?: string
  visibility: string
}): string {
  if (params.visibility === "private") return "private_only"
  if (params.sourceType === "private_reference") return "blocked"
  if (params.sourceType === "third_party_private") return "blocked"
  if (params.sourceType === "srd") return "needs_review"
  return "private_only"
}

const baseSchema = z.object({
  contentTypeId: z.string().uuid(),
  title: z.string().min(1).max(200),
  summary: z.string().max(500).optional(),
  body: z.string().optional(),
  visibility: z.enum(["private", "campaign", "public"]).default("campaign"),
  sourceId: z.string().uuid().optional(),
  privateNotes: z.string().optional(),
})

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

// Pull the dynamic `field_<key>` values out of the form, respecting each field's
// type (multi-valued fields collect all submitted values).
function collectFields(
  formData: FormData,
  fieldDefs: ContentTypeFieldRow[]
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const def of fieldDefs) {
    const name = `field_${def.key}`
    if (MULTI_VALUE_FIELD_TYPES.includes(def.fieldType as never)) {
      const values = formData
        .getAll(name)
        .map((v) => String(v))
        .filter(Boolean)
      if (values.length) out[def.key] = values
    } else if (def.fieldType === "boolean") {
      out[def.key] = formData.get(name) === "on"
    } else {
      const value = formData.get(name)
      if (value) out[def.key] = String(value)
    }
  }
  return out
}

async function resolveType(organizationId: string, contentTypeId: string) {
  const types = await getContentTypes(organizationId)
  const byId = new Map<string, ContentTypeWithFields>(types.map((t) => [t.id, t]))
  const type = byId.get(contentTypeId)
  if (!type) throw new Error("Unknown content type")
  return { type, fieldDefs: resolveTypeFields(type, byId) }
}

export async function createContentEntry(
  options: { campaignId?: string; redirectTo?: string },
  formData: FormData
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const org = await getOrCreatePersonalOrg(session.user.id)
  const parsed = baseSchema.parse({
    contentTypeId: formData.get("contentTypeId"),
    title: formData.get("title"),
    summary: formData.get("summary") || undefined,
    body: formData.get("body") || undefined,
    visibility: formData.get("visibility") || "campaign",
    sourceId: formData.get("sourceId") || undefined,
    privateNotes: formData.get("privateNotes") || undefined,
  })

  const { type, fieldDefs } = await resolveType(org.id, parsed.contentTypeId)
  const fields = collectFields(formData, fieldDefs)

  const [entry] = await db
    .insert(contentEntries)
    .values({
      organizationId: org.id,
      campaignId: options.campaignId ?? null,
      contentTypeId: type.id,
      type: type.key, // keep legacy column in sync
      title: parsed.title,
      summary: parsed.summary,
      body: parsed.body,
      visibility: parsed.visibility,
      privateNotes: parsed.privateNotes,
      slug: slugify(parsed.title),
      sourceId: parsed.sourceId ?? null,
      structuredData: fields,
      publicSafetyStatus: determineInitialSafetyStatus({
        visibility: parsed.visibility,
      }),
      createdById: session.user.id,
      updatedById: session.user.id,
    })
    .returning()

  await db
    .update(contentEntries)
    .set({
      searchVector: sql`to_tsvector('english', ${entry.title} || ' ' || coalesce(${entry.summary}, '') || ' ' || coalesce(${entry.body}, ''))`,
    })
    .where(eq(contentEntries.id, entry.id))

  await syncFieldValues({
    organizationId: org.id,
    contentEntryId: entry.id,
    fields,
    fieldDefs,
  })

  const returnPath = options.redirectTo ?? `/vault/${entry.id}`
  revalidatePath("/vault")
  if (options.campaignId) revalidatePath(`/campaigns/${options.campaignId}/vault`)
  redirect(returnPath)
}

export async function updateContentEntry(
  entryId: string,
  redirectTo: string,
  formData: FormData
) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const org = await getOrCreatePersonalOrg(session.user.id)
  const parsed = baseSchema.parse({
    contentTypeId: formData.get("contentTypeId"),
    title: formData.get("title"),
    summary: formData.get("summary") || undefined,
    body: formData.get("body") || undefined,
    visibility: formData.get("visibility") || "campaign",
    sourceId: formData.get("sourceId") || undefined,
    privateNotes: formData.get("privateNotes") || undefined,
  })

  const { type, fieldDefs } = await resolveType(org.id, parsed.contentTypeId)
  const fields = collectFields(formData, fieldDefs)

  await db
    .update(contentEntries)
    .set({
      contentTypeId: type.id,
      type: type.key,
      title: parsed.title,
      summary: parsed.summary,
      body: parsed.body,
      visibility: parsed.visibility,
      privateNotes: parsed.privateNotes,
      slug: slugify(parsed.title),
      sourceId: parsed.sourceId ?? null,
      structuredData: fields,
      updatedById: session.user.id,
      updatedAt: new Date(),
      searchVector: sql`to_tsvector('english', ${parsed.title} || ' ' || coalesce(${parsed.summary ?? ""}, '') || ' ' || coalesce(${parsed.body ?? ""}, ''))`,
    })
    .where(eq(contentEntries.id, entryId))

  await syncFieldValues({
    organizationId: org.id,
    contentEntryId: entryId,
    fields,
    fieldDefs,
  })

  revalidatePath("/vault")
  revalidatePath(`/vault/${entryId}`)
  redirect(redirectTo)
}

export async function linkEntryToCampaign(entryId: string, campaignId: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  await db
    .update(contentEntries)
    .set({ campaignId, updatedAt: new Date() })
    .where(eq(contentEntries.id, entryId))

  revalidatePath("/vault")
  revalidatePath(`/vault/${entryId}`)
  revalidatePath(`/campaigns/${campaignId}/vault`)
}

export async function deleteContentEntry(entryId: string, redirectTo: string) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")

  const [entry] = await db
    .select({ campaignId: contentEntries.campaignId })
    .from(contentEntries)
    .where(eq(contentEntries.id, entryId))
    .limit(1)

  await db.delete(contentEntries).where(eq(contentEntries.id, entryId))

  revalidatePath("/vault")
  if (entry?.campaignId) revalidatePath(`/campaigns/${entry.campaignId}/vault`)
  redirect(redirectTo)
}
