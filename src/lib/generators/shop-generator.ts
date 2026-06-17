export type ShopGeneratorInput = {
  campaignName: string
  locationName?: string
  settlementSize: "hamlet" | "village" | "town" | "city" | "metropolis"
  shopType: "general" | "weapon" | "armor" | "magic" | "herbalist" | "tavern" | "curio" | "blacksmith"
  partyLevel: number
  partyGoldRange: "poor" | "modest" | "comfortable" | "wealthy" | "loaded"
  tone: string
  spiciness: "safe" | "spicy" | "cursed"
  rarityCap: "common" | "uncommon" | "rare" | "very_rare" | "legendary"
}

export type GeneratedShopItem = {
  name: string
  category: string
  price: number
  rarity: string
  playerSafeDescription: string
  dmNotes?: string
  isHidden: boolean
}

export type GeneratedShop = {
  name: string
  shopType: string
  vibe: string
  shopkeeperName: string
  shopkeeperAppearance: string
  shopkeeperPersonality: string
  shopkeeperSecret?: string
  inventory: GeneratedShopItem[]
  rumor: string
  complication: string
  restockClock: string
}

// Deterministic name tables
const SHOPKEEPER_FIRST = [
  "Nessa", "Aldric", "Mira", "Tomas", "Fen", "Voss", "Cala", "Brin",
  "Orrin", "Lysse", "Harwick", "Dena", "Sable", "Kael", "Wren",
]
const SHOPKEEPER_LAST = [
  "Brindle", "Thorne", "Coldwater", "Ashe", "Hartley", "Vane", "Marsh",
  "Copse", "Larkin", "Dusk", "Finch", "Weld", "Prior", "Crane",
]

const SHOP_PREFIXES: Record<string, string[]> = {
  general: ["The Traveling", "The Open", "The Humble", "The Dusty"],
  weapon: ["The Iron", "The Keen", "The Forged", "The Battle"],
  armor: ["The Buckled", "The Iron", "The Plated", "The Ward"],
  magic: ["The Amber", "The Glimmering", "The Arcane", "The Whispering"],
  herbalist: ["The Sprig", "The Root", "The Verdant", "The Moon"],
  tavern: ["The Salted", "The Hearth", "The Crooked", "The Lucky"],
  curio: ["The Odd", "The Peculiar", "The Dusty", "The Strange"],
  blacksmith: ["The Hammered", "The Anvil", "The Hot", "The Iron"],
}

const SHOP_SUFFIXES: Record<string, string[]> = {
  general: ["Stall", "Cart", "Emporium", "Stock"],
  weapon: ["Blade", "Edge", "Point", "Arms"],
  armor: ["Buckle", "Shield", "Plate", "Guard"],
  magic: ["Ladle", "Candle", "Ember", "Thread"],
  herbalist: ["Apothecary", "Remedy", "Tincture", "Poultice"],
  tavern: ["Barrel", "Flagon", "Cup", "Kettle"],
  curio: ["Cabinet", "Collection", "Shelf", "Trove"],
  blacksmith: ["Forge", "Hammer", "Anvil", "Bellows"],
}

const VIBES: Record<string, string[]> = {
  general: ["worn but reliable", "cheerfully cluttered", "smells of sawdust and old rope"],
  weapon: ["sharpened steel and serious business", "military surplus with a cold draft"],
  armor: ["heavy canvas curtains, faint smell of oil", "proud and professional"],
  magic: ["candles everywhere, faint hum in the walls", "unexpectedly calm despite the glowing things"],
  herbalist: ["dried herbs hang from every beam", "quieter than it should be, pleasantly"],
  tavern: ["warm fire, suspicious regulars", "three conversations happening at once"],
  curio: ["items from six different countries, none labeled", "a bell rings when you enter and nobody appears"],
  blacksmith: ["hot, loud, honest", "soot-streaked and proud of it"],
}

const SHOPKEEPER_TRAITS = [
  "gentle and hard to surprise",
  "talks too fast, means well",
  "deeply suspicious of paladins",
  "perpetually eating something",
  "unfailingly polite in a slightly threatening way",
  "seems to already know what you want",
  "hums constantly, badly",
  "keeps a cat named something extremely mundane",
  "one eye is clearly glass but they never mention it",
  "gives too much change and doesn't notice",
]

