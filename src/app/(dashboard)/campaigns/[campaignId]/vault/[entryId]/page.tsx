import { auth } from "@/lib/auth"
import { getContentEntryById, getEntryOptions } from "@/features/content/queries"
import { deleteContentEntry, updateContentEntry } from "@/features/content/actions"
import { getResolvedContentTypes } from "@/features/content-types/queries"
import { getEntryRelationships, getRelationshipTypes } from "@/features/relationships/queries"
import { getCollectionsForEntry } from "@/features/collections/queries"
import { getSourcesForUser } from "@/features/sources/queries"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { DynamicEntryFields } from "@/components/forms/dynamic-entry-fields"
import { EntryFieldsDisplay } from "@/components/content/entry-fields-display"
import { ReferencedContent } from "@/components/content/referenced-content"
import { AddRelationshipForm } from "@/components/content/add-relationship-form"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function VaultEntryPage({
  params,
}: {
  params: Promise<{ campaignId: string; entryId: string }>
}) {
  const { campaignId, entryId } = await params
  const session = await auth()
  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const vaultPath = `/campaigns/${campaignId}/vault`

  const [data, types, entryOptions, relationships, relationshipTypes, collections, sources] =
    await Promise.all([
      getContentEntryById(entryId),
      getResolvedContentTypes(org.id),
      getEntryOptions(org.id),
      getEntryRelationships(org.id, entryId),
      getRelationshipTypes(org.id),
      getCollectionsForEntry(entryId),
      getSourcesForUser(session!.user!.id!),
    ])

  if (!data) notFound()

  const { entry, source, contentType } = data
  const fields = (entry.structuredData ?? {}) as Record<string, unknown>
  const resolvedType = types.find((t) => t.id === entry.contentTypeId)
  const refTitles = Object.fromEntries(entryOptions.map((o) => [o.id, o.title]))

  const updateAction = updateContentEntry.bind(null, entryId, vaultPath)
  const deleteAction = deleteContentEntry.bind(null, entryId, vaultPath)
  const detailPath = `${vaultPath}/${entryId}`

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow={`${contentType?.icon ?? "📄"} ${contentType?.name ?? entry.type.replace(/_/g, " ")}`}
        title={entry.title}
        subtitle={entry.summary ?? undefined}
        actions={
          <Link href={vaultPath}>
            <Button size="sm" variant="ghost">← Vault</Button>
          </Link>
        }
      />

      <div className="flex gap-2 mb-6 flex-wrap">
        <Badge variant={entry.visibility === "private" ? "wine" : entry.visibility === "public" ? "moss" : "default"}>
          {entry.visibility}
        </Badge>
        {source && <Badge variant="leather">{source.name}</Badge>}
        {collections.map(({ membershipId, collection }) => (
          <Badge key={membershipId} variant="moss">📦 {collection.name}</Badge>
        ))}
      </div>

      {resolvedType && (
        <PaperCard eyebrow="Details" className="mb-6">
          <EntryFieldsDisplay
            fields={resolvedType.fields}
            values={fields}
            refTitles={refTitles}
            hrefBase={vaultPath}
          />
        </PaperCard>
      )}

      {entry.body && (
        <PaperCard eyebrow="Description" className="mb-6">
          <p className="text-sm font-sans text-ink leading-relaxed whitespace-pre-wrap">{entry.body}</p>
        </PaperCard>
      )}

      {entry.privateNotes && (
        <PaperCard eyebrow="DM Notes — Private" className="mb-6">
          <div className="rounded border border-wine/20 bg-wine/5 px-3 py-2">
            <p className="text-sm font-sans text-ink leading-relaxed whitespace-pre-wrap">{entry.privateNotes}</p>
          </div>
        </PaperCard>
      )}

      <PaperCard eyebrow="Connections" title="Referenced Content" className="mb-6">
        <div className="flex flex-col gap-4">
          <ReferencedContent
            outgoing={relationships.outgoing}
            backlinks={relationships.backlinks}
            hrefBase={vaultPath}
            revalidate={detailPath}
          />
          <AddRelationshipForm
            sourceEntryId={entryId}
            revalidate={detailPath}
            relationshipTypes={relationshipTypes}
            entryOptions={entryOptions}
          />
        </div>
      </PaperCard>

      <PaperCard title="Edit" className="mb-6">
        <form action={updateAction} className="flex flex-col gap-5">
          <DynamicEntryFields
            types={types}
            initialTypeId={entry.contentTypeId ?? ""}
            entryOptions={entryOptions}
            defaultValues={fields}
          />

          <div className="border-t border-border-soft pt-4 flex flex-col gap-4">
            <Input label="Title" name="title" defaultValue={entry.title} required />
            <Textarea label="Summary" name="summary" defaultValue={entry.summary ?? ""} rows={2} />
            <Textarea label="Body / Description" name="body" defaultValue={entry.body ?? ""} rows={6} />
            <Textarea label="Private DM Notes" name="privateNotes" defaultValue={entry.privateNotes ?? ""} rows={3} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 border-t border-border-soft pt-4">
            <Select
              label="Visibility"
              name="visibility"
              defaultValue={entry.visibility}
              options={[
                { value: "private", label: "🔒 Private" },
                { value: "campaign", label: "👥 Campaign" },
                { value: "public", label: "🌐 Public" },
              ]}
            />
            {sources.length > 0 && (
              <Select
                label="Source"
                name="sourceId"
                defaultValue={entry.sourceId ?? ""}
                placeholder="No source"
                options={sources.map(({ source }) => ({ value: source.id, label: source.name }))}
              />
            )}
          </div>

          <div className="pt-2 border-t border-border-soft">
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </PaperCard>

      <PaperCard eyebrow="Careful" title="Danger Zone">
        <form action={deleteAction}>
          <Button type="submit" variant="danger" size="sm">Delete Entry</Button>
        </form>
      </PaperCard>
    </div>
  )
}
