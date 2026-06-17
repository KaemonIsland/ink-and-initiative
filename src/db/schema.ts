import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  customType,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"
import type { AdapterAccountType } from "next-auth/adapters"

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector"
  },
})

// ─── Auth.js required tables (must match @auth/drizzle-adapter expectations) ─

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const accounts = pgTable(
  "accounts",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
)

export const sessions = pgTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
})

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
)

// ─── Organizations ───────────────────────────────────────────────────────────

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const organizationMembers = pgTable("organization_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"), // owner | member
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// ─── Campaigns ───────────────────────────────────────────────────────────────

export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  system: text("system").notNull().default("dnd_5e"),
  tone: text("tone").notNull().default("heroic"),
  magicLevel: text("magic_level").notNull().default("standard"),
  economyLevel: text("economy_level").notNull().default("standard"),
  defaultVisibility: text("default_visibility").notNull().default("campaign"),
  allowedSources: text("allowed_sources").array().default([]),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const campaignMembers = pgTable("campaign_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("player"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

// ─── Content Sources ─────────────────────────────────────────────────────────

export const contentSources = pgTable("content_sources", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sourceType: text("source_type").notNull().default("original_homebrew"),
  licenseType: text("license_type").notNull().default("personal"),
  visibilityDefault: text("visibility_default").notNull().default("private"),
  publicSharingAllowed: boolean("public_sharing_allowed").notNull().default(false),
  attributionText: text("attribution_text"),
  externalUrl: text("external_url"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// ─── Tags ────────────────────────────────────────────────────────────────────

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  color: text("color"),
})

// ─── Content Types (user-definable templates) ────────────────────────────────

export const contentTypes = pgTable(
  "content_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    // Stable machine key (e.g. "weapon", "black_armor"). Unique per org.
    key: text("key").notNull(),
    name: text("name").notNull(),
    pluralName: text("plural_name"),
    icon: text("icon"),
    color: text("color"),
    description: text("description"),
    // Optional parent type for inheritance-like organization.
    parentTypeId: uuid("parent_type_id"),
    isSystem: boolean("is_system").notNull().default(false),
    // Generator/behavior flags: canAppearInLoot, canAppearInShops, canBeEquipped,
    // canBeReferencedByEncounters, canBePlayerFacing, canHaveInstances, etc.
    behaviors: jsonb("behaviors").notNull().default({}),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    unique("content_types_org_key_unique").on(t.organizationId, t.key),
    index("content_types_org_idx").on(t.organizationId),
    index("content_types_parent_idx").on(t.parentTypeId),
  ]
)

export const contentTypeFields = pgTable(
  "content_type_fields",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contentTypeId: uuid("content_type_id")
      .notNull()
      .references(() => contentTypes.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    key: text("key").notNull(),
    // short_text | long_text | rich_text | number | boolean | select |
    // multi_select | currency | dice_formula | reference | reference_list |
    // date | image | table | json
    fieldType: text("field_type").notNull().default("short_text"),
    description: text("description"),
    required: boolean("required").notNull().default(false),
    filterable: boolean("filterable").notNull().default(false),
    sortable: boolean("sortable").notNull().default(false),
    playerVisibleDefault: boolean("player_visible_default").notNull().default(false),
    // Field-type config: select options, reference target type key(s), etc.
    config: jsonb("config").notNull().default({}),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    unique("content_type_fields_type_key_unique").on(t.contentTypeId, t.key),
    index("content_type_fields_type_idx").on(t.contentTypeId),
  ]
)

// ─── Content Entries ─────────────────────────────────────────────────────────

export const contentEntries = pgTable(
  "content_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, {
      onDelete: "set null",
    }),
    sourceId: uuid("source_id").references(() => contentSources.id, {
      onDelete: "set null",
    }),
    // Legacy free-text type key, kept in sync with the linked content type's key
    // for back-compat with generators and filters that read it directly.
    type: text("type").notNull(),
    contentTypeId: uuid("content_type_id").references(() => contentTypes.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    summary: text("summary"),
    body: text("body"),
    visibility: text("visibility").notNull().default("campaign"),
    publicSafetyStatus: text("public_safety_status").notNull().default("private_only"),
    structuredData: jsonb("structured_data").default({}),
    privateNotes: text("private_notes"),
    searchVector: tsvector("search_vector"),
    createdById: text("created_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedById: text("updated_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("content_entries_org_idx").on(t.organizationId),
    index("content_entries_campaign_idx").on(t.campaignId),
    index("content_entries_type_idx").on(t.type),
    index("content_entries_content_type_idx").on(t.contentTypeId),
    index("content_entries_search_idx").using("gin", t.searchVector),
  ]
)

export const contentEntryTags = pgTable("content_entry_tags", {
  contentEntryId: uuid("content_entry_id")
    .notNull()
    .references(() => contentEntries.id, { onDelete: "cascade" }),
  tagId: uuid("tag_id")
    .notNull()
    .references(() => tags.id, { onDelete: "cascade" }),
})

