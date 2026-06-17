import { auth } from "@/lib/auth"
import { getSourceById } from "@/features/sources/queries"
import { getContentEntries, getOrgForUser } from "@/features/content/queries"
import { deleteSource, updateSource } from "@/features/sources/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import Link from "next/link"
import { notFound } from "next/navigation"

const SOURCE_TYPE_LABELS: Record<string, { label: string; variant: "default" | "leather" | "moss" | "wine" | "brass" | "blue" }> = {
  srd:                { label: "SRD / CC",          variant: "moss" },
  original_homebrew:  { label: "Original Homebrew", variant: "leather" },
  private_reference:  { label: "Private Reference", variant: "wine" },
  third_party_private:{ label: "3rd Party Private", variant: "wine" },
  licensed_partner:   { label: "Licensed Partner",  variant: "brass" },
  external_link:      { label: "External Link",     variant: "blue" },
}

const TYPE_META: Record<string, { label: string; icon: string; variant: "default" | "leather" | "moss" | "wine" | "brass" | "blue" }> = {
  item:               { label: "Item",     icon: "⚔",  variant: "brass" },
  npc:                { label: "NPC",      icon: "🧙",  variant: "leather" },
  location:           { label: "Location", icon: "🗺",  variant: "blue" },
  shop:               { label: "Shop",     icon: "🏪",  variant: "moss" },
  loot_table:         { label: "Loot",     icon: "💎",  variant: "brass" },
  encounter_template: { label: "Encounter",icon: "⚔",  variant: "wine" },
  note:               { label: "Note",     icon: "📝",  variant: "default" },
}

export default async function SourceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ sourceId: string }>
  searchParams: Promise<{ type?: string }>
}) {
  const { sourceId } = await params
  const { type } = await searchParams
  const session = await auth()

  const [source, orgId] = await Promise.all([
    getSourceById(sourceId),
    getOrgForUser(session!.user!.id!),
  ])

  if (!source) notFound()

  const entries = orgId
    ? await getContentEntries({ organizationId: orgId, sourceId, type })
    : []

  const typeInfo = SOURCE_TYPE_LABELS[source.sourceType] ?? { label: source.sourceType, variant: "default" as const }
  const updateAction = updateSource.bind(null, sourceId)
  const deleteAction = deleteSource.bind(null, sourceId)

  return (
    <div>
      <PageHeader
        eyebrow="Source Library"
        title={source.name}
        subtitle={source.attributionText ?? undefined}
        actions={
          <Link href="/sources">
            <Button size="sm" variant="ghost">← All Sources</Button>
          </Link>
        }
      />

      <div className="flex gap-2 mb-8 flex-wrap">
        <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
        {source.publicSharingAllowed ? (
          <Badge variant="moss">Public Sharing OK</Badge>
        ) : (
          <Badge variant="wine">Private Only</Badge>
        )}
        <Badge variant="default">{source.visibilityDefault} default</Badge>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        {/* Edit form */}
        <div className="flex flex-col gap-6">
          <PaperCard eyebrow="Edit" title="Source Details">
            <form action={updateAction} className="flex flex-col gap-4">
              <Input label="Source Name" name="name" defaultValue={source.name} required />
              <Select
                label="Source Type"
                name="sourceType"
                defaultValue={source.sourceType}
                options={[
                  { value: "srd",                 label: "SRD / Creative Commons" },
                  { value: "original_homebrew",   label: "Original Homebrew" },
                  { value: "private_reference",   label: "Private Reference (paid book)" },
                  { value: "third_party_private", label: "Third Party (private)" },
                  { value: "licensed_partner",    label: "Licensed Partner" },
                  { value: "external_link",       label: "External Link / Reference" },
                ]}
              />
              <Select
                label="Default Visibility"
                name="visibilityDefault"
                defaultValue={source.visibilityDefault}
                options={[
                  { value: "private", label: "🔒 Private" },
                  { value: "campaign", label: "👥 Campaign" },
                  { value: "public", label: "🌐 Public" },
                ]}
              />
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="publicSharingAllowed"
                  id="publicSharingAllowed"
                  value="true"
                  defaultChecked={source.publicSharingAllowed ?? false}
                  className="rounded border-border"
                />
                <label htmlFor="publicSharingAllowed" className="text-sm font-sans text-ink">
                  Public sharing allowed
                </label>
              </div>
              <Textarea
                label="Attribution Text"
                name="attributionText"
                defaultValue={source.attributionText ?? ""}
                placeholder='"System Reference Document 5.1 by Wizards of the Coast, CC BY 4.0"'
                rows={2}
              />
              <Input
                label="External URL"
                name="externalUrl"
                type="url"
                defaultValue={source.externalUrl ?? ""}
                placeholder="https://example.com/srd"
              />
              <Button type="submit" variant="primary">Save Changes</Button>
            </form>
          </PaperCard>

          <PaperCard eyebrow="Careful" title="Danger Zone">
            <p className="text-xs font-sans text-ink-muted mb-3">
              Deleting a source removes it from all associated content entries.
            </p>
            <form action={deleteAction}>
              <Button type="submit" variant="danger" size="sm">Delete Source</Button>
            </form>
          </PaperCard>
        </div>

        {/* Associated content */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Content
              <span className="ml-2 text-sm font-sans font-normal text-ink-muted">({entries.length})</span>
            </h2>
            <Link href={`/vault/new?sourceId=${sourceId}`}>
              <Button variant="secondary" size="sm">+ New Entry</Button>
            </Link>
          </div>

          {/* Type filters */}
          <div className="mb-4 flex flex-wrap gap-2">
            <Link href={`/sources/${sourceId}`}>
              <button className={["rounded border px-3 py-1.5 text-xs font-medium font-sans transition-colors", !type ? "bg-leather text-paper-soft border-leather-deep" : "bg-paper border-border text-ink-muted hover:text-ink"].join(" ")}>All</button>
            </Link>
            {Object.entries(TYPE_META).map(([t, meta]) => (
              <Link key={t} href={`/sources/${sourceId}?type=${t}`}>
                <button className={["rounded border px-3 py-1.5 text-xs font-medium font-sans transition-colors", type === t ? "bg-leather text-paper-soft border-leather-deep" : "bg-paper border-border text-ink-muted hover:text-ink"].join(" ")}>
                  {meta.icon} {meta.label}
                </button>
              </Link>
            ))}
          </div>

          {entries.length === 0 ? (
            <PaperCard>
              <EmptyState
                icon="📜"
                title="No content from this source yet"
                description="Create entries in the library and assign this source to them."
                action={
                  <Link href={`/vault/new`}>
                    <Button variant="primary">+ New Entry</Button>
                  </Link>
                }
              />
            </PaperCard>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {entries.map(({ entry }) => {
                const meta = TYPE_META[entry.type]
                return (
                  <Link key={entry.id} href={`/vault/${entry.id}`}>
                    <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer h-full">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <Badge variant={meta?.variant}>{meta?.icon} {meta?.label}</Badge>
                        <Badge variant={entry.visibility === "private" ? "wine" : entry.visibility === "public" ? "moss" : "default"}>
                          {entry.visibility}
                        </Badge>
                      </div>
                      <h3 className="font-serif text-base font-semibold text-ink group-hover:text-leather transition-colors mb-1">
                        {entry.title}
                      </h3>
                      {entry.summary && (
                        <p className="text-xs text-ink-muted font-sans line-clamp-2">{entry.summary}</p>
                      )}
                      {entry.campaignId && (
                        <p className="mt-2 text-xs text-brass font-sans">Campaign linked</p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
