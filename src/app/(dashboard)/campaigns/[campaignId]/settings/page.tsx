import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { updateCampaign, deleteCampaign } from "@/features/campaigns/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { notFound } from "next/navigation"

export const metadata = { title: "Campaign Settings" }

export default async function CampaignSettingsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const { campaign } = data
  const updateAction = updateCampaign.bind(null, campaignId)
  const deleteAction = deleteCampaign.bind(null, campaignId)

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow={campaign.name} title="Campaign Settings" />

      <PaperCard title="Details" className="mb-6">
        <form action={updateAction} className="flex flex-col gap-5">
          <Input label="Name" name="name" defaultValue={campaign.name} required />
          <Textarea
            label="Description"
            name="description"
            defaultValue={campaign.description ?? ""}
            rows={3}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Game System"
              name="system"
              defaultValue={campaign.system}
              options={[
                { value: "dnd_5e", label: "D&D 5e (2014)" },
                { value: "dnd_2024", label: "D&D 2024" },
                { value: "system_agnostic", label: "System Agnostic" },
              ]}
            />
            <Select
              label="Tone"
              name="tone"
              defaultValue={campaign.tone}
              options={[
                { value: "heroic", label: "Heroic" },
                { value: "grim", label: "Grim" },
                { value: "cozy", label: "Cozy" },
                { value: "weird", label: "Weird" },
                { value: "deadly", label: "Deadly" },
              ]}
            />
            <Select
              label="Magic Level"
              name="magicLevel"
              defaultValue={campaign.magicLevel}
              options={[
                { value: "low", label: "Low" },
                { value: "standard", label: "Standard" },
                { value: "high", label: "High" },
                { value: "ridiculous", label: "Ridiculous" },
              ]}
            />
            <Select
              label="Economy"
              name="economyLevel"
              defaultValue={campaign.economyLevel}
              options={[
                { value: "stingy", label: "Stingy" },
                { value: "standard", label: "Standard" },
                { value: "generous", label: "Generous" },
              ]}
            />
            <Select
              label="Default Visibility"
              name="defaultVisibility"
              defaultValue={campaign.defaultVisibility}
              options={[
                { value: "private", label: "Private (DM only)" },
                { value: "campaign", label: "Campaign (members)" },
                { value: "public", label: "Public" },
              ]}
            />
          </div>
          <div className="pt-2 border-t border-border-soft">
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </PaperCard>

      <PaperCard title="Danger Zone" eyebrow="Careful">
        <p className="text-sm text-ink-muted font-sans mb-4">
          Deleting a campaign removes all sessions, content entries, shops, and loot pools permanently.
        </p>
        <form action={deleteAction}>
          <Button type="submit" variant="danger" size="sm">Delete Campaign</Button>
        </form>
      </PaperCard>
    </div>
  )
}
