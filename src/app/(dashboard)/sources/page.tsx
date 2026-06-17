import { auth } from "@/lib/auth"
import { getSourcesForUser } from "@/features/sources/queries"
import { createSource, deleteSource } from "@/features/sources/actions"
import { PaperCard } from "@/components/ui/paper-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"

export const metadata = { title: "Source Library" }

const SOURCE_TYPE_LABELS: Record<string, { label: string; variant: "default" | "leather" | "moss" | "wine" | "brass" | "blue" }> = {
  srd: { label: "SRD / CC", variant: "moss" },
  original_homebrew: { label: "Original Homebrew", variant: "leather" },
  private_reference: { label: "Private Reference", variant: "wine" },
  third_party_private: { label: "3rd Party Private", variant: "wine" },
  licensed_partner: { label: "Licensed Partner", variant: "brass" },
  external_link: { label: "External Link", variant: "blue" },
}

export default async function SourcesPage() {
  const session = await auth()
  const sources = await getSourcesForUser(session!.user!.id!)

  return (
    <div>
      <PageHeader
        title="Source Library"
        subtitle="Track where your content comes from and what you can share."
        eyebrow="Content Licensing"
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        {/* Create Form */}
        <PaperCard eyebrow="New Source" title="Add Source">
          <form action={createSource} className="flex flex-col gap-4">
            <Input label="Source Name" name="name" placeholder="SRD 5.1" required />
            <Select
              label="Source Type"
              name="sourceType"
              options={[
                { value: "srd", label: "SRD / Creative Commons" },
                { value: "original_homebrew", label: "Original Homebrew" },
                { value: "private_reference", label: "Private Reference (paid book)" },
                { value: "third_party_private", label: "Third Party (private)" },
                { value: "licensed_partner", label: "Licensed Partner" },
                { value: "external_link", label: "External Link / Reference" },
              ]}
            />
            <Select
              label="Default Visibility"
              name="visibilityDefault"
              options={[
                { value: "private", label: "🔒 Private" },
                { value: "campaign", label: "👥 Campaign" },
                { value: "public", label: "🌐 Public" },
              ]}
            />
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                name="publicSharingAllowed"
                id="publicSharingAllowed"
                value="true"
                className="rounded border-border"
              />
              <label htmlFor="publicSharingAllowed" className="text-sm font-sans text-ink">
                Public sharing allowed
              </label>
            </div>
            <Textarea
              label="Attribution Text"
              name="attributionText"
              placeholder='e.g. "System Reference Document 5.1 by Wizards of the Coast, CC BY 4.0"'
              rows={2}
            />
            <Input
              label="External URL"
              name="externalUrl"
              type="url"
              placeholder="https://example.com/srd"
            />
            <Button type="submit" variant="primary">Add Source</Button>
          </form>
        </PaperCard>

        {/* Sources List */}
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink mb-4">
            Your Sources
            <span className="ml-2 text-sm font-sans font-normal text-ink-muted">({sources.length})</span>
          </h2>

          {sources.length === 0 ? (
            <PaperCard>
              <EmptyState
                icon="📜"
                title="No sources yet"
                description='Start by adding "My Homebrew" or "SRD 5.1" to track your content licenses.'
              />
            </PaperCard>
          ) : (
            <div className="flex flex-col gap-3">
              {sources.map(({ source }) => {
                const typeInfo = SOURCE_TYPE_LABELS[source.sourceType] ?? { label: source.sourceType, variant: "default" as const }
                const deleteAction = deleteSource.bind(null, source.id)

                return (
                  <div key={source.id} className="rounded-card border border-border-soft bg-paper-soft p-4 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <Link href={`/sources/${source.id}`} className="font-serif text-base font-semibold text-ink hover:text-leather transition-colors">
                            {source.name}
                          </Link>
                          <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
                          {source.publicSharingAllowed ? (
                            <Badge variant="moss">Public OK</Badge>
                          ) : (
                            <Badge variant="wine">Private Only</Badge>
                          )}
                        </div>
                        <p className="text-xs text-ink-muted font-sans capitalize">
                          Default visibility: {source.visibilityDefault}
                        </p>
                        {source.attributionText && (
                          <p className="text-xs text-ink-muted font-sans mt-1 italic">
                            {source.attributionText}
                          </p>
                        )}
                        {source.externalUrl && (
                          <a
                            href={source.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-ink hover:underline font-sans mt-1 block"
                          >
                            {source.externalUrl}
                          </a>
                        )}
                      </div>
                      <form action={deleteAction}>
                        <Button type="submit" variant="ghost" size="sm" className="text-wine hover:text-wine shrink-0">
                          Delete
                        </Button>
                      </form>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Content Policy Note */}
          <div className="mt-6 rounded border border-brass/20 bg-brass/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-brass mb-2 font-sans">Content Safety Note</p>
            <ul className="text-xs text-ink-muted font-sans space-y-1 leading-relaxed">
              <li>• SRD / CC content can be shared with attribution</li>
              <li>• Private references (paid books) stay private — do not publish</li>
              <li>• Original homebrew is yours to share if you declare it original</li>
              <li>• Third-party content requires explicit permission before publishing</li>
              <li>• D&amp;D Beyond: deep links only, no scraping purchases</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
