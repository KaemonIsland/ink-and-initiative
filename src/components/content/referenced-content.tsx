import Link from "next/link"
import { removeRelationship } from "@/features/relationships/actions"
import type { RelatedEntry } from "@/features/relationships/queries"

// Outgoing references + incoming backlinks for one entry. `hrefBase` is the
// vault root the linked entries live under (global or campaign-scoped).
export function ReferencedContent({
  outgoing,
  backlinks,
  hrefBase,
  revalidate,
}: {
  outgoing: RelatedEntry[]
  backlinks: RelatedEntry[]
  hrefBase: string
  revalidate: string
}) {
  if (outgoing.length === 0 && backlinks.length === 0) {
    return (
      <p className="text-sm text-ink-muted font-sans italic">
        No connections yet. Use “Add Relationship” to link this to other content.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {outgoing.length > 0 && (
        <RelationList
          heading="References"
          items={outgoing}
          hrefBase={hrefBase}
          revalidate={revalidate}
          removable
        />
      )}
      {backlinks.length > 0 && (
        <RelationList
          heading="Backlinks"
          items={backlinks}
          hrefBase={hrefBase}
          revalidate={revalidate}
        />
      )}
    </div>
  )
}

function RelationList({
  heading,
  items,
  hrefBase,
  revalidate,
  removable,
}: {
  heading: string
  items: RelatedEntry[]
  hrefBase: string
  revalidate: string
  removable?: boolean
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted font-sans mb-2">
        {heading}
      </p>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li
            key={item.relationshipId}
            className="flex items-center justify-between gap-2 text-sm font-sans"
          >
            <span className="flex items-baseline gap-2">
              <span className="text-ink-muted">{item.label}:</span>
              <Link
                href={`${hrefBase}/${item.entry.id}`}
                className="text-leather hover:underline font-medium"
              >
                {item.entry.title}
              </Link>
            </span>
            {removable && (
              <form action={removeRelationship.bind(null, item.relationshipId, revalidate)}>
                <button
                  type="submit"
                  className="text-xs text-ink-muted/60 hover:text-wine transition-colors"
                  title="Remove relationship"
                >
                  ✕
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
