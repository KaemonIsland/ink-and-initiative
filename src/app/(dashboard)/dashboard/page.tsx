import { auth } from "@/lib/auth"
import { getCampaignsForUser } from "@/features/campaigns/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export const metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const session = await auth()
  const campaigns = await getCampaignsForUser(session!.user!.id!)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${session?.user?.name?.split(" ")[0] ?? "Dungeon Master"}.`}
        actions={
          <Link href="/campaigns/new">
            <Button variant="primary">+ New Campaign</Button>
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.length === 0 ? (
          <div className="col-span-full">
            <PaperCard>
              <EmptyState
                icon="📖"
                title="No campaigns yet"
                description="Create your first campaign to start organizing your world, sessions, and content."
                action={
                  <Link href="/campaigns/new">
                    <Button variant="primary">Create Campaign</Button>
                  </Link>
                }
              />
            </PaperCard>
          </div>
        ) : (
          campaigns.map(({ campaign, role }) => (
            <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-5 shadow-xs hover:shadow-soft hover:border-border transition-all cursor-pointer group">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass font-sans">{campaign.system.replace(/_/g, " ")}</p>
                  <span className="text-xs text-ink-muted font-sans capitalize">{role}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink group-hover:text-leather transition-colors mb-1">
                  {campaign.name}
                </h3>
                {campaign.description && (
                  <p className="text-sm text-ink-muted font-sans line-clamp-2">{campaign.description}</p>
                )}
                <div className="mt-3 flex gap-2 flex-wrap">
                  <span className="inline-flex items-center rounded border border-border-soft bg-paper-deep px-2 py-0.5 text-xs text-ink-muted font-sans capitalize">
                    {campaign.tone}
                  </span>
                  <span className="inline-flex items-center rounded border border-border-soft bg-paper-deep px-2 py-0.5 text-xs text-ink-muted font-sans capitalize">
                    {campaign.magicLevel.replace("_", " ")} magic
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <PaperCard title="Quick Actions" eyebrow="Live Tools">
          <div className="flex flex-col gap-2">
            <Link href="/campaigns">
              <Button variant="ghost" className="w-full justify-start">📖 View All Campaigns</Button>
            </Link>
            <Link href="/sources">
              <Button variant="ghost" className="w-full justify-start">📜 Manage Source Library</Button>
            </Link>
          </div>
        </PaperCard>

        <PaperCard title="Getting Started" eyebrow="Guide">
          <ol className="text-sm text-ink-muted font-sans space-y-2 leading-relaxed">
            <li><span className="text-brass font-semibold">1.</span> Create a <Link href="/sources" className="underline text-ink hover:text-leather">Source</Link> (your homebrew, SRD 5.1, etc.)</li>
            <li><span className="text-brass font-semibold">2.</span> Create a <Link href="/campaigns/new" className="underline text-ink hover:text-leather">Campaign</Link> with tone and system settings</li>
            <li><span className="text-brass font-semibold">3.</span> Add NPCs, locations, and items to the Content Vault</li>
            <li><span className="text-brass font-semibold">4.</span> Build a Session Prep Board and generate a Shop</li>
          </ol>
        </PaperCard>
      </div>
    </div>
  )
}
