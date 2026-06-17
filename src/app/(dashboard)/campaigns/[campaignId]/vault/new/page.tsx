import { auth } from "@/lib/auth"
import { getCampaignById, getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getSourcesForUser } from "@/features/sources/queries"
import { createContentEntry } from "@/features/content/actions"
import { getEntryOptions } from "@/features/content/queries"
import { getResolvedContentTypes } from "@/features/content-types/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { DynamicEntryFields } from "@/components/forms/dynamic-entry-fields"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "New Content Entry" }

export default async function NewVaultEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ campaignId: string }>
  searchParams: Promise<{ type?: string }>
}) {
  const { campaignId } = await params
  const { type: typeKey } = await searchParams

  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const [types, entryOptions, sources] = await Promise.all([
    getResolvedContentTypes(org.id),
    getEntryOptions(org.id),
    getSourcesForUser(session!.user!.id!),
  ])

  const initialType =
    types.find((t) => t.key === (typeKey ?? "item")) ?? types.find((t) => t.key === "generic") ?? types[0]

  const action = createContentEntry.bind(null, {
    campaignId,
    redirectTo: `/campaigns/${campaignId}/vault`,
  })

  const { campaign } = data

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow={campaign.name}
        title="New Content Entry"
        subtitle="Add something to your campaign vault."
      />

      <PaperCard>
        <form action={action} className="flex flex-col gap-5">
          <DynamicEntryFields
            types={types}
            initialTypeId={initialType?.id ?? ""}
            entryOptions={entryOptions}
          />

          <div className="border-t border-border-soft pt-4 flex flex-col gap-4">
            <Input label="Title" name="title" required placeholder="e.g. Mira Voss" />
            <Textarea label="Summary" name="summary" placeholder="One-liner shown in lists." rows={2} />
            <Textarea label="Body / Description" name="body" placeholder="Full description, lore, mechanics…" rows={5} />
            <Textarea label="Private DM Notes" name="privateNotes" placeholder="Secrets, foreshadowing, future plans…" rows={3} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-border-soft pt-4">
            <Select
              label="Visibility"
              name="visibility"
              defaultValue={campaign.defaultVisibility}
              options={[
                { value: "private", label: "🔒 Private (DM only)" },
                { value: "campaign", label: "👥 Campaign" },
                { value: "public", label: "🌐 Public" },
              ]}
            />
            {sources.length > 0 && (
              <Select
                label="Source"
                name="sourceId"
                placeholder="No source"
                options={sources.map(({ source }) => ({ value: source.id, label: source.name }))}
              />
            )}
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border-soft">
            <Button type="submit" variant="primary">Create Entry</Button>
            <Link href={`/campaigns/${campaignId}/vault`}>
              <Button type="button" variant="ghost">Cancel</Button>
            </Link>
          </div>
        </form>
      </PaperCard>
    </div>
  )
}
