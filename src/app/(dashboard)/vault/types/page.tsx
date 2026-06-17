import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getContentTypes } from "@/features/content-types/queries"
import { createContentType } from "@/features/content-types/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"

export const metadata = { title: "Content Types" }

export default async function ContentTypesPage() {
  const session = await auth()
  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const types = await getContentTypes(org.id)

  const nameById = new Map(types.map((t) => [t.id, t.name]))

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Content Library"
        title="Content Types"
        subtitle="Templates that define what fields a kind of content has. Duplicate, extend, or invent your own."
        actions={
          <Link href="/vault"><Button size="sm" variant="ghost">← Library</Button></Link>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 mb-8">
        {types.map((t) => (
          <Link key={t.id} href={`/vault/types/${t.id}`}>
            <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all h-full">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-serif text-base font-semibold text-ink">{t.icon} {t.name}</h3>
                {t.isSystem ? <Badge>starter</Badge> : <Badge variant="brass">custom</Badge>}
              </div>
              {t.parentTypeId && (
                <p className="text-xs text-ink-muted font-sans">extends {nameById.get(t.parentTypeId) ?? "—"}</p>
              )}
              <p className="text-xs text-ink-muted/80 font-sans mt-1">
                {t.fields.length} field{t.fields.length === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <PaperCard title="Create a Content Type" eyebrow="New">
        <form action={createContentType} className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Name" name="name" required placeholder="e.g. Black Armor" />
            <Input label="Icon (emoji)" name="icon" placeholder="🖤" maxLength={4} />
          </div>
          <Select
            label="Extends (optional parent type)"
            name="parentTypeId"
            placeholder="No parent"
            options={types.map((t) => ({ value: t.id, label: t.name }))}
          />
          <Textarea label="Description" name="description" rows={2} placeholder="What is this kind of content for?" />

          <fieldset className="rounded border border-border-soft p-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans px-1">
              Behaviors
            </legend>
            <div className="grid gap-2 sm:grid-cols-2 mt-1">
              {[
                ["canAppearInLoot", "Can appear in loot"],
                ["canAppearInShops", "Can appear in shops"],
                ["canBeEquipped", "Can be equipped"],
                ["canBeReferencedByEncounters", "Can be referenced by encounters"],
                ["canBePlayerFacing", "Can be player-facing"],
                ["canHaveInstances", "Can have instances"],
                ["canBeReward", "Can be a reward"],
                ["canBeAssignedToCharacters", "Can be assigned to characters"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm font-sans text-ink">
                  <input type="checkbox" name={`behavior_${key}`} className="h-4 w-4 rounded border-border accent-leather" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <Button type="submit" variant="primary">Create Type</Button>
          </div>
        </form>
      </PaperCard>
    </div>
  )
}
