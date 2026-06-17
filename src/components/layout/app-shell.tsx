import { type ReactNode } from "react"
import { SideNav } from "./side-nav"

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex min-h-screen max-w-screen-xl">
        <aside className="w-64 shrink-0 border-r border-border-soft bg-paper-deep/60 sticky top-0 h-screen overflow-y-auto">
          <SideNav />
        </aside>
        <main className="flex-1 bg-paper-soft/70 overflow-y-auto">
          <div className="p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
