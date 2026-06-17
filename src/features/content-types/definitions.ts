// Static definitions for the starter (system) content types, their fields, and
// the starter relationship types. These are seeded per-organization on first use
// and can then be duplicated, renamed, extended, or deleted by the DM.

export const FIELD_TYPES = [
  "short_text",
  "long_text",
  "rich_text",
  "number",
  "boolean",
  "select",
  "multi_select",
  "currency",
  "dice_formula",
  "reference",
  "reference_list",
  "date",
  "image",
  "table",
  "json",
] as const

export type FieldType = (typeof FIELD_TYPES)[number]

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  short_text: "Short Text",
  long_text: "Long Text",
  rich_text: "Rich Text",
  number: "Number",
  boolean: "Boolean",
  select: "Select",
  multi_select: "Multi-select",
  currency: "Currency",
  dice_formula: "Dice Formula",
  reference: "Reference",
  reference_list: "Reference List",
  date: "Date",
  image: "Image",
  table: "Table",
  json: "JSON / Advanced",
}

// Field types whose values are normalized into content_field_values when the
// owning field is marked filterable/sortable.
export const MULTI_VALUE_FIELD_TYPES: FieldType[] = [
  "multi_select",
  "reference_list",
]
export const REFERENCE_FIELD_TYPES: FieldType[] = ["reference", "reference_list"]
export const NUMERIC_FIELD_TYPES: FieldType[] = ["number", "currency"]

export type FieldConfig = {
  options?: string[]
  // For reference/reference_list: restrict the picker to these content type keys.
  referenceTypes?: string[]
}

export type FieldDefinition = {
  key: string
  label: string
  fieldType: FieldType
  description?: string
  required?: boolean
  filterable?: boolean
  sortable?: boolean
  playerVisibleDefault?: boolean
  config?: FieldConfig
}

export type ContentTypeBehaviors = {
  canAppearInLoot?: boolean
  canAppearInShops?: boolean
  canBeEquipped?: boolean
  canBeReferencedByEncounters?: boolean
  canBePlayerFacing?: boolean
  canHaveInstances?: boolean
  canBeReward?: boolean
  canBeAssignedToCharacters?: boolean
  canContainCreatures?: boolean
  canContainLootPools?: boolean
  canModifyEncounters?: boolean
}

export type ContentTypeDefinition = {
  key: string
  name: string
  pluralName?: string
  icon?: string
  color?: string
  description?: string
  parentKey?: string
  behaviors?: ContentTypeBehaviors
  fields?: FieldDefinition[]
  // Legacy `content_entries.type` values that should map onto this type.
  legacyAliases?: string[]
}

const RARITY_OPTIONS = [
  "common",
  "uncommon",
  "rare",
  "very rare",
  "legendary",
  "artifact",
]
const DAMAGE_TYPES = [
  "slashing",
  "piercing",
  "bludgeoning",
  "fire",
  "cold",
  "lightning",
  "acid",
  "poison",
  "necrotic",
  "radiant",
  "psychic",
  "thunder",
  "force",
]

