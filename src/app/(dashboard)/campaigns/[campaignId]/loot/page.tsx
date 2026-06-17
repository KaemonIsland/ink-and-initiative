import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { getLootPoolsForCampaign } from "@/features/loot/queries"
import { createLootPool } from "@/features/loot/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "Loot Pools" }

export default async function LootPoolsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const { campaign } = data
  const pools = await getLootPoolsForCampaign(campaignId)
  const createAction = createLootPool.bind(null, campaignId)

  return (
    <div>
      <PageHeader eyebrow={campaign.name} title="Loot Pools" subtitle="Weighted tables for campaign rewards." />

      <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        {/* Create Form */}
        <PaperCard eyebrow="New Pool" title="Create Loot Pool">
          <form action={createAction} className="flex flex-col gap-4">
            <Input label="Pool Name" name="name" placeholder="Forest Loot" required />
            <Textarea label="Description" name="description" placeholder="Items found in the Thornwood…" rows={2} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Min Level" name="minLevel" type="number" min="1" max="20" placeholder="1" />
              <Input label="Max Level" name="maxLevel" type="number" min="1" max="20" placeholder="5" />
            </div>
            <Button type="submit" variant="primary">Create Pool</Button>
          </form>
        </PaperCard>

        {/* Existing Pools */}
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink mb-4">
            Loot Pools
            <span className="ml-2 text-sm font-sans font-normal text-ink-muted">({pools.length})</span>
          </h2>
          {pools.length === 0 ? (
            <PaperCard>
              <EmptyState
                icon="💎"
                title="No loot pools yet"
                description="Create a pool and add items to start generating contextual rewards."
              />
            </PaperCard>
          ) : (
            <div className="flex flex-col gap-3">
              {pools.map((pool) => (
                <Link key={pool.id} href={`/campaigns/${campaignId}/loot/${pool.id}`}>
                  <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-base font-semibold text-ink group-hover:text-leather transition-colors">
                          {pool.name}
                        </h3>
                        {pool.description && (
                          <p className="text-xs text-ink-muted font-sans mt-1 line-clamp-1">{pool.description}</p>
                        )}
                      </div>
                      {(pool.minLevel || pool.maxLevel) && (
                        <span className="text-xs text-ink-muted font-sans shrink-0">
                          L{pool.minLevel ?? "?"} – L{pool.maxLevel ?? "?"}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
