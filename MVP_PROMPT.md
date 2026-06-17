# 1. Product vision

## Ink & Initiative

A comfortable, paper-toned campaign workspace for Dungeon Masters.

It helps DMs:

- organize campaign content
- build shops, loot pools, NPCs, taverns, factions, and encounters
- track what happened last session
- generate “right now” content during play
- respect content ownership and licensing boundaries
- export cleanly to Discord, Roll20, Foundry, markdown, or plain copy-paste

The product should feel less like a spreadsheet and more like a **well-tabbed campaign binder with a tiny goblin librarian inside**.

---

# 2. Current stack recommendation

Use:

- **Next.js App Router**
- **React**
- **TypeScript**
- **PostgreSQL**
- **Tailwind CSS**
- **Drizzle ORM**
- **Auth.js or Clerk**
- **Zod**
- **TanStack Query only where needed**
- **Postgres full-text search first**
- **pgvector later**

Next.js App Router is a good fit here because the app has many dashboard-style routes, nested layouts, server-rendered pages, and forms that can use server-side mutations. The official Next docs position the App Router around layouts, navigation, Server Components, and Client Components, and the current docs describe mutating data with React Server Functions. ([Next.js][1]) React Server Components are also a strong fit for data-heavy app screens because they can render ahead of time or per request in a server environment separate from the client bundle. ([React][2])

Tailwind is also a good choice for your “ebook/tabletop paper” theme because modern Tailwind supports CSS theme variables via `@theme`, which maps nicely to design tokens like parchment, ink, leather, brass, and muted moss. ([Tailwind CSS][3]) PostgreSQL is the right default database because you need relational campaign data, JSON-ish flexible stat blocks, filtering, and eventually search. PostgreSQL has native JSON support through JSON/SQL functions and operators, which makes it useful for flexible RPG data without abandoning relational structure. ([PostgreSQL][4])

---

# 3. The legal/content model, because this matters early

This app should have a **source and visibility system from day one**.

D&D SRD 5.1 and SRD 5.2 are available under Creative Commons CC-BY-4.0, which means those can be used in published work with proper attribution. ([D&D Beyond][5]) D&D Beyond’s public homebrew rules also make a clear distinction between private campaign use and public publishing; homebrew does not need to be public to be used in a campaign, and public homebrew is subject to stricter content rules. ([D&D Beyond][6])

So your app should treat content like this:

| Content category          |                        Visibility | Allowed app behavior                               |
| ------------------------- | --------------------------------: | -------------------------------------------------- |
| SRD / CC content          |                            Public | Can store, search, remix, publish with attribution |
| User-original homebrew    |                 Private or public | Can publish if user declares it original           |
| Paid official content     |            Private reference only | Do not publicly expose mechanics/text              |
| Third-party content       | Private reference unless licensed | Public only with explicit permission               |
| External platform content |                    Link/reference | Avoid scraping or rehosting                        |

Also, be careful with D&D Beyond integration. D&D Beyond forum staff have stated there is no officially supported public-facing API, and another staff reply said they do not make special exceptions for side projects using internal systems. ([D&D Beyond][7])

**Translation:** D&D Beyond integration should start as **deep links, user-created references, browser-extension helper later only after ToS review**, not “we scrape your purchases.” No lava bridge today, thank you.

---

# 4. Core product pillars

## Pillar 1: Campaign Workspace

The DM has campaigns, players, sessions, locations, factions, quests, NPCs, shops, loot pools, encounters, and notes.

This is the campaign binder.

## Pillar 2: Source-Aware Content Vault

The DM can store content and tag it by source, license, visibility, and campaign availability.

This is the legal spine.

## Pillar 3: Generators That Respect Context

Generators should use the current campaign, location, party level, source permissions, party gold, player wishlists, and DM tone.

This is the goblin librarian.

## Pillar 4: Live Play Tools

Fast buttons for “I need an NPC,” “they entered a shop,” “generate loot,” “recap this session,” “make this encounter harder.”

This is table survival gear.

## Pillar 5: Exports and Integrations