const RUMORS: Record<string, string[]> = {
  safe: [
    "The miller's daughter was seen speaking with a hooded stranger near the old mill.",
    "Three wolves circled the grain cart last week. No one was hurt, but the horses won't settle.",
    "The old priest has started locking the shrine at sunset. Nobody knows why.",
    "Someone's been leaving flowers at the crossroads every morning. Nobody admits to it.",
  ],
  spicy: [
    "The guard captain was spotted meeting someone outside of town two nights running.",
    "One of the council members hasn't been seen in a week. Their house is locked from the outside.",
    "Strange lights in the abandoned warehouse. The watch has been told not to investigate.",
    "A merchant paid for a room with coins that turned to lead by morning.",
  ],
  cursed: [
    "The well has started echoing voices before anyone speaks into it.",
    "Dogs won't go near the east end of town since the full moon.",
    "Three travelers arrived last month. None of them have left.",
    "The blacksmith found handprints in hardened steel. None of them were his.",
  ],
}

const COMPLICATIONS: Record<string, string[]> = {
  safe: [
    "The shopkeeper is out of exactly what you need but insists they'll have it by morning.",
    "Another customer is loudly disputing a price and it's getting awkward.",
    "The only item you want is reserved for a local noble. Maybe you could work something out.",
  ],
  spicy: [
    "The item you're buying was reported stolen from the temple last week.",
    "The shopkeeper has been told not to sell to adventurers by someone with more authority.",
    "The previous customer left something behind that the shopkeeper desperately wants rid of.",
  ],
  cursed: [
    "The shopkeeper refuses payment from anyone carrying iron from the ruined keep.",
    "The item you want is sealed in a box. The shopkeeper says they've forgotten why.",
    "The price doubles every time you ask about a specific item.",
  ],
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length]
}

function seedFromString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const ITEM_TABLES: Record<string, Record<string, Array<{ name: string; basePrice: number; description: string }>>> = {
  herbalist: {
    common: [
      { name: "Healing Poultice", basePrice: 15, description: "Cloth-wrapped herbs that reduce swelling and infection." },
      { name: "Antitoxin Vial", basePrice: 50, description: "A bitter tincture against mild poisons." },
      { name: "Dried Mooncap Mushrooms", basePrice: 8, description: "Used in tea for calming the nerves." },
      { name: "Willow Bark Bundle", basePrice: 5, description: "Reduces fever when boiled and drunk." },
      { name: "Smelling Salts", basePrice: 12, description: "Revives unconscious folk with a sharp smell." },
    ],
    uncommon: [
      { name: "Charm Against Nightmares", basePrice: 40, description: "Small bundle of lavender, iron filings, and a secret word." },
      { name: "Sleep Draught", basePrice: 35, description: "Induces 8 hours of deep sleep. Tastes of honey and regret." },
      { name: "Thornwood Extract", basePrice: 60, description: "Applied to weapons, causes shallow wounds to sting badly." },
    ],
  },
  weapon: {
    common: [
      { name: "Hand Axe", basePrice: 5, description: "Well-balanced, worn grip, clean edge." },
      { name: "Spear", basePrice: 1, description: "Simple ash shaft with an iron head." },
      { name: "Dagger", basePrice: 2, description: "Good balance for throwing or close work." },
      { name: "Shortbow", basePrice: 25, description: "Reliable recurve, needs new string soon." },
      { name: "Quiver of Arrows (20)", basePrice: 1, description: "Straight-fletched, standard weight." },
    ],
    uncommon: [
      { name: "Silver-Tipped Arrows (5)", basePrice: 25, description: "For certain problems that regular iron can't solve." },
      { name: "Fine Shortsword", basePrice: 120, description: "Master-crafted, balance is excellent." },
    ],
  },
  magic: {
    common: [
      { name: "Candle of Clarity", basePrice: 10, description: "Burns for 1 hour. Smoke is faintly blue." },
      { name: "Sending Stone (cracked)", basePrice: 80, description: "Works most of the time. Might cut out mid-message." },
      { name: "Everburning Torch", basePrice: 20, description: "Produces light but no heat. Slightly uncanny." },
    ],
    uncommon: [
      { name: "Potion of Healing", basePrice: 50, description: "Tastes like copper and flowers. Works immediately." },
      { name: "Bag of Tricks (gray)", basePrice: 200, description: "Draws a random small beast when squeezed." },
    ],
    rare: [
      { name: "Rope of Climbing", basePrice: 500, description: "Obeys spoken commands. Doesn't ask questions." },
    ],
  },
  general: {
    common: [
      { name: "Rope (50 ft)", basePrice: 1, description: "Hempen, well-twisted, reliable." },
      { name: "Torches (10)", basePrice: 1, description: "Dry and ready." },
      { name: "Iron Rations (7 days)", basePrice: 3, description: "Keeps forever. Barely edible forever." },
      { name: "Backpack", basePrice: 2, description: "Leather with good buckles." },
      { name: "Waterskin", basePrice: 2, description: "Double-stitched, no leaks found recently." },
      { name: "Lantern (hooded)", basePrice: 5, description: "Directs light without showing your position." },
      { name: "Flask of Oil", basePrice: 1, description: "Lamp oil. Other uses are obvious." },
      { name: "Crowbar", basePrice: 2, description: "Heavy iron, excellent leverage." },
    ],
    uncommon: [
      { name: "Spyglass", basePrice: 1000, description: "Folded brass, clear lenses, surprisingly good range." },
      { name: "Climber's Kit", basePrice: 25, description: "Pitons, hammer, belaying pins, and a good harness." },
    ],
  },
  tavern: {
    common: [
      { name: "Meal (hot)", basePrice: 1, description: "Stew, bread, something roasted. It's warm." },
      { name: "Ale (mug)", basePrice: 0, description: "Local brew. Respectable." },
      { name: "Wine (cup)", basePrice: 1, description: "Imported. Probably." },
      { name: "Lodging (common room)", basePrice: 2, description: "Near the fire if you're lucky." },
      { name: "Lodging (private room)", basePrice: 8, description: "Lock works. Mattress is suspicious." },
    ],
  },
}

