import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header */}
      <header className="border-b border-border-soft bg-paper-deep/40 px-6 py-4">
        <div className="mx-auto flex max-w-screen-xl items-center justify-between">
          <span className="font-serif text-2xl font-semibold text-leather">Ink & Initiative</span>
          <nav className="flex items-center gap-6">
            <Link
              href="/sign-in"
              className="rounded border border-leather/30 bg-leather px-5 py-2 text-sm font-medium font-sans text-paper-soft hover:bg-leather-deep transition-colors"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-screen-xl px-6 py-24 text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brass font-sans">
          For Dungeon Masters
        </p>
        <h1 className="mb-6 font-serif text-5xl font-bold text-ink leading-tight">
          Your campaign,<br />organized at last.
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg text-ink-muted font-sans leading-relaxed">
          Ink & Initiative is a comfortable campaign workspace. Build shops, loot pools, NPCs, and session
          prep boards — all in one place, without losing your mind.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/sign-in"
            className="rounded border border-leather-deep bg-leather px-8 py-3 text-base font-semibold font-sans text-paper-soft hover:bg-leather-deep transition-colors shadow-soft"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-screen-xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: "📖",
              title: "Campaign Workspace",
              body: "Sessions, quests, NPCs, locations, and notes — all connected inside one binder.",
            },
            {
              icon: "🏪",
              title: "Shop Generator",
              body: "Generate contextual shops in seconds. Shopkeeper, inventory, rumor, and complication included.",
            },
            {
              icon: "💎",
              title: "Loot Pool Builder",
              body: "Weighted loot tables with source filtering, rarity caps, and award history.",
            },
            {
              icon: "📜",
              title: "Source-Aware Vault",
              body: "Tag content by license. SRD, homebrew, and paid references stay properly separated.",
            },
            {
              icon: "📅",
              title: "Session Prep Boards",
              body: "Strong starts, scenes, secrets, and a panic drawer — everything you need for tonight.",
            },
            {
              icon: "🧙",
              title: "NPC & Location Quick Create",
              body: "Structured fields for names, voices, wants, fears, and secrets. Fast to create, easy to find.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-card border border-border-soft bg-paper-soft p-6 shadow-xs"
            >
              <div className="mb-3 text-3xl">{f.icon}</div>
              <h3 className="mb-2 font-serif text-lg font-semibold text-ink">{f.title}</h3>
              <p className="text-sm text-ink-muted font-sans leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-soft bg-paper-deep/40 px-6 py-6 text-center">
        <p className="text-xs text-ink-muted font-sans">
          Ink & Initiative — A campaign continuity engine for DMs. Content safety and licensing handled thoughtfully.
        </p>
      </footer>
    </div>
  )
}
