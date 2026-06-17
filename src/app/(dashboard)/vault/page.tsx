import { auth } from "@/lib/auth"
import { getContentEntries, getOrgForUser } from "@/features/content/queries"
import { getResolvedContentTypes } from "@/features/content-types/queries"
import { getSourcesForUser } from "@/features/sources/queries"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export const metadata = { title: "Content Library" }

function chip(active: boolean) {
  return [
    "rounded border px-3 py-1.5 text-xs font-medium font-sans transition-colors",
    active
      ? "bg-leather text-paper-soft border-leather-deep"
      : "bg-paper border-border text-ink-muted hover:text-ink",
  ].join(" ")
}

export default async function VaultPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; search?: string; sourceId?: string }>
}) {
  const { type, search, sourceId } = await searchParams
  const session = await auth()
  // Seeds the starter taxonomy on first visit.
  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const orgId = (await getOrgForUser(session!.user!.id!)) ?? org.id

  const [entries, types, sources] = await Promise.all([
    getContentEntries({ organizationId: orgId, type, search, sourceId }),
    getResolvedContentTypes(orgId),
    getSourcesForUser(session!.user!.id!),
  ])

  const typeByKey = new Map(types.map((t) => [t.key, t]))

  return (
    <div>
      <PageHeader
        title="Content Library"
        subtitle="Everything you've created — any type, across all campaigns."
        actions={
          <div className="flex gap-2">
            <Link href="/vault/collections"><Button variant="ghost">📦 Collections</Button></Link>
            <Link href="/vault/types"><Button variant="ghost">⚙ Types</Button></Link>
            <Link href="/vault/new"><Button variant="primary">+ New Entry</Button></Link>
          </div>
        }
      />

      {/* Type filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/vault"><button className={chip(!type)}>All</button></Link>
        {types.map((t) => (
          <Link key={t.id} href={`/vault?type=${t.key}`}>
            <button className={chip(type === t.key)}>
              {t.icon} {t.name}
            </button>
          </Link>
        ))}
      </div>

      {/* Source filter */}
      {sources.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2 items-center">
          <span className="text-xs text-ink-muted font-sans">Source:</span>
          {sourceId && (
            <Link href={`/vault${type ? `?type=${type}` : ""}`}>
              <button className="rounded border px-2 py-1 text-xs font-medium font-sans bg-leather text-paper-soft border-leather-deep">× Clear</button>
            </Link>
          )}
          {sources.map(({ source }) => (
            <Link key={source.id} href={`/vault?${type ? `type=${type}&` : ""}sourceId=${source.id}`}>
              <button className={["rounded border px-2 py-1 text-xs font-sans transition-colors", sourceId === source.id ? "bg-brass text-paper-soft border-brass" : "bg-paper border-border text-ink-muted hover:text-ink"].join(" ")}>
                {source.name}
              </button>
            </Link>
          ))}
        </div>
      )}

      {entries.length === 0 ? (
        <PaperCard>
          <EmptyState
            icon={type ? typeByKey.get(type)?.icon ?? "🗝" : "🗝"}
            title="Nothing here yet"
            description="Your content library is empty. Create items, NPCs, locations — or invent your own type — to start building your world."
            action={<Link href="/vault/new"><Button variant="primary">+ New Entry</Button></Link>}
          />
        </PaperCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {entries.map(({ entry, source, contentType }) => (
            <Link key={entry.id} href={`/vault/${entry.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer h-full">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant="leather">{contentType?.icon} {contentType?.name ?? entry.type}</Badge>
                  <Badge variant={entry.visibility === "private" ? "wine" : entry.visibility === "public" ? "moss" : "default"}>
                    {entry.visibility}
                  </Badge>
                </div>
                <h3 className="font-serif text-base font-semibold text-ink group-hover:text-leather transition-colors mb-1">{entry.title}</h3>
                {entry.summary && <p className="text-xs text-ink-muted font-sans line-clamp-2">{entry.summary}</p>}
                <div className="mt-2 flex gap-2 flex-wrap">
                  {source && <span className="text-xs text-ink-muted/60 font-sans">{source.name}</span>}
                  {entry.campaignId && <span className="text-xs text-brass font-sans">Campaign linked</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
