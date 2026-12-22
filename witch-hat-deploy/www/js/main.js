/* =========================================================
   WITCH HAT RPG: CHRONICLES OF OCHREIA — CORE CONTROLLER
   (Tiled GBA Pixel-Art Overworld, Bandit Raid & Dark Temple)
   ========================================================= */

const SAVE_KEY = "witch_hat_rpg_sp_v2";

const Game = {
  state: null,
  draftHero: null,
  activeSubtabs: { bag: "bag-items", spells: "spells-codex", witch: "witch-profile" },
  craftGrid: Array(36).fill(null),
  craftOrder: [],
  selectedGlyph: "ignis",
  grimoirePage: 0,
  grimoireFlip: "",
  timeTick: 0,
  walkTimer: null,
  mapPan: { x: -120, y: -60, zoom: 1, dragging: false, sx: 0, sy: 0 },
  mapAnimId: null,
  mapLastTick: 0,
  mapBaseCache: {},

  async init() {
    await AssetLoader.init();
    this.bindEvents();
    this.checkSave();
    this.renderTitleShowcase();

    setInterval(() => {
      this.timeTick = (this.timeTick + 1) % 600;
      if (this.state) this.updateTimeHUD();
    }, 1000);
  },

  checkSave() {
    const raw = localStorage.getItem(SAVE_KEY);
    const btn = document.getElementById("btn-continue");
    if (raw) btn.classList.remove("hidden");
    else btn.classList.add("hidden");
  },

  save() {
    if (!this.state) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
  },

  load() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    this.state = JSON.parse(raw);
    if (this.state.hero && this.state.hero.look) {
      this.sanitizeForbiddenLook(this.state.hero.look);
    }
    return true;
  },

  showScreen(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  },

  restAndFlipTime(cost = null) {
    const st = this.state;
    const h = st && st.hero;
    if (!h) return false;
    const s = typeof this.getHeroStats === "function" ? this.getHeroStats() : { maxHp: h.hp, maxMp: h.mp };
    const fee = Number.isFinite(cost) ? cost : Math.max(25, (h.level || 1) * 12);
    if ((h.gold || 0) < fee) {
      if (typeof this.toast === "function") this.toast(`Need ${fee}g to rest at the inn.`);
      return false;
    }
    h.gold -= fee;
    h.hp = s.maxHp;
    h.mp = s.maxMp;
    const curPhase = typeof this.getTimePhase === "function" ? this.getTimePhase().label : "DAY";
    const toNight = curPhase !== "NIGHT";
    this.timeTick = toNight ? 345 : 45;
    if (typeof this.updateTimeHUD === "function") this.updateTimeHUD();
    if (typeof this.renderHUD === "function") this.renderHUD();
    if (typeof this.renderMap === "function") this.renderMap(false);
    if (typeof this.save === "function") this.save();
    return true;
  },

  getTimePhase() {
    if (this.timeTick < 45) return { icon: "🌅", label: "DAWN" };
    if (this.timeTick < 300) return { icon: "☀️", label: "DAY" };
    if (this.timeTick < 345) return { icon: "🌇", label: "DUSK" };
    return { icon: "🌙", label: "NIGHT" };
  },

  getEvoTier() {
    const lv = this.state.hero.level;
    if (lv >= 60) return 5;
    if (lv >= 30) return 4;
    if (lv >= 15) return 3;
    if (lv >= 5) return 2;
    return 1;
  },

  getEvoBonusMult() {
    const t = this.getEvoTier();
    if (t === 5) return 1.55;
    if (t === 4) return 1.35;
    if (t === 3) return 1.20;
    if (t === 2) return 1.10;
    return 1.0;
  },

  getClassAffinityElement() {
    const h = this.state.hero;
    const cls = GAME_DATA.classes[h.classId];
    const sp = cls && GAME_DATA.spells && GAME_DATA.spells[cls.starterSpell];
    if (sp && sp.element) return sp.element;
    if (h.classId === "pyro" || h.classId === "ignis") return "ignis";
    if (h.classId === "hydro" || h.classId === "aqua") return "aqua";
    if (h.classId === "terra" || h.classId === "dune") return "sands";
    return null;
  },

  getHeroStats() {
    const h = this.state.hero;
    const cls = GAME_DATA.classes[h.classId];
    const lv = h.level - 1;
    let maxHp = cls.stats.hp + (cls.growth.hp + 6) * lv;
    let maxMp = cls.stats.mp + (cls.growth.mp + 2) * lv;
    let atk = cls.stats.atk + cls.growth.atk * lv;
    let mag = cls.stats.mag + cls.growth.mag * lv;
    let def = cls.stats.def + (cls.growth.def + 1) * lv;
    let mdef = (cls.stats.mdef ?? Math.floor(cls.stats.def * 0.8 + cls.stats.mag * 0.2)) + ((cls.growth.mdef ?? cls.growth.def) + 1) * lv;
    let spd = cls.stats.spd + cls.growth.spd * lv;

    [(h.equipped && h.equipped.wand), (h.equipped && h.equipped.charm)].forEach(id => {
      const it = id && GAME_DATA.items[id];
      if (!it) return;
      maxHp += it.hp || 0;
      maxMp += it.mp || 0;
      atk += it.atk || 0;
      mag += it.mag || 0;
      def += it.def || 0;
      mdef += it.mdef || 0;
      spd += it.spd || 0;
    });

    const evo = this.getEvoBonusMult();
    maxHp = Math.round(maxHp * evo);
    maxMp = Math.round(maxMp * evo);
    atk = Math.round(atk * evo);
    mag = Math.round(mag * evo);
    def = Math.round(def * evo);
    mdef = Math.round(mdef * evo);
    spd = Math.round(spd * evo);
    const nextXp = h.level >= 100 ? 0 : Math.floor(60 * Math.pow(h.level, 1.45));
    return { maxHp, maxMp, atk, mag, def, mdef, spd, evoTier: this.getEvoTier(), evoMult: evo, nextXp };
  },

  checkLevelUp() {
    const h = this.state.hero;
    let leveled = false;
    const xpFor = lv => Math.floor(60 * Math.pow(lv, 1.45));
    while (h.level < 100 && h.xp >= xpFor(h.level)) {
      h.xp -= xpFor(h.level);
      h.level += 1;
      leveled = true;
      if (h.level >= 5) this.unlockAchievement("tier2_evo");
      if (h.level >= 10) this.unlockAchievement("tier3_evo");
    }
    if (h.level >= 100) h.xp = 0;
    if (leveled) {
      const s = this.getHeroStats();
      h.hp = s.maxHp;
      h.mp = s.maxMp;
    }
    return leveled;
  },

  unlockAchievement(id) {
    if (!this.state.achievements.includes(id)) {
      this.state.achievements.push(id);
    }
  },

  renderTitleShowcase() {
    const box = document.getElementById("title-sprite-showcase");
    box.innerHTML = "";
    ["scholar", "pyro", "hexer"].forEach(cid => {
      const slot = document.createElement("div");
      const cls = GAME_DATA.classes[cid];
      AssetLoader.renderHero(slot, {
        classId: cid,
        level: 1,
        look: {
          skin: "#f0be96", hairStyle: "long", hairColor: "#5e3624",
          eyeColor: "#4298f5", hatStyle: "classic", veil: "none", ...cls.defaultLook
        }
      }, 64, true);
      box.appendChild(slot);
    });
  },

  openCharacterCreation() {
    const cls = GAME_DATA.classes.scholar;
    this.draftHero = {
      name: "Elara",
      classId: "scholar",
      level: 1,
      look: {
        skin: "#f0be96", hairStyle: "long", hairColor: "#5e3624", eyeColor: "#4298f5",
        hatStyle: "classic", veil: "none",
        hat: cls.defaultLook.hat, robe: cls.defaultLook.robe, trim: cls.defaultLook.trim
      }
    };
    document.getElementById("input-witch-name").value = this.draftHero.name;
    this.showScreen("screen-create");
    this.renderCreation();
  },

  renderCreation() {
    const h = this.draftHero;
    const cls = GAME_DATA.classes[h.classId];

    AssetLoader.renderHero(document.getElementById("create-sprite-preview"), h, 72, true);
    document.getElementById("create-class-summary").innerHTML =
      `<strong>${cls.icon} ${cls.name}</strong> <span style="color:#f2c96b">(${cls.scalingLabel})</span><br/>${cls.desc}`;

    document.getElementById("create-evo-strip").innerHTML = cls.evolutions.map(ev => `
      <div class="evo-card ${ev.tier === 1 ? "unlocked" : ""}">
        <div>Tier ${ev.tier} (Lv.${ev.level})</div>
        <div class="evo-card-title">${ev.title}</div>
      </div>
    `).join("");

    const grid = document.getElementById("create-class-grid");
    grid.innerHTML = "";
    Object.values(GAME_DATA.classes).forEach(c => {
      const card = document.createElement("div");
      card.className = "class-card" + (c.id === h.classId ? " selected" : "");
      card.innerHTML = `<div style="font-size:1.3rem">${c.icon}</div><strong>${c.name}</strong>`;
      card.onclick = () => {
        h.classId = c.id;
        h.look.hat = c.defaultLook.hat;
        h.look.robe = c.defaultLook.robe;
        h.look.trim = c.defaultLook.trim;
        this.renderCreation();
      };
      grid.appendChild(card);
    });

    document.getElementById("create-dlc-grid").innerHTML = GAME_DATA.dlcClasses.map(d => `
      <div class="class-card locked">
        <div style="font-size:1.2rem">${d.icon}</div>
        <strong>${d.name}</strong>
        <div style="font-size:0.62rem;color:#a6b4d0">🔒 DLC</div>
      </div>
    `).join("");

    this.renderCustomizer(document.getElementById("create-customizer-controls"), h.look, () => this.renderCreation());
  },

  renderCustomizer(container, look, onChange) {
    container.innerHTML = "";
    const app = GAME_DATA.appearance;
    const unlocked = this.hasForbiddenAccess();
    const forbiddenDyeHexes = new Set(["#16111c", "#5e0f24"]);

    const addSwatches = (label, list, key, filterFn = null) => {
      const items = filterFn ? list.filter(filterFn) : list;
      const row = document.createElement("div");
      row.className = "custom-row";
      row.innerHTML = `<span class="custom-row-label">${label}</span>`;
      const sw = document.createElement("div");
      sw.className = "swatch-row";
      items.forEach(item => {
        const b = document.createElement("button");
        b.className = "swatch-btn" + (look[key] === item.hex ? " active" : "");
        b.style.background = item.hex;
        b.onclick = () => { look[key] = item.hex; onChange(); };
        sw.appendChild(b);
      });
      row.appendChild(sw);
      container.appendChild(row);
    };

    const addPills = (label, list, key, filterFn = null) => {
      const items = filterFn ? list.filter(filterFn) : list;
      const row = document.createElement("div");
      row.className = "custom-row";
      row.innerHTML = `<span class="custom-row-label">${label}</span>`;
      const pr = document.createElement("div");
      pr.className = "pill-row";
      items.forEach(item => {
        const b = document.createElement("button");
        b.className = "gba-btn-mini" + (look[key] === item.id ? " active" : "");
        b.textContent = item.name;
        b.onclick = () => { look[key] = item.id; onChange(); };
        pr.appendChild(b);
      });
      row.appendChild(pr);
      container.appendChild(row);
    };

    addSwatches("Skin Tone", app.skins, "skin");
    addPills("Hair Style", app.hairStyles, "hairStyle");
    addPills(
      "Hat Style",
      app.hatStyles || [{ id: "classic", name: "Pointed" }],
      "hatStyle",
      item => unlocked || item.id === "classic"
    );
    addPills(
      "Dark Mage Veil",
      app.veils || [{ id: "none", name: "Open Face" }],
      "veil",
      item => unlocked || item.id === "none"
    );
    addSwatches("Hair Color", app.hairColors, "hairColor", item => unlocked || item.id !== "ash");
    addSwatches("Eye Color", app.eyeColors, "eyeColor", item => unlocked || item.id !== "forbidden");
    addSwatches("Hat Dye", app.dyes, "hat", item => unlocked || !forbiddenDyeHexes.has(item.hex));
    addSwatches("Robe Dye", app.dyes, "robe", item => unlocked || !forbiddenDyeHexes.has(item.hex));
    addSwatches("Trim & Staff Gem", app.dyes, "trim", item => unlocked || !forbiddenDyeHexes.has(item.hex));

    if (!unlocked) {
      const note = document.createElement("div");
      note.className = "hint-text";
      note.style.marginTop = "4px";
      note.textContent = "🔒 Weave a Forbidden Spell (or unlock Brim-Hat Isles) to reveal Brim-Hat silhouettes, veils, and abyssal dyes.";
      container.appendChild(note);
    }
  },

  randomizeLook(look) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const app = GAME_DATA.appearance;
    const unlocked = this.hasForbiddenAccess();
    const forbiddenDyeHexes = new Set(["#16111c", "#5e0f24"]);

    const hatStyles = (app.hatStyles || [{ id: "classic" }]).filter(i => unlocked || i.id === "classic");
    const veils = (app.veils || [{ id: "none" }]).filter(i => unlocked || i.id === "none");
    const hairColors = app.hairColors.filter(i => unlocked || i.id !== "ash");
    const eyeColors = app.eyeColors.filter(i => unlocked || i.id !== "forbidden");
    const dyes = app.dyes.filter(i => unlocked || !forbiddenDyeHexes.has(i.hex));

    look.skin = pick(app.skins).hex;
    look.hairStyle = pick(app.hairStyles).id;
    look.hatStyle = pick(hatStyles).id;
    look.veil = pick(veils).id;
    look.hairColor = pick(hairColors).hex;
    look.eyeColor = pick(eyeColors).hex;
    look.hat = pick(dyes).hex;
    look.robe = pick(dyes).hex;
    look.trim = pick(dyes).hex;
  },

  startNewGame() {
    const name = document.getElementById("input-witch-name").value.trim() || "Elara";
    const cls = GAME_DATA.classes[this.draftHero.classId];
    this.state = {
      hero: {
        name,
        classId: cls.id,
        level: 1,
        xp: 0,
        gold: 120,
        hp: cls.stats.hp,
        mp: cls.stats.mp,
        look: { ...this.draftHero.look },
        spells: [cls.starterSpell],
        equipped: { wand: null, charm: null }
      },
      continent: "ochreia",
      currentNode: "brindle_town",
      darkTempleFound: false,
      banditHideoutFound: false,
      brimTownFound: false,
      inventory: { hp_potion: 3, mp_potion: 2 },
      glyphs: {},
      bestiary: {},
      achievements: []
    };
    this.craftGrid.fill(null);
    this.craftOrder = [];
    this.save();
    this.showScreen("screen-game");
    this.renderAll();
  },

  renderAll() {
    this.updateTimeHUD();
    this.renderHUD();
    this.renderMap(false);
    this.renderBag();
    this.renderSpells();
    this.renderWitchTab();
  },

  updateTimeHUD() {
    const t = this.getTimePhase();
    document.getElementById("hud-time-badge").textContent = `${t.icon} ${t.label}`;
  },

  renderHUD() {
    const h = this.state.hero;
    const s = this.getHeroStats();
    const node = GAME_DATA.mapNodes.find(n => n.id === this.state.currentNode) || GAME_DATA.mapNodes[0];

    document.getElementById("hud-location-name").textContent =
      `${node.name.toUpperCase()} — ${node.continent.toUpperCase()}`;
    document.getElementById("hud-gold").textContent = `🪙 ${h.gold}g`;
    document.getElementById("hud-level").textContent = h.level >= 100 ? "Lv.100 MAX" : `Lv.${h.level}/100`;

    document.getElementById("hud-hp-fill").style.width = `${(h.hp / s.maxHp) * 100}%`;
    document.getElementById("hud-hp-text").textContent = `${Math.floor(h.hp)}/${s.maxHp}`;
    document.getElementById("hud-mp-fill").style.width = `${(h.mp / s.maxMp) * 100}%`;
    document.getElementById("hud-mp-text").textContent = `${Math.floor(h.mp)}/${s.maxMp}`;
    document.getElementById("hud-xp-fill").style.width = `${(h.xp / s.nextXp) * 100}%`;
  },

  getContinentReq(cont) {
    if (cont === "dune_isles") return 15;
    if (cont === "nocturne") return 30;
    return 1; // ochreia is Lv.1+, brim_isles stays dark-magic unlocked
  },

  canVisitContinent(cont) {
    if (cont === "brim_isles") return !!this.state.brimTownFound;
    return this.state.hero.level >= this.getContinentReq(cont);
  },

  guardContinentEntry(cont) {
    if (cont === "brim_isles" && !this.state.brimTownFound) {
      this.toast("Brim-Hat Isles requires dark magic discovery first.");
      return false;
    }
    const req = this.getContinentReq(cont);
    if (this.state.hero.level < req) {
      this.toast(`Requires Lv.${req} to enter this continent.`);
      return false;
    }
    return true;
  },

  getVisibleNodes(cont) {
    return GAME_DATA.mapNodes.filter(n => {
      if (n.continent !== cont) return false;
      if (!n.hidden) return true;
      if (n.id === "dark_temple") return !!this.state.darkTempleFound;
      if (n.id === "bandit_hideout") return !!this.state.banditHideoutFound;
      if (n.continent === "brim_isles") return !!this.state.brimTownFound;
      if (n.continent === "dune_isles") return true;
      return false;
    });
  },

  renderMap(animateWalk = false) {
    const cont = this.state.continent;
    document.getElementById("btn-cont-ochreia").classList.toggle("active", cont === "ochreia");
    document.getElementById("btn-cont-nocturne").classList.toggle("active", cont === "nocturne");
    const brimBtn = document.getElementById("btn-cont-brim");
    if (brimBtn) {
      brimBtn.classList.toggle("hidden", !this.state.brimTownFound);
      brimBtn.classList.toggle("active", cont === "brim_isles");
    }
    const duneBtn = document.getElementById("btn-cont-dune");
    if (duneBtn) duneBtn.classList.toggle("active", cont === "dune_isles");

    this.drawMapCanvas(cont, performance.now() * 0.001, this.getTimePhase().label);
    this.startMapWaterLoop(cont);
    this.applyMapTransform();

    const layer = document.getElementById("map-nodes-layer");
    layer.innerHTML = "";
    const nodes = this.getVisibleNodes(cont);

    nodes.forEach(n => {
      const el = document.createElement("div");
      el.className = "map-node" + (n.id === this.state.currentNode ? " selected" : "");
      el.style.left = `${n.x}px`;
      el.style.top = `${n.y}px`;
      const pinIcon = n.icon || (n.continent === "dune_isles" ? "🏜️" : "📍");
      el.innerHTML = `<div class="map-node-pin">${pinIcon}</div><div class="map-node-label">${n.name}</div>`;
      el.onclick = e => {
        e.stopPropagation();
        if (this.state.currentNode !== n.id) {
          this.state.currentNode = n.id;
          this.save();
          this.renderHUD();
          this.renderMap(true);

          if (n.type === "wild" && n.enemies && n.enemies.length > 0 && Math.random() < 0.35) {
            setTimeout(() => {
              if (!Combat.active && this.state.currentNode === n.id) {
                const phase = typeof this.getTimePhase === "function" ? this.getTimePhase().label : "DAY";
                const isNight = phase === "NIGHT";
                const hasWitch = Boolean(GAME_DATA.enemies && GAME_DATA.enemies.shadow_witch);
                const foeId = (hasWitch && n.continent === "ochreia" && isNight && Math.random() < 0.40)
                  ? "shadow_witch"
                  : n.enemies[Math.floor(Math.random() * n.enemies.length)];
                Combat.start(n, foeId, true);
              }
            }, 780);
          }
        }
      };
      layer.appendChild(el);
    });

    const cur = nodes.find(n => n.id === this.state.currentNode) || nodes[0];
    this.updateMapHeroWalker(cur, animateWalk);

    document.getElementById("node-card-title").textContent = `${cur.icon || (this.state.continent === "dune_isles" ? "🏜️" : "📍")} ${cur.name}`;
    document.getElementById("node-card-desc").textContent = cur.desc;

    const actions = document.getElementById("node-card-actions");
    actions.innerHTML = "";

    if (cur.id === "dune_oasis") {
      this._addActionBtn(actions, "⛵ Sail to Port Salis (Ochreia)", "gba-btn-primary", () => {
        this.state.continent = "ochreia";
        this.state.currentNode = "port_salis";
        this.save();
        this.renderMap(false);
        this.renderHUD();
      });
    }
    if (cur.type === "town") {
      const restFee = Math.max(25, this.state.hero.level * 12);
      const nextPhase = this.getTimePhase().label === "NIGHT" ? "DAY" : "NIGHT";
      this._addActionBtn(actions, `🛏️ Rest at Inn (${restFee}g → ${nextPhase})`, "gba-btn-gold", () => {
        if (!this.restAndFlipTime(restFee)) return;
        const nowPhase = this.getTimePhase().label;
        this.openModal(
          `🛏️ ${cur.name} Inn`,
          `<p>HP and MP fully restored (-${restFee}g). The sky has shifted to <strong>${nowPhase}</strong>.</p>`,
          [{ label: "Great", cls: "gba-btn-gold", onClick: () => this.closeModal() }]
        );
      });
      this._addActionBtn(actions, "🛒 Town Shop", "gba-btn-primary", () => this.openShop());
    }

    if (cur.type === "black_market") {
      this._addActionBtn(actions, "🎩 Brim-Hat Vendor", "gba-btn-gold", () => this.openBrimHatShop());
    }

    if (cur.enemies && cur.enemies.length > 0) {
      this._addActionBtn(actions, cur.type === "boss" ? "🐉 Challenge Boss" : "⚔️ Explore & Battle", "gba-btn-gold", () => {
        const foeId = cur.enemies[Math.floor(Math.random() * cur.enemies.length)];
        Combat.start(cur, foeId, false);
      });
    }

    if (cur.type === "raid") {
      this._addActionBtn(actions, "🏴‍☠️ Raid Hideout (5 Waves)", "gba-btn-gold", () => {
        if (typeof Combat !== "undefined" && typeof Combat.startRaid === "function") {
          Combat.startRaid(cur);
        } else if (typeof Combat !== "undefined" && typeof Combat.start === "function") {
          const foeId = (cur.enemies && cur.enemies[0]) || "bandit_captain";
          Combat.start(cur, foeId, false);
        }
      });
    }

    if (cur.type === "port") {
      if (cont === "ochreia" || cont === "nocturne") {
        const duneReq = this.getContinentReq("dune_isles");
        const duneLabel = this.canVisitContinent("dune_isles")
          ? "🏜️ Sail to Dune-Hat Isles"
          : `🔒 Dune-Hat Isles (Lv.${duneReq})`;
        this._addActionBtn(actions, duneLabel, "gba-btn-gold", () => {
          if (!this.guardContinentEntry("dune_isles")) return;
          this.state.continent = "dune_isles";
          this.state.currentNode = "dune_oasis";
          this.mapPan = { x: -120, y: -60, zoom: 1, dragging: false, sx: 0, sy: 0 };
          delete this.mapBaseCache["dune_isles"];
          this.save();
          this.renderMap(false);
          this.renderHUD();
        });
      }
      if (cont === "brim_isles") {
        this._addActionBtn(actions, "⛵ Sail to Port Salis (Ochreia)", "gba-btn-primary", () => {
          this.state.continent = "ochreia";
          this.state.currentNode = "port_salis";
          this.save();
          this.renderHUD();
          this.renderMap(false);
        });
      } else {
        const dest = cont === "ochreia" ? "nocturne" : "ochreia";
        const destNode = dest === "nocturne" ? "moon_landing" : "port_salis";
        const nocReq = this.getContinentReq("nocturne");
        const destLabel = dest === "nocturne"
          ? (this.canVisitContinent("nocturne") ? "⛵ Sail to Nocturne Isles" : `🔒 Nocturne Isles (Lv.${nocReq})`)
          : "⛵ Sail to Ochreia";
        this._addActionBtn(actions, destLabel, "gba-btn-primary", () => {
          if (!this.guardContinentEntry(dest)) return;
          this.state.continent = dest;
          this.state.currentNode = destNode;
          this.save();
          this.renderHUD();
          this.renderMap(false);
        });
        if (this.state.brimTownFound) {
          this._addActionBtn(actions, "🎩 Sail to Brim-Hat Isles", "gba-btn-gold", () => {
            this.state.continent = "brim_isles";
            this.state.currentNode = "brim_pier";
            this.save();
            this.renderHUD();
            this.renderMap(false);
          });
        }
      }
    }
  },

  updateMapHeroWalker(node, animateWalk) {
    const world = document.getElementById("map-world");
    let walker = document.getElementById("map-hero-walker");
    if (!walker) {
      walker = document.createElement("div");
      walker.id = "map-hero-walker";
      walker.className = "map-hero-walker";
      world.appendChild(walker);
    }

    AssetLoader.renderHero(walker, this.state.hero, 44, true, this.hasForbiddenSpell());

    if (!animateWalk) {
      walker.style.transition = "none";
      walker.style.left = `${node.x}px`;
      walker.style.top = `${node.y}px`;
      void walker.offsetWidth;
      walker.style.transition = "left 0.75s linear, top 0.75s linear";
      walker.classList.remove("walking");
      return;
    }

    walker.classList.add("walking");
    walker.style.left = `${node.x}px`;
    walker.style.top = `${node.y}px`;
    clearTimeout(this.walkTimer);
    this.walkTimer = setTimeout(() => walker.classList.remove("walking"), 760);
  },

  _addActionBtn(parent, label, cls, fn) {
    const b = document.createElement("button");
    b.className = `gba-btn ${cls}`;
    b.textContent = label;
    b.onclick = fn;
    parent.appendChild(b);
  },

  stopMapWaterLoop() {
    if (this.mapAnimId) {
      cancelAnimationFrame(this.mapAnimId);
      this.mapAnimId = null;
    }
  },

  startMapWaterLoop(cont) {
    this.stopMapWaterLoop();
    const step = now => {
      const mapTabActive = document.getElementById("tab-map")?.classList.contains("active");
      if (!mapTabActive || !this.state) return;

      if (now - this.mapLastTick >= 240) {
        this.mapLastTick = now;
        this.drawMapCanvas(cont, now * 0.001, this.getTimePhase().label);
      }
      this.mapAnimId = requestAnimationFrame(step);
    };
    this.mapAnimId = requestAnimationFrame(step);
  },

  buildMapBaseCanvas(cont) {
    const W = 225, H = 140;
    const oc = document.createElement("canvas");
    oc.width = W;
    oc.height = H;
    const ctx = oc.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const paletteCont = cont === "brim_isles" ? "nocturne" : cont;
    const isOchreia = paletteCont === "ochreia";
    const isDune = paletteCont === "dune_isles";
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };

    const hash = (x, y) => {
      let n = Math.sin(x * 127.1 + y * 311.7 + (isOchreia ? 1 : 99)) * 43758.5453;
      return n - Math.floor(n);
    };

    const landHeight = (x, y) => {
      const cx = isOchreia ? 112 : 114;
      const cy = 68;
      const rx = isOchreia ? 76 : 80;
      const ry = isOchreia ? 51 : 47;
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);

      const wobble =
        Math.sin(x * 0.09 + (isOchreia ? 0.5 : 2.1)) * 0.08 +
        Math.cos(y * 0.11 + (isOchreia ? 1.2 : 0.4)) * 0.07 +
        Math.sin((x + y) * 0.07) * 0.05;

      let bay = 0;
      if (isOchreia) {
        const bdx = x - 184, bdy = y - 84;
        if (bdx * bdx + bdy * bdy < 260) bay = 0.22;
      } else {
        const bdx = x - 34, bdy = y - 86;
        if (bdx * bdx + bdy * bdy < 260) bay = 0.22;
      }

      return 1.16 - d + wobble - bay;
    };

    const heightMap = new Float32Array(W * H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const h = landHeight(x, y);
        heightMap[y * W + x] = h;
        const r = hash(x, y);

        if (h < 0.29) continue;

        if (h < 0.37) {
          const shade = (y > 68 && h < 0.33);
          const col = isOchreia
            ? (shade ? "#cfa965" : (r > 0.85 ? "#f5e3ab" : "#e6cc8a"))
            : (shade ? "#494270" : (r > 0.85 ? "#7a72a8" : "#61598c"));
          px(x, y, 1, 1, col);
        } else {
          let col;
          if (isOchreia) {
            if (x > 118 && y < 48) {
              col = r > 0.82 ? "#8eb8a8" : (r > 0.45 ? "#6a9978" : "#568568");
            } else if (x > 92 && x < 138 && y > 48 && y < 86) {
              col = r > 0.84 ? "#4aa348" : (r > 0.4 ? "#388a3e" : "#2d7536");
            } else {
              col = r > 0.85 ? "#6bd15a" : (r > 0.4 ? "#52b84d" : "#44a146");
            }
            if (r > 0.985 && y > 45) col = (x % 2 === 0) ? "#ffe866" : "#ff85a2";
          } else {
            if (x > 66 && x < 106 && y > 62 && y < 96) {
              col = r > 0.94 ? "#5ef0c6" : (r > 0.5 ? "#2e405c" : "#24314a");
            } else {
              col = r > 0.86 ? "#4c4375" : (r > 0.42 ? "#3b345e" : "#30294d");
            }
            if (r > 0.987) col = "#c28cff";
          }
          px(x, y, 1, 1, col);
        }
      }
    }

    const nodes = this.getVisibleNodes(cont);
    const drawPixelRoad = (x0, y0, x1, y1) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const rx = Math.round(x0 + (x1 - x0) * t);
        const ry = Math.round(y0 + (y1 - y0) * t);
        px(rx - 2, ry - 2, 5, 5, isOchreia ? "#8c693e" : "#251f3d");
        px(rx - 1, ry - 1, 3, 3, isOchreia ? "#e0c48d" : "#6c6396");
        if (i % 3 === 0) px(rx, ry, 1, 1, isOchreia ? "#f5e3ba" : "#978dc7");
      }
    };

    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const roadPairs = isOchreia
      ? [
          ["brindle_town", "clover_meadow"],
          ["clover_meadow", "briar_forest"],
          ["briar_forest", "sunstone_ruins"],
          ["briar_forest", "rime_ridge"],
          ["briar_forest", "port_salis"],
          ["clover_meadow", "bandit_hideout"],
          ["sunstone_ruins", "dark_temple"]
        ]
      : cont === "brim_isles"
        ? [
            ["brim_pier", "brim_haven"],
            ["brim_haven", "coven_spires"]
          ]
        : [
            ["moon_landing", "whisper_marsh"],
            ["whisper_marsh", "twilight_ruins"],
            ["twilight_ruins", "starfall_spire"],
            ["twilight_ruins", "eclipse_sanctum"],
            ["starfall_spire", "eclipse_sanctum"]
          ];

    roadPairs.forEach(([aId, bId]) => {
      const a = byId[aId], b = byId[bId];
      if (a && b) drawPixelRoad(a.x / 4, a.y / 4, b.x / 4, b.y / 4);
    });

    const drawTree = (x, y) => {
      px(x - 3, y + 3, 7, 2, "rgba(15, 25, 18, 0.35)");
      px(x - 1, y + 1, 3, 3, "#5e3a20");
      px(x, y + 1, 1, 3, "#875734");
      const dark = isOchreia ? "#1a4a27" : "#1c1736";
      const mid  = isOchreia ? "#2e7d3f" : "#322959";
      const hi   = isOchreia ? "#62c458" : "#5e5094";
      px(x - 4, y - 3, 9, 5, dark);
      px(x - 3, y - 5, 7, 3, dark);
      px(x - 3, y - 2, 7, 3, mid);
      px(x - 2, y - 4, 5, 3, mid);
      px(x - 2, y - 4, 3, 2, hi);
    };

    const drawMountain = (x, y) => {
      const base = isOchreia ? "#4b5566" : "#352e54";
      const hi   = isOchreia ? "#748399" : "#564c85";
      const cap  = isOchreia ? "#eef5fc" : "#b89eff";
      px(x - 6, y + 1, 13, 4, "#242836");
      px(x - 5, y - 2, 11, 5, base);
      px(x - 4, y - 5, 9, 4, base);
      px(x - 2, y - 7, 5, 3, base);
      px(x - 4, y - 2, 4, 4, hi);
      px(x - 3, y - 5, 3, 3, hi);
      px(x - 2, y - 7, 4, 2, cap);
      px(x - 1, y - 8, 2, 2, "#ffffff");
    };

    const drawCottage = (x, y, roofCol = "#c4413b") => {
      px(x - 4, y + 3, 9, 2, "rgba(0,0,0,0.35)");
      px(x - 3, y - 1, 7, 5, "#f0e1c2");
      px(x - 3, y + 3, 7, 1, "#baa279");
      px(x - 1, y + 1, 2, 3, "#6e4324");
      px(x - 4, y - 3, 9, 3, roofCol);
      px(x - 3, y - 5, 7, 2, roofCol);
      px(x - 2, y - 5, 5, 1, "#eb7065");
    };

    const drawPier = (x, y, dir = 1) => {
      for (let i = 0; i < 12; i++) {
        const pxX = x + i * dir;
        px(pxX, y, 2, 4, i % 2 === 0 ? "#8a5a32" : "#6b4322");
      }
      const bx = x + 13 * dir, by = y - 2;
      px(bx - 3, by + 3, 7, 2, "#6e3e1e");
      px(bx, by - 3, 1, 6, "#d9c296");
      px(bx + 1, by - 2, 3, 4, "#ffffff");
    };

    const drawRuins = (x, y) => {
      const col = isOchreia ? "#c4b693" : "#70689c";
      const sh  = isOchreia ? "#7d7258" : "#443d69";
      px(x - 5, y - 3, 2, 6, col);
      px(x - 4, y - 3, 1, 6, sh);
      px(x + 3, y - 2, 2, 5, col);
      px(x + 4, y - 2, 1, 5, sh);
      px(x - 6, y - 4, 4, 1, "#efe5cc");
    };

    if (isOchreia) {
      drawCottage(44, 68, "#c4413b");
      drawCottage(62, 66, "#3b7ec4");
      drawPier(172, 82, 1);
      drawRuins(94, 96);
      drawRuins(112, 92);
      [[124, 30], [136, 26], [150, 30], [160, 38], [110, 34]].forEach(([x, y]) => drawMountain(x, y));
      [
        [66, 46], [74, 42], [92, 50], [98, 58], [120, 56], [126, 66],
        [118, 76], [96, 74], [80, 82], [66, 86], [136, 78], [148, 68],
        [142, 54], [156, 60], [52, 88], [128, 92]
      ].forEach(([x, y]) => drawTree(x, y));
    } else {
      drawPier(45, 84, -1);
      drawRuins(110, 48);
      drawRuins(128, 52);
      [[104, 36], [136, 36], [158, 42], [172, 34], [164, 62]].forEach(([x, y]) => drawMountain(x, y));
      [
        [64, 64], [74, 58], [72, 86], [98, 86], [108, 74],
        [134, 72], [138, 90], [162, 76], [88, 50]
      ].forEach(([x, y]) => drawTree(x, y));
    }

    return { canvas: oc, heightMap };
  },

  drawMapCanvas(cont, t = 0, phase = this.getTimePhase().label) {
    const mainCanvas = document.getElementById("map-canvas");
    const mainCtx = mainCanvas.getContext("2d");
    mainCtx.imageSmoothingEnabled = false;

    if (!this.mapBaseCache[cont]) {
      this.mapBaseCache[cont] = this.buildMapBaseCanvas(cont);
    }

    const { canvas: landCanvas, heightMap } = this.mapBaseCache[cont];
    const W = 225, H = 140;
    const paletteCont = cont === "brim_isles" ? "nocturne" : cont;
    const isOchreia = paletteCont === "ochreia";
    const isDune = paletteCont === "dune_isles";

    const waterOc = document.createElement("canvas");
    waterOc.width = W;
    waterOc.height = H;
    const ctx = waterOc.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };

    const shiftX = Math.floor(t * 6);
    const foamPulse = Math.sin(t * 3.2);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const h = heightMap[y * W + x];
        if (h >= 0.29) continue;

        const wx = x + shiftX;
        if (h < 0.14) {
          let col = isDune ? "#b87a3d" : (isOchreia ? "#1c5b94" : "#121530");
          if ((y % 8 === 0) && ((wx + y * 3) % 18 < 5)) col = isDune ? "#ca8a4b" : (isOchreia ? "#2974b5" : "#1e224d");
          if ((y % 14 === 3) && ((wx + y) % 27 === 0)) col = isDune ? "#f3c677" : (isOchreia ? "#6ec6f5" : "#4e4785");
          px(x, y, 1, 1, col);
        } else if (h < 0.24) {
          let col = isDune ? "#d99b52" : (isOchreia ? "#2d83bf" : "#1f2452");
          if (((wx * 13 + y * 7) & 31) === 0) col = isOchreia ? "#5cb6e8" : "#3a3875";
          px(x, y, 1, 1, col);
        } else {
          const isFoam = foamPulse > -0.25 || ((x + y + shiftX) % 4 !== 0);
          px(x, y, 1, 1, isFoam ? (isOchreia ? "#a8e8ff" : "#5e5796") : (isOchreia ? "#2d83bf" : "#1f2452"));
        }
      }
    }

    ctx.drawImage(landCanvas, 0, 0);

    if (phase === "DAWN") {
      ctx.fillStyle = "rgba(255, 166, 120, 0.20)";
      ctx.fillRect(0, 0, W, H);
    } else if (phase === "DUSK") {
      ctx.fillStyle = "rgba(186, 86, 120, 0.28)";
      ctx.fillRect(0, 0, W, H);
    } else if (phase === "NIGHT") {
      ctx.fillStyle = "rgba(14, 22, 64, 0.48)";
      ctx.fillRect(0, 0, W, H);
    }

    mainCtx.clearRect(0, 0, 900, 560);
    mainCtx.drawImage(waterOc, 0, 0, 900, 560);
  },

  applyMapTransform() {
    const w = document.getElementById("map-world");
    w.style.transform = `translate(${this.mapPan.x}px, ${this.mapPan.y}px) scale(${this.mapPan.zoom})`;
  },

  openShop() {
    const contGlyphs = {
      ochreia: ["ignis", "flora"],
      dune_isles: ["sands", "ignis", "umbra"],
      nocturne: ["glacio", "umbra", "aether"],
      brim_isles: ["umbra", "aether", "aqua"]
    };
    const allowed = contGlyphs[this.state.continent] || ["ignis", "flora"];
    const shopGlyphs = Object.values(GAME_DATA.glyphs).filter(g => g.shopPrice > 0 && allowed.includes(g.id));
    const glyphSection = `
      <div class="panel-heading" style="font-size:0.74rem;margin-top:2px;">✨ Starter Runes (For Spellcrafting)</div>
      ${shopGlyphs.map(g => {
        const owned = this.state.glyphs[g.id] || 0;
        return `
          <div class="item-row">
            <div class="item-meta">
              <div class="item-name">${g.icon} ${g.name} (${g.shopPrice}g) <small style="color:#a6b4d0">Owned: ${owned}</small></div>
              <div class="item-desc">${g.desc}</div>
            </div>
            <button class="gba-btn-mini gba-btn-gold" onclick="Game.buyGlyph('${g.id}', ${g.shopPrice})">Buy</button>
          </div>`;
      }).join("")}
      <div class="panel-heading" style="font-size:0.74rem;margin-top:8px;">🧪 Potions & Relics</div>
    `;

    const itemsSection = Object.values(GAME_DATA.items).map(it => `
      <div class="item-row">
        <div class="item-meta">
          <div class="item-name">${it.icon} ${it.name} (${it.price}g)</div>
          <div class="item-desc">${it.desc}</div>
        </div>
        <button class="gba-btn-mini gba-btn-gold" onclick="Game.buyItem('${it.id}')">Buy</button>
      </div>
    `).join("");

    this.openModal(`🛒 Brindle Shop (Gold: ${this.state.hero.gold}g)`, glyphSection + itemsSection, [
      { label: "Close", cls: "gba-btn-secondary", onClick: () => this.closeModal() }
    ]);
  },

  buyGlyph(id, price) {
    if (this.state.hero.gold < price) {
      alert("Not enough Gold!");
      return;
    }
    this.state.hero.gold -= price;
    this.state.glyphs[id] = (this.state.glyphs[id] || 0) + 1;
    this.save();
    this.renderHUD();
    this.renderBag();
    this.renderSpells();
    this.openShop();
  },

  buyItem(id) {
    const it = GAME_DATA.items[id];
    if (this.state.hero.gold < it.price) {
      alert("Not enough Gold!");
      return;
    }
    this.state.hero.gold -= it.price;
    this.state.inventory[id] = (this.state.inventory[id] || 0) + 1;
    this.save();
    this.renderHUD();
    this.renderBag();
    this.openShop();
  },

  renderBag() {
    const h = this.state.hero;
    const wandObj = (h.equipped && h.equipped.wand) && GAME_DATA.items[(h.equipped && h.equipped.wand)];
    const charmObj = (h.equipped && h.equipped.charm) && GAME_DATA.items[(h.equipped && h.equipped.charm)];
    const wand = wandObj ? wandObj.name : "None";
    const charm = charmObj ? charmObj.name : "None";
    document.getElementById("bag-equipped-bar").innerHTML =
      `<div>🪄 <strong>Wand:</strong> ${wand}</div><div>🧿 <strong>Charm:</strong> ${charm}</div>`;

    const sub = this.activeSubtabs.bag;
    const box = document.getElementById("bag-content");
    box.innerHTML = "";

    if (sub === "bag-glyphs") {
      Object.values(GAME_DATA.glyphs).forEach(g => {
        const qty = this.state.glyphs[g.id] || 0;
        if (g.id === "forbidden" && qty === 0) return;
        box.innerHTML += `
          <div class="item-row">
            <div class="item-meta"><div class="item-name">${g.icon} ${g.name} ×${qty}</div><div class="item-desc">${g.desc}</div></div>
          </div>`;
      });
      return;
    }

    const entries = Object.entries(this.state.inventory).filter(([id, qty]) => {
      const it = GAME_DATA.items[id];
      if (!it || qty <= 0) return false;
      return sub === "bag-items" ? it.type === "consumable" : (it.type === "wand" || it.type === "charm");
    });

    if (entries.length === 0) {
      box.innerHTML = `<div class="gba-panel hint-text">Nothing here yet. Visit the Brindle Town Shop!</div>`;
      return;
    }

    entries.forEach(([id, qty]) => {
      const it = GAME_DATA.items[id];
      const isEq = (h.equipped && h.equipped.wand) === id || (h.equipped && h.equipped.charm) === id;
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-meta">
          <div class="item-name">${it.icon} ${it.name} ${it.type === "consumable" ? `×${qty}` : ""}</div>
          <div class="item-desc">${it.desc}</div>
        </div>`;
      const btn = document.createElement("button");
      btn.className = "gba-btn-mini " + (isEq ? "active" : "gba-btn-gold");
      btn.textContent = it.type === "consumable" ? "Use" : (isEq ? "Equipped" : "Equip");
      btn.onclick = () => {
        if (it.type === "consumable") {
          const s = this.getHeroStats();
          if (it.healHp) h.hp = Math.min(s.maxHp, h.hp + it.healHp);
          if (it.healMp) h.mp = Math.min(s.maxMp, h.mp + it.healMp);
          this.state.inventory[id] -= 1;
        } else {
          h.equipped[it.type] = id;
        }
        this.save();
        this.renderHUD();
        this.renderBag();
      };
      row.appendChild(btn);
      box.appendChild(row);
    });
  },

  renderSpells() {
    const sub = this.activeSubtabs.spells;
    document.getElementById("spells-codex-view").classList.toggle("hidden", sub !== "spells-codex");
    document.getElementById("spells-craft-view").classList.toggle("hidden", sub !== "spells-craft");

    if (sub === "spells-codex") {
      this.renderGrimoireCodex();
    } else {
      this.renderCraftBoard();
    }
  },

  hasForbiddenSpell() {
    const spells = (this.state && this.state.hero && this.state.hero.spells) || [];
    return spells.some(id => GAME_DATA.spells && GAME_DATA.spells[id] && GAME_DATA.spells[id].forbidden);
  },

  hasForbiddenAccess() {
    return this.hasForbiddenSpell() || !!(this.state && this.state.brimTownFound);
  },

  sanitizeForbiddenLook(look) {
    if (!look || this.hasForbiddenAccess()) return;
    const forbiddenDyes = new Set(["#16111c", "#5e0f24"]);
    if (look.hatStyle === "brim" || look.hatStyle === "coven") look.hatStyle = "classic";
    if (look.veil === "shadow" || look.veil === "mask") look.veil = "none";
    if (look.eyeColor === "#ff2a55") look.eyeColor = "#4298f5";
    if (look.hairColor === "#353042") look.hairColor = "#1f2233";
    if (forbiddenDyes.has(look.hat)) look.hat = "#2f4785";
    if (forbiddenDyes.has(look.robe)) look.robe = "#253563";
    if (forbiddenDyes.has(look.trim)) look.trim = "#f2c96b";
  },

  renderGrimoireCodex() {
    const box = document.getElementById("spells-codex-view");
    if (!box) return;
    const heroSpells = (this.state && this.state.hero && Array.isArray(this.state.hero.spells))
      ? this.state.hero.spells
      : [];

    const perPage = 3;
    const totalPages = Math.max(1, Math.ceil(heroSpells.length / perPage));
    this.grimoirePage = Math.max(0, Math.min(this.grimoirePage || 0, totalPages - 1));

    const slice = heroSpells.slice(this.grimoirePage * perPage, (this.grimoirePage + 1) * perPage);
    const forbidden = this.hasForbiddenSpell();

    const entriesHtml = slice.length
      ? slice.map(id => {
          const sp = (GAME_DATA.spells && GAME_DATA.spells[id]) || { name: id, element: "arcane", mp: 0, desc: "" };
          const el = (GAME_DATA.elements && GAME_DATA.elements[sp.element]) || { icon: "✦" };
          return `
            <div class="mc-page-entry">
              <div class="mc-page-title">
                <span>${sp.forbidden ? "👁️" : el.icon} ${sp.name}</span>
                <span>${sp.mp || 0} MP</span>
              </div>
              <div class="mc-page-desc">${sp.desc || ""}</div>
            </div>`;
        }).join("")
      : `<div class="mc-page-entry"><div class="mc-page-desc">No spells inscribed yet.</div></div>`;

    box.innerHTML = `
      <div class="mc-book ${forbidden ? "mc-book-forbidden" : ""}">
        <div class="mc-book-header">
          <span>${forbidden ? "🩸 FORBIDDEN GRIMOIRE" : "📖 SPELLBOOK"}</span>
          <span>Page ${this.grimoirePage + 1} / ${totalPages}</span>
        </div>
        <div class="mc-book-pages">${entriesHtml}</div>
        <div class="mc-book-nav">
          <button class="gba-btn-mini" ${this.grimoirePage === 0 ? "disabled" : ""} onclick="Game.grimoirePage = Math.max(0, Game.grimoirePage - 1); Game.renderGrimoireCodex();">◀ Prev</button>
          <span>${heroSpells.length} Spells</span>
          <button class="gba-btn-mini" ${this.grimoirePage >= totalPages - 1 ? "disabled" : ""} onclick="Game.grimoirePage = Math.min(${totalPages - 1}, Game.grimoirePage + 1); Game.renderGrimoireCodex();">Next ▶</button>
        </div>
      </div>`;
  },

  matchesPatternOnGrid(pattern) {
    if (!Array.isArray(pattern) || pattern.length === 0) return false;
    const minR = Math.min(...pattern.map(p => p.r));
    const minC = Math.min(...pattern.map(p => p.c));
    const norm = pattern.map(p => ({ r: p.r - minR, c: p.c - minC, glyph: p.glyph }));
    const maxR = Math.max(...norm.map(p => p.r));
    const maxC = Math.max(...norm.map(p => p.c));

    if (this.craftGrid.filter(Boolean).length !== norm.length) return false;

    for (let dr = 0; dr <= 5 - maxR; dr++) {
      for (let dc = 0; dc <= 5 - maxC; dc++) {
        if (norm.every(cell => this.craftGrid[(cell.r + dr) * 6 + (cell.c + dc)] === cell.glyph)) {
          return true;
        }
      }
    }
    return false;
  },

  onForbiddenSpellLearned(spellId) {
    const hadBefore = !!this.state.brimTownFound;
    this.state.brimTownFound = true;
    this.mapBaseCache = {};
    this.unlockAchievement("find_brim_haven");
    this.save();
    this.renderWitchTab();
    if (!hadBefore) {
      const sp = (GAME_DATA.spells && GAME_DATA.spells[spellId]) || { name: spellId };
      this.openModal(
        "🎩 Brim-Hat Isles Revealed",
        `<p>Learning <strong>${sp.name}</strong> unlocked a secret sea route and forbidden Wardrobe styles. Head to <strong>Port Salis</strong> (or <strong>Moonlight Pier</strong>) and select <strong>Sail to Brim-Hat Isles</strong>.</p>`,
        [{ label: "Got it", cls: "gba-btn-gold", onClick: () => { this.closeModal(); this.renderAll(); } }]
      );
    }
  },

  openBrimHatShop() {
    const cfg = GAME_DATA.brimHatShop || {
      spells: [
        { spellId: "crimson_edict", price: 550 },
        { spellId: "abyss_sigil", price: 720 },
        { spellId: "blood_crown", price: 900 }
      ],
      forbiddenGlyphPrice: 180
    };
    const glyphRow = `
      <div class="item-row">
        <div class="item-meta">
          <div class="item-name">👁️ Forbidden Sigil — <strong>${cfg.forbiddenGlyphPrice}g</strong></div>
          <div class="item-desc">Banned rune for forbidden 6×6 patterns.</div>
        </div>
        <button class="gba-btn-mini gba-btn-gold" onclick="Game.buyGlyph('forbidden', ${cfg.forbiddenGlyphPrice})">Buy</button>
      </div>`;
    const spellRows = (cfg.spells || []).map(entry => {
      const sp = GAME_DATA.spells && GAME_DATA.spells[entry.spellId];
      if (!sp) return "";
      const owned = this.state.hero.spells.includes(entry.spellId);
      return `
        <div class="item-row">
          <div class="item-meta">
            <div class="item-name">🩸 ${sp.name} — <strong>${entry.price}g</strong> (${sp.mp} MP)</div>
            <div class="item-desc">${sp.desc}</div>
          </div>
          <button class="gba-btn-mini gba-btn-gold" ${owned ? "disabled" : ""} onclick="Game.buyBrimSpell('${entry.spellId}', ${entry.price})">${owned ? "Known" : "Buy"}</button>
        </div>`;
    }).join("");
    this.openModal(`🎩 Brim-Hat Quarter (Gold: ${this.state.hero.gold}g)`, glyphRow + spellRows, [
      { label: "Close", cls: "gba-btn-secondary", onClick: () => this.closeModal() }
    ]);
  },

  buyBrimSpell(spellId, price) {
    if (this.state.hero.gold < price) {
      alert("Not enough Gold!");
      return;
    }
    this.state.hero.gold -= price;
    if (!this.state.hero.spells.includes(spellId)) {
      this.state.hero.spells.push(spellId);
    }
    this.onForbiddenSpellLearned(spellId);
    this.renderHUD();
    this.renderSpells();
    this.openBrimHatShop();
  },

  renderCraftBoard() {
    const pal = document.getElementById("craft-glyph-palette");
    pal.innerHTML = "";
    Object.values(GAME_DATA.glyphs).forEach(g => {
      const ownedTotal = this.state.glyphs[g.id] || 0;
      if (g.id === "forbidden" && ownedTotal === 0) return;
      const qty = ownedTotal - this._countPlaced(g.id);
      const chip = document.createElement("button");
      chip.className = "glyph-chip" + (this.selectedGlyph === g.id ? " active" : "");
      if (g.id === "forbidden") chip.style.borderColor = "#ff3b6b";
      chip.textContent = `${g.icon} ${g.name.split(" ")[0]} (${Math.max(0, qty)})`;
      chip.onclick = () => { this.selectedGlyph = g.id; this.renderCraftBoard(); };
      pal.appendChild(chip);
    });

    const grid = document.getElementById("craft-grid");
    grid.innerHTML = "";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "craft-lines-svg");
    svg.setAttribute("viewBox", "0 0 600 600");
    svg.setAttribute("preserveAspectRatio", "none");

    for (let i = 0; i < this.craftOrder.length - 1; i++) {
      const a = this.craftOrder[i];
      const b = this.craftOrder[i + 1];
      const x1 = (a % 6) * 100 + 50;
      const y1 = Math.floor(a / 6) * 100 + 50;
      const x2 = (b % 6) * 100 + 50;
      const y2 = Math.floor(b / 6) * 100 + 50;

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", this.craftGrid.includes("forbidden") ? "#ff3b6b" : "#f2c96b");
      line.setAttribute("stroke-width", "8");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("opacity", "0.85");
      svg.appendChild(line);
    }
    grid.appendChild(svg);

    this.craftGrid.forEach((gid, idx) => {
      const cell = document.createElement("div");
      cell.className = "craft-cell" + (gid ? " filled" : "");
      cell.textContent = gid ? GAME_DATA.glyphs[gid].icon : "";
      cell.onclick = () => {
        if (this.craftGrid[idx]) {
          this.craftGrid[idx] = null;
          this.craftOrder = this.craftOrder.filter(i => i !== idx);
        } else if ((this.state.glyphs[this.selectedGlyph] || 0) > this._countPlaced(this.selectedGlyph)) {
          this.craftGrid[idx] = this.selectedGlyph;
          this.craftOrder.push(idx);
        }
        this.renderCraftBoard();
      };
      grid.appendChild(cell);
    });
  },

  _countPlaced(gid) {
    return this.craftGrid.filter(x => x === gid).length;
  },

  weaveSpell() {
    const counts = {};
    this.craftGrid.forEach(g => { if (g) counts[g] = (counts[g] || 0) + 1; });

    const patternMatch = Array.isArray(GAME_DATA.patternRecipes)
      ? GAME_DATA.patternRecipes.find(p => this.matchesPatternOnGrid(p.pattern))
      : null;

    const countMatch = !patternMatch
      ? GAME_DATA.recipes.find(r => Object.entries(r.req).every(([k, v]) => (counts[k] || 0) >= v))
      : null;

    const match = patternMatch || countMatch;
    const log = document.getElementById("craft-result-log");
    if (!match) {
      log.textContent = "The runes fizzle... Experiment with different glyph combinations!";
      return;
    }

    if (this.state.hero.spells.includes(match.spellId)) {
      log.textContent = `You already know ${GAME_DATA.spells[match.spellId].name}!`;
      return;
    }

    if (patternMatch) {
      const pCounts = {};
      patternMatch.pattern.forEach(cell => {
        pCounts[cell.glyph] = (pCounts[cell.glyph] || 0) + 1;
      });
      Object.entries(pCounts).forEach(([k, v]) => {
        this.state.glyphs[k] = Math.max(0, (this.state.glyphs[k] || 0) - v);
      });
    } else {
      Object.entries(match.req).forEach(([k, v]) => { this.state.glyphs[k] = Math.max(0, (this.state.glyphs[k] || 0) - v); });
    }
    this.state.hero.spells.push(match.spellId);
    this.craftGrid.fill(null);
    this.craftOrder = [];
    this.unlockAchievement("first_craft");
    this.save();
    const sp = GAME_DATA.spells[match.spellId];
    log.textContent = sp.forbidden
      ? `👁️ FORBIDDEN SPELL AWAKENED: ${sp.name}!`
      : `✦ Discovered & woven new spell: ${sp.name}!`;
    if (sp.forbidden && typeof this.onForbiddenSpellLearned === "function") {
      this.onForbiddenSpellLearned(match.spellId);
    }
    this.renderCraftBoard();
  },

  syncHeroDefMdefUI() {
    const s = this.getHeroStats();
    const h = this.state.hero;
    const host = document.getElementById("witch-stats-extra") || document.querySelector("#screen-game .hero-stats, #tab-witch .stat-list, #witch-tab-content");
    if (!host) return;
    let box = document.getElementById("wh-def-mdef-row");
    if (!box) {
      box = document.createElement("div");
      box.id = "wh-def-mdef-row";
      box.className = "stat-row";
      box.style.cssText = "display:flex;gap:10px;justify-content:space-between;font-size:0.78rem;margin-top:6px;padding:6px 8px;border-radius:6px;background:rgba(20,16,31,0.55);";
      host.appendChild(box);
    }
    const xpLine = h.level >= 100 ? "MAX" : `${h.xp}/${s.nextXp} XP`;
    const pct = Math.round((s.evoMult - 1) * 100);
    const aff = this.getClassAffinityElement() || "any";
    box.innerHTML = `
      <span>🛡️ DEF: <strong>${s.def}</strong></span>
      <span>✨ MDEF: <strong>${s.mdef}</strong></span>
      <span>👑 T${s.evoTier} (+${pct}%)</span>
      <span>🔮 ${aff.toUpperCase()}</span>
      <span>📈 <strong>Lv.${h.level}/100</strong> (${xpLine})</span>
    `;
  },

  renderWitchTab() {
    this.syncHeroDefMdefUI();
    const sub = this.activeSubtabs.witch;
    const box = document.getElementById("witch-content");
    const h = this.state.hero;
    const s = this.getHeroStats();
    const cls = GAME_DATA.classes[h.classId];
    const tier = this.getEvoTier();

    if (sub === "witch-profile") {
      box.innerHTML = `
        <div class="gba-panel create-preview-row">
          <div class="hero-stage-box"><div id="profile-sprite" class="sprite-preview-lg"></div><div class="ground-shadow"></div></div>
          <div>
            <div class="panel-heading" style="margin-bottom:4px;">${h.name}</div>
            <div style="font-size:0.78rem;color:#f2c96b;">${cls.icon} ${cls.evolutions[tier - 1].title} (Tier ${tier})</div>
            <div style="font-size:0.7rem;color:#8fd1ff;margin-top:2px;">${cls.scalingLabel}</div>
            <div style="font-size:0.74rem;color:#a6b4d0;margin-top:6px;">
              Level ${h.level} • XP ${h.xp}/${s.nextXp}<br/>
              ATK ${s.atk} • MAG ${s.mag} • DEF ${s.def} • SPD ${s.spd}
            </div>
          </div>
        </div>`;
      AssetLoader.renderHero(document.getElementById("profile-sprite"), h, 72, true, this.hasForbiddenSpell());
    } else if (sub === "witch-evo") {
      box.innerHTML = cls.evolutions.map(ev => `
        <div class="gba-panel" style="opacity:${tier >= ev.tier ? 1 : 0.55}">
          <div class="panel-heading">Tier ${ev.tier}: ${ev.title} ${tier >= ev.tier ? "✓" : `(Lv.${ev.level})`}</div>
          <div class="item-desc">${ev.bonus}</div>
        </div>
      `).join("");
    } else if (sub === "witch-wardrobe") {
      box.innerHTML = `
        <div class="gba-panel">
          <div class="panel-heading-row">
            <span class="panel-heading">👗 Witch Wardrobe</span>
            <button id="btn-wardrobe-random" class="gba-btn-mini gba-btn-gold">🎲 Random</button>
          </div>
          <div class="create-preview-row" style="margin-bottom:10px;">
            <div class="hero-stage-box"><div id="wardrobe-sprite" class="sprite-preview-lg"></div><div class="ground-shadow"></div></div>
            <div class="hint-text">Changes save automatically and appear on the map and in battle.</div>
          </div>
          <div id="wardrobe-controls" class="customizer-controls"></div>
        </div>`;
      AssetLoader.renderHero(document.getElementById("wardrobe-sprite"), h, 72, true, this.hasForbiddenSpell());
      this.renderCustomizer(document.getElementById("wardrobe-controls"), h.look, () => {
        this.save();
        this.renderWitchTab();
        this.renderMap(false);
      });
      document.getElementById("btn-wardrobe-random").onclick = () => {
        this.randomizeLook(h.look);
        this.save();
        this.renderWitchTab();
        this.renderMap(false);
      };
    } else if (sub === "witch-bestiary") {
      box.innerHTML = Object.values(GAME_DATA.enemies).map(e => {
        const kills = this.state.bestiary[e.id] || 0;
        const weak = GAME_DATA.elements[e.weak];
        return `
          <div class="item-row">
            <div class="item-meta">
              <div class="item-name">${e.icon} ${e.name} <small style="color:#f2c96b">(${kills} slain)</small></div>
              <div class="item-desc">${e.desc} • Weak: ${weak.icon} ${weak.name}</div>
            </div>
          </div>`;
      }).join("");
    } else if (sub === "witch-achievements") {
      box.innerHTML = GAME_DATA.achievements.map(a => {
        const got = this.state.achievements.includes(a.id);
        return `
          <div class="item-row" style="opacity:${got ? 1 : 0.5}">
            <div class="item-meta">
              <div class="item-name">${got ? "🏆" : "🔒"} ${a.name}</div>
              <div class="item-desc">${a.desc}</div>
            </div>
          </div>`;
      }).join("");
    } else if (sub === "witch-settings") {
      const st = AssetLoader.getStatus();
      box.innerHTML = `
        <div class="gba-panel">
          <div class="panel-heading">📦 Asset Pack Status</div>
          <p class="item-desc">Backdrops Loaded: <strong>${st.bgLoaded}/${st.bgTotal}</strong></p>
          <p class="item-desc">Sprites Loaded: <strong>${st.spritesLoaded}/${st.spritesTotal}</strong></p>
        </div>

        <div class="gba-panel">
          <div class="panel-heading">🎞️ Local PNG Sprite-Strip Tester</div>
          <p class="hint-text">Pick any downloaded CC0 horizontal sprite-strip PNG to preview and apply it live in battle.</p>
          <input id="strip-file-input" type="file" accept="image/png" style="margin-bottom:8px;font-size:0.75rem;" />
          <div style="display:flex;gap:8px;margin-bottom:8px;">
            <label class="field-label">Frames <input id="strip-frames" class="gba-input" type="number" min="1" max="16" value="4" style="width:64px"/></label>
            <label class="field-label">FPS <input id="strip-fps" class="gba-input" type="number" min="1" max="16" value="6" style="width:64px"/></label>
          </div>
          <div id="strip-preview" class="hero-stage-box" style="margin-bottom:8px;"></div>
          <div style="display:flex;gap:6px;">
            <button id="btn-apply-hero-strip" class="gba-btn-mini gba-btn-gold">Apply to Hero</button>
            <button id="btn-apply-enemy-strip" class="gba-btn-mini">Apply to Enemy</button>
            <button id="btn-clear-strips" class="gba-btn-mini">Reset</button>
          </div>
        </div>

        <div class="gba-panel">
          <div class="panel-heading">💾 Save Management</div>
          <button id="btn-reset-save" class="gba-btn gba-btn-danger btn-block">Delete Local Save & Return to Title</button>
        </div>`;

      let tempStrip = null;
      document.getElementById("strip-file-input").onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        const frames = parseInt(document.getElementById("strip-frames").value, 10) || 4;
        const fps = parseInt(document.getElementById("strip-fps").value, 10) || 6;
        tempStrip = { src: url, frames, fps };
        AssetLoader.renderSpriteStrip(document.getElementById("strip-preview"), tempStrip, 72);
      };
      document.getElementById("btn-apply-hero-strip").onclick = () => {
        if (tempStrip) {
          AssetLoader.customOverrides.hero = tempStrip;
          AssetLoader.useHeroSprites = true;
          alert("Applied to Hero!");
        }
      };
      document.getElementById("btn-apply-enemy-strip").onclick = () => {
        if (tempStrip) { AssetLoader.customOverrides.enemy = tempStrip; alert("Applied to Enemy!"); }
      };
      document.getElementById("btn-clear-strips").onclick = () => {
        AssetLoader.customOverrides = { hero: null, enemy: null };
        AssetLoader.useHeroSprites = false;
        alert("Cleared custom strips.");
      };
      document.getElementById("btn-reset-save").onclick = () => {
        if (confirm("Delete your local save?")) {
          localStorage.removeItem(SAVE_KEY);
          location.reload();
        }
      };
    }
  },

  openModal(title, html, buttons = []) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = html;
    const footer = document.getElementById("modal-footer");
    footer.innerHTML = "";
    buttons.forEach(b => {
      const btn = document.createElement("button");
      btn.className = `gba-btn ${b.cls || ""}`;
      btn.textContent = b.label;
      btn.onclick = b.onClick;
      footer.appendChild(btn);
    });
    document.getElementById("modal-overlay").classList.remove("hidden");
  },

  closeModal() {
    document.getElementById("modal-overlay").classList.add("hidden");
  },

  bindEvents() {
    document.getElementById("btn-new-game").onclick = () => this.openCharacterCreation();
    document.getElementById("btn-continue").onclick = () => {
      if (this.load()) { this.showScreen("screen-game"); this.renderAll(); }
    };
    document.getElementById("btn-back-title").onclick = () => this.showScreen("screen-title");
    document.getElementById("btn-create-random").onclick = () => {
      this.randomizeLook(this.draftHero.look);
      this.renderCreation();
    };
    document.getElementById("btn-start-adventure").onclick = () => this.startNewGame();
    document.getElementById("modal-close").onclick = () => this.closeModal();

    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(btn.dataset.tab).classList.add("active");
        if (btn.dataset.tab !== "tab-map") this.stopMapWaterLoop();
        this.renderAll();
      };
    });

    document.querySelectorAll(".subtab-bar").forEach(bar => {
      const group = bar.dataset.group;
      bar.querySelectorAll(".subtab-btn").forEach(btn => {
        btn.onclick = () => {
          bar.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          this.activeSubtabs[group] = btn.dataset.subtab;
          if (group === "bag") this.renderBag();
          if (group === "spells") this.renderSpells();
          if (group === "witch") this.renderWitchTab();
        };
      });
    });

    document.getElementById("btn-cont-ochreia").onclick = () => {
      if (this.state.continent !== "ochreia") {
        this.openModal("⛵ Sea Voyage Required", "<p>You must travel to a port and board the ferry to sail back to Ochreia.</p>", [
          { label: "Got it", cls: "gba-btn-gold", onClick: () => this.closeModal() }
        ]);
      }
    };
    document.getElementById("btn-cont-nocturne").onclick = () => {
      if (this.state.continent !== "nocturne") {
        this.openModal("⛵ Sea Voyage Required", "<p>Nocturne Isles lies across the sea! Travel to <strong>Port Salis</strong> on the eastern coast and board the Moonlight Ferry to sail there.</p>", [
          { label: "Got it", cls: "gba-btn-gold", onClick: () => this.closeModal() }
        ]);
      }
    };
    const brimBtn = document.getElementById("btn-cont-brim");
    if (brimBtn) {
      brimBtn.onclick = () => {
        if (!this.state.brimTownFound) return;
        if (this.state.continent !== "brim_isles") {
          this.openModal("🎩 Sea Voyage Required", "<p>Sail to <strong>Brim-Hat Isles</strong> from <strong>Port Salis</strong> or <strong>Moonlight Pier</strong>.</p>", [
            { label: "Got it", cls: "gba-btn-gold", onClick: () => this.closeModal() }
          ]);
        }
      };
    }
    const duneBtn = document.getElementById("btn-cont-dune");
    if (duneBtn) {
      duneBtn.onclick = () => {
        if (this.state.continent !== "dune_isles") {
          this.openModal("🏜️ Sea Voyage Required", "<p>Dune-Hat Isles lies across the southern sea! Travel to a <strong>Port</strong> node and board a ship to sail there.</p>", [
            { label: "Got it", cls: "gba-btn-gold", onClick: () => this.closeModal() }
          ]);
        }
      };
    }

    document.getElementById("btn-zoom-in").onclick = () => {
      this.mapPan.zoom = Math.min(1.6, this.mapPan.zoom + 0.2);
      this.applyMapTransform();
    };
    document.getElementById("btn-zoom-out").onclick = () => {
      this.mapPan.zoom = Math.max(0.6, this.mapPan.zoom - 0.2);
      this.applyMapTransform();
    };
    document.getElementById("btn-zoom-reset").onclick = () => {
      this.mapPan.x = -120; this.mapPan.y = -60; this.mapPan.zoom = 1;
      this.applyMapTransform();
    };

    const vp = document.getElementById("map-viewport");
    vp.addEventListener("pointerdown", e => {
      this.mapPan.dragging = true;
      this.mapPan.sx = e.clientX - this.mapPan.x;
      this.mapPan.sy = e.clientY - this.mapPan.y;
    });
    window.addEventListener("pointermove", e => {
      if (!this.mapPan.dragging) return;
      this.mapPan.x = e.clientX - this.mapPan.sx;
      this.mapPan.y = e.clientY - this.mapPan.sy;
      this.applyMapTransform();
    });
    window.addEventListener("pointerup", () => { this.mapPan.dragging = false; });

    document.getElementById("btn-craft-clear").onclick = () => {
      this.craftGrid.fill(null);
      this.craftOrder = [];
      this.renderCraftBoard();
    };
    document.getElementById("btn-craft-weave").onclick = () => this.weaveSpell();

    document.getElementById("cmd-strike").onclick = () => Combat.playerStrike();
    document.getElementById("cmd-spells").onclick = () => Combat.openSpellsDrawer();
    document.getElementById("cmd-bag").onclick = () => Combat.openBagDrawer();
    document.getElementById("cmd-guard").onclick = () => Combat.playerGuard();
  }
};

window.addEventListener("DOMContentLoaded", () => Game.init());