Markdown, JSON, Discord, Roll20 handouts, Foundry packs, D&D Beyond links.

This is how you avoid becoming yet another isolated app island.

---

# 5. MVP scope

The MVP should prove this promise:

> “I can prep and run a session faster because my campaign content, loot, shops, NPCs, and notes are connected.”

## MVP feature set

### 1. Auth and workspace

Users can:

- sign up
- create campaigns
- invite collaborators later, not MVP
- create one or more campaigns
- set campaign preferences

Campaign preferences:

- system: D&D 5e / 5.5e / generic fantasy
- tone: heroic, grim, cozy, weird, deadly
- magic level: low, standard, high, ridiculous
- economy style: stingy, standard, generous
- content visibility defaults
- allowed sources

---

### 2. Source Library

Users can create content sources.

Examples:

- SRD 5.1
- SRD 5.2
- My Homebrew
- Private DMG Notes
- Kobold Press Private Notes
- Campaign-specific Items
- D&D Beyond Links

Each source has:

- name
- type
- license
- public sharing allowed?
- attribution text
- external URL
- owner user/org
- default visibility

This is boring but critical. It is the floorboards under the tavern. Skip it and the tavern collapses.

---

### 3. Content Vault

MVP content types:

- items
- NPCs
- locations
- shops
- loot tables
- encounter templates
- notes

Each entry has:

- title
- type
- description
- tags
- source
- visibility
- campaign availability
- structured fields
- private notes
- public-safe summary
- created by
- updated by

Use a flexible structure:

```ts
type ContentType =
  | 'item'
  | 'npc'
  | 'location'
  | 'shop'
  | 'loot_table'
  | 'encounter_template'
  | 'note'

type Visibility = 'private' | 'campaign' | 'public'

type SourceType =
  | 'srd'
  | 'original_homebrew'
  | 'private_reference'
  | 'third_party_private'
  | 'licensed_partner'
  | 'external_link'
```

---

### 4. Session Prep Board

Each session gets a prep board with:

- strong start
- scenes
- secrets/clues
- NPCs likely to appear
- locations likely to appear
- encounters
- shops
- loot/rewards
- open threads
- recap from previous session
- “panic drawer”

A session prep board should feel like this:

```txt
Session 12: The Candle Under Ashford

Strong Start:
The party wakes to find every candle in town burning blue.

Likely Scenes:
1. Shrine investigation
2. Mira Voss confrontation
3. Cellar tunnel discovery

Secrets:
- The old shrine predates the town.
- Mira’s brother joined the Hollow Choir willingly.
- The blue flame reacts to spoken promises.

Panic Drawer:
- suspicious courier
- strange merchant
- missing child rumor
- cursed trinket
```

---

### 5. Shop Generator

This should be one of your MVP hero features.

Inputs:

- campaign
- location
- settlement size
- shop type
- party level
- party gold range
- allowed sources
- rarity cap
- tone
- “safe / spicy / cursed” slider

Outputs:

- shop name
- shopkeeper
- inventory
- prices
- hidden stock
- rumor
- complication
- restock clock
- exportable handout

Example:

```txt
The Amber Ladle
Type: herbalist and charm-seller
Shopkeeper: Nessa Brindle, gentle, suspiciously hard to surprise

Visible Stock:
- 3 healing poultices
- 2 antitoxin vials
- 1 charm against nightmares
- dried mooncap mushrooms

Hidden Stock:
- A cracked sending stone, sold only if trusted

Rumor:
The old well has started echoing before people speak.

Complication:
Nessa refuses coin from anyone carrying iron from the ruined keep.
```

---

### 6. Loot Pool Builder

Users can build reusable loot pools:

- forest loot
- goblin loot
- noble house loot
- cursed crypt loot
- level 1 to 4 rewards
- faction rewards
- boss rewards
- “things my players actually want”

Filters:

- rarity
- type
- attunement
- consumable
- source
- public/private
- magic level
- power budget
- theme tags

The MVP should support:

