import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { getSessionsForCampaign } from "@/features/sessions/queries"
import { getContentEntries } from "@/features/content/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"
import { notFound } from "next/navigation"

export async function generateMetadata({ params }: { params: Promise<{ campaignId: string }> }) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session?.user?.id ?? "")
  return { title: data?.campaign.name ?? "Campaign" }
}

const systemLabels: Record<string, string> = {
  dnd_5e: "D&D 5e",
  dnd_2024: "D&D 2024",
  system_agnostic: "System Agnostic",
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()

  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const { campaign } = data

  const [sessions, recentContent] = await Promise.all([
    getSessionsForCampaign(campaignId),
    getContentEntries({ campaignId, limit: 6 }),
  ])

  const nextSession = sessions.find((s) => s.status === "draft" || s.status === "prepped")
  const recentNpcs = recentContent.filter((r) => r.entry.type === "npc").slice(0, 3)
  const recentLocations = recentContent.filter((r) => r.entry.type === "location").slice(0, 3)

  return (
    <div>
      <PageHeader
        eyebrow={systemLabels[campaign.system] ?? campaign.system}
        title={campaign.name}
        subtitle={campaign.description ?? undefined}
        actions={
          <Link href={`/campaigns/${campaignId}/sessions/new`}>
            <Button variant="primary">+ New Session</Button>
          </Link>
        }
      />

      <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
        {[
          { label: "Tone", value: campaign.tone },
          { label: "Magic", value: campaign.magicLevel.replace("_", " ") },
          { label: "Economy", value: campaign.economyLevel },
        ].map((item) => (
          <div key={item.label} className="rounded border border-border-soft bg-paper-soft px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted font-sans mb-1">{item.label}</p>
            <p className="font-serif text-base font-semibold text-ink capitalize">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Next Session */}
        <PaperCard
          eyebrow="Session Prep"
          title="Next Session"
          actions={
            <Link href={`/campaigns/${campaignId}/sessions/new`}>
              <Button size="sm" variant="secondary">+ Add</Button>
            </Link>
          }
        >
          {nextSession ? (
            <Link href={`/campaigns/${campaignId}/sessions/${nextSession.id}`}>
              <div className="rounded border border-border-soft bg-paper p-3 hover:border-border transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-base font-semibold text-ink">{nextSession.title}</span>
                  <Badge variant={nextSession.status === "prepped" ? "moss" : "default"}>
                    {nextSession.status}
                  </Badge>
                </div>
                {nextSession.sessionNumber && (
                  <p className="text-xs text-ink-muted font-sans mt-1">Session #{nextSession.sessionNumber}</p>
                )}
              </div>
            </Link>
          ) : (
            <p className="text-sm text-ink-muted font-sans">No upcoming sessions. Create one to start planning.</p>
          )}

          {sessions.length > 0 && (
            <Link href={`/campaigns/${campaignId}/sessions`} className="mt-3 flex items-center text-xs text-leather font-sans hover:underline">
              View all {sessions.length} sessions →
            </Link>
          )}
        </PaperCard>

        {/* Quick Buttons */}
        <PaperCard eyebrow="Live Tools" title="Panic Drawer">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Generate Shop", href: `/campaigns/${campaignId}/shops`, icon: "🏪" },
              { label: "Roll Loot", href: `/campaigns/${campaignId}/loot`, icon: "💎" },
              { label: "Content Vault", href: `/campaigns/${campaignId}/vault`, icon: "🗝" },
              { label: "Campaign Settings", href: `/campaigns/${campaignId}/settings`, icon: "⚙" },
            ].map((item) => (
              <Link key={item.label} href={item.href}>
                <Button variant="secondary" className="w-full justify-start text-xs" size="sm">
                  {item.icon} {item.label}
                </Button>
              </Link>
            ))}
          </div>
        </PaperCard>

        {/* Recent NPCs */}
        <PaperCard
          eyebrow="Content Vault"
          title="Recent NPCs"
          actions={
            <Link href={`/campaigns/${campaignId}/vault/new?type=npc`}>
              <Button size="sm" variant="secondary">+ Add</Button>
            </Link>
          }
        >
          {recentNpcs.length === 0 ? (
            <p className="text-sm text-ink-muted font-sans">No NPCs yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {recentNpcs.map(({ entry }) => (
                <li key={entry.id}>
                  <Link href={`/campaigns/${campaignId}/vault/${entry.id}`} className="text-sm text-ink hover:text-leather font-sans">
                    {entry.title}
                    {entry.summary && <span className="text-ink-muted ml-2 text-xs">— {entry.summary}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/campaigns/${campaignId}/vault?type=npc`} className="mt-3 flex text-xs text-leather font-sans hover:underline">
            All NPCs →
          </Link>
        </PaperCard>

        {/* Recent Locations */}
        <PaperCard
          eyebrow="Content Vault"
          title="Locations"
          actions={
            <Link href={`/campaigns/${campaignId}/vault/new?type=location`}>
              <Button size="sm" variant="secondary">+ Add</Button>
            </Link>
          }
        >
          {recentLocations.length === 0 ? (
            <p className="text-sm text-ink-muted font-sans">No locations yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {recentLocations.map(({ entry }) => (
                <li key={entry.id}>
                  <Link href={`/campaigns/${campaignId}/vault/${entry.id}`} className="text-sm text-ink hover:text-leather font-sans">
                    {entry.title}
                    {entry.summary && <span className="text-ink-muted ml-2 text-xs">— {entry.summary}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href={`/campaigns/${campaignId}/vault?type=location`} className="mt-3 flex text-xs text-leather font-sans hover:underline">
            All Locations →
          </Link>
        </PaperCard>
      </div>
    </div>
  )
}
