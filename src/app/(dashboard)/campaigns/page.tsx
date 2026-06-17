import { auth } from "@/lib/auth"
import { getCampaignsForUser } from "@/features/campaigns/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export const metadata = { title: "Campaigns" }

const systemLabels: Record<string, string> = {
  dnd_5e: "D&D 5e",
  dnd_2024: "D&D 2024",
  system_agnostic: "System Agnostic",
}

export default async function CampaignsPage() {
  const session = await auth()
  const campaigns = await getCampaignsForUser(session!.user!.id!)

  return (
    <div>
      <PageHeader
        title="Campaigns"
        subtitle="All your active worlds."
        actions={
          <Link href="/campaigns/new">
            <Button variant="primary">+ New Campaign</Button>
          </Link>
        }
      />

      {campaigns.length === 0 ? (
        <PaperCard>
          <EmptyState
            icon="📖"
            title="No campaigns yet"
            description="Create your first campaign to start building your world."
            action={
              <Link href="/campaigns/new">
                <Button variant="primary">Create Campaign</Button>
              </Link>
            }
          />
        </PaperCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map(({ campaign, role }) => (
            <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-5 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brass font-sans">
                  {systemLabels[campaign.system] ?? campaign.system}
                </p>
                <h3 className="font-serif text-xl font-semibold text-ink group-hover:text-leather mb-1 transition-colors">
                  {campaign.name}
                </h3>
                {campaign.description && (
                  <p className="text-sm text-ink-muted font-sans line-clamp-2 mb-3">
                    {campaign.description}
                  </p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex gap-2">
                    <span className="inline-flex rounded border border-border-soft bg-paper-deep px-2 py-0.5 text-xs text-ink-muted font-sans capitalize">
                      {campaign.tone}
                    </span>
                    <span className="inline-flex rounded border border-border-soft bg-paper-deep px-2 py-0.5 text-xs text-ink-muted font-sans capitalize">
                      {campaign.economyLevel} economy
                    </span>
                  </div>
                  <span className="text-xs text-ink-muted font-sans capitalize">{role}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