- manual pool creation
- random roll from pool
- weighted items
- exclusions
- “do not repeat recently awarded”
- session reward suggestions

---

### 7. NPC and Location Quick Create

Fast creation forms with structured fields.

NPC:

- name
- role
- appearance
- voice cue
- want
- fear
- secret
- relationship to party
- associated faction
- tags

Location:

- name
- type
- mood
- sensory details
- notable NPCs
- secrets
- threats
- loot opportunities
- connected locations

---

### 8. Search and Filters

MVP search can be Postgres full-text search plus tags.

Search should support:

- by title
- by type
- by campaign
- by tag
- by source
- by visibility
- by location
- by session
- by recently used

Later, add semantic search. Do not start there. Semantic search in MVP is seductive wizard smoke.

---

### 9. Export / Copy

MVP exports:

- copy as markdown
- copy as plain text
- export session prep as markdown
- export shop as player-safe handout
- export encounter as JSON
- print-friendly page

Discord bot can be Phase 1.5 or Phase 2 unless you really want it early.

---

# 6. MVP user journeys

## Journey A: “Prep my next session”

1. DM opens campaign.
2. Clicks “New Session.”
3. Adds expected location.
4. App surfaces relevant NPCs, locations, quests, open threads, loot pools.
5. DM builds prep board.
6. DM generates one shop, one backup NPC, one encounter, one reward.
7. DM exports markdown or print view.

## Journey B: “They entered a random shop”

1. DM clicks “Live Tools.”
2. Selects “Generate Shop.”
3. Chooses current town.
4. App uses campaign settings and allowed sources.
5. DM gets inventory, shopkeeper, rumor, complication.
6. DM saves it to campaign canon.

## Journey C: “Reward the party”

1. DM opens loot pool.
2. Filters by level, theme, source, rarity.
3. Rolls reward.
4. App warns if item may be too strong or redundant.
5. DM saves reward to session.

## Journey D: “Keep private content private”

1. DM creates item from a paid book as a private reference.
2. System marks it private by default.
3. Public publishing disabled.
4. DM can still use it in campaign prep privately.

---

# 7. Data model

Here is the database shape I would start with.

## Core tables

```txt
users
organizations
organization_members
campaigns
campaign_members

content_sources
content_entries
content_entry_versions
content_tags
tags

sessions
session_sections
session_content_links
session_recaps

loot_pools
loot_pool_entries
shops
shop_inventory_items

locations
npcs
factions
quests
quest_events

generations
export_events
audit_events
```

## Suggested schema details

### users

```ts
users {
  id: uuid
  email: text
  display_name: text
  image_url: text | null
  created_at: timestamptz
  updated_at: timestamptz
}
```

### campaigns

```ts
campaigns {
  id: uuid
  organization_id: uuid
  name: text
  description: text | null
  system: text // "dnd_5e", "dnd_2024", "system_agnostic"
  tone: text
  magic_level: text
  economy_level: text
  default_visibility: text
  settings: jsonb
  created_at: timestamptz
  updated_at: timestamptz
}
```

### content_sources

```ts
content_sources {
  id: uuid
  organization_id: uuid
  name: text
  source_type: text
  license_type: text
  visibility_default: text
  public_sharing_allowed: boolean
  attribution_text: text | null
  external_url: text | null
  metadata: jsonb
  created_at: timestamptz
  updated_at: timestamptz
}
```

### content_entries

```ts
content_entries {
  id: uuid
  organization_id: uuid
  campaign_id: uuid | null
  source_id: uuid
  type: text
  title: text
  slug: text
  summary: text | null
  body: text | null
  visibility: text
  public_safety_status: text
  structured_data: jsonb
  search_vector: tsvector
  created_by: uuid
  updated_by: uuid
  created_at: timestamptz
  updated_at: timestamptz
}
```

`structured_data` lets you store item-specific, NPC-specific, and shop-specific fields without making your schema explode into confetti.

Example item:

