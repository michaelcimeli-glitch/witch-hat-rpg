/* =========================================================
   WITCH HAT RPG: CHRONICLES OF OCHREIA — DATA CATALOG
   (Classes, DLC Previews, 3-Tier Evos, Glyphs, Recipes,
    Brim-Hat Isles, Forbidden Spells, Enemies, Raids & Loot)
   ========================================================= */

const GAME_DATA = {
  classes: {
    scholar: {
      id: "scholar",
      name: "Scholar Witch",
      icon: "📘",
      scalingLabel: "Balanced MAG • Spellcraft",
      desc: "Versatile rune-weaver with steady HP/MP and strong multi-element coverage.",
      starterSpell: "star_bolt",
      stats: { hp: 120, mp: 60, atk: 12, mag: 22, def: 12, spd: 14 },
      growth: { hp: 14, mp: 10, atk: 2, mag: 5, def: 2, spd: 2 },
      defaultLook: { hat: "#2f4785", robe: "#253563", trim: "#f2c96b" },
      evolutions: [
        { tier: 1, level: 1, title: "Apprentice Scholar", bonus: "Base rune mastery" },
        { tier: 2, level: 5, title: "Archivist of Ochreia", bonus: "+15% Spell DMG & Trim Glow" },
        { tier: 3, level: 10, title: "Grand Magus of the Spire", bonus: "+30% Spell DMG & Crown Crest" }
      ]
    },
    pyro: {
      id: "pyro",
      name: "Pyro Weaver",
      icon: "🔥",
      scalingLabel: "High MAG • Burst Fire",
      desc: "Aggressive glass-cannon witch who melts armored foes and shatters shields fast.",
      starterSpell: "ember_lance",
      stats: { hp: 105, mp: 55, atk: 11, mag: 26, def: 9, spd: 16 },
      growth: { hp: 11, mp: 9, atk: 2, mag: 6, def: 1, spd: 3 },
      defaultLook: { hat: "#9c2828", robe: "#5e1924", trim: "#ff9e44" },
      evolutions: [
        { tier: 1, level: 1, title: "Cinder Initiate", bonus: "Ignis affinity" },
        { tier: 2, level: 5, title: "Solaris Evoker", bonus: "+20% Fire DMG & Break" },
        { tier: 3, level: 10, title: "Ashen Sovereign", bonus: "+35% Fire DMG & Crown Crest" }
      ]
    },
    hexer: {
      id: "hexer",
      name: "Shadow Hexer",
      icon: "🌙",
      scalingLabel: "High MP • Nocturne",
      desc: "Moonlit controller thriving in Dusk/Night encounters and shield-breaking combos.",
      starterSpell: "umbral_ray",
      stats: { hp: 115, mp: 75, atk: 10, mag: 24, def: 11, spd: 15 },
      growth: { hp: 13, mp: 13, atk: 1, mag: 5, def: 2, spd: 2 },
      defaultLook: { hat: "#4b2870", robe: "#261940", trim: "#9be7ff" },
      evolutions: [
        { tier: 1, level: 1, title: "Dusk Acolyte", bonus: "Umbra affinity" },
        { tier: 2, level: 5, title: "Nocturne Seer", bonus: "+25% Night DMG & MP Regen" },
        { tier: 3, level: 10, title: "Eclipse Oracle", bonus: "+40% Night DMG & Crown Crest" }
      ]
    }
  },

  dlcClasses: [
    { id: "chronomancer", name: "Chronomancer", icon: "⏳" },
    { id: "apothecary", name: "Apothecary", icon: "🧪" },
    { id: "valkyrie", name: "Star Valkyrie", icon: "⚔️" }
  ],

  appearance: {
    skins: [
      { id: "fair", name: "Porcelain", hex: "#ffe0c4" },
      { id: "warm", name: "Warm Peach", hex: "#f0be96" },
      { id: "tan", name: "Golden Tan", hex: "#d69b6c" },
      { id: "brown", name: "Chestnut", hex: "#9c643c" },
      { id: "deep", name: "Deep Umber", hex: "#633b22" }
    ],
    hairStyles: [
      { id: "long", name: "Long Flowing" },
      { id: "bob", name: "Short Bob" },
      { id: "twintails", name: "Twin Tails" },
      { id: "braids", name: "Side Braids" }
    ],
    hatStyles: [
      { id: "classic", name: "Pointed" },
      { id: "brim", name: "Wide Brim-Hat" },
      { id: "coven", name: "Crooked Brim" }
    ],
    veils: [
      { id: "none", name: "Open Face" },
      { id: "shadow", name: "Brim Shadow" },
      { id: "mask", name: "Dark Veil" }
    ],
    hairColors: [
      { id: "raven", name: "Raven", hex: "#1f2233" },
      { id: "chestnut", name: "Chestnut", hex: "#5e3624" },
      { id: "gold", name: "Sunlit", hex: "#e6be5c" },
      { id: "crimson", name: "Crimson", hex: "#a82a38" },
      { id: "silver", name: "Moon Silver", hex: "#cfd9eb" },
      { id: "violet", name: "Lavender", hex: "#8a5cd6" },
      { id: "emerald", name: "Moss", hex: "#2d8a5b" },
      { id: "ash", name: "Void Ash", hex: "#353042" }
    ],
    eyeColors: [
      { id: "amber", name: "Amber", hex: "#f0a830" },
      { id: "emerald", name: "Emerald", hex: "#38c46e" },
      { id: "sapphire", name: "Sapphire", hex: "#4298f5" },
      { id: "ruby", name: "Ruby", hex: "#e0485c" },
      { id: "amethyst", name: "Amethyst", hex: "#b56ef5" },
      { id: "forbidden", name: "Crimson Glow", hex: "#ff2a55" }
    ],
    dyes: [
      { id: "navy", hex: "#2f4785" },
      { id: "crimson", hex: "#9c2828" },
      { id: "teal", hex: "#286d94" },
      { id: "forest", hex: "#2b6b3f" },
      { id: "plum", hex: "#4b2870" },
      { id: "charcoal", hex: "#2c3140" },
      { id: "abyss", hex: "#16111c" },
      { id: "blood", hex: "#5e0f24" },
      { id: "gold", hex: "#f2c96b" },
      { id: "ivory", hex: "#ece3cc" }
    ]
  },

  elements: {
    ignis: { name: "Ignis", icon: "🔥", color: "#ff7847" },
    glacio: { name: "Glacio", icon: "❄️", color: "#66d9ff" },
    aqua: { name: "Aqua", icon: "💧", color: "#4da6ff" },
    flora: { name: "Flora", icon: "🌿", color: "#5cd675" },
    umbra: { name: "Umbra", icon: "🌙", color: "#b57aff" },
    aether: { name: "Aether", icon: "✨", color: "#ffe066" },
    sands: { name: "Sands", icon: "⏳", color: "#e6b85c" },
    forbidden: { name: "Forbidden", icon: "👁️", color: "#ff2a55" }
  },

  glyphs: {
    ignis: { id: "ignis", name: "Ignis Rune", icon: "🔥", shopPrice: 45, desc: "Fire affinity glyph." },
    glacio: { id: "glacio", name: "Glacio Rune", icon: "❄️", shopPrice: 45, desc: "Frost affinity glyph." },
    aqua: { id: "aqua", name: "Aqua Rune", icon: "💧", shopPrice: 45, desc: "Tide affinity glyph." },
    flora: { id: "flora", name: "Flora Rune", icon: "🌿", shopPrice: 45, desc: "Verdant & healing glyph." },
    umbra: { id: "umbra", name: "Umbra Rune", icon: "🌙", shopPrice: 60, desc: "Shadow & break glyph." },
    aether: { id: "aether", name: "Aether Rune", icon: "✨", shopPrice: 75, desc: "Astral resonance glyph." },
    sands: { id: "sands", name: "Sand Rune", icon: "⏳", shopPrice: 55, desc: "Desert & shifting dune glyph." },
    forbidden: { id: "forbidden", name: "Forbidden Sigil", icon: "👁️", shopPrice: 0, desc: "Banned rune from Dark Temple & Brim-Hat Isles." }
  },

  spells: {
    star_bolt: { id: "star_bolt", name: "Star Bolt", element: "aether", mp: 8, power: 1.45, breakDmg: 1, desc: "Crisp astral bolt." },
    ember_lance: { id: "ember_lance", name: "Ember Lance", element: "ignis", mp: 9, power: 1.55, breakDmg: 1, desc: "Piercing fire spear." },
    umbral_ray: { id: "umbral_ray", name: "Umbral Ray", element: "umbra", mp: 10, power: 1.6, breakDmg: 2, desc: "Shadow lance that cracks shields." },
    cinder_nova: { id: "cinder_nova", name: "Cinder Nova", element: "ignis", mp: 16, power: 2.15, breakDmg: 2, desc: "Bursting flame ring." },
    glacier_lance: { id: "glacier_lance", name: "Glacier Lance", element: "glacio", mp: 15, power: 2.05, breakDmg: 2, desc: "Shattering frost spike." },
    tidal_surge: { id: "tidal_surge", name: "Tidal Surge", element: "aqua", mp: 16, power: 2.0, breakDmg: 2, desc: "Crashing harbor wave." },
    verdant_mend: { id: "verdant_mend", name: "Verdant Mend", element: "flora", mp: 14, power: 0, heal: 65, breakDmg: 0, desc: "Restores 65 HP with briar light." },
    astral_prism: { id: "astral_prism", name: "Astral Prism", element: "aether", mp: 22, power: 2.75, breakDmg: 3, desc: "High-tier star refraction." },
    dune_lash: { id: "dune_lash", name: "Dune Lash", element: "sands", mp: 11, power: 1.65, breakDmg: 2, desc: "Scouring whip of amber glass and sand." },
    sandstorm: { id: "sandstorm", name: "Sandstorm", element: "sands", mp: 19, power: 2.35, breakDmg: 3, desc: "Blinding desert gale that erodes shields." },
    soul_siphon: { id: "soul_siphon", name: "Soul Siphon", element: "forbidden", mp: 20, power: 2.45, drain: 0.3, breakDmg: 2, forbidden: true, desc: "Forbidden: Drains 30% of damage as HP." },
    abyssal_rift: { id: "abyssal_rift", name: "Abyssal Rift", element: "forbidden", mp: 24, hpCost: 12, power: 2.95, breakDmg: 3, forbidden: true, desc: "Forbidden: Costs 12 HP; tears shields." },
    cataclysm_star: { id: "cataclysm_star", name: "Cataclysm Star", element: "forbidden", mp: 30, hpCost: 20, power: 3.6, breakDmg: 4, forbidden: true, desc: "Forbidden: Catastrophic dark star." },
    crimson_edict: { id: "crimson_edict", name: "Crimson Edict", element: "forbidden", mp: 32, hpCost: 16, power: 3.3, breakDmg: 3, forbidden: true, desc: "Brim-Hat Rite: Diamond-woven blood decree." },
    abyss_sigil: { id: "abyss_sigil", name: "Abyssal Sigil", element: "forbidden", mp: 36, hpCost: 14, power: 3.45, drain: 0.25, breakDmg: 3, forbidden: true, desc: "Brim-Hat Rite: Drains 25% of damage as HP." },
    blood_crown: { id: "blood_crown", name: "Blood Crown", element: "forbidden", mp: 42, hpCost: 24, power: 4.1, breakDmg: 4, forbidden: true, desc: "Brim-Hat Rite: Royal forbidden judgment." }
  },

  recipes: [
    { spellId: "cinder_nova", req: { ignis: 2 } },
    { spellId: "glacier_lance", req: { glacio: 2 } },
    { spellId: "tidal_surge", req: { aqua: 2 } },
    { spellId: "verdant_mend", req: { flora: 2 } },
    { spellId: "astral_prism", req: { aether: 2, umbra: 1 } },
    { spellId: "dune_lash", req: { sands: 1, ignis: 1 } },
    { spellId: "sandstorm", req: { sands: 2, umbra: 1 } },
    { spellId: "soul_siphon", req: { forbidden: 2, flora: 1 } },
    { spellId: "abyssal_rift", req: { forbidden: 2, umbra: 2 } },
    { spellId: "cataclysm_star", req: { forbidden: 3, aether: 2 } }
  ],

  patternRecipes: [
    {
      spellId: "crimson_edict",
      name: "Forbidden Diamond",
      pattern: [
        { r: 0, c: 1, glyph: "forbidden" },
        { r: 1, c: 0, glyph: "umbra" },
        { r: 1, c: 2, glyph: "umbra" },
        { r: 2, c: 1, glyph: "forbidden" }
      ]
    },
    {
      spellId: "cinder_nova",
      name: "Cross of Ignis",
      pattern: [
        { r: 0, c: 1, glyph: "ignis" },
        { r: 1, c: 0, glyph: "ignis" },
        { r: 1, c: 1, glyph: "ignis" },
        { r: 1, c: 2, glyph: "ignis" },
        { r: 2, c: 1, glyph: "ignis" }
      ]
    },
    {
      spellId: "glacier_lance",
      name: "Glacio Diagonal",
      pattern: [
        { r: 0, c: 0, glyph: "glacio" },
        { r: 1, c: 1, glyph: "glacio" },
        { r: 2, c: 2, glyph: "glacio" },
        { r: 3, c: 3, glyph: "glacio" }
      ]
    }
  ],

  brimHatShop: {
    forbiddenGlyphPrice: 180,
    spells: [
      { spellId: "crimson_edict", price: 550 },
      { spellId: "abyss_sigil", price: 720 },
      { spellId: "blood_crown", price: 900 }
    ]
  },

  items: {
    hp_potion: { id: "hp_potion", name: "Briar Potion", type: "consumable", icon: "🧪", price: 30, healHp: 60, desc: "Restores 60 HP." },
    mp_potion: { id: "mp_potion", name: "Mana Dew", type: "consumable", icon: "🔷", price: 35, healMp: 40, desc: "Restores 40 MP." },
    oak_wand: { id: "oak_wand", name: "Briarwood Wand", type: "wand", icon: "🪄", price: 110, mag: 6, desc: "+6 MAG." },
    sun_charm: { id: "sun_charm", name: "Sunstone Charm", type: "charm", icon: "🧿", price: 140, hp: 25, def: 4, desc: "+25 HP, +4 DEF." }
  },

  enemies: {
    moss_slime: { id: "moss_slime", name: "Moss Slime", icon: "🟢", hp: 70, atk: 12, mag: 10, def: 4, shields: 2, weak: "ignis", xp: 24, gold: 22, bg: "bg_briar_forest", desc: "Jiggling forest slime coated in dew." , dropGlyph: "flora", dropQty: 1 },
    bandit_scout: { id: "bandit_scout", name: "Bandit Scout", icon: "🗡️", hp: 88, atk: 16, mag: 8, def: 6, shields: 2, weak: "aether", xp: 32, gold: 34, bg: "bg_briar_forest", desc: "Quick raider prowling Ochreia roads." , isBandit: true , dropGlyph: "ignis", dropQty: 1 },
    forest_beast: { id: "forest_beast", name: "Thorn Stalker", icon: "🐺", hp: 105, atk: 19, mag: 12, def: 8, shields: 3, weak: "ignis", xp: 40, gold: 40, bg: "bg_briar_forest", desc: "Feral beast with bark-hardened hide." , dropGlyph: "flora", dropQty: 1 },
    harbor_crab: { id: "harbor_crab", name: "Breaker Crab", icon: "🦀", hp: 120, atk: 20, mag: 10, def: 13, shields: 3, weak: "flora", xp: 46, gold: 48, bg: "bg_port_salis", desc: "Armored crustacean near Port Salis." , dropGlyph: "aqua", dropQty: 1 },
    bandit_captain: { id: "bandit_captain", name: "Captain Vane", icon: "🏴‍☠️", hp: 165, atk: 24, mag: 16, def: 12, shields: 4, weak: "aether", xp: 95, gold: 120, bg: "bg_briar_forest", desc: "Ringleader of the Ochreia Bandit Raid." , isBandit: true , dropGlyph: "ignis", dropQty: 2 },
    frost_wraith: { id: "frost_wraith", name: "Frost Wraith", icon: "👻", hp: 150, atk: 15, mag: 27, def: 11, shields: 3, weak: "ignis", xp: 72, gold: 78, bg: "bg_nocturne_isles", desc: "Chilling spirit drifting over Nocturne Isles." , dropGlyph: "glacio", dropQty: 1 },
    nocturne_knight: { id: "nocturne_knight", name: "Nocturne Knight", icon: "🛡️", hp: 185, atk: 28, mag: 18, def: 16, shields: 4, weak: "umbra", xp: 92, gold: 105, bg: "bg_nocturne_isles", desc: "Cursed sentinel guarding the eclipse ruins." , dropGlyph: "umbra", dropQty: 1 },
    shadow_witch: { id: "shadow_witch", name: "Coven Hexer", icon: "🧙‍♀️", hp: 195, atk: 18, mag: 34, def: 14, shields: 4, weak: "aether", xp: 110, gold: 135, dropGlyph: "umbra", dropQty: 1, isDarkWitch: true, bg: "bg_nocturne_isles", desc: "Forbidden-hat caster from Brim-Hat Isles." },
    abyssal_archon: { id: "abyssal_archon", name: "Abyssal Archon", icon: "👁️", hp: 260, atk: 26, mag: 38, def: 18, shields: 5, weak: "aether", xp: 180, gold: 240, dropGlyph: "aether", dropQty: 2, isBoss: true, bg: "bg_guildhall", desc: "Forbidden guardian of the Dark Temple." },
    eclipse_leviathan: { id: "eclipse_leviathan", name: "Eclipse Leviathan", icon: "🐉", hp: 340, atk: 36, mag: 42, def: 22, shields: 6, weak: "umbra", xp: 280, gold: 400, bg: "bg_nocturne_isles", desc: "Colossal boss of the Nocturne Sanctum." , dropGlyph: "aether", dropQty: 3 },
    dune_stalker: { id: "dune_stalker", name: "Dune Stalker", icon: "🦂", hp: 135, atk: 24, mag: 14, def: 10, shields: 3, weak: "aqua", xp: 58, gold: 64, bg: "bg_port_salis", desc: "Amber-cloaked desert ambush hunter." , dropGlyph: "sands", dropQty: 1 },
    cinder_scarab: { id: "cinder_scarab", name: "Cinder Scarab", icon: "🪲", hp: 120, atk: 19, mag: 22, def: 15, shields: 3, weak: "glacio", xp: 54, gold: 60, bg: "bg_port_salis", desc: "Carapace beetle blazing with stored heat." , dropGlyph: "ignis", dropQty: 1 },
    glass_basilisk: { id: "glass_basilisk", name: "Glass Basilisk", icon: "🐍", hp: 165, atk: 27, mag: 20, def: 13, shields: 4, weak: "sands", xp: 76, gold: 88, bg: "bg_port_salis", desc: "Crystalline serpent stalking the shifting dunes." , dropGlyph: "sands", dropQty: 1 },
    tomb_acolyte: { id: "tomb_acolyte", name: "Tomb Acolyte", icon: "🏺", hp: 155, atk: 16, mag: 30, def: 12, shields: 4, weak: "umbra", xp: 82, gold: 96, bg: "bg_port_salis", desc: "Obelisk keeper weaving ancient sand hexes." , dropGlyph: "umbra", dropQty: 2 },
    sandwyrm_sovereign: { id: "sandwyrm_sovereign", name: "Sandwyrm Sovereign", icon: "🐉", hp: 380, atk: 38, mag: 40, def: 24, shields: 6, weak: "glacio", xp: 320, gold: 460, bg: "bg_port_salis", desc: "Colossal dune sovereign ruling Sandwyrm Maw." , dropGlyph: "sands", dropQty: 3 }
  },

  mapNodes: [
  { id: "dune_oasis", name: "Mirage Oasis", icon: "🏜️", continent: "dune_isles", x: 340, y: 310, type: "town", desc: "Sun-baked oasis rest stop on Dune-Hat Isles." },
  { id: "glass_dunes", name: "Glass Dunes", icon: "⏳", continent: "dune_isles", x: 470, y: 260, type: "wild", enemies: ["dune_stalker", "cinder_scarab"], desc: "Shifting amber ridges patrolled by desert stalkers." },
  { id: "sunken_obelisk", name: "Sunken Obelisk", icon: "🏛️", continent: "dune_isles", x: 610, y: 295, type: "wild", enemies: ["glass_basilisk", "tomb_acolyte"], desc: "Ancient monoliths half-buried in blown sand." },
  { id: "sandwyrm_maw", name: "Sandwyrm Maw", icon: "🐉", continent: "dune_isles", x: 720, y: 220, type: "wild", enemies: ["sandwyrm_sovereign"], desc: "Lair of the desert sovereign." },
    { id: "brindle_town", continent: "ochreia", name: "Brindle Town", icon: "🏠", type: "town", x: 180, y: 270, desc: "Safe haven with an Inn, Relic Shop, and Bounty Board." },
    { id: "clover_meadow", continent: "ochreia", name: "Clover Meadow", icon: "🌼", type: "wild", x: 310, y: 245, enemies: ["moss_slime", "bandit_scout"], desc: "Sunny meadows where slimes and scouts wander." },
    { id: "briar_forest", continent: "ochreia", name: "Briar Forest", icon: "🌲", type: "wild", x: 430, y: 225, enemies: ["bandit_scout", "forest_beast", "moss_slime"], desc: "Sun-dappled woodland patrolled by scouts and thornfangs." },
    { id: "rime_ridge", continent: "ochreia", name: "Rime Ridge", icon: "⛰️", type: "wild", x: 540, y: 145, enemies: ["forest_beast", "bandit_scout"], desc: "High stone switchbacks overlooking Ochreia." },
    { id: "sunstone_ruins", continent: "ochreia", name: "Sunstone Ruins", icon: "🏛️", type: "wild", x: 440, y: 360, enemies: ["forest_beast", "bandit_scout"], desc: "Ancient pillars humming with old glyph resonance." },
    { id: "port_salis", continent: "ochreia", name: "Port Salis", icon: "⚓", type: "port", x: 690, y: 325, enemies: ["harbor_crab"], desc: "Coastal harbor. Board the Moonlight Ferry here to reach Nocturne Isles or Brim-Hat Isles." },
    { id: "bandit_hideout", continent: "ochreia", name: "Bandit Hideout", icon: "🏴‍☠️", type: "raid", hidden: true, x: 255, y: 380, enemies: ["bandit_scout", "bandit_captain"], raidWaves: ["bandit_scout", "bandit_scout", "forest_beast", "bandit_scout", "bandit_captain"], desc: "Secret 5-wave raid den discovered during patrols!" },
    { id: "dark_temple", continent: "ochreia", name: "Dark Temple", icon: "⛩️", type: "boss", hidden: true, x: 560, y: 415, enemies: ["abyssal_archon"], desc: "Sealed forbidden sanctum. Drops Forbidden Sigils!" },

    { id: "moon_landing", continent: "nocturne", name: "Moonlight Pier", icon: "⛵", type: "port", x: 185, y: 335, enemies: ["frost_wraith"], desc: "Docking jetty of the Nocturne Isles." },
    { id: "whisper_marsh", continent: "nocturne", name: "Whisper Marsh", icon: "🌫️", type: "wild", x: 340, y: 310, enemies: ["frost_wraith", "nocturne_knight"], desc: "Lantern-lit bog echoing with hex chants." },
    { id: "twilight_ruins", continent: "nocturne", name: "Twilight Ruins", icon: "🏛️", type: "wild", x: 495, y: 245, enemies: ["nocturne_knight", "frost_wraith"], desc: "Shattered observatory beneath violet auroras." },
    { id: "starfall_spire", continent: "nocturne", name: "Starfall Spire", icon: "🗼", type: "wild", x: 650, y: 195, enemies: ["nocturne_knight", "frost_wraith"], desc: "Astral tower rich in Aether & Umbra runes." },
    { id: "eclipse_sanctum", continent: "nocturne", name: "Eclipse Sanctum", icon: "🐉", type: "boss", x: 615, y: 380, enemies: ["eclipse_leviathan"], desc: "Final boss arena of the Nocturne Isles." },

    { id: "brim_pier", continent: "brim_isles", name: "Crimson Dock", icon: "⚓", type: "port", hidden: true, x: 205, y: 340, enemies: ["shadow_witch"], desc: "Lantern-lit jetty of Brim-Hat Isles. Sail back to Port Salis anytime." },
    { id: "brim_haven", continent: "brim_isles", name: "Brim-Hat Quarter", icon: "🎩", type: "black_market", hidden: true, x: 430, y: 280, enemies: [], desc: "Secret coven market trading Forbidden Sigils and banned rites." },
    { id: "coven_spires", continent: "brim_isles", name: "Coven Spires", icon: "🧙‍♀️", type: "boss", hidden: true, x: 645, y: 220, enemies: ["shadow_witch", "abyssal_archon"], desc: "High forbidden towers guarded by Coven Hexers." }
  ],

  achievements: [
    { id: "first_blood", name: "First Spark", desc: "Win your first battle." },
    { id: "first_craft", name: "Rune Weaver", desc: "Craft a new spell on the 6×6 matrix." },
    { id: "raid_clear", name: "Raid Breaker", desc: "Clear the 5-wave Bandit Hideout." },
    { id: "find_temple", name: "Forbidden Seeker", desc: "Uncover the hidden Dark Temple." },
    { id: "find_brim_haven", name: "Brim-Hat Initiate", desc: "Unlock the secret route to Brim-Hat Isles." },
    { id: "tier2_evo", name: "Ascended Witch", desc: "Reach Level 5 (Evolution Tier II)." },
    { id: "tier3_evo", name: "Archmage Crown", desc: "Reach Level 10 (Evolution Tier III)." }
  ]
};
