import { createCampaign } from "@/features/campaigns/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"

export const metadata = { title: "New Campaign" }

export default function NewCampaignPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow="Campaigns"
        title="New Campaign"
        subtitle="Set the tone and rules before you start building."
      />

      <PaperCard>
        <form action={createCampaign} className="flex flex-col gap-5">
          <Input label="Campaign Name" name="name" placeholder="The Sunken Crown" required />
          <Textarea
            label="Description"
            name="description"
            placeholder="A brief note about the world, the stakes, or the vibe."
            rows={3}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Game System"
              name="system"
              options={[
                { value: "dnd_5e", label: "D&D 5e (2014)" },
                { value: "dnd_2024", label: "D&D 2024 (One D&D)" },
                { value: "system_agnostic", label: "System Agnostic" },
              ]}
            />
            <Select
              label="Tone"
              name="tone"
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
              options={[
                { value: "stingy", label: "Stingy" },
                { value: "standard", label: "Standard" },
                { value: "generous", label: "Generous" },
              ]}
            />
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border-soft">
            <Button type="submit" variant="primary">Create Campaign</Button>
            <Link href="/campaigns">
              <Button type="button" variant="ghost">Cancel</Button>
            </Link>
          </div>
        </form>
      </PaperCard>
    </div>
  )
}