```json
{
  "rarity": "uncommon",
  "itemType": "wondrous_item",
  "requiresAttunement": false,
  "tags": ["forest", "utility", "noncombat"],
  "powerBudget": "safe",
  "priceRange": {
    "min": 75,
    "max": 150
  }
}
```

### sessions

```ts
sessions {
  id: uuid
  campaign_id: uuid
  title: text
  session_number: integer | null
  scheduled_for: timestamptz | null
  status: text // draft, prepped, played, archived
  recap: text | null
  dm_notes: text | null
  created_at: timestamptz
  updated_at: timestamptz
}
```

### session_sections

```ts
session_sections {
  id: uuid
  session_id: uuid
  section_type: text
  title: text
  sort_order: integer
  content: text
  metadata: jsonb
}
```

### loot_pools

```ts
loot_pools {
  id: uuid
  campaign_id: uuid
  name: text
  description: text | null
  min_level: integer | null
  max_level: integer | null
  tags: text[]
  settings: jsonb
  created_at: timestamptz
  updated_at: timestamptz
}
```

### loot_pool_entries

```ts
loot_pool_entries {
  id: uuid
  loot_pool_id: uuid
  content_entry_id: uuid
  weight: integer
  min_quantity: integer
  max_quantity: integer
  notes: text | null
}
```

---

# 8. Suggested folder structure

```txt
src/
  app/
    (auth)/
    (marketing)/
    (dashboard)/
      campaigns/
        page.tsx
        [campaignId]/
          page.tsx
          sessions/
          vault/
          shops/
          loot/
          npcs/
          locations/
          settings/
    api/
      webhooks/
      exports/
  components/
    ui/
    layout/
    forms/
    content/
    sessions/
    generators/
  db/
    schema/
    migrations/
    client.ts
  features/
    campaigns/
    content/
    sources/
    sessions/
    shops/
    loot/
    npcs/
    search/
    exports/
    public-safety/
  lib/
    auth/
    permissions/
    validation/
    search/
    markdown/
    generators/
  styles/
    globals.css
```

The `features/` folder matters. Don’t let this become a 500-component drawer full of haunted forks.

---

# 9. Architecture rules

## Use Server Components for data-heavy pages

Good candidates:

- campaign dashboard
- vault listing
- session prep page
- shop detail
- loot pool detail
- source settings

## Use Client Components for interaction-heavy pieces

Good candidates:

- drag-and-drop prep board
- filters
- live generator forms
- rich text editor
- dice roller
- weighted loot table editor
- command palette

## Use Server Actions / server functions for mutations

Good candidates:

- create campaign
- save content entry
- roll loot
- generate shop
- update session prep
- publish content

Next.js currently documents server-side data mutation through React Server Functions, which fits form-heavy dashboard apps well. ([Next.js][8])

## Use Route Handlers for external integrations

Good candidates:

- Discord bot callbacks
- webhooks
- export endpoints
- public content API later

---

# 10. MVP screens

## Marketing

- landing page
- pricing placeholder
- legal/content safety page
- public roadmap

## App

### Dashboard

Shows:

- recent campaigns
- upcoming sessions
- recently edited content
- quick create buttons

### Campaign Home

Shows:

- next session
- active quests
- recently used NPCs
- open loops
- pinned locations
- panic buttons

### Session Prep

Sections:

- strong start
- scenes
- secrets
- NPCs
- locations
- encounters
- shops
- loot
- unresolved threads
- player-facing recap
- DM-only notes

### Vault

A searchable content library.

Filters:

- type
- source
- visibility
- tags
- campaign
- recently used

### Shop Builder

Tabs:

- Details
- Inventory
- Rumors
- Secrets
- Player Handout
- Export

### Loot Pools

Tabs:

- Pool settings
- Entries
- Roll result
- Award history

### Sources

Shows:

- source name
- type
- license
- visibility default
- public sharing allowed
- attribution

### Public Safety

A review queue for content that might be publishable.

Checks:

- source allows public sharing
- no private source entries
- no external paid references
- required attribution present
- no obvious copied restricted names

Do not overpromise this. Call it a helper, not legal armor.

---

# 11. Phase roadmap

