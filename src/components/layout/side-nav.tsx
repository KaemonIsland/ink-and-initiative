"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"

type NavItem = {
  label: string
  href: string
  icon: string
}

const globalNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "⚔" },
  { label: "Campaigns", href: "/campaigns", icon: "📖" },
  { label: "Content Library", href: "/vault", icon: "🗝" },
  { label: "Source Library", href: "/sources", icon: "📜" },
]

function campaignNav(campaignId: string): NavItem[] {
  const base = `/campaigns/${campaignId}`
  return [
    { label: "Overview", href: base, icon: "🏰" },
    { label: "Sessions", href: `${base}/sessions`, icon: "📅" },
    { label: "Shops", href: `${base}/shops`, icon: "🏪" },
    { label: "Loot Pools", href: `${base}/loot`, icon: "💎" },
    { label: "Settings", href: `${base}/settings`, icon: "⚙" },
  ]
}

export function SideNav() {
  const pathname = usePathname()

  // Parse campaignId from /campaigns/[campaignId]/...
  const campaignMatch = pathname.match(/^\/campaigns\/([^/]+)/)
  const campaignId = campaignMatch?.[1]

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard"
    if (href === "/campaigns") return pathname === "/campaigns" || pathname === "/campaigns/new"
    if (href === "/vault") return pathname.startsWith("/vault")
    if (href === "/sources") return pathname.startsWith("/sources")
    if (campaignId) {
      const base = `/campaigns/${campaignId}`
      if (href === base) return pathname === base
      return pathname.startsWith(href)
    }
    return pathname === href
  }

  return (
    <nav className="flex flex-col h-full p-4 gap-1">
      <Link href="/dashboard" className="flex items-center gap-2 px-2 py-3 mb-4 border-b border-border-soft">
        <span className="font-serif text-lg font-semibold text-leather">Ink & Initiative</span>
      </Link>

      {globalNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={[
            "flex items-center gap-2.5 rounded px-3 py-2 text-sm font-sans transition-colors",
            isActive(item.href)
              ? "bg-leather/10 text-leather font-semibold"
              : "text-ink-muted hover:bg-paper-deep hover:text-ink",
          ].join(" ")}
        >
          <span className="text-base leading-none">{item.icon}</span>
          {item.label}
        </Link>
      ))}

      {campaignId && (
        <>
          <div className="mt-4 mb-1 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted/60 font-sans">
            Campaign
          </div>
          {campaignNav(campaignId).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-2.5 rounded px-3 py-2 text-sm font-sans transition-colors",
                isActive(item.href)
                  ? "bg-leather/10 text-leather font-semibold"
                  : "text-ink-muted hover:bg-paper-deep hover:text-ink",
              ].join(" ")}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </>
      )}

      <div className="mt-auto pt-4 border-t border-border-soft">
        <button
          onClick={() => signOut({ callbackUrl: "/sign-in" })}
          className="w-full flex items-center gap-2.5 rounded px-3 py-2 text-sm font-sans text-ink-muted hover:bg-paper-deep hover:text-ink transition-colors"
        >
          <span>🚪</span>
          Sign Out
        </button>
      </div>
    </nav>
  )
}
