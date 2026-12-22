window.STAGED_GRIMOIRE = {
  "pattern_recipes": [
    {
      "spellId": "fire_storm",
      "name": "Fire Storm",
      "element": "fire",
      "mp": 100,
      "forbidden": false,
      "desc": "Deals massive fire damage to an enemy.",
      "pattern": [
        {
          "r": 0,
          "c": 0,
          "glyph": "ignis"
        },
        {
          "r": 1,
          "c": 0,
          "glyph": "ignis"
        },
        {
          "r": 2,
          "c": 0,
          "glyph": "ignis"
        },
        {
          "r": 3,
          "c": 0,
          "glyph": "ignis"
        },
        {
          "r": 4,
          "c": 0,
          "glyph": "ignis"
        },
        {
          "r": 5,
          "c": 0,
          "glyph": "ignis"
        }
      ]
    },
    {
      "spellId": "ice_blast",
      "name": "Ice Blast",
      "element": "ice",
      "mp": 80,
      "forbidden": false,
      "desc": "Freezes an enemy for a short duration.",
      "pattern": [
        {
          "r": 0,
          "c": 0,
          "glyph": "aqua"
        },
        {
          "r": 0,
          "c": 1,
          "glyph": "aqua"
        },
        {
          "r": 0,
          "c": 2,
          "glyph": "aqua"
        },
        {
          "r": 0,
          "c": 3,
          "glyph": "aqua"
        },
        {
          "r": 0,
          "c": 4,
          "glyph": "aqua"
        },
        {
          "r": 0,
          "c": 5,
          "glyph": "aqua"
        }
      ]
    },
    {
      "spellId": "dark_blast",
      "name": "Dark Blast",
      "element": "dark",
      "mp": 120,
      "forbidden": true,
      "desc": "Deals massive damage to an enemy, but also drains mana.",
      "pattern": [
        {
          "r": 0,
          "c": 0,
          "glyph": "forbidden"
        },
        {
          "r": 1,
          "c": 0,
          "glyph": "forbidden"
        },
        {
          "r": 2,
          "c": 0,
          "glyph": "forbidden"
        },
        {
          "r": 3,
          "c": 0,
          "glyph": "forbidden"
        },
        {
          "r": 4,
          "c": 0,
          "glyph": "forbidden"
        },
        {
          "r": 5,
          "c": 0,
          "glyph": "forbidden"
        }
      ]
    }
  ],
  "brim_hat_town": {
    "id": "brim_haven",
    "name": "Brimhaven",
    "desc": "A dark mage town hidden within the mountains. Only accessible after learning the Dark Blast spell.",
    "vendor_spells": [
      {
        "spellId": "dark_blast",
        "name": "Dark Blast",
        "price": 600,
        "mp": 120,
        "desc": "Deals massive damage to an enemy, but also drains mana."
      },
      {
        "spellId": "ice_blast",
        "name": "Ice Blast",
        "price": 500,
        "mp": 80,
        "desc": "Freezes an enemy for a short duration."
      },
      {
        "spellId": "fire_storm",
        "name": "Fire Storm",
        "price": 700,
        "mp": 100,
        "desc": "Deals massive fire damage to an enemy."
      }
    ]
  }
};