// ─── Normalized Custom Field Values (filter/sort index) ──────────────────────
// content_entries.fields (structuredData) remains the display source of truth.
// Rows here mirror values for fields marked filterable/sortable so the vault can
// query custom fields efficiently. Multi-valued fields produce one row per value.

export const contentFieldValues = pgTable(
  "content_field_values",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    contentEntryId: uuid("content_entry_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    fieldId: uuid("field_id").references(() => contentTypeFields.id, {
      onDelete: "cascade",
    }),
    fieldKey: text("field_key").notNull(),
    valueText: text("value_text"),
    valueNumber: doublePrecision("value_number"),
    valueBoolean: boolean("value_boolean"),
    valueRef: uuid("value_ref").references(() => contentEntries.id, {
      onDelete: "cascade",
    }),
  },
  (t) => [
    index("content_field_values_entry_idx").on(t.contentEntryId),
    index("content_field_values_lookup_idx").on(
      t.organizationId,
      t.fieldKey,
      t.valueText
    ),
    index("content_field_values_ref_idx").on(t.valueRef),
  ]
)

// ─── Relationships between content entries ───────────────────────────────────

export const contentRelationshipTypes = pgTable(
  "content_relationship_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    label: text("label").notNull(),
    // Label shown on the target entry's backlinks (e.g. "equips" ⇒ "equipped by").
    inverseLabel: text("inverse_label"),
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    unique("content_relationship_types_org_key_unique").on(
      t.organizationId,
      t.key
    ),
  ]
)

export const contentRelationships = pgTable(
  "content_relationships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    sourceEntryId: uuid("source_entry_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    targetEntryId: uuid("target_entry_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    relationshipType: text("relationship_type").notNull().default("connected_to"),
    label: text("label"),
    notes: text("notes"),
    visibility: text("visibility").notNull().default("campaign"),
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("content_relationships_source_idx").on(t.sourceEntryId),
    index("content_relationships_target_idx").on(t.targetEntryId),
    index("content_relationships_org_idx").on(t.organizationId),
  ]
)

// ─── Collections (curated groups of content) ─────────────────────────────────

export const contentCollections = pgTable(
  "content_collections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    description: text("description"),
    // Set bonuses, domain rules, encounter bundles, etc.
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("content_collections_org_idx").on(t.organizationId)]
)

export const contentCollectionEntries = pgTable(
  "content_collection_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => contentCollections.id, { onDelete: "cascade" }),
    contentEntryId: uuid("content_entry_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    notes: text("notes"),
  },
  (t) => [
    unique("content_collection_entries_unique").on(
      t.collectionId,
      t.contentEntryId
    ),
    index("content_collection_entries_collection_idx").on(t.collectionId),
    index("content_collection_entries_entry_idx").on(t.contentEntryId),
  ]
)

// ─── Campaign Sessions (Prep Boards) ─────────────────────────────────────────

export const campaignSessions = pgTable("campaign_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  sessionNumber: integer("session_number"),
  scheduledFor: timestamp("scheduled_for"),
  status: text("status").notNull().default("draft"),
  recap: text("recap"),
  dmNotes: text("dm_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const sessionSections = pgTable("session_sections", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => campaignSessions.id, { onDelete: "cascade" }),
  sectionType: text("section_type").notNull(),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  content: text("content").notNull().default(""),
  metadata: jsonb("metadata").default({}),
})

export const sessionContentLinks = pgTable("session_content_links", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => campaignSessions.id, { onDelete: "cascade" }),
  contentEntryId: uuid("content_entry_id")
    .notNull()
    .references(() => contentEntries.id, { onDelete: "cascade" }),
  linkType: text("link_type").notNull().default("reference"),
  notes: text("notes"),
})

// ─── Loot Pools ──────────────────────────────────────────────────────────────

export const lootPools = pgTable("loot_pools", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  minLevel: integer("min_level"),
  maxLevel: integer("max_level"),
  tags: text("tags").array().default([]),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const lootPoolEntries = pgTable("loot_pool_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  lootPoolId: uuid("loot_pool_id")
    .notNull()
    .references(() => lootPools.id, { onDelete: "cascade" }),
  contentEntryId: uuid("content_entry_id")
    .notNull()
    .references(() => contentEntries.id, { onDelete: "cascade" }),
  weight: integer("weight").notNull().default(1),
  minQuantity: integer("min_quantity").notNull().default(1),
  maxQuantity: integer("max_quantity").notNull().default(1),
  notes: text("notes"),
  excluded: boolean("excluded").notNull().default(false),
})

export const lootRollHistory = pgTable("loot_roll_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  lootPoolId: uuid("loot_pool_id")
    .notNull()
    .references(() => lootPools.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").references(() => campaignSessions.id, {
    onDelete: "set null",
  }),
  rolledItems: jsonb("rolled_items").notNull().default([]),
  rolledAt: timestamp("rolled_at").defaultNow().notNull(),
})

// ─── Shops ───────────────────────────────────────────────────────────────────

