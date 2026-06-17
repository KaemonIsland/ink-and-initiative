import { auth } from "@/lib/auth"
import { getOrCreatePersonalOrg } from "@/features/campaigns/queries"
import { getCollections } from "@/features/collections/queries"
import { createCollection } from "@/features/collections/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export const metadata = { title: "Collections" }

export default async function CollectionsPage() {
  const session = await auth()
  const org = await getOrCreatePersonalOrg(session!.user!.id!)
  const collections = await getCollections(org.id)

  const action = createCollection.bind(null, {})

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Content Library"
        title="Collections"
        subtitle="Curated groups of content — armor sets, domain packs, encounter kits, session prep."
        actions={<Link href="/vault"><Button size="sm" variant="ghost">← Library</Button></Link>}
      />

      {collections.length === 0 ? (
        <PaperCard className="mb-8">
          <EmptyState
            icon="📦"
            title="No collections yet"
            description="Group related content into a set or pack. Add a collection below to get started."
          />
        </PaperCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 mb-8">
          {collections.map((c) => (
            <Link key={c.id} href={`/vault/collections/${c.id}`}>
              <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all h-full">
                <h3 className="font-serif text-base font-semibold text-ink mb-1">📦 {c.name}</h3>
                {c.description && <p className="text-xs text-ink-muted font-sans line-clamp-2">{c.description}</p>}
                <p className="text-xs text-ink-muted/70 font-sans mt-2">{c.entryCount} item{c.entryCount === 1 ? "" : "s"}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <PaperCard title="New Collection" eyebrow="Create">
        <form action={action} className="flex flex-col gap-4">
          <Input label="Name" name="name" required placeholder="e.g. Black Armor Set" />
          <Textarea label="Description" name="description" rows={2} placeholder="What ties this group together?" />
          <div><Button type="submit" variant="primary">Create Collection</Button></div>
        </form>
      </PaperCard>
    </div>
  )
}
