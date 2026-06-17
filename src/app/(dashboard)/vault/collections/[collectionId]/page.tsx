import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getCollectionById } from "@/features/collections/queries"
import { getEntryOptions } from "@/features/content/queries"
import {
  addEntryToCollection,
  removeEntryFromCollection,
  updateCollectionMetadata,
  deleteCollection,
} from "@/features/collections/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ collectionId: string }>
}) {
  const { collectionId } = await params
  const session = await auth()
  const org = await getOrCreatePersonalOrg(session!.user!.id!)

  const [data, entryOptions] = await Promise.all([
    getCollectionById(org.id, collectionId),
    getEntryOptions(org.id),
  ])
  if (!data) notFound()

  const { collection, entries } = data
  const revalidate = `/vault/collections/${collectionId}`
  const memberIds = new Set(entries.map((e) => e.entry.id))
  const available = entryOptions.filter((o) => !memberIds.has(o.id))
  const metadataStr =
    collection.metadata && Object.keys(collection.metadata).length
      ? JSON.stringify(collection.metadata, null, 2)
      : ""

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow="Collection"
        title={`📦 ${collection.name}`}
        subtitle={collection.description ?? undefined}
        actions={<Link href="/vault/collections"><Button size="sm" variant="ghost">← Collections</Button></Link>}
      />

      <PaperCard eyebrow="Members" title="Content in this Collection" className="mb-6">
        {entries.length === 0 ? (
          <p className="text-sm text-ink-muted font-sans italic mb-4">Nothing in this collection yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border-soft mb-4">
            {entries.map(({ membershipId, entry }) => (
              <li key={membershipId} className="flex items-center justify-between gap-3 py-2">
                <Link href={`/vault/${entry.id}`} className="text-sm font-medium text-leather hover:underline font-sans">
                  {entry.title}
                </Link>
                <form action={removeEntryFromCollection.bind(null, membershipId, revalidate)}>
                  <button type="submit" className="text-xs text-ink-muted/60 hover:text-wine transition-colors" title="Remove">✕</button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={addEntryToCollection.bind(null, collectionId, revalidate)} className="flex items-end gap-3 border-t border-border-soft pt-4">
          <div className="flex-1">
            <Select
              label="Add content"
              name="contentEntryId"
              placeholder={available.length ? "Select content…" : "All content already added"}
              options={available.map((o) => ({ value: o.id, label: o.title }))}
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">Add</Button>
        </form>
      </PaperCard>

      <PaperCard title="Collection Settings" className="mb-6">
        <form action={updateCollectionMetadata.bind(null, collectionId)} className="flex flex-col gap-4">
          <Input label="Name" name="name" defaultValue={collection.name} />
          <Textarea label="Description" name="description" defaultValue={collection.description ?? ""} rows={2} />
          <Textarea
            label="Metadata (JSON — set bonuses, domain rules, etc.)"
            name="metadata"
            defaultValue={metadataStr}
            rows={4}
            className="font-mono text-xs"
            placeholder='{"setBonus": "Resistance to necrotic when wearing 3+ pieces."}'
          />
          <div><Button type="submit" variant="primary">Save</Button></div>
        </form>
      </PaperCard>

      <PaperCard eyebrow="Careful" title="Danger Zone">
        <form action={deleteCollection.bind(null, collectionId)}>
          <Button type="submit" variant="danger" size="sm">Delete Collection</Button>
        </form>
      </PaperCard>
    </div>
  )
}
