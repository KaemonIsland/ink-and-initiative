import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { createSession } from "@/features/sessions/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "New Session" }

export default async function NewSessionPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const { campaign } = data
  const action = createSession.bind(null, campaignId)

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow={campaign.name}
        title="New Session"
        subtitle="Name it, number it, let the prep begin."
      />

      <PaperCard>
        <form action={action} className="flex flex-col gap-5">
          <Input
            label="Session Title"
            name="title"
            required
            placeholder="The Candle Under Ashford"
          />
          <Input
            label="Session Number"
            name="sessionNumber"
            type="number"
            min="1"
            placeholder="12"
            hint="Optional. Helps sort and label sessions."
          />
          <div className="flex items-center gap-3 pt-2 border-t border-border-soft">
            <Button type="submit" variant="primary">Create &amp; Open Prep Board</Button>
            <Link href={`/campaigns/${campaignId}/sessions`}>
              <Button type="button" variant="ghost">Cancel</Button>
            </Link>
          </div>
        </form>
      </PaperCard>
    </div>
  )
}
