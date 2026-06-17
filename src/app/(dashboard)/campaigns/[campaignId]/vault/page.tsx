import { auth } from "@/lib/auth"
import { getCampaignById, getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getContentEntries } from "@/features/content/queries"
import { getResolvedContentTypes } from "@/features/content-types/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "Content Vault" }

function chip(active: boolean) {
  return [
    "rounded border px-3 py-1.5 text-xs font-medium font-sans transition-colors",
    active
      ? "bg-leather text-paper-soft border-leather-deep"
      : "bg-paper border-border text-ink-muted hover:text-ink",
  ].join(" ")
}

export default async function VaultPage({
  params,
  searchParams,
}: {
  params: Promise<{ campaignId: string }>
  searchParams: Promise<{ type?: string; search?: string; sourceId?: string }>
}) {
  const { campaignId } = await params
  const { type, search, sourceId } = await searchParams

  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const [entries, types] = await Promise.all([
    getContentEntries({ campaignId, type, search, sourceId }),
    getResolvedContentTypes(org.id),
  ])

  const typeByKey = new Map(types.map((t) => [t.key, t]))
  const { campaign } = data

  return (
    <div>
      <PageHeader
        eyebrow={campaign.name}
        title="Content Vault"
        subtitle="Items, NPCs, locations, and any custom content you create."
        actions={
          <Link href={`/campaigns/${campaignId}/vault/new${type ? `?type=${type}` : ""}`}>
            <Button variant="primary">+ New Entry</Button>
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href={`/campaigns/${campaignId}/vault`}>
          <button className={chip(!type)}>All</button>
        </Link>
        {types.map((t) => (
          <Link key={t.id} href={`/campaigns/${campaignId}/vault?type=${t.key}`}>
            <button className={chip(type === t.key)}>{t.icon} {t.name}</button>
          </Link>
        ))}
      </div>

      {entries.length === 0 ? (
        <PaperCard>
          <EmptyState
            icon={type ? typeByKey.get(type)?.icon ?? "🗝" : "🗝"}
            title={`No ${type ? typeByKey.get(type)?.name ?? "entries" : "entries"} yet`}
            description="Add content to your vault to start building your campaign world."
            action={
              <Link href={`/campaigns/${campaignId}/vault/new${type ? `?type=${type}` : ""}`}>
                <Button variant="primary">+ New Entry</Button>
              </Link>
            }
          />
        </PaperCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {entries.map(({ entry, source, contentType }) => (
            <Link key={entry.id} href={`/campaigns/${campaignId}/vault/${entry.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer h-full">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant="leather">{contentType?.icon} {contentType?.name ?? entry.type}</Badge>
                  <Badge variant={entry.visibility === "private" ? "wine" : entry.visibility === "public" ? "moss" : "default"}>
                    {entry.visibility}
                  </Badge>
                </div>
                <h3 className="font-serif text-base font-semibold text-ink group-hover:text-leather mb-1 transition-colors">
                  {entry.title}
                </h3>
                {entry.summary && (
                  <p className="text-xs text-ink-muted font-sans line-clamp-2">{entry.summary}</p>
                )}
                {source && <p className="mt-2 text-xs text-ink-muted/60 font-sans">{source.name}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
