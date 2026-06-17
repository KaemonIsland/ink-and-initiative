import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { getSessionsForCampaign } from "@/features/sessions/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "Sessions" }

const statusBadge: Record<string, "default" | "moss" | "leather" | "wine" | "brass" | "blue"> = {
  draft: "default",
  prepped: "moss",
  played: "blue",
  archived: "wine",
}

export default async function SessionsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const sessions = await getSessionsForCampaign(campaignId)
  const { campaign } = data

  return (
    <div>
      <PageHeader
        eyebrow={campaign.name}
        title="Sessions"
        subtitle="Plan and track each session of your campaign."
        actions={
          <Link href={`/campaigns/${campaignId}/sessions/new`}>
            <Button variant="primary">+ New Session</Button>
          </Link>
        }
      />

      {sessions.length === 0 ? (
        <PaperCard>
          <EmptyState
            icon="📅"
            title="No sessions yet"
            description="Create a session prep board to start planning your next adventure."
            action={
              <Link href={`/campaigns/${campaignId}/sessions/new`}>
                <Button variant="primary">Create Session</Button>
              </Link>
            }
          />
        </PaperCard>
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((s) => (
            <Link key={s.id} href={`/campaigns/${campaignId}/sessions/${s.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {s.sessionNumber && (
                        <span className="text-xs font-semibold text-brass font-sans">#{s.sessionNumber}</span>
                      )}
                      <Badge variant={statusBadge[s.status]}>{s.status}</Badge>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-ink group-hover:text-leather transition-colors">
                      {s.title}
                    </h3>
                    {s.scheduledFor && (
                      <p className="text-xs text-ink-muted font-sans mt-1">
                        {new Date(s.scheduledFor).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className="text-ink-muted text-sm font-sans shrink-0">View prep →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
