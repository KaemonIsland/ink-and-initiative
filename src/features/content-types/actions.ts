"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { db } from "@/db/client"
import { contentTypes, contentTypeFields } from "@/db/schema"
import { and, eq, max } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { FIELD_TYPES } from "./definitions"

function keyify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
}

async function requireOrg() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Unauthorized")
  const org = await getOrCreatePersonalOrg(session.user.id)
  return org.id
}

async function uniqueTypeKey(organizationId: string, base: string) {
  const existing = await db
    .select({ key: contentTypes.key })
    .from(contentTypes)
    .where(eq(contentTypes.organizationId, organizationId))
  const taken = new Set(existing.map((r) => r.key))
  let key = base || "type"
  let i = 2
  while (taken.has(key)) key = `${base}_${i++}`
  return key
}

const behaviorKeys = [
  "canAppearInLoot",
  "canAppearInShops",
  "canBeEquipped",
  "canBeReferencedByEncounters",
  "canBePlayerFacing",
  "canHaveInstances",
  "canBeReward",
  "canBeAssignedToCharacters",
  "canContainCreatures",
  "canContainLootPools",
  "canModifyEncounters",
] as const

function readBehaviors(formData: FormData): Record<string, boolean> {
  const behaviors: Record<string, boolean> = {}
  for (const k of behaviorKeys) {
    if (formData.get(`behavior_${k}`) === "on") behaviors[k] = true
  }
  return behaviors
}

export async function createContentType(formData: FormData) {
  const organizationId = await requireOrg()

  const name = z.string().min(1).max(80).parse(formData.get("name"))
  const parentTypeId = (formData.get("parentTypeId") as string) || null
  const icon = (formData.get("icon") as string) || null
  const description = (formData.get("description") as string) || null

  const key = await uniqueTypeKey(organizationId, keyify(name))

  const [{ value: maxOrder }] = await db
    .select({ value: max(contentTypes.sortOrder) })
    .from(contentTypes)
    .where(eq(contentTypes.organizationId, organizationId))

  const [type] = await db
    .insert(contentTypes)
    .values({
      organizationId,
      key,
      name,
      icon,
      description,
      parentTypeId,
      isSystem: false,
      behaviors: readBehaviors(formData),
      sortOrder: (maxOrder ?? 0) + 1,
    })
    .returning()

  revalidatePath("/vault/types")
  redirect(`/vault/types/${type.id}`)
}

export async function updateContentType(typeId: string, formData: FormData) {
  const organizationId = await requireOrg()

  const name = z.string().min(1).max(80).parse(formData.get("name"))
  const parentTypeId = (formData.get("parentTypeId") as string) || null

  await db
    .update(contentTypes)
    .set({
      name,
      icon: (formData.get("icon") as string) || null,
      description: (formData.get("description") as string) || null,
      // A type cannot be its own parent.
      parentTypeId: parentTypeId === typeId ? null : parentTypeId,
      behaviors: readBehaviors(formData),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contentTypes.id, typeId),
        eq(contentTypes.organizationId, organizationId)
      )
    )

  revalidatePath("/vault/types")
  revalidatePath(`/vault/types/${typeId}`)
}

export async function duplicateContentType(typeId: string) {
  const organizationId = await requireOrg()

  const [original] = await db
    .select()
    .from(contentTypes)
    .where(
      and(
        eq(contentTypes.id, typeId),
        eq(contentTypes.organizationId, organizationId)
      )
    )
    .limit(1)
  if (!original) throw new Error("Content type not found")

  const key = await uniqueTypeKey(organizationId, keyify(`${original.key}_copy`))

  const [copy] = await db
    .insert(contentTypes)
    .values({
      organizationId,
      key,
      name: `${original.name} (Copy)`,
      pluralName: original.pluralName,
      icon: original.icon,
      color: original.color,
      description: original.description,
      parentTypeId: original.parentTypeId,
      isSystem: false,
      behaviors: original.behaviors as Record<string, boolean>,
      sortOrder: original.sortOrder + 1,
    })
    .returning()

  const fields = await db
    .select()
    .from(contentTypeFields)
    .where(eq(contentTypeFields.contentTypeId, typeId))

  if (fields.length) {
    await db.insert(contentTypeFields).values(
      fields.map((f) => ({
        contentTypeId: copy.id,
        label: f.label,
        key: f.key,
        fieldType: f.fieldType,
        description: f.description,
        required: f.required,
        filterable: f.filterable,
        sortable: f.sortable,
        playerVisibleDefault: f.playerVisibleDefault,
        config: f.config as Record<string, unknown>,
        sortOrder: f.sortOrder,
      }))
    )
  }

  revalidatePath("/vault/types")
  redirect(`/vault/types/${copy.id}`)
}

export async function deleteContentType(typeId: string) {
  const organizationId = await requireOrg()
  await db
    .delete(contentTypes)
    .where(
      and(
        eq(contentTypes.id, typeId),
        eq(contentTypes.organizationId, organizationId)
      )
    )
  revalidatePath("/vault/types")
  redirect("/vault/types")
}

const fieldSchema = z.object({
  label: z.string().min(1).max(80),
  fieldType: z.enum(FIELD_TYPES),
  description: z.string().max(300).optional(),
})

export async function createTypeField(typeId: string, formData: FormData) {
  await requireOrg()

  const parsed = fieldSchema.parse({
    label: formData.get("label"),
    fieldType: formData.get("fieldType"),
    description: formData.get("description") || undefined,
  })

  const existing = await db
    .select({ key: contentTypeFields.key })
    .from(contentTypeFields)
    .where(eq(contentTypeFields.contentTypeId, typeId))
  const taken = new Set(existing.map((r) => r.key))
  let key = keyify(parsed.label) || "field"
  let i = 2
  while (taken.has(key)) key = `${keyify(parsed.label)}_${i++}`

  const optionsRaw = (formData.get("options") as string) || ""
  const options = optionsRaw
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean)

  await db.insert(contentTypeFields).values({
    contentTypeId: typeId,
    label: parsed.label,
    key,
    fieldType: parsed.fieldType,
    description: parsed.description ?? null,
    required: formData.get("required") === "on",
    filterable: formData.get("filterable") === "on",
    sortable: formData.get("sortable") === "on",
    playerVisibleDefault: formData.get("playerVisibleDefault") === "on",
    config: options.length ? { options } : {},
    sortOrder: existing.length,
  })

  revalidatePath(`/vault/types/${typeId}`)
}

export async function deleteTypeField(typeId: string, fieldId: string) {
  await requireOrg()
  await db
    .delete(contentTypeFields)
    .where(eq(contentTypeFields.id, fieldId))
  revalidatePath(`/vault/types/${typeId}`)
}