function getInventoryForShop(
  shopType: string,
  partyLevel: number,
  rarityCap: string,
  seed: number
): GeneratedShopItem[] {
  const rarityOrder = ["common", "uncommon", "rare", "very_rare", "legendary"]
  const capIndex = rarityOrder.indexOf(rarityCap)

  const table = ITEM_TABLES[shopType] ?? ITEM_TABLES.general
  const items: GeneratedShopItem[] = []

  let itemSeed = seed
  for (const [rarity, entries] of Object.entries(table)) {
    if (rarityOrder.indexOf(rarity) > capIndex) continue
    const count = rarity === "common" ? 4 : rarity === "uncommon" ? 2 : 1
    const shuffled = [...entries].sort((a, b) => {
      itemSeed = (itemSeed * 1103515245 + 12345) & 0x7fffffff
      return (itemSeed & 1) ? 1 : -1
    })
    shuffled.slice(0, count).forEach((item) => {
      const priceVariance = 0.8 + (((itemSeed * 1103515245 + 12345) & 0x7fffffff) % 40) / 100
      items.push({
        name: item.name,
        category: shopType,
        price: Math.round(item.basePrice * priceVariance),
        rarity,
        playerSafeDescription: item.description,
        isHidden: false,
      })
    })
  }

  return items
}

export function generateShop(input: ShopGeneratorInput): GeneratedShop {
  const seed = seedFromString(
    `${input.campaignName}-${input.locationName ?? ""}-${input.shopType}-${input.settlementSize}`
  )

  const prefixes = SHOP_PREFIXES[input.shopType] ?? SHOP_PREFIXES.general
  const suffixes = SHOP_SUFFIXES[input.shopType] ?? SHOP_SUFFIXES.general

  const name = `${pick(prefixes, seed)} ${pick(suffixes, seed + 1)}`
  const vibe = pick(VIBES[input.shopType] ?? VIBES.general, seed + 2)
  const keeperFirst = pick(SHOPKEEPER_FIRST, seed + 3)
  const keeperLast = pick(SHOPKEEPER_LAST, seed + 4)
  const personality = pick(SHOPKEEPER_TRAITS, seed + 5)

  const rumors = RUMORS[input.spiciness] ?? RUMORS.safe
  const complications = COMPLICATIONS[input.spiciness] ?? COMPLICATIONS.safe
  const rumor = pick(rumors, seed + 6)
  const complication = pick(complications, seed + 7)

  const restockOptions = [
    "Restocks at the new moon.",
    "Next caravan arrives in 3 days.",
    "Restocks when the market comes to town.",
    "Keeps a rotating stock — check back weekly.",
  ]
  const restockClock = pick(restockOptions, seed + 8)

  const inventory = getInventoryForShop(input.shopType, input.partyLevel, input.rarityCap, seed)

  return {
    name,
    shopType: input.shopType,
    vibe,
    shopkeeperName: `${keeperFirst} ${keeperLast}`,
    shopkeeperAppearance: `${pick(["stocky", "lean", "short", "tall"], seed + 9)}, ${pick(["weathered", "careful", "sharp-eyed", "distracted-looking"], seed + 10)}`,
    shopkeeperPersonality: personality,
    inventory,
    rumor,
    complication,
    restockClock,
  }
}
