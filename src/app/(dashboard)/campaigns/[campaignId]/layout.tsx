import { redirect, notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { getCampaignById } from "@/features/campaigns/queries"

export default async function CampaignLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ campaignId: string }>
}) {
  const { campaignId } = await params
  const session = await auth()
  if (!session?.user?.id) redirect("/sign-in")

  const data = await getCampaignById(campaignId, session.user.id)
  if (!data) notFound()

  return <>{children}</>
}
