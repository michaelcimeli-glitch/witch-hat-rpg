/* =========================================================
   WITCH HAT RPG — 3-PANEL GBA BATTLE ENGINE
   (Unique Enemy Movesets/Spells, Super Pixel FX, Raid & Dark Temple)
   ========================================================= */

const ENEMY_MOVESETS = {
  moss_slime: [
    { name: "Slime Tackle",    mult: 1.0,  fx: "slash",  color: "#75cc5c" },
    { name: "Spore Splash",    mult: 1.15, fx: "nature", color: "#65d97a" },
    { name: "Gelatinous Mend", type: "heal", pct: 0.16, fx: "heal", color: "#65d97a" }
  ],
  bandit_scout: [
    { name: "Rusty Dagger", mult: 1.0, fx: "slash", color: "#ffe680" },
    { name: "Quick Mug",    mult: 0.9, fx: "slash", color: "#f2c96b", stealGold: 10 }
  ],
  bandit_captain: [
    { name: "Cutlass Cleave", mult: 1.15, fx: "slash", color: "#ffe680" },
    { name: "Firebomb Flask", mult: 1.35, fx: "fire",  color: "#ff8c42" }
  ],
  forest_beast: [
    { name: "Savage Bite",  mult: 1.05, fx: "slash",  color: "#ff5e8e" },
    { name: "Bramble Lash", mult: 1.25, fx: "nature", color: "#65d97a" },
    { name: "Blood Leech",  mult: 1.1,  fx: "shadow", color: "#b86bff", drain: 0.35 }
  ],
  harbor_crab: [
    { name: "Pincer Snap",  mult: 1.0,  fx: "slash", color: "#f57c67" },
    { name: "Bubble Jet",   mult: 1.25, fx: "water", color: "#5cb8f5" },
    { name: "Shell Harden", type: "fortify", pct: 0.10, fx: "guard", color: "#74b8ff" }
  ],
  frost_wraith: [
    { name: "Chill Touch", mult: 1.0, fx: "ice", color: "#8ceeff" },
    { name: "Ice Shard",   mult: 1.3, fx: "ice", color: "#8ceeff" },
    { name: "Mana Freeze", mult: 0.9, fx: "ice", color: "#74b8ff", drainMp: 8 }
  ],
  shadow_witch: [
    { name: "Hex Bolt",     mult: 1.1,  fx: "shadow", color: "#b86bff" },
    { name: "Soul Siphon",  mult: 1.2,  fx: "shadow", color: "#b86bff", drain: 0.35 },
    { name: "Arcane Flare", mult: 1.35, fx: "arcane", color: "#ffe680" }
  ],
  nocturne_knight: [
    { name: "Lunar Slash",     mult: 1.1,  fx: "slash",  color: "#8ceeff" },
    { name: "Starlight Lance", mult: 1.35, fx: "arcane", color: "#ffe680" },
    { name: "Aegis Stance",    type: "fortify", pct: 0.08, fx: "guard", color: "#74b8ff" }
  ],
  abyssal_archon: [
    { name: "Abyssal Claw",   mult: 1.15, fx: "shadow",    color: "#b86bff" },
    { name: "Forbidden Rift", mult: 1.45, fx: "forbidden", color: "#ff3b6b" },
    { name: "Dark Pact",      type: "heal", pct: 0.14, fx: "heal", color: "#ff5e8e" }
  ],
  eclipse_leviathan: [
    { name: "Tidal Crush",  mult: 1.15, fx: "water",     color: "#5cb8f5" },
    { name: "Eclipse Nova", mult: 1.5,  fx: "forbidden", color: "#ff3b6b" },
    { name: "Void Drain",   mult: 1.2,  fx: "shadow",    color: "#b86bff", drain: 0.25, drainMp: 12 }
  ]
};