export const CONTENT_TYPE_DEFINITIONS: ContentTypeDefinition[] = [
  {
    key: "generic",
    name: "Generic Content",
    pluralName: "Generic Content",
    icon: "📄",
    description: "An open-ended entry with no required structure.",
    behaviors: { canBePlayerFacing: true },
    legacyAliases: ["note"],
  },

  // ── Items ─────────────────────────────────────────────────────────────────
  {
    key: "item",
    name: "Item",
    icon: "🎒",
    parentKey: "generic",
    description: "Any physical object: gear, treasure, trinkets.",
    behaviors: {
      canAppearInLoot: true,
      canAppearInShops: true,
      canBeEquipped: true,
      canHaveInstances: true,
      canBeReward: true,
    },
    legacyAliases: ["item"],
    fields: [
      {
        key: "rarity",
        label: "Rarity",
        fieldType: "select",
        filterable: true,
        sortable: true,
        playerVisibleDefault: true,
        config: { options: RARITY_OPTIONS },
      },
      {
        key: "price",
        label: "Price",
        fieldType: "currency",
        filterable: true,
        sortable: true,
        playerVisibleDefault: true,
      },
      { key: "weight", label: "Weight", fieldType: "short_text" },
      {
        key: "lootable",
        label: "Lootable",
        fieldType: "boolean",
        filterable: true,
      },
    ],
  },
  {
    key: "weapon",
    name: "Weapon",
    icon: "⚔️",
    parentKey: "item",
    behaviors: {
      canAppearInLoot: true,
      canAppearInShops: true,
      canBeEquipped: true,
      canHaveInstances: true,
    },
    fields: [
      { key: "damage_dice", label: "Damage Dice", fieldType: "dice_formula" },
      {
        key: "damage_type",
        label: "Damage Type",
        fieldType: "multi_select",
        filterable: true,
        config: { options: DAMAGE_TYPES },
      },
      {
        key: "properties",
        label: "Properties",
        fieldType: "multi_select",
        filterable: true,
        config: {
          options: [
            "light",
            "finesse",
            "thrown",
            "two-handed",
            "versatile",
            "reach",
            "heavy",
            "loading",
            "ammunition",
          ],
        },
      },
      { key: "requirements", label: "Requirements", fieldType: "long_text" },
      { key: "effects", label: "Effects", fieldType: "rich_text" },
      {
        key: "related_spells",
        label: "Related Spells",
        fieldType: "reference_list",
        filterable: true,
        config: { referenceTypes: ["spell"] },
      },
    ],
  },
  {
    key: "armor",
    name: "Armor",
    icon: "🛡️",
    parentKey: "item",
    behaviors: {
      canAppearInLoot: true,
      canAppearInShops: true,
      canBeEquipped: true,
      canHaveInstances: true,
    },
    fields: [
      {
        key: "armor_class",
        label: "Armor Class",
        fieldType: "short_text",
        filterable: true,
      },
      {
        key: "armor_category",
        label: "Category",
        fieldType: "select",
        filterable: true,
        config: { options: ["light", "medium", "heavy", "shield"] },
      },
      { key: "requirements", label: "Requirements", fieldType: "long_text" },
      { key: "effects", label: "Effects", fieldType: "rich_text" },
    ],
  },
  {
    key: "magic_item",
    name: "Magic Item",
    icon: "✨",
    parentKey: "item",
    behaviors: {
      canAppearInLoot: true,
      canAppearInShops: true,
      canBeEquipped: true,
      canHaveInstances: true,
      canBeReward: true,
    },
    fields: [
      {
        key: "rarity",
        label: "Rarity",
        fieldType: "select",
        filterable: true,
        sortable: true,
        playerVisibleDefault: true,
        config: { options: RARITY_OPTIONS },
      },
      {
        key: "requires_attunement",
        label: "Requires Attunement",
        fieldType: "boolean",
        filterable: true,
      },
      { key: "effects", label: "Effects", fieldType: "rich_text" },
      { key: "charges", label: "Charges", fieldType: "short_text" },
    ],
  },
  {
    key: "cursed_item",
    name: "Cursed Item",
    icon: "💀",
    parentKey: "magic_item",
    fields: [
      { key: "curse", label: "Curse", fieldType: "rich_text" },
      {
        key: "remove_curse",
        label: "How to Remove",
        fieldType: "long_text",
      },
    ],
  },
  {
    key: "set_item",
    name: "Set Item",
    icon: "🔗",
    parentKey: "magic_item",
    fields: [
      {
        key: "set",
        label: "Part of Set",
        fieldType: "reference",
        filterable: true,
        config: { referenceTypes: ["item", "magic_item"] },
      },
    ],
  },
  {
    key: "consumable",
    name: "Consumable",
    icon: "🧪",
    parentKey: "item",
    behaviors: {
      canAppearInLoot: true,
      canAppearInShops: true,
      canHaveInstances: true,
    },
    fields: [
      { key: "effect", label: "Effect", fieldType: "rich_text" },
      {
        key: "uses",
        label: "Uses",
        fieldType: "number",
        filterable: true,
      },
    ],
  },

  // ── Magic & abilities ──────────────────────────────────────────────────────
  {
    key: "spell",
    name: "Spell",
    icon: "🔮",
    parentKey: "generic",
    behaviors: { canBePlayerFacing: true, canBeReferencedByEncounters: true },
    fields: [
      {
        key: "level",
        label: "Spell Level",
        fieldType: "number",
        filterable: true,
        sortable: true,
      },
      {
        key: "school",
        label: "School",
        fieldType: "select",
        filterable: true,
        config: {
          options: [
            "abjuration",
            "conjuration",
            "divination",
            "enchantment",
            "evocation",
            "illusion",
            "necromancy",
            "transmutation",
          ],
        },
      },
      { key: "casting_time", label: "Casting Time", fieldType: "short_text" },
      { key: "range", label: "Range", fieldType: "short_text" },
      { key: "duration", label: "Duration", fieldType: "short_text" },
      { key: "effect", label: "Effect", fieldType: "rich_text" },
    ],
  },
  {
    key: "ability",
    name: "Ability",
    icon: "🌟",
    parentKey: "generic",
    behaviors: { canBePlayerFacing: true },
    fields: [
      { key: "trigger", label: "Trigger", fieldType: "long_text" },
      { key: "effect", label: "Effect", fieldType: "rich_text" },
    ],
  },

  // ── Characters ─────────────────────────────────────────────────────────────
  {
    key: "character",
    name: "Character",
    icon: "👤",
    parentKey: "generic",
    description: "Living beings of any kind.",
    behaviors: { canBeReferencedByEncounters: true },
  },
  {
    key: "npc",
    name: "NPC",
    icon: "🧙",
    parentKey: "character",
    behaviors: {
      canBeReferencedByEncounters: true,
      canBePlayerFacing: true,
    },
    legacyAliases: ["npc"],
    fields: [
      {
        key: "role",
        label: "Role / Occupation",
        fieldType: "short_text",
        filterable: true,
      },
      {
        key: "faction",
        label: "Faction",
        fieldType: "reference",
        filterable: true,
        config: { referenceTypes: ["faction"] },
      },
      { key: "appearance", label: "Appearance", fieldType: "long_text" },
      { key: "voice_cue", label: "Voice Cue", fieldType: "short_text" },
      { key: "want", label: "Want", fieldType: "long_text" },
      { key: "fear", label: "Fear", fieldType: "long_text" },
      { key: "secret", label: "Secret (DM only)", fieldType: "long_text" },
    ],
  },
  {
    key: "creature",
    name: "Creature",
    icon: "🐉",
    parentKey: "character",
    behaviors: {
      canAppearInLoot: false,
      canBeReferencedByEncounters: true,
      canHaveInstances: true,
    },
    fields: [
      {
        key: "challenge_rating",
        label: "Challenge Rating",
        fieldType: "short_text",
        filterable: true,
        sortable: true,
      },
      {
        key: "creature_type",
        label: "Creature Type",
        fieldType: "select",
        filterable: true,
        config: {
          options: [
            "aberration",
            "beast",
            "celestial",
            "construct",
            "dragon",
            "elemental",
            "fey",
            "fiend",
            "giant",
            "humanoid",
            "monstrosity",
            "ooze",
            "plant",
            "undead",
          ],
        },
      },
      { key: "tactics", label: "Tactics", fieldType: "long_text" },
      {
        key: "equipment",
        label: "Equipment",
        fieldType: "reference_list",
        config: { referenceTypes: ["item", "weapon", "armor", "magic_item"] },
      },
    ],
  },
  {
    key: "faction",
    name: "Faction",
    icon: "🏴",
    parentKey: "generic",
    fields: [
      { key: "goal", label: "Goal", fieldType: "long_text" },
      {
        key: "leader",
        label: "Leader",
        fieldType: "reference",
        config: { referenceTypes: ["npc"] },
      },
    ],
  },

  // ── Locations ──────────────────────────────────────────────────────────────
  {
    key: "location",
    name: "Location",
    icon: "🗺️",
    parentKey: "generic",
    behaviors: { canBeReferencedByEncounters: true, canBePlayerFacing: true },
    legacyAliases: ["location"],
    fields: [
      { key: "mood", label: "Mood / Atmosphere", fieldType: "short_text" },
      {
        key: "sensory_details",
        label: "Sensory Details",
        fieldType: "long_text",
      },
      { key: "secrets", label: "Secrets", fieldType: "long_text" },
      {
        key: "connected_locations",
        label: "Connected Locations",
        fieldType: "reference_list",
        config: { referenceTypes: ["location"] },
      },
    ],
  },
  {
    key: "settlement",
    name: "Settlement",
    icon: "🏘️",
    parentKey: "location",
    fields: [
      {
        key: "size",
        label: "Size",
        fieldType: "select",
        filterable: true,
        config: {
          options: ["hamlet", "village", "town", "city", "metropolis"],
        },
      },
      { key: "population", label: "Population", fieldType: "number" },
    ],
  },
  {
    key: "dungeon",
    name: "Dungeon",
    icon: "🏰",
    parentKey: "location",
    fields: [
      { key: "hazards", label: "Hazards", fieldType: "long_text" },
    ],
  },
  {
    key: "domain",
    name: "Domain",
    icon: "🌌",
    parentKey: "location",
    behaviors: {
      canContainCreatures: true,
      canContainLootPools: true,
      canModifyEncounters: true,
    },
    fields: [
      {
        key: "parent_location",
        label: "Parent Location",
        fieldType: "reference",
        config: { referenceTypes: ["location"] },
      },
      { key: "domain_rules", label: "Domain Rules", fieldType: "rich_text" },
      {
        key: "native_creatures",
        label: "Native Creatures",
        fieldType: "reference_list",
        filterable: true,
        config: { referenceTypes: ["creature"] },
      },
      {
        key: "loot_pools",
        label: "Available Loot Pools",
        fieldType: "reference_list",
        filterable: true,
        config: { referenceTypes: ["loot_pool"] },
      },
      {
        key: "environmental_hazards",
        label: "Environmental Hazards",
        fieldType: "table",
      },
      { key: "entry_conditions", label: "Entry Conditions", fieldType: "long_text" },
      { key: "exit_conditions", label: "Exit Conditions", fieldType: "long_text" },
    ],
  },

  // ── Rules, boons, curses ───────────────────────────────────────────────────
  {
    key: "rule",
    name: "Rule",
    icon: "📜",
    parentKey: "generic",
    description: "House rules and rule modules.",
  },
  {
    key: "boon",
    name: "Boon",
    icon: "🙌",
    parentKey: "rule",
    behaviors: {
      canBeReward: true,
      canBeAssignedToCharacters: true,
      canBePlayerFacing: true,
    },
    fields: [
      {
        key: "granted_by",
        label: "Granted By",
        fieldType: "reference",
        config: { referenceTypes: ["npc", "faction", "location"] },
      },
      {
        key: "recipient",
        label: "Recipient",
        fieldType: "reference",
        config: { referenceTypes: ["npc", "character"] },
      },
      { key: "effect", label: "Effect", fieldType: "rich_text" },
      { key: "trigger", label: "Trigger", fieldType: "long_text" },
      { key: "cost", label: "Cost", fieldType: "long_text" },
      {
        key: "player_visible",
        label: "Player Visible",
        fieldType: "boolean",
        filterable: true,
      },
    ],
  },
  {
    key: "curse",
    name: "Curse",
    icon: "☠️",
    parentKey: "rule",
    fields: [
      { key: "effect", label: "Effect", fieldType: "rich_text" },
      { key: "trigger", label: "Trigger", fieldType: "long_text" },
      { key: "remove", label: "How to Remove", fieldType: "long_text" },
    ],
  },
  {
    key: "house_rule",
    name: "House Rule",
    icon: "🏠",
    parentKey: "rule",
    fields: [{ key: "rule_text", label: "Rule", fieldType: "rich_text" }],
  },
  {
    key: "rule_module",
    name: "Rule Module",
    icon: "🧩",
    parentKey: "rule",
    fields: [{ key: "rules", label: "Rules", fieldType: "rich_text" }],
  },

  // ── Campaign machinery ─────────────────────────────────────────────────────
  {
    key: "shop",
    name: "Shop",
    icon: "🏪",
    parentKey: "generic",
    legacyAliases: ["shop"],
    fields: [
      {
        key: "shop_type",
        label: "Shop Type",
        fieldType: "select",
        filterable: true,
        config: {
          options: [
            "general",
            "weapon",
            "armor",
            "magic",
            "herbalist",
            "tavern",
            "curio",
            "blacksmith",
          ],
        },
      },
      { key: "shopkeeper", label: "Shopkeeper", fieldType: "short_text" },
    ],
  },
  {
    key: "quest",
    name: "Quest",
    icon: "📌",
    parentKey: "generic",
    behaviors: { canBePlayerFacing: true },
    fields: [
      {
        key: "status",
        label: "Status",
        fieldType: "select",
        filterable: true,
        config: { options: ["available", "active", "completed", "failed"] },
      },
      { key: "objective", label: "Objective", fieldType: "long_text" },
      { key: "reward", label: "Reward", fieldType: "long_text" },
    ],
  },
  {
    key: "encounter",
    name: "Encounter",
    icon: "⚔️",
    parentKey: "generic",
    legacyAliases: ["encounter_template"],
    fields: [
      {
        key: "difficulty",
        label: "Difficulty",
        fieldType: "select",
        filterable: true,
        config: { options: ["trivial", "easy", "medium", "hard", "deadly"] },
      },
      {
        key: "creatures",
        label: "Creatures",
        fieldType: "reference_list",
        config: { referenceTypes: ["creature", "npc"] },
      },
      { key: "tactics", label: "Tactics", fieldType: "long_text" },
      { key: "terrain", label: "Terrain", fieldType: "long_text" },
    ],
  },
  {
    key: "loot_pool",
    name: "Loot Pool",
    icon: "💎",
    parentKey: "generic",
    legacyAliases: ["loot_table"],
    fields: [
      {
        key: "items",
        label: "Items",
        fieldType: "reference_list",
        config: { referenceTypes: ["item", "weapon", "armor", "magic_item"] },
      },
    ],
  },
  {
    key: "random_table",
    name: "Random Table",
    icon: "🎲",
    parentKey: "generic",
    fields: [
      { key: "die", label: "Die", fieldType: "dice_formula" },
      { key: "table", label: "Table", fieldType: "table" },
    ],
  },
  {
    key: "session_note",
    name: "Session Note",
    icon: "📝",
    parentKey: "generic",
    fields: [{ key: "date", label: "Date", fieldType: "date" }],
  },
  {
    key: "handout",
    name: "Handout",
    icon: "📰",
    parentKey: "generic",
    behaviors: { canBePlayerFacing: true },
    fields: [{ key: "image", label: "Image", fieldType: "image" }],
  },
]

