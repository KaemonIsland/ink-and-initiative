import { getShopWithInventory } from "@/features/shops/queries"
import { saveShopToCanon, deleteShop } from "@/features/shops/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string; shopId: string }>
}) {
  const { campaignId, shopId } = await params

  const data = await getShopWithInventory(shopId)
  if (!data) notFound()

  const { shop, inventory } = data
  const canonAction = saveShopToCanon.bind(null, shopId, campaignId)
  const deleteAction = deleteShop.bind(null, shopId, campaignId)

  const visibleStock = inventory.filter((i) => !i.isHidden)
  const hiddenStock = inventory.filter((i) => i.isHidden)

  const rarityBadge: Record<string, "default" | "leather" | "moss" | "wine" | "brass" | "blue"> = {
    common: "default",
    uncommon: "moss",
    rare: "blue",
    very_rare: "brass",
    legendary: "wine",
  }

  return (
    <div>
      <PageHeader
        eyebrow={`${shop.shopType.replace(/_/g, " ")} · ${shop.savedToCanon ? "Canon" : "Generated"}`}
        title={shop.name}
        subtitle={shop.vibe ?? undefined}
        actions={
          <div className="flex gap-2">
            {!shop.savedToCanon && (
              <form action={canonAction}>
                <Button type="submit" variant="secondary" size="sm">Save to Canon</Button>
              </form>
            )}
            <Link href={`/campaigns/${campaignId}/shops`}>
              <Button size="sm" variant="ghost">← Shops</Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Shopkeeper */}
        <PaperCard eyebrow="The Shopkeeper" title={shop.shopkeeperName ?? "Unknown"}>
          <div className="flex flex-col gap-2 text-sm font-sans">
            {shop.shopkeeperAppearance && (
              <p><span className="font-semibold text-ink-muted text-xs uppercase tracking-wide">Appearance</span><br />{shop.shopkeeperAppearance}</p>
            )}
            {shop.shopkeeperPersonality && (
              <p className="mt-1"><span className="font-semibold text-ink-muted text-xs uppercase tracking-wide">Personality</span><br />{shop.shopkeeperPersonality}</p>
            )}
            {shop.shopkeeperSecret && (
              <div className="mt-2 rounded border border-wine/20 bg-wine/5 px-3 py-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-wine mb-1">Secret (DM only)</p>
                <p className="text-sm">{shop.shopkeeperSecret}</p>
              </div>
            )}
          </div>
        </PaperCard>

        {/* Atmosphere */}
        <div className="flex flex-col gap-4">
          {shop.rumor && (
            <PaperCard eyebrow="Rumor">
              <p className="text-sm font-sans text-ink italic">"{shop.rumor}"</p>
            </PaperCard>
          )}
          {shop.complication && (
            <PaperCard eyebrow="Complication">
              <p className="text-sm font-sans text-ink">{shop.complication}</p>
            </PaperCard>
          )}
          {shop.restockClock && (
            <PaperCard eyebrow="Restock">
              <p className="text-sm font-sans text-ink">{shop.restockClock}</p>
            </PaperCard>
          )}
        </div>

        {/* Visible Inventory */}
        <PaperCard eyebrow="Inventory" title="Visible Stock" className="md:col-span-2">
          {visibleStock.length === 0 ? (
            <p className="text-sm text-ink-muted font-sans">No items in visible stock.</p>
          ) : (
            <div className="divide-y divide-border-soft">
              {visibleStock.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-serif font-semibold text-ink">{item.name}</span>
                      {item.rarity && (
                        <Badge variant={rarityBadge[item.rarity] ?? "default"} className="text-xs">
                          {item.rarity}
                        </Badge>
                      )}
                    </div>
                    {item.playerSafeDescription && (
                      <p className="text-xs text-ink-muted font-sans">{item.playerSafeDescription}</p>
                    )}
                  </div>
                  {item.price != null && (
                    <span className="text-sm font-semibold font-sans text-brass shrink-0">
                      {item.price} gp
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </PaperCard>

        {/* Hidden Stock */}
        {hiddenStock.length > 0 && (
          <PaperCard eyebrow="DM Only" title="Hidden Stock" className="md:col-span-2">
            <div className="divide-y divide-border-soft">
              {hiddenStock.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="flex-1">
                    <span className="font-serif font-semibold text-ink">{item.name}</span>
                    {item.dmNotes && (
                      <p className="text-xs text-ink-muted font-sans mt-0.5">{item.dmNotes}</p>
                    )}
                  </div>
                  {item.price != null && (
                    <span className="text-sm font-semibold font-sans text-brass shrink-0">
                      {item.price} gp
                    </span>
                  )}
                </div>
              ))}
            </div>
          </PaperCard>
        )}
      </div>

      {/* Player Handout */}
      <div className="mt-6">
        <PaperCard eyebrow="Export" title="Player-Safe Handout">
          <div className="rounded border border-border-soft bg-paper p-4 font-serif text-sm text-ink leading-relaxed whitespace-pre-line">
            {`**${shop.name}**
${shop.shopType.replace(/_/g, " ")}
Shopkeeper: ${shop.shopkeeperName ?? "Unknown"}${shop.shopkeeperPersonality ? ` — ${shop.shopkeeperPersonality}` : ""}

**Visible Stock:**
${visibleStock.map((i) => `- ${i.name}${i.price != null ? ` (${i.price} gp)` : ""}\n  ${i.playerSafeDescription ?? ""}`).join("\n")}

${shop.rumor ? `**Rumor:** ${shop.rumor}` : ""}
${shop.complication ? `**Complication:** ${shop.complication}` : ""}`.trim()}
          </div>
        </PaperCard>
      </div>

      <div className="mt-6">
        <PaperCard eyebrow="Careful" title="Danger Zone">
          <form action={deleteAction}>
            <Button type="submit" variant="danger" size="sm">Delete Shop</Button>
          </form>
        </PaperCard>
      </div>
    </div>
  )
}
