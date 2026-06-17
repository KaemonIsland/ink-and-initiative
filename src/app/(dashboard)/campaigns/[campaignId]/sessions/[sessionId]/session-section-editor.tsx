"use client"

import { useState, useTransition } from "react"
import { updateSessionSection } from "@/features/sessions/actions"
import { Button } from "@/components/ui/button"

type Props = {
  sectionId: string
  sessionId: string
  campaignId: string
  initialContent: string
  placeholder?: string
}

export function SessionSectionEditor({ sectionId, sessionId, campaignId, initialContent, placeholder }: Props) {
  const [content, setContent] = useState(initialContent)
  const [saved, setSaved] = useState(true)
  const [isPending, startTransition] = useTransition()

  function handleSave() {
    const formData = new FormData()
    formData.set("content", content)
    startTransition(async () => {
      await updateSessionSection(sectionId, sessionId, campaignId, formData)
      setSaved(true)
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={content}
        onChange={(e) => {
          setContent(e.target.value)
          setSaved(false)
        }}
        rows={4}
        className="rounded border border-border bg-paper px-3 py-2 text-sm text-ink font-sans placeholder:text-ink-muted/50 focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/20 resize-y w-full min-h-[80px]"
        placeholder={placeholder}
      />
      {!saved && (
        <Button size="sm" variant="secondary" onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving…" : "Save"}
        </Button>
      )}
      {saved && content && (
        <span className="text-xs text-ink-muted/50 font-sans">Saved</span>
      )}
    </div>
  )
}