## Phase 0: Product foundation

Goal: establish the app skeleton and content model.

Build:

- Next.js app
- auth
- database
- dashboard shell
- campaign CRUD
- source CRUD
- content entry CRUD
- tag system
- basic permissions
- paper/tabletop theme

Done when:

- user can sign in
- create a campaign
- create a source
- create an item/NPC/location
- search/filter vault entries

---

## Phase 1: MVP

Goal: prove the core DM workflow.

Build:

- Session Prep Board
- Content Vault
- Source Library
- Shop Generator v1
- Loot Pool Builder v1
- NPC Quick Create
- Location Quick Create
- Markdown export
- Print-friendly session view
- Public/private visibility controls

Done when:

- DM can prep one full session
- DM can generate a shop
- DM can roll from a loot pool
- DM can save generated content into canon
- DM can export a usable session plan

This is the version you can give to 5 to 10 DMs and ask:

> “Did this save you prep time this week?”

If the answer is no, do not build integrations yet. Make the core loop sharper.

---

## Phase 1.5: Live table tools

Goal: make it useful during play, not just prep.

Build:

- command palette
- “panic drawer”
- live NPC generator
- live shop generator
- live rumor generator
- live treasure generator
- quick note capture
- “save to campaign canon”
- session timeline

Panic drawer buttons:

- random NPC
- random shop
- random tavern
- random clue
- random complication
- player asked about books
- player asked about smell
- player wants to buy poison
- player adopted a goblin, naturally

Done when:

- DM can use the app without stopping the session flow
- generated content can be promoted into permanent campaign notes

---

## Phase 2: Campaign memory graph

Goal: make the campaign feel alive.

Build:

- entity linking
- relationships between NPCs, factions, places, quests, items
- session recap parser
- open loops tracker
- consequences tracker
- unresolved promises
- faction attitude changes
- location state changes

Example:

```txt
The party returns to Ashford.

Relevant:
- Mira Voss still expects help finding her brother.
- The temple noticed the stolen relic.
- The Amber Ladle restocks on the next full moon.
- The Hollow Choir clue was discovered but not followed.
```

Done when:

- the app can answer “what matters here?” for a given session/location

This is where the app becomes more than a generator.

---

## Phase 3: Discord integration

Goal: bring the tool to where many groups already talk.

Build:

- Discord OAuth / bot install
- campaign-to-server linking
- slash commands
- player-safe output
- DM-only ephemeral output
- session recap posting
- loot award posting

Commands:

```txt
/dm npc
/dm shop
/dm loot
/dm rumor
/dm recap
/dm handout
/dm session
```

Important:

- keep DM secrets private
- support ephemeral Discord replies
- support “post to channel” only when explicitly chosen

Done when:

- DM can generate and share player-safe content in Discord

---

## Phase 4: Player portal

Goal: let players contribute without seeing DM secrets.

Build:

- player character profiles
- player wishlists
- character goals
- session availability notes
- player-safe lore
- handouts
- discovered NPCs
- discovered locations
- party inventory
- shared quest log

Player wishlist fields:

- item vibes
- mechanical goals
- roleplay goals
- boundaries
- “please stop giving me consumables I hoard forever like a dragon with coupons”

Done when:

- loot and session prep can use player goals without exposing secrets

---

## Phase 5: Advanced encounter builder

Goal: build encounters around purpose, not just CR.

Build:

- encounter objective
- enemy tactics
- terrain notes
- monster roles
- difficulty estimate
- resource pressure estimate
- reinforcement triggers
- morale rules
- alternate fail states
- loot/reward links

Encounter goals:

- drain resources
- reveal lore
- show villain power
- protect NPC
- chase
- ambush
- moral dilemma
- boss fight
- escape sequence

Done when:

- DM can generate and tune encounters that serve the story

---

## Phase 6: Roll20 / Foundry / VTT exports

Goal: export clean content into existing play tools.

Start with exports, not live sync.

Build:

- Roll20 handout markdown
- Foundry-compatible JSON packs
- generic encounter JSON
- token notes export
- NPC stat card export
- shop handout export