const Combat = {
  active: false,
  busy: false,
  guarding: false,
  node: null,
  enemy: null,
  raidQueue: null,
  raidTotal: 0,

  start(node, enemyId, isAmbush = false) {
    this.raidQueue = null;
    this.raidTotal = 0;
    this._launchFight(node, enemyId, isAmbush);
  },

  startRaid(node) {
    const waves = (node && Array.isArray(node.raidWaves) && node.raidWaves.length > 0)
      ? node.raidWaves
      : ["bandit_scout", "bandit_scout", "forest_beast", "bandit_scout", "bandit_captain"];
    this.raidQueue = [...waves];
    this.raidTotal = this.raidQueue.length;
    const firstId = this.raidQueue.shift();
    this._launchFight(node, firstId, false);
  },

  _launchFight(node, enemyId, isAmbush = false) {
    const base = GAME_DATA.enemies[enemyId];
    if (!base) return;

    this.active = true;
    this.busy = false;
    this.guarding = false;
    this.node = node;
    this.enemy = {
      ...base,
      maxHp: base.hp,
      hp: base.hp,
      shields: base.shields,
      maxShields: base.shields,
      stunned: false,
      nightBuffed: false
    };

    const isNight = typeof Game !== "undefined" && typeof Game.getTimePhase === "function" && Game.getTimePhase().label === "NIGHT";
    if (isNight) {
      const isWitch = this.enemy.id === "shadow_witch";
      const hpMult = isWitch ? 1.10 : 1.15;
      const dmgMult = isWitch ? 1.10 : 1.12;
      this.enemy.maxHp = Math.round(this.enemy.maxHp * hpMult);
      this.enemy.hp = this.enemy.maxHp;
      this.enemy.atk = Math.round((this.enemy.atk || 10) * dmgMult);
      this.enemy.mag = Math.round((this.enemy.mag || this.enemy.atk || 10) * dmgMult);
      if (!isWitch && this.enemy.maxShields) {
        this.enemy.maxShields += 1;
        this.enemy.shields = this.enemy.maxShields;
      }
      this.enemy.nightBuffed = true;
    }

    Game.showScreen("screen-battle");
    AssetLoader.applyBackdrop(document.getElementById("battle-bg"), node.bg);
    AssetLoader.renderHero(document.getElementById("battle-hero-sprite"), Game.state.hero, 92);
    AssetLoader.renderEnemy(document.getElementById("battle-enemy-sprite"), this.enemy, 92);

    this.closeDrawer();
    if (this.raidTotal > 0) {
      const waveNum = this.raidTotal - this.raidQueue.length;
      this.setLog(`🏴‍☠️ RAID WAVE ${waveNum}/${this.raidTotal}: ${this.enemy.name} steps forward!`);
    } else if (node.id === "dark_temple") {
      this.setLog(`👁️ ONE-CHANCE TEMPLE: ${this.enemy.name} guards the sanctum!`);
    } else {
      this.setLog(isAmbush
        ? `⚠️ Ambush on the road! A wild ${this.enemy.name} leaps out!`
        : `A wild ${this.enemy.name} blocks the path!`);
    }
    this.render();
  },

  render() {
    if (!this.active) return;
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const cls = GAME_DATA.classes[h.classId];
    const evo = cls.evolutions[Game.getEvoTier() - 1];
    const e = this.enemy;
    const weakEl = GAME_DATA.elements[e.weak] || GAME_DATA.elements.arcane;

    const waveTag = this.raidTotal > 0
      ? `WAVE ${this.raidTotal - this.raidQueue.length}/${this.raidTotal}: `
      : `${Game.getTimePhase().label}: `;

    document.getElementById("battle-location-label").textContent =
      `${waveTag}${this.node.name.toUpperCase()} — ${this.node.continent.toUpperCase()}`;

    document.getElementById("battle-turn-strip").innerHTML =
      `<span class="portrait-chip">🧙 ${h.name}</span><span class="portrait-chip">${e.icon} ${e.name}</span>`;

    document.getElementById("battle-hero-name").textContent = `${h.name} Lv.${h.level}`;
    document.getElementById("battle-hero-class").textContent = evo.title;
    this._setBar("battle-hero-hp", h.hp, s.maxHp);
    this._setBar("battle-hero-mp", h.mp, s.maxMp);

    document.getElementById("battle-enemy-name").textContent = e.name;
    const weakNode = document.getElementById("battle-enemy-weak");
    weakNode.textContent = `Weak: ${weakEl.icon} ${weakEl.name}`;
    let resistNode = document.getElementById("battle-enemy-resist");
    if (!resistNode && weakNode && weakNode.parentNode) {
      resistNode = document.createElement("span");
      resistNode.id = "battle-enemy-resist";
      resistNode.className = "deck-resist";
      weakNode.insertAdjacentElement("afterend", resistNode);
    }
    const resists = Array.isArray(e.resist) ? e.resist : [];
    if (resistNode) {
      if (resists.length) {
        const labels = resists.map(k => {
          const el = GAME_DATA.elements[k];
          return el ? `${el.icon} ${el.name}` : k;
        });
        resistNode.textContent = `Resists: ${labels.join(", ")}`;
        resistNode.classList.remove("hidden");
      } else {
        resistNode.textContent = "";
        resistNode.classList.add("hidden");
      }
    }
    this._setBar("battle-enemy-hp", e.hp, e.maxHp);

    const pipsEl = document.getElementById("battle-enemy-break-pips");
    pipsEl.innerHTML = "";
    for (let i = 0; i < e.maxShields; i++) {
      const pip = document.createElement("div");
      pip.className = "break-pip" + (i >= e.shields ? " broken" : "");
      pipsEl.appendChild(pip);
    }
  },

  _setBar(prefix, val, max) {
    const pct = Math.max(0, Math.min(100, (val / Math.max(1, max)) * 100));
    document.getElementById(`${prefix}-fill`).style.width = `${pct}%`;
    document.getElementById(`${prefix}-text`).textContent = `${Math.max(0, Math.floor(val))}/${max}`;
  },

  setLog(msg) {
    document.getElementById("battle-log").textContent = msg;
  },

  spawnPopup(target, text, type = "") {
    const layer = document.getElementById("battle-vfx-layer");
    const pop = document.createElement("div");
    pop.className = `dmg-popup ${type}`;
    pop.textContent = text;
    pop.style.left = target === "enemy" ? "66%" : "22%";
    pop.style.top = "38%";
    layer.appendChild(pop);
    setTimeout(() => pop.remove(), 920);
  },

  spawnSpellBurst(target, color = "#9ee8ff", fxKey = null) {
    const layer = document.getElementById("battle-vfx-layer");
    if (fxKey && AssetLoader.playFx(layer, fxKey, target, 128)) {
      return;
    }
    const burst = document.createElement("div");
    burst.className = "spell-burst";
    burst.style.color = color;
    burst.style.left = target === "enemy" ? "72%" : "28%";
    burst.style.top = "58%";
    layer.appendChild(burst);
    setTimeout(() => burst.remove(), 440);
  },

  lunge(actor) {
    const slot = document.getElementById(actor === "hero" ? "battle-hero-slot" : "battle-enemy-slot");
    const cls = actor === "hero" ? "lunge-right" : "lunge-left";
    slot.classList.remove("lunge-right", "lunge-left", "hit");
    void slot.offsetWidth;
    slot.classList.add(cls);
    if (actor === "enemy") {
      AssetLoader.playEnemyAnim(document.getElementById("battle-enemy-sprite"), this.enemy, "attack", 92, 480);
    }
    setTimeout(() => slot.classList.remove(cls), 360);
  },

  shake(target) {
    const slot = document.getElementById(target === "enemy" ? "battle-enemy-slot" : "battle-hero-slot");
    slot.classList.remove("hit", "lunge-right", "lunge-left");
    void slot.offsetWidth;
    slot.classList.add("hit");
    if (target === "enemy") {
      AssetLoader.playEnemyAnim(document.getElementById("battle-enemy-sprite"), this.enemy, "hurt", 92, 420);
    }
    setTimeout(() => slot.classList.remove("hit"), 360);
  },

  closeDrawer() {
    document.getElementById("battle-sub-drawer").classList.add("hidden");
    document.getElementById("battle-main-cmds").classList.remove("hidden");
  },

  openSpellsDrawer() {
    if (this.busy) return;
    const h = Game.state.hero;
    const drawer = document.getElementById("battle-sub-drawer");
    drawer.innerHTML = "";

    h.spells.forEach(spId => {
      const sp = GAME_DATA.spells[spId];
      if (!sp) return;
      const el = GAME_DATA.elements[sp.element];
      const canCast = h.mp >= sp.mp && (!sp.hpCost || h.hp > sp.hpCost);
      const btn = document.createElement("button");
      btn.className = "gba-cmd-btn";
      btn.disabled = !canCast;
      btn.style.opacity = canCast ? "1" : "0.45";
      if (sp.forbidden) btn.style.borderColor = "#ff3b6b";
      const costText = sp.hpCost ? `${sp.mp} MP, ${sp.hpCost} HP` : `${sp.mp} MP`;
      btn.innerHTML = `${el.icon} ${sp.name} <small>(${costText})</small>`;
      btn.onclick = () => this.castSpell(sp);
      drawer.appendChild(btn);
    });

    const back = document.createElement("button");
    back.className = "gba-btn-mini";
    back.textContent = "← Back";
    back.onclick = () => this.closeDrawer();
    drawer.appendChild(back);

    document.getElementById("battle-main-cmds").classList.add("hidden");
    drawer.classList.remove("hidden");
  },

  openBagDrawer() {
    if (this.busy) return;
    const drawer = document.getElementById("battle-sub-drawer");
    drawer.innerHTML = "";

    const consumables = Object.entries(Game.state.inventory)
      .filter(([id, qty]) => qty > 0 && GAME_DATA.items[id]?.type === "consumable");

    if (consumables.length === 0) {
      const empty = document.createElement("div");
      empty.className = "hint-text";
      empty.textContent = "No potions in bag.";
      drawer.appendChild(empty);
    } else {
      consumables.forEach(([id, qty]) => {
        const item = GAME_DATA.items[id];
        const btn = document.createElement("button");
        btn.className = "gba-cmd-btn";
        btn.innerHTML = `${AssetLoader.iconHtml(item)} ${item.name} <small>×${qty}</small>`;
        btn.onclick = () => this.useItem(id);
        drawer.appendChild(btn);
      });
    }

    const back = document.createElement("button");
    back.className = "gba-btn-mini";
    back.textContent = "← Back";
    back.onclick = () => this.closeDrawer();
    drawer.appendChild(back);

    document.getElementById("battle-main-cmds").classList.add("hidden");
    drawer.classList.remove("hidden");
  },

  playerStrike() {
    if (this.busy) return;
    this.busy = true;
    this.guarding = false;
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const tier = Game.getEvoTier();

    const dmg = Math.max(4, Math.round(s.atk * 1.1 - this.enemy.def * 0.4 + Math.random() * 4));
    const mpGain = h.classId === "scholar" ? (tier >= 2 ? 16 : 12) : 10;
    h.mp = Math.min(s.maxMp, h.mp + mpGain);
    this.enemy.hp = Math.max(0, this.enemy.hp - dmg);

    this.lunge("hero");
    setTimeout(() => {
      this.spawnSpellBurst("enemy", "#ffe680", "slash");
      this.shake("enemy");
      this.spawnPopup("enemy", `-${dmg}`);
    }, 140);
    this.setLog(`${h.name} strikes for ${dmg} DMG and recovers +${mpGain} MP!`);
    this.render();
    this._afterPlayerAction();
  },

  playerGuard() {
    if (this.busy) return;
    this.busy = true;
    this.guarding = true;
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const mpGain = 14;
    h.mp = Math.min(s.maxMp, h.mp + mpGain);
    this.spawnSpellBurst("hero", "#74b8ff", "guard");
    this.spawnPopup("hero", `+${mpGain} MP`, "heal");
    this.setLog(`${h.name} raises an arcane ward! Incoming damage halved (+${mpGain} MP).`);
    this.render();
    this._afterPlayerAction();
  },

  castSpell(sp) {
    if (this.busy) return;
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const tier = Game.getEvoTier();
    if (h.mp < sp.mp) return;
    if (sp.hpCost && h.hp <= sp.hpCost) return;

    this.busy = true;
    this.guarding = false;
    this.closeDrawer();
    h.mp -= sp.mp;

    if (sp.hpCost) {
      h.hp = Math.max(1, h.hp - sp.hpCost);
      this.spawnPopup("hero", `-${sp.hpCost} HP`);
    }

    const elColor = (GAME_DATA.elements[sp.element] || GAME_DATA.elements.arcane).color;

    if (sp.heal) {
      const amt = Math.round(s.maxHp * sp.heal);
      h.hp = Math.min(s.maxHp, h.hp + amt);
      this.spawnSpellBurst("hero", "#65d97a", "heal");
      this.spawnPopup("hero", `+${amt} HP`, "heal");
      this.setLog(`${h.name} casts ${sp.name}, restoring ${amt} HP!`);
      this.render();
      this._afterPlayerAction();
      return;
    }

    let effectiveMag = s.mag;
    let mult = sp.power;
    let extraNote = sp.forbidden ? " [FORBIDDEN]" : "";

    if (h.classId === "scholar" && sp.element === "arcane") {
      effectiveMag += Math.round(s.maxMp * 0.15);
    } else if (h.classId === "frost" && (sp.element === "ice" || sp.element === "water")) {
      effectiveMag += Math.round(s.def * 0.6);
    } else if (h.classId === "druid" && sp.element === "nature") {
      effectiveMag += Math.round(s.maxHp * 0.10);
    } else if (h.classId === "hexer" && (sp.element === "shadow" || sp.element === "forbidden")) {
      effectiveMag += Math.round(s.spd * 0.55);
      if (Game.getTimePhase().label === "NIGHT") {
        mult *= 1.2;
        extraNote += " [Night+]";
      }
    }

    if (h.classId === "pyro" && sp.element === "fire") {
      mult *= 1.25;
      if (Math.random() < 0.30) {
        mult *= (tier >= 2 ? 1.65 : 1.5);
        extraNote += " CRIT!";
      }
    }

    const enemyRef = this.enemy;
    if (enemyRef && Array.isArray(enemyRef.resist) && enemyRef.resist.includes(sp.element)) {
      mult *= 0.70;
      extraNote += " (🛡️ Resisted!)";
    }
    if (h.classId === "scholar" && tier >= 3) {
      mult *= 1.25;
    }

    const classElements = {
      scholar: ["arcane"],
      frost: ["ice", "water", "glacio"],
      druid: ["nature", "flora"],
      hexer: ["shadow", "forbidden", "umbra"],
      pyro: ["fire", "ignis", "sands"]
    };
    const opposingPairs = {
      fire: ["ice", "water", "glacio"],
      ignis: ["ice", "water", "glacio"],
      ice: ["fire", "ignis"],
      glacio: ["fire", "ignis"],
      water: ["fire", "ignis", "sands"],
      sands: ["water", "aqua"],
      shadow: ["arcane", "aether"],
      umbra: ["arcane", "aether"],
      arcane: ["shadow", "umbra", "forbidden"],
      forbidden: ["arcane", "aether"]
    };
    const favored = classElements[h.classId] || [];
    const opposed = opposingPairs[sp.element] || [];
    if (favored.includes(sp.element)) {
      mult *= 1.25;
      extraNote += " [Affinity+]";
    } else if (favored.some(el => opposed.includes(el))) {
      mult *= 0.80;
      extraNote += " [Off-Class]";
    }
    const isWeak = this.enemy.weak === sp.element;
    if (isWeak) mult *= 1.45;
    const isResisted = Array.isArray(this.enemy.resist) && this.enemy.resist.includes(sp.element);
    if (isResisted) {
      mult *= 0.70;
      extraNote += " (🛡️ Resisted!)";
    }
    if (this.enemy.stunned) mult *= 1.25;

    const dmg = Math.max(6, Math.round((effectiveMag * mult) - this.enemy.def * 0.35 + Math.random() * 5));
    this.enemy.hp = Math.max(0, this.enemy.hp - dmg);

    let drainPct = sp.drain || 0;
    if (h.classId === "hexer" && tier >= 3 && sp.element === "shadow") drainPct += 0.18;
    if (drainPct > 0) {
      const drain = Math.max(4, Math.round(dmg * drainPct));
      h.hp = Math.min(s.maxHp, h.hp + drain);
      setTimeout(() => this.spawnPopup("hero", `+${drain} HP`, "heal"), 220);
    }

    let tag = extraNote;
    let shieldBreak = 0;
    if (sp.id === "abyssal_rift") {
      shieldBreak = 2;
    } else if (isWeak) {
      shieldBreak = (h.classId === "pyro" && tier >= 3 && sp.element === "fire") ? 2 : 1;
    }

    if (shieldBreak > 0 && this.enemy.shields > 0) {
      this.enemy.shields = Math.max(0, this.enemy.shields - shieldBreak);
      if (this.enemy.shields === 0) {
        this.enemy.stunned = true;
        tag += " BREAK!";
      } else {
        tag += " WEAK!";
      }
    }

    this.lunge("hero");
    setTimeout(() => {
      this.spawnSpellBurst("enemy", elColor, sp.element);
      this.shake("enemy");
      if (tag.includes("BREAK")) {
        this.spawnPopup("enemy", `BREAK! -${dmg}`, "break");
      } else if (tag.includes("WEAK") || tag.includes("CRIT") || sp.forbidden) {
        this.spawnPopup("enemy", `${sp.forbidden ? "👁️ " : ""}-${dmg}`, "weak");
      } else {
        this.spawnPopup("enemy", `-${dmg}`);
      }
    }, 140);

    this.setLog(`${h.name} casts ${sp.name} for ${dmg} DMG!${tag}`);
    this.render();
    this._afterPlayerAction();
  },

  useItem(itemId) {
    if (this.busy) return;
    this.busy = true;
    this.guarding = false;
    this.closeDrawer();

    const item = GAME_DATA.items[itemId];
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const tier = Game.getEvoTier();
    Game.state.inventory[itemId] -= 1;

    this.spawnSpellBurst("hero", "#69e087", "heal");
    if (item.healHp) {
      const mult = h.classId === "druid" ? (tier >= 2 ? 1.25 : 1.2) : 1;
      const amt = Math.round(item.healHp * mult);
      h.hp = Math.min(s.maxHp, h.hp + amt);
      this.spawnPopup("hero", `+${amt} HP`, "heal");
    }
    if (item.healMp) {
      h.mp = Math.min(s.maxMp, h.mp + item.healMp);
      this.spawnPopup("hero", `+${item.healMp} MP`, "heal");
    }
    this.setLog(`${h.name} uses ${item.name}!`);
    this.render();
    this._afterPlayerAction();
  },

  _afterPlayerAction() {
    if (this.enemy.hp <= 0) {
      setTimeout(() => this.victory(), 600);
      return;
    }
    setTimeout(() => this.enemyTurn(), 700);
  },

  _pickEnemyMove(e) {
    const pool = ENEMY_MOVESETS[e.id] || [{ name: "Strike", mult: 1.0, fx: "slash", color: "#ff5e8e" }];
    const valid = pool.filter(m => {
      if (m.type === "heal" && e.hp > e.maxHp * 0.78) return false;
      if (m.type === "fortify" && e.shields >= e.maxShields && e.hp > e.maxHp * 0.85) return false;
      return true;
    });
    const list = valid.length > 0 ? valid : [pool[0]];
    return list[Math.floor(Math.random() * list.length)];
  },

  enemyTurn() {
    const h = Game.state.hero;
    const s = Game.getHeroStats();
    const tier = Game.getEvoTier();
    const e = this.enemy;

    if (e.stunned) {
      e.stunned = false;
      e.shields = e.maxShields;
      this.setLog(`${e.name} is stunned from BREAK and recovers its shields!`);
      this.render();
      this.busy = false;
      return;
    }

    const move = this._pickEnemyMove(e);

    if (move.type === "heal" || move.type === "fortify") {
      const healAmt = Math.max(6, Math.round(e.maxHp * (move.pct || 0.12)));
      e.hp = Math.min(e.maxHp, e.hp + healAmt);
      let note = `restoring +${healAmt} HP`;
      if (move.type === "fortify" && e.shields < e.maxShields) {
        e.shields = Math.min(e.maxShields, e.shields + 1);
        note += " & +1 Shield";
      }
      this.spawnSpellBurst("enemy", move.color, move.fx);
      this.spawnPopup("enemy", `+${healAmt} HP`, "heal");
      this.setLog(`${e.name} uses ${move.name}, ${note}!`);
      this.render();
      this.busy = false;
      return;
    }

    const isMagicMove = Boolean(
      move.magic ||
      move.type === "magic" ||
      /hex|bolt|ray|nova|lance|surge|prism|rift|star|edict|sigil|crown|curse|storm|beam|orb|wail|aura/i.test(move.name || "")
    );
    const atkStat = isMagicMove ? (e.mag ?? e.atk) : e.atk;
    const defStat = isMagicMove ? (s.mdef ?? s.def) : s.def;
    let raw = Math.max(3, Math.round((atkStat * (move.mult || 1.0)) - defStat * 0.45 + Math.random() * 4));
    if (this.guarding) raw = Math.max(1, Math.round(raw * 0.45));
    h.hp = Math.max(0, h.hp - raw);

    let extraLog = "";
    if (move.drain) {
      const drained = Math.max(4, Math.round(raw * move.drain));
      e.hp = Math.min(e.maxHp, e.hp + drained);
      setTimeout(() => this.spawnPopup("enemy", `+${drained} HP`, "heal"), 220);
      extraLog += ` (Drained +${drained} HP!)`;
    }
    if (move.drainMp && h.mp > 0) {
      const lostMp = Math.min(h.mp, move.drainMp);
      h.mp -= lostMp;
      extraLog += ` (-${lostMp} MP!)`;
    }
    if (move.stealGold && h.gold > 0) {
      const stolen = Math.min(h.gold, Math.max(4, Math.floor(Math.random() * move.stealGold) + 3));
      h.gold -= stolen;
      extraLog += ` (Stole ${stolen}g!)`;
    }

    this.lunge("enemy");
    setTimeout(() => {
      this.spawnSpellBurst("hero", move.color || "#ff5e8e", move.fx || "slash");
      this.shake("hero");
      this.spawnPopup("hero", `-${raw}`);
    }, 140);

    if (this.guarding && h.classId === "frost" && tier >= 3) {
      const reflect = Math.max(5, Math.round(s.def * 0.9));
      e.hp = Math.max(0, e.hp - reflect);
      setTimeout(() => this.spawnPopup("enemy", `❄️ -${reflect}`, "weak"), 240);
    }

    if (h.hp > 0 && h.classId === "druid" && tier >= 3) {
      const regen = Math.round(s.maxHp * 0.06);
      h.hp = Math.min(s.maxHp, h.hp + regen);
    }

    this.setLog(`${e.name} casts ${move.name} for ${raw} DMG!${extraLog}`);
    this.render();

    if (e.hp <= 0) {
      setTimeout(() => this.victory(), 600);
    } else if (h.hp <= 0) {
      setTimeout(() => this.defeat(), 650);
    } else {
      this.busy = false;
    }
  },

  victory() {
    const e = this.enemy;
    const h = Game.state.hero;
    const inDarkTemple = this.node && this.node.id === "dark_temple";

    this.winStreak = (this.winStreak || 0) + 1;
    const isNight = typeof Game !== "undefined" && typeof Game.getTimePhase === "function" && Game.getTimePhase().label === "NIGHT";
    const streakBonus = Math.min(0.50, (this.winStreak - 1) * 0.10);
    const nightBonus = isNight ? 0.25 : 0;
    const baseXp = e.xp || 0;
    const bonusXp = Math.round(baseXp * (streakBonus + nightBonus));
    const totalXp = baseXp + bonusXp;
    const xpParts = [];
    if (nightBonus > 0) xpParts.push("Night +25%");
    if (streakBonus > 0) xpParts.push(`${this.winStreak}x Streak +${Math.round(streakBonus * 100)}%`);
    const xpBonusNote = bonusXp > 0 ? ` <small>(+${bonusXp} XP: ${xpParts.join(", ")})</small>` : "";

    h.gold += e.gold;
    h.xp += totalXp;
    Game.state.bestiary[e.id] = (Game.state.bestiary[e.id] || 0) + 1;
    Game.unlockAchievement("first_win");
    if (e.id === "eclipse_leviathan") Game.unlockAchievement("slay_leviathan");

    if (this.raidQueue && this.raidQueue.length > 0) {
      const nextId = this.raidQueue.shift();
      this.setLog(`Defeated ${e.name}! (+${e.gold}g, +${totalXp} XP) Next wave incoming...`);
      Game.checkLevelUp();
      Game.save();
      setTimeout(() => this._launchFight(this.node, nextId, false), 850);
      return;
    }

    this.active = false;
    let extraHtml = "";

    if (this.raidTotal > 0 && this.node.id === "bandit_hideout") {
      const bonus = this.node.rewardGold || 250;
      h.gold += bonus;
      Game.state.banditHideoutFound = false;
      Game.state.currentNode = "brindle_town";
      Game.unlockAchievement("clear_hideout");
      extraHtml += `<p style="color:#f2c96b;font-weight:800;">🏴‍☠️ HIDEOUT CLEARED! You claimed the +${bonus}g bandit stash, and the camp has vanished from the map!</p>`;
      this.raidTotal = 0;
      this.raidQueue = null;
    } else {
      Game.state.pityCounter = Game.state.pityCounter || 0;
      const isBoss = Boolean(e.isBoss || /sovereign|leviathan|lord|warden/i.test(e.id || ""));
      const cont = (this.node && this.node.continent) || Game.state.continent || "ochreia";
      const baseChance = cont === "dune_isles" ? 0.62 : cont === "nocturne" ? 0.58 : 0.55;
      const pityBonus = Math.min(0.35, Game.state.pityCounter * 0.10);
      const glyphChance = Math.min(0.95, baseChance + pityBonus);

      let droppedGlyph = false;
      if (e.dropGlyph && GAME_DATA.glyphs && GAME_DATA.glyphs[e.dropGlyph]) {
        if (inDarkTemple || isBoss || Math.random() < glyphChance) {
          const qty = (e.dropQty || 1) + (isBoss ? 1 : 0);
          Game.state.glyphs[e.dropGlyph] = (Game.state.glyphs[e.dropGlyph] || 0) + qty;
          const g = GAME_DATA.glyphs[e.dropGlyph];
          extraHtml += `<p>✨ Dropped: <strong>${g.icon || "🔮"} ${g.name} ×${qty}</strong></p>`;
          droppedGlyph = true;
        }
      }

      if (e.dropGlyph) {
        Game.state.pityCounter = droppedGlyph ? 0 : Game.state.pityCounter + 1;
      }

      if (GAME_DATA.items && Math.random() < (isBoss ? 0.65 : 0.25)) {
        const potionId = Math.random() < 0.65 ? "hp_potion" : "mp_potion";
        if (GAME_DATA.items[potionId]) {
          Game.state.inventory[potionId] = (Game.state.inventory[potionId] || 0) + 1;
          const it = GAME_DATA.items[potionId];
          extraHtml += `<p>🧪 Looted: <strong>${it.name} ×1</strong></p>`;
        }
      }

      if (inDarkTemple) {
        if (GAME_DATA.glyphs && GAME_DATA.glyphs.forbidden) {
          Game.state.glyphs.forbidden = (Game.state.glyphs.forbidden || 0) + 2;
          extraHtml += `<p>🕯️ Forbidden Seal: <strong>Forbidden Sigil ×2</strong></p>`;
        }
        Game.state.darkTempleFound = false;
        Game.state.currentNode = "brindle_town";
        extraHtml += `<p style="color:#ff5e8e;font-weight:800;">👁️ TEMPLE SEALED: You claimed the temple's forbidden spoils just before it sank back beneath the earth!</p>`;
      } else {
        if (e.isBandit && !Game.state.banditHideoutFound) {
          Game.state.banditHideoutFound = true;
          extraHtml += `<p style="color:#f2c96b;font-weight:800;">🏴‍☠️ MAP FOUND: You interrogated the ${e.name}! The <u>Bandit Hideout</u> (5-Wave Raid) is now marked on Ochreia!</p>`;
        }

        if (e.isDarkWitch && !Game.state.darkTempleFound) {
          Game.state.darkTempleFound = true;
          Game.unlockAchievement("find_temple");
          extraHtml += `<p style="color:#ff5e8e;font-weight:800;">👁️ SECRET UNCOVERED: You found a charred map on the ${e.name}! The hidden <u>Sunken Dark Temple</u> is now revealed on Ochreia (one chance only)!</p>`;
        }
      }
    }

    const leveled = Game.checkLevelUp();
    Game.save();
    Game.showScreen("screen-game");
    Game.renderAll();

    Game.openModal("⚔️ Victory!", `
      <p>Defeated <strong>${e.name}</strong>!</p>
      <p>🪙 +${e.gold} Gold &nbsp;•&nbsp; ⭐ +${totalXp} XP${xpBonusNote}</p>
      ${extraHtml}
      ${leveled ? `<p style="color:#f2c96b;font-weight:800;">✦ LEVEL UP! You are now Level ${h.level}!</p>` : ""}
    `, [{ label: "Continue", cls: "gba-btn-gold", onClick: () => Game.closeModal() }]);
  },

  defeat() {
    this.winStreak = 0;
    const failedDarkTemple = this.node && this.node.id === "dark_temple";
    this.active = false;
    this.raidQueue = null;
    this.raidTotal = 0;

    if (failedDarkTemple) {
      Game.state.darkTempleFound = false;
    }

    const s = Game.getHeroStats();
    Game.state.hero.hp = Math.round(s.maxHp * 0.5);
    Game.state.hero.mp = Math.round(s.maxMp * 0.5);
    Game.state.currentNode = "brindle_town";
    Game.state.continent = "ochreia";
    Game.save();
    Game.showScreen("screen-game");
    Game.renderAll();

    const extraMsg = failedDarkTemple
      ? `<p style="color:#ff5e8e;font-weight:800;">👁️ The Sunken Dark Temple collapsed behind you and vanished from the map—you escaped empty-handed!</p>`
      : `<p>Rest up, equip stronger relics, or craft new spells!</p>`;

    Game.openModal("🌙 Retreated to Brindle Town", `
      <p>You were overwhelmed and carried safely back to the Brindle Town Inn.</p>
      ${extraMsg}
    `, [{ label: "Return", cls: "gba-btn-primary", onClick: () => Game.closeModal() }]);
  }
};
