import { auth } from "@/lib/auth"
import { getLootPoolWithEntries } from "@/features/loot/queries"
import { getContentEntries } from "@/features/content/queries"
import { addEntryToPool, removeEntryFromPool, rollLoot, deleteLootPool } from "@/features/loot/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function LootPoolDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string; poolId: string }>
}) {
  const { campaignId, poolId } = await params
  const session = await auth()
  if (!session?.user?.id) notFound()

  const data = await getLootPoolWithEntries(poolId)
  if (!data) notFound()

  const { pool, entries, history } = data

  const vaultItems = await getContentEntries({ campaignId, type: "item", limit: 100 })
  const addAction = addEntryToPool.bind(null, poolId, campaignId)
  const rollAction = rollLoot.bind(null, poolId, campaignId)
  const deleteAction = deleteLootPool.bind(null, poolId, campaignId)

  return (
    <div>
      <PageHeader
        eyebrow="Loot Pool"
        title={pool.name}
        subtitle={pool.description ?? undefined}
        actions={
          <Link href={`/campaigns/${campaignId}/loot`}>
            <Button size="sm" variant="ghost">← Loot Pools</Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pool Entries */}
        <PaperCard
          eyebrow={`${entries.length} items`}
          title="Pool Entries"
          actions={
            <form action={rollAction}>
              <Button type="submit" variant="primary" size="sm">🎲 Roll Loot</Button>
            </form>
          }
        >
          {entries.length === 0 ? (
            <EmptyState
              icon="💎"
              title="No items in pool"
              description="Add items from your vault below."
            />
          ) : (
            <div className="divide-y divide-border-soft">
              {entries.map(({ entry: poolEntry, content }) => {
                const removeAction = removeEntryFromPool.bind(null, poolEntry.id, poolId, campaignId)
                return (
                  <div key={poolEntry.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-serif font-semibold text-ink truncate">{content.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-ink-muted font-sans">Weight: {poolEntry.weight}</span>
                        <span className="text-xs text-ink-muted font-sans">
                          Qty: {poolEntry.minQuantity === poolEntry.maxQuantity
                            ? poolEntry.minQuantity
                            : `${poolEntry.minQuantity}–${poolEntry.maxQuantity}`}
                        </span>
                      </div>
                    </div>
                    <form action={removeAction}>
                      <Button type="submit" variant="ghost" size="sm" className="text-wine hover:text-wine">
                        ×
                      </Button>
                    </form>
                  </div>
                )
              })}
            </div>
          )}
        </PaperCard>

        <div className="flex flex-col gap-6">
          {/* Add Item */}
          <PaperCard eyebrow="Vault Items" title="Add to Pool">
            {vaultItems.length === 0 ? (
              <p className="text-sm text-ink-muted font-sans">
                No items in vault yet.{" "}
                <Link href={`/campaigns/${campaignId}/vault/new?type=item`} className="text-leather underline">
                  Create an item
                </Link>{" "}
                first.
              </p>
            ) : (
              <form action={addAction} className="flex flex-col gap-3">
                <Select
                  label="Item"
                  name="contentEntryId"
                  options={vaultItems.map(({ entry }) => ({
                    value: entry.id,
                    label: entry.title,
                  }))}
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input label="Weight" name="weight" type="number" min="1" defaultValue="1" />
                  <Input label="Min Qty" name="minQuantity" type="number" min="1" defaultValue="1" />
                  <Input label="Max Qty" name="maxQuantity" type="number" min="1" defaultValue="1" />
                </div>
                <Button type="submit" variant="secondary" size="sm">Add to Pool</Button>
              </form>
            )}
          </PaperCard>

          {/* Roll History */}
          <PaperCard eyebrow="Recent" title="Roll History">
            {history.length === 0 ? (
              <p className="text-sm text-ink-muted font-sans">No rolls yet. Click "Roll Loot" to start.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {history.map((roll) => {
                  const items = roll.rolledItems as Array<{ contentEntryId: string; quantity: number; reason: string }>
                  return (
                    <div key={roll.id} className="rounded border border-border-soft bg-paper p-3">
                      <p className="text-xs text-ink-muted font-sans mb-1">
                        {new Date(roll.rolledAt).toLocaleString()}
                      </p>
                      {items.map((item, i) => (
                        <div key={i} className="text-sm font-sans text-ink">
                          ×{item.quantity} — <span className="text-ink-muted text-xs">{item.reason}</span>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            )}
          </PaperCard>
        </div>
      </div>

      <div className="mt-8">
        <PaperCard eyebrow="Careful" title="Danger Zone">
          <form action={deleteAction}>
            <Button type="submit" variant="danger" size="sm">Delete Pool</Button>
          </form>
        </PaperCard>
      </div>
    </div>
  )
}
