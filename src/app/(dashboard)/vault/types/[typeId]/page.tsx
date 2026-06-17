import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getContentTypes, getContentTypeById } from "@/features/content-types/queries"
import {
  updateContentType,
  deleteContentType,
  duplicateContentType,
  createTypeField,
  deleteTypeField,
} from "@/features/content-types/actions"
import { FIELD_TYPES, FIELD_TYPE_LABELS } from "@/features/content-types/definitions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"
import { notFound } from "next/navigation"

const BEHAVIORS: [string, string][] = [
  ["canAppearInLoot", "Can appear in loot"],
  ["canAppearInShops", "Can appear in shops"],
  ["canBeEquipped", "Can be equipped"],
  ["canBeReferencedByEncounters", "Can be referenced by encounters"],
  ["canBePlayerFacing", "Can be player-facing"],
  ["canHaveInstances", "Can have instances"],
  ["canBeReward", "Can be a reward"],
  ["canBeAssignedToCharacters", "Can be assigned to characters"],
  ["canContainCreatures", "Can contain creatures"],
  ["canContainLootPools", "Can contain loot pools"],
  ["canModifyEncounters", "Can modify encounter generation"],
]

export default async function ContentTypePage({
  params,
}: {
  params: Promise<{ typeId: string }>
}) {
  const { typeId } = await params
  const session = await auth()
  const org = await getOrCreatePersonalOrg(session!.user!.id!)

  const [type, allTypes] = await Promise.all([
    getContentTypeById(org.id, typeId),
    getContentTypes(org.id),
  ])
  if (!type) notFound()

  const behaviors = (type.behaviors ?? {}) as Record<string, boolean>
  const updateAction = updateContentType.bind(null, typeId)
  const addFieldAction = createTypeField.bind(null, typeId)
  const parentOptions = allTypes.filter((t) => t.id !== typeId)

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow="Content Type"
        title={`${type.icon ?? ""} ${type.name}`.trim()}
        subtitle={type.description ?? undefined}
        actions={
          <Link href="/vault/types"><Button size="sm" variant="ghost">← Types</Button></Link>
        }
      />

      <div className="flex gap-2 mb-6">
        {type.isSystem ? <Badge>starter</Badge> : <Badge variant="brass">custom</Badge>}
        <Badge variant="default">key: {type.key}</Badge>
      </div>

      {/* Fields */}
      <PaperCard eyebrow="Schema" title="Fields" className="mb-6">
        {type.fields.length === 0 ? (
          <p className="text-sm text-ink-muted font-sans italic mb-4">
            No fields yet. Add one below — or this type will inherit only its parent&apos;s fields.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border-soft mb-4">
            {type.fields.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <span className="text-sm font-medium text-ink font-sans">{f.label}</span>
                  <span className="ml-2 text-xs text-ink-muted font-sans">
                    {FIELD_TYPE_LABELS[f.fieldType as keyof typeof FIELD_TYPE_LABELS] ?? f.fieldType}
                  </span>
                  <div className="flex gap-1.5 mt-0.5">
                    {f.required && <Badge variant="wine">required</Badge>}
                    {f.filterable && <Badge variant="moss">filterable</Badge>}
                    {f.sortable && <Badge variant="blue">sortable</Badge>}
                  </div>
                </div>
                <form action={deleteTypeField.bind(null, typeId, f.id)}>
                  <button type="submit" className="text-xs text-ink-muted/60 hover:text-wine transition-colors" title="Delete field">✕</button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={addFieldAction} className="flex flex-col gap-3 border-t border-border-soft pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans">Add a field</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Label" name="label" required placeholder="e.g. Damage Dice" />
            <Select
              label="Field Type"
              name="fieldType"
              defaultValue="short_text"
              options={FIELD_TYPES.map((ft) => ({ value: ft, label: FIELD_TYPE_LABELS[ft] }))}
            />
          </div>
          <Textarea label="Description" name="description" rows={1} placeholder="Optional helper text." />
          <Textarea label="Options (for select / multi-select; one per line)" name="options" rows={2} placeholder={"radiant\nnecrotic\nfire"} />
          <div className="flex flex-wrap gap-4">
            {[
              ["required", "Required"],
              ["filterable", "Filterable"],
              ["sortable", "Sortable"],
              ["playerVisibleDefault", "Player-visible"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm font-sans text-ink">
                <input type="checkbox" name={key} className="h-4 w-4 rounded border-border accent-leather" />
                {label}
              </label>
            ))}
          </div>
          <div><Button type="submit" variant="secondary" size="sm">Add Field</Button></div>
        </form>
      </PaperCard>

      {/* Edit type */}
      <PaperCard title="Type Settings" className="mb-6">
        <form action={updateAction} className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Name" name="name" defaultValue={type.name} required />
            <Input label="Icon (emoji)" name="icon" defaultValue={type.icon ?? ""} maxLength={4} />
          </div>
          <Select
            label="Extends (parent type)"
            name="parentTypeId"
            defaultValue={type.parentTypeId ?? ""}
            placeholder="No parent"
            options={parentOptions.map((t) => ({ value: t.id, label: t.name }))}
          />
          <Textarea label="Description" name="description" defaultValue={type.description ?? ""} rows={2} />

          <fieldset className="rounded border border-border-soft p-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans px-1">Behaviors</legend>
            <div className="grid gap-2 sm:grid-cols-2 mt-1">
              {BEHAVIORS.map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm font-sans text-ink">
                  <input type="checkbox" name={`behavior_${key}`} defaultChecked={!!behaviors[key]} className="h-4 w-4 rounded border-border accent-leather" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div><Button type="submit" variant="primary">Save Settings</Button></div>
        </form>
      </PaperCard>

      <PaperCard eyebrow="Actions" title="Manage" className="mb-6">
        <div className="flex flex-wrap gap-3">
          <form action={duplicateContentType.bind(null, typeId)}>
            <Button type="submit" variant="secondary" size="sm">Duplicate Type</Button>
          </form>
          <form action={deleteContentType.bind(null, typeId)}>
            <Button type="submit" variant="danger" size="sm">Delete Type</Button>
          </form>
        </div>
        <p className="text-xs text-ink-muted font-sans mt-2">
          Deleting a type leaves its entries intact but unlinked from a template.
        </p>
      </PaperCard>
    </div>
  )
}