Later:

- direct integrations where allowed
- importers
- webhooks
- browser extension helpers after legal review

Done when:

- DM can move prepared content into their VTT without copy-paste soup

---

## Phase 7: Public homebrew library

Goal: share legal, original, community content.

Build:

- public profiles
- publish workflow
- source validation
- attribution validation
- report system
- moderation queue
- public collections
- remix/fork system
- version history

Visibility model:

```txt
Private
Campaign Shared
Unlisted
Public
Licensed Partner
```

Done when:

- users can safely publish original or SRD-compatible content

---

## Phase 8: Marketplace / partner content

Goal: become a platform.

Build:

- creator storefronts
- paid packs
- licensed third-party sources
- revenue split
- source-specific permissions
- campaign install flow
- pack updates
- dependency warnings

This phase is much later. Marketplace too early is product theater wearing a tiny crown.

---

# 12. Design system: comfortable tabletop / ebook theme

## Design vibe

Think:

- warm parchment
- ink text
- muted leather
- soft brass
- dusty green
- low contrast borders
- readable typography
- calm spacing
- no neon fantasy casino nonsense

The interface should feel like:

> “I am reading a well-made campaign book near a window.”

Not:

> “A dragon ate a motherboard.”

---

## Color palette

```txt
Paper:        #F4ECD8
Paper Soft:   #FAF6EA
Paper Deep:   #E5D7B8
Ink:          #2B2118
Ink Muted:    #6D5B46
Leather:      #6B3F2A
Leather Deep: #3E2418
Brass:        #B88942
Moss:         #6F7D4E
Sage:         #A8B18A
Wine:         #7C3030
Blue Ink:     #405A73
Border:       #D8C7A6
Shadow:       rgba(43, 33, 24, 0.14)
```

## Typography

Recommended:

- Headings: `Cormorant Garamond`, `Lora`, or `Libre Baskerville`
- Body: `Source Serif 4`, `Literata`, or `Merriweather Sans`
- UI: `Inter` or `Atkinson Hyperlegible`

For accessibility, I’d use:

- headings: `Lora`
- body/UI: `Atkinson Hyperlegible` or `Inter`

Fantasy fonts are seasoning, not soup.

---

## Tailwind theme tokens

For Tailwind v4-style CSS theme variables:

```css
@import 'tailwindcss';

@theme {
  --color-paper: #f4ecd8;
  --color-paper-soft: #faf6ea;
  --color-paper-deep: #e5d7b8;

  --color-ink: #2b2118;
  --color-ink-muted: #6d5b46;

  --color-leather: #6b3f2a;
  --color-leather-deep: #3e2418;

  --color-brass: #b88942;
  --color-moss: #6f7d4e;
  --color-sage: #a8b18a;
  --color-wine: #7c3030;
  --color-blue-ink: #405a73;

  --color-border-soft: #d8c7a6;

  --font-serif: 'Lora', Georgia, serif;
  --font-sans: 'Inter', system-ui, sans-serif;

  --radius-card: 1rem;
  --shadow-soft: 0 10px 30px rgba(43, 33, 24, 0.14);
}
```

## Base layout style

```tsx
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="w-72 border-r border-border-soft bg-paper-deep/60 p-4">
          {/* Campaign nav */}
        </aside>

        <main className="flex-1 bg-paper-soft/70 p-8">{children}</main>
      </div>
    </div>
  )
}
```

## Card component

```tsx
type PaperCardProps = {
  title?: string
  eyebrow?: string
  children: React.ReactNode
}

export function PaperCard({ title, eyebrow, children }: PaperCardProps) {
  return (
    <section className="rounded-card border border-border-soft bg-paper-soft p-5 shadow-soft">
      {eyebrow ? (
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
          {eyebrow}
        </p>
      ) : null}

      {title ? <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">{title}</h2> : null}

      <div className="text-sm leading-7 text-ink">{children}</div>
    </section>
  )
}
```

---

# 13. Generator design

