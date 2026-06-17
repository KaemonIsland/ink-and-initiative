import { auth } from "@/lib/auth"
import { getSessionWithSections } from "@/features/sessions/queries"
import { deleteSession, updateSession } from "@/features/sessions/actions"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PaperCard } from "@/components/ui/paper-card"
import Link from "next/link"
import { notFound } from "next/navigation"
import { SessionSectionEditor } from "./session-section-editor"

export default async function SessionPrepPage({
  params,
}: {
  params: Promise<{ campaignId: string; sessionId: string }>
}) {
  const { campaignId, sessionId } = await params
  const authSession = await auth()
  if (!authSession?.user?.id) notFound()

  const data = await getSessionWithSections(sessionId)
  if (!data) notFound()

  const { session, sections } = data
  const deleteAction = deleteSession.bind(null, sessionId, campaignId)

  const statusBadge: Record<string, "default" | "moss" | "blue" | "wine"> = {
    draft: "default",
    prepped: "moss",
    played: "blue",
    archived: "wine",
  }

  return (
    <div>
      <PageHeader
        eyebrow={session.sessionNumber ? `Session #${session.sessionNumber}` : "Session Prep"}
        title={session.title}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={statusBadge[session.status] ?? "default"}>{session.status}</Badge>
            <Link href={`/campaigns/${campaignId}/sessions`}>
              <Button size="sm" variant="ghost">← Sessions</Button>
            </Link>
          </div>
        }
      />

      {/* Status update */}
      <div className="mb-6">
        <PaperCard eyebrow="Status" noPad>
          <form
            action={updateSession.bind(null, sessionId, campaignId)}
            className="flex flex-wrap items-center gap-3 px-5 py-4"
          >
            <input type="hidden" name="title" value={session.title} />
            <input type="hidden" name="sessionNumber" value={session.sessionNumber ?? ""} />
            <span className="text-sm font-sans text-ink-muted">Mark as:</span>
            {(["draft", "prepped", "played", "archived"] as const).map((s) => (
              <button
                key={s}
                type="submit"
                name="status"
                value={s}
                className={[
                  "rounded border px-3 py-1.5 text-xs font-medium font-sans transition-colors capitalize",
                  session.status === s
                    ? "bg-leather text-paper-soft border-leather-deep"
                    : "bg-paper border-border text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                {s}
              </button>
            ))}
          </form>
        </PaperCard>
      </div>

      {/* Session sections */}
      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <PaperCard
            key={section.id}
            eyebrow={section.sectionType.replace(/_/g, " ")}
            title={section.title}
          >
            <SessionSectionEditor
              sectionId={section.id}
              sessionId={sessionId}
              campaignId={campaignId}
              initialContent={section.content}
              placeholder={`Add ${section.title.toLowerCase()}…`}
            />
          </PaperCard>
        ))}
      </div>

      {/* Delete */}
      <div className="mt-10">
        <PaperCard eyebrow="Careful" title="Danger Zone">
          <form action={deleteAction}>
            <Button type="submit" variant="danger" size="sm">Delete Session</Button>
          </form>
        </PaperCard>
      </div>
    </div>
  )
}