export type RelationshipTypeDefinition = {
  key: string
  label: string
  inverseLabel: string
}

export const RELATIONSHIP_TYPE_DEFINITIONS: RelationshipTypeDefinition[] = [
  { key: "contains", label: "contains", inverseLabel: "contained in" },
  { key: "located_in", label: "located in", inverseLabel: "contains" },
  { key: "owned_by", label: "owned by", inverseLabel: "owns" },
  { key: "member_of", label: "member of", inverseLabel: "has member" },
  { key: "equips", label: "equips", inverseLabel: "equipped by" },
  { key: "drops", label: "drops", inverseLabel: "drops from" },
  { key: "casts", label: "casts", inverseLabel: "cast by" },
  { key: "grants", label: "grants", inverseLabel: "granted by" },
  { key: "requires", label: "requires", inverseLabel: "required by" },
  { key: "part_of_set", label: "part of set", inverseLabel: "set includes" },
  { key: "variant_of", label: "variant of", inverseLabel: "has variant" },
  { key: "appears_in", label: "appears in", inverseLabel: "features" },
  { key: "connected_to", label: "connected to", inverseLabel: "connected to" },
  { key: "protects", label: "protects", inverseLabel: "protected by" },
  { key: "enemy_of", label: "enemy of", inverseLabel: "enemy of" },
  { key: "ally_of", label: "ally of", inverseLabel: "ally of" },
  { key: "created_by", label: "created by", inverseLabel: "created" },
  { key: "worships", label: "worships", inverseLabel: "worshipped by" },
  { key: "native_to", label: "native to", inverseLabel: "home of" },
  { key: "sold_by", label: "sold by", inverseLabel: "sells" },
]