Do **not** make generators return giant prose bricks.

Return structured output.

## Shop generator output

```ts
type GeneratedShop = {
  name: string
  type: string
  vibe: string
  shopkeeper: {
    name: string
    appearance: string
    personality: string
    secret?: string
  }
  inventory: Array<{
    name: string
    category: string
    price: number | null
    rarity?: string
    sourceId?: string
    isPrivateReference: boolean
    playerSafeDescription: string
    dmNotes?: string
  }>
  rumor?: string
  complication?: string
  restockClock?: string
}
```

## Loot roll output

```ts
type LootRollResult = {
  poolId: string
  rolledAt: string
  items: Array<{
    contentEntryId: string
    quantity: number
    reason: string
    warning?: string
  }>
  coins?: {
    copper?: number
    silver?: number
    gold?: number
    platinum?: number
  }
}
```

## NPC generator output

```ts
type GeneratedNpc = {
  name: string
  role: string
  appearance: string
  voiceCue: string
  want: string
  fear: string
  secret: string
  usefulInfo: string
  complication: string
}
```

---

# 14. AI strategy

You can include AI, but don’t make the whole app dependent on it.

Use three layers:

## Layer 1: Deterministic tools

- weighted loot rolls
- shop inventory filters
- source filtering
- rarity caps
- price ranges
- campaign settings

## Layer 2: Template generation

- tavern names
- NPC quirks
- rumors
- complications
- descriptions

## Layer 3: AI enhancement

- rewrite shop to match campaign tone
- generate NPC secrets from local lore
- summarize session recap
- extract open loops
- suggest consequences

This keeps the app useful even when AI output is weird, expensive, or temporarily possessed by a poetry demon.

---

# 15. Permissions model

Minimum roles:

```ts
type CampaignRole = 'owner' | 'dm' | 'player' | 'viewer'
```

Permissions:

| Action                   | Owner |    DM | Player | Viewer |
| ------------------------ | ----: | ----: | -----: | -----: |
| Manage campaign settings |   Yes | Maybe |     No |     No |
| Create DM content        |   Yes |   Yes |     No |     No |
| View DM secrets          |   Yes |   Yes |     No |     No |
| View handouts            |   Yes |   Yes |    Yes |    Yes |
| Submit wishlist          |   Yes |   Yes |    Yes |     No |
| Publish public content   |   Yes | Maybe |     No |     No |

---

# 16. Public/private content safety

Every content entry should have:

```ts
type PublicSafetyStatus =
  | 'private_only'
  | 'needs_review'
  | 'safe_to_publish'
  | 'blocked'
  | 'published'
```

Basic rules:

- If source is `private_reference`, block public publishing.
- If source has `public_sharing_allowed = false`, block public publishing.
- If entry references private entries, block public publishing.
- If attribution required and missing, block publishing.
- If user marks “copied from official book,” block publishing.
- If entry is SRD-based, require attribution.
- If entry is original homebrew, require declaration.

This won’t replace legal review, but it will prevent the obvious “I uploaded the whole magic item chapter, why is there smoke?” problem.

---

# 17. API design

Use internal server actions for app mutations, but design domain services as if they could later power an API.

Example service shape:

```ts
export async function createContentEntry(input: CreateContentEntryInput) {
  const parsed = createContentEntrySchema.parse(input)

  await assertCanCreateContent(parsed.organizationId)

  const safetyStatus = determineInitialSafetyStatus({
    sourceType: parsed.sourceType,
    visibility: parsed.visibility,
  })

  return db.insert(contentEntries).values({
    ...parsed,
    publicSafetyStatus: safetyStatus,
  })
}
```

Route handlers later:

```txt
GET    /api/v1/campaigns
GET    /api/v1/campaigns/:id/content
POST   /api/v1/campaigns/:id/generate/shop
POST   /api/v1/campaigns/:id/loot/roll
POST   /api/v1/exports/markdown
```

---

# 18. Suggested build order

## Sprint 1: Foundation

- create Next app
- install Tailwind
- set up Postgres
- set up Drizzle
- create auth
- create app shell
- create theme
- create campaign table
- create source table