export const shops = pgTable("shops", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id")
    .notNull()
    .references(() => campaigns.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  shopType: text("shop_type").notNull().default("general"),
  vibe: text("vibe"),
  shopkeeperName: text("shopkeeper_name"),
  shopkeeperAppearance: text("shopkeeper_appearance"),
  shopkeeperPersonality: text("shopkeeper_personality"),
  shopkeeperSecret: text("shopkeeper_secret"),
  rumor: text("rumor"),
  complication: text("complication"),
  restockClock: text("restock_clock"),
  locationId: uuid("location_id").references(() => contentEntries.id, {
    onDelete: "set null",
  }),
  savedToCanon: boolean("saved_to_canon").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const shopInventoryItems = pgTable("shop_inventory_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id")
    .notNull()
    .references(() => shops.id, { onDelete: "cascade" }),
  contentEntryId: uuid("content_entry_id").references(() => contentEntries.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  category: text("category").notNull().default("general"),
  price: integer("price"),
  rarity: text("rarity"),
  isHidden: boolean("is_hidden").notNull().default(false),
  isPrivateReference: boolean("is_private_reference").notNull().default(false),
  playerSafeDescription: text("player_safe_description"),
  dmNotes: text("dm_notes"),
  quantity: integer("quantity").notNull().default(1),
  sortOrder: integer("sort_order").notNull().default(0),
})

// ─── Relations ───────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  organizationMembers: many(organizationMembers),
  campaignMembers: many(campaignMembers),
}))

export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMembers),
  campaigns: many(campaigns),
  contentSources: many(contentSources),
  contentEntries: many(contentEntries),
  contentTypes: many(contentTypes),
  contentCollections: many(contentCollections),
  tags: many(tags),
}))

export const contentTypesRelations = relations(contentTypes, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [contentTypes.organizationId],
    references: [organizations.id],
  }),
  parent: one(contentTypes, {
    fields: [contentTypes.parentTypeId],
    references: [contentTypes.id],
    relationName: "type_parent",
  }),
  children: many(contentTypes, { relationName: "type_parent" }),
  fields: many(contentTypeFields),
  entries: many(contentEntries),
}))

export const contentTypeFieldsRelations = relations(
  contentTypeFields,
  ({ one }) => ({
    contentType: one(contentTypes, {
      fields: [contentTypeFields.contentTypeId],
      references: [contentTypes.id],
    }),
  })
)

export const contentRelationshipsRelations = relations(
  contentRelationships,
  ({ one }) => ({
    source: one(contentEntries, {
      fields: [contentRelationships.sourceEntryId],
      references: [contentEntries.id],
      relationName: "relationship_source",
    }),
    target: one(contentEntries, {
      fields: [contentRelationships.targetEntryId],
      references: [contentEntries.id],
      relationName: "relationship_target",
    }),
  })
)

export const contentCollectionsRelations = relations(
  contentCollections,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [contentCollections.organizationId],
      references: [organizations.id],
    }),
    campaign: one(campaigns, {
      fields: [contentCollections.campaignId],
      references: [campaigns.id],
    }),
    entries: many(contentCollectionEntries),
  })
)

export const contentCollectionEntriesRelations = relations(
  contentCollectionEntries,
  ({ one }) => ({
    collection: one(contentCollections, {
      fields: [contentCollectionEntries.collectionId],
      references: [contentCollections.id],
    }),
    entry: one(contentEntries, {
      fields: [contentCollectionEntries.contentEntryId],
      references: [contentEntries.id],
    }),
  })
)

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [campaigns.organizationId],
    references: [organizations.id],
  }),
  members: many(campaignMembers),
  contentEntries: many(contentEntries),
  sessions: many(campaignSessions),
  lootPools: many(lootPools),
  shops: many(shops),
}))

export const contentEntriesRelations = relations(contentEntries, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [contentEntries.organizationId],
    references: [organizations.id],
  }),
  campaign: one(campaigns, {
    fields: [contentEntries.campaignId],
    references: [campaigns.id],
  }),
  source: one(contentSources, {
    fields: [contentEntries.sourceId],
    references: [contentSources.id],
  }),
  contentType: one(contentTypes, {
    fields: [contentEntries.contentTypeId],
    references: [contentTypes.id],
  }),
  tags: many(contentEntryTags),
  fieldValues: many(contentFieldValues),
  outgoingRelationships: many(contentRelationships, {
    relationName: "relationship_source",
  }),
  incomingRelationships: many(contentRelationships, {
    relationName: "relationship_target",
  }),
  collectionMemberships: many(contentCollectionEntries),
}))

export const campaignSessionsRelations = relations(campaignSessions, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [campaignSessions.campaignId],
    references: [campaigns.id],
  }),
  sections: many(sessionSections),
  contentLinks: many(sessionContentLinks),
}))

export const lootPoolsRelations = relations(lootPools, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [lootPools.campaignId],
    references: [campaigns.id],
  }),
  entries: many(lootPoolEntries),
  rollHistory: many(lootRollHistory),
}))

export const shopsRelations = relations(shops, ({ one, many }) => ({
  campaign: one(campaigns, {
    fields: [shops.campaignId],
    references: [campaigns.id],
  }),
  inventory: many(shopInventoryItems),
}))
