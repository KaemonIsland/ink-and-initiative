import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"
import { getShopsForCampaign } from "@/features/shops/queries"
import { generateAndSaveShop } from "@/features/shops/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { notFound } from "next/navigation"

export const metadata = { title: "Shops" }

export default async function ShopsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  const data = await getCampaignById(campaignId, session!.user!.id!)
  if (!data) notFound()

  const { campaign } = data
  const shops = await getShopsForCampaign(campaignId)
  const generateAction = generateAndSaveShop.bind(null, campaignId, campaign.name)

  return (
    <div>
      <PageHeader eyebrow={campaign.name} title="Shops" subtitle="Generate and manage shops for your campaign." />

      <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        {/* Generator Form */}
        <PaperCard title="Generate a Shop" eyebrow="Shop Generator">
          <form action={generateAction} className="flex flex-col gap-4">
            <Input label="Location Name" name="locationName" placeholder="Ashford" />
            <Select
              label="Settlement Size"
              name="settlementSize"
              options={[
                { value: "hamlet", label: "Hamlet" },
                { value: "village", label: "Village" },
                { value: "town", label: "Town" },
                { value: "city", label: "City" },
                { value: "metropolis", label: "Metropolis" },
              ]}
            />
            <Select
              label="Shop Type"
              name="shopType"
              options={[
                { value: "general", label: "🏪 General Store" },
                { value: "weapon", label: "⚔ Weapon Shop" },
                { value: "armor", label: "🛡 Armorer" },
                { value: "magic", label: "✨ Magic Items" },
                { value: "herbalist", label: "🌿 Herbalist" },
                { value: "tavern", label: "🍺 Tavern" },
                { value: "curio", label: "🎭 Curio Shop" },
                { value: "blacksmith", label: "🔨 Blacksmith" },
              ]}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Party Level"
                name="partyLevel"
                type="number"
                min="1"
                max="20"
                defaultValue="5"
              />
              <Select
                label="Party Gold"
                name="partyGoldRange"
                options={[
                  { value: "poor", label: "Poor" },
                  { value: "modest", label: "Modest" },
                  { value: "comfortable", label: "Comfortable" },
                  { value: "wealthy", label: "Wealthy" },
                  { value: "loaded", label: "Loaded" },
                ]}
              />
            </div>
            <Select
              label="Rarity Cap"
              name="rarityCap"
              defaultValue="uncommon"
              options={[
                { value: "common", label: "Common only" },
                { value: "uncommon", label: "Up to Uncommon" },
                { value: "rare", label: "Up to Rare" },
                { value: "very_rare", label: "Up to Very Rare" },
                { value: "legendary", label: "Legendary" },
              ]}
            />
            <Select
              label="Vibe"
              name="spiciness"
              defaultValue="safe"
              options={[
                { value: "safe", label: "Safe" },
                { value: "spicy", label: "Spicy" },
                { value: "cursed", label: "Cursed" },
              ]}
            />
            <input type="hidden" name="tone" value={campaign.tone} />
            <Button type="submit" variant="primary">Generate Shop</Button>
          </form>
        </PaperCard>

        {/* Existing Shops */}
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink mb-4">
            Campaign Shops
            <span className="ml-2 text-sm font-sans font-normal text-ink-muted">({shops.length})</span>
          </h2>
          {shops.length === 0 ? (
            <PaperCard>
              <EmptyState
                icon="🏪"
                title="No shops yet"
                description="Use the generator to create your first shop."
              />
            </PaperCard>
          ) : (
            <div className="flex flex-col gap-3">
              {shops.map((shop) => (
                <Link key={shop.id} href={`/campaigns/${campaignId}/shops/${shop.id}`}>
                  <div className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs hover:shadow-soft hover:border-border transition-all group cursor-pointer">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-base font-semibold text-ink group-hover:text-leather transition-colors">
                          {shop.name}
                        </h3>
                        <p className="text-xs text-ink-muted font-sans capitalize">{shop.shopType.replace(/_/g, " ")}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {shop.savedToCanon && <Badge variant="moss">Canon</Badge>}
                        <span className="text-ink-muted text-sm font-sans">View →</span>
                      </div>
                    </div>
                    {shop.shopkeeperName && (
                      <p className="text-xs text-ink-muted font-sans mt-2">
                        Keeper: {shop.shopkeeperName}
                      </p>
                    )}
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