## Sprint 2: Campaign and source setup

- campaign CRUD
- source CRUD
- campaign settings
- source visibility rules
- seed SRD source placeholder

## Sprint 3: Content Vault

- content entry CRUD
- tags
- filters
- search
- content detail page
- source badges
- visibility badges

## Sprint 4: Session Prep Board

- sessions CRUD
- sections
- linked content
- prep board UI
- print view
- markdown export

## Sprint 5: Shop Generator

- generator form
- deterministic inventory selection
- source filtering
- save generated shop
- player-safe handout

## Sprint 6: Loot Pool Builder

- create loot pools
- add items
- weights
- roll result
- award history
- “do not repeat” logic

## Sprint 7: Live Tools

- panic drawer
- quick NPC
- quick rumor
- quick loot
- save to canon

## Sprint 8: Private beta polish

- onboarding
- empty states
- import/export
- keyboard shortcuts
- mobile/tablet pass
- accessibility pass

---

# 19. MVP success metrics

Track:

- time from signup to first campaign created
- time to first useful generated shop
- number of content entries created
- number of session prep boards created
- number of exports
- weekly active campaigns
- generated content saved to canon
- “prep time saved” user survey
- beta retention after 2 sessions

The real metric:

> Did a DM use this twice?

A DM using it once is curiosity. A DM using it twice means the app survived contact with initiative.

---

# 20. What I would build first

Start with this vertical slice:

## “Prep and run one town session”

Build only what supports this:

- create campaign
- create location: town
- create 5 NPCs
- create 1 shop
- create 1 loot pool
- create 1 session prep board
- generate shop inventory
- generate backup NPC
- export session notes

That lets you test the whole product loop without building the entire castle and then realizing the front door opens into a pond.

---

# 21. The complete application vision

When fully built, Ink & Initiative becomes:

```txt
A private campaign brain
+ legal content vault
+ source-aware generators
+ session prep dashboard
+ live play assistant
+ player-safe portal
+ export/integration layer
+ public homebrew library
+ creator marketplace
```

The best version of this app is not just “tools for DMs.”

It is:

> **A campaign continuity engine.**

Because the actual DM pain is not only “I need a tavern.”

It is:

> “I need a tavern that fits this town, does not break my game, uses content I’m allowed to use, gives my rogue something fun, remembers what happened there, and can be pasted into Discord without me formatting it like a medieval tax return.”

That is the app.

[1]: https://nextjs.org/docs/app?utm_source=chatgpt.com 'Next.js Docs: App Router'
[2]: https://react.dev/reference/rsc/server-components?utm_source=chatgpt.com 'Server Components'
[3]: https://tailwindcss.com/docs/theme?utm_source=chatgpt.com 'Theme variables - Core concepts'
[4]: https://www.postgresql.org/docs/current/functions-json.html?utm_source=chatgpt.com 'Documentation: 18: 9.16. JSON Functions and Operators'
[5]: https://www.dndbeyond.com/srd?srsltid=AfmBOorGX0kI1l8sbGsSJ8U6O7AlOaXlJkdw0L1uyCvRqtUN1mmDsHI0&utm_source=chatgpt.com 'SRD v5.2.1 - System Reference Document'
[6]: https://www.dndbeyond.com/homebrew-rules-guidelines?srsltid=AfmBOor1QwuA1QMLGtsM3CjDUewtXQDrolQbIIlg5WcHG4zi_OG5hNoW&utm_source=chatgpt.com 'Homebrew Rules & Guidelines'
[7]: https://www.dndbeyond.com/forums/d-d-beyond-general/general-discussion/179292-official-api?srsltid=AfmBOoqHy0RPRekuTAqPYavOBVgUWAwvxZWoYageW4JEoCw8Sn-daIXV&utm_source=chatgpt.com 'Official API - General Discussion'
[8]: https://nextjs.org/docs/app/getting-started/mutating-data?utm_source=chatgpt.com 'Getting Started: Mutating Data'
