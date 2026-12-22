/* =========================================================
   WITCH HAT RPG — LATE-GBA PIXEL ART ENGINE & ASSET LOADER
   (Idle/Attack/Hurt Strips, Pixel Loot Icons & Spell FX)
   ========================================================= */

const ASSET_MANIFEST = {
  bg: {
    bg_briar_forest:   "assets/bg/bg_briar_forest.png",
    bg_port_salis:     "assets/bg/bg_port_salis.png",
    bg_nocturne_isles: "assets/bg/bg_nocturne_isles.png",
    bg_guildhall:      "assets/bg/bg_guildhall.png",
    bg_brim_haven:     "assets/bg/bg_brim_haven.png"
  },
  icons: {
    hp_potion: "assets/icons/hp_potion.png",
    mp_potion: "assets/icons/mp_potion.png",
    wand:      "assets/icons/wand.png",
    charm:     "assets/icons/charm.png"
  },
  fx: {
    fire:      "assets/fx/fx_fire.png",
    ice:       "assets/fx/fx_ice.png",
    water:     "assets/fx/fx_water.png",
    nature:    "assets/fx/fx_nature.png",
    shadow:    "assets/fx/fx_shadow.png",
    arcane:    "assets/fx/fx_arcane.png",
    forbidden: "assets/fx/fx_forbidden.png",
    heal:      "assets/fx/fx_heal.png",
    guard:     "assets/fx/fx_guard.png",
    slash:     "assets/fx/fx_slash.png"
  },
  sprites: {
    bandit_scout_idle:      { src: "assets/sprites/bandit_scout_idle.png",   frames: "auto", fps: 6 },
    bandit_scout_attack:    { src: "assets/sprites/bandit_scout_attack.png", frames: "auto", fps: 12 },
    bandit_scout_hurt:      { src: "assets/sprites/bandit_scout_hurt.png",   frames: "auto", fps: 10 },

    bandit_captain_idle:    { src: "assets/sprites/bandit_captain_idle.png", frames: "auto", fps: 6 },
    moss_slime_idle:        { src: "assets/sprites/moss_slime_idle.png",     frames: "auto", fps: 6 },

    forest_beast_idle:      { src: "assets/sprites/forest_beast_idle.png",   frames: "auto", fps: 6 },
    forest_beast_attack:    { src: "assets/sprites/forest_beast_attack.png", frames: "auto", fps: 12 },
    forest_beast_hurt:      { src: "assets/sprites/forest_beast_hurt.png",   frames: "auto", fps: 10 },

    harbor_crab_idle:       { src: "assets/sprites/harbor_crab_idle.png",    frames: "auto", fps: 6 },
    shadow_witch_idle:      { src: "assets/sprites/shadow_witch_idle.png",   frames: "auto", fps: 6 },

    abyssal_archon_idle:    { src: "assets/sprites/abyssal_archon_idle.png",   frames: "auto", fps: 6 },
    abyssal_archon_attack:  { src: "assets/sprites/abyssal_archon_attack.png", frames: "auto", fps: 12 },
    abyssal_archon_hurt:    { src: "assets/sprites/abyssal_archon_hurt.png",   frames: "auto", fps: 10 },

    frost_wraith_idle:      { src: "assets/sprites/frost_wraith_idle.png",     frames: "auto", fps: 6 },

    nocturne_knight_idle:   { src: "assets/sprites/nocturne_knight_idle.png",   frames: "auto", fps: 6 },
    nocturne_knight_attack: { src: "assets/sprites/nocturne_knight_attack.png", frames: "auto", fps: 12 },
    nocturne_knight_hurt:   { src: "assets/sprites/nocturne_knight_hurt.png",   frames: "auto", fps: 10 },

    eclipse_leviathan_idle: { src: "assets/sprites/eclipse_leviathan_idle.png", frames: "auto", fps: 6 }
  }
};

const EVO_TIERS = {
  1: { label: "Tier I",   trimBoost: 0,   glow: "none",                                                       crown: false },
  2: { label: "Tier II",  trimBoost: 24,  glow: "drop-shadow(0 0 4px rgba(125, 211, 252, 0.65))",            crown: false },
  3: { label: "Tier III", trimBoost: 48,  glow: "drop-shadow(0 0 7px rgba(245, 158, 11, 0.85))",              crown: true  }
};

function shadeHex(hex, amt) {
  let c = (hex || "#888888").replace("#", "");
  if (c.length === 3) c = c.split("").map(x => x + x).join("");
  const num = parseInt(c, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (num & 255) + amt));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const AssetLoader = {
  loadedBg: {},
  proceduralBg: {},
  loadedIcons: {},
  loadedFx: {},
  loadedSprites: {},
  customOverrides: { hero: null, enemy: null },
  useHeroSprites: false,
  _animTimers: {},

  async init() {
    const bgPromises = Object.entries(ASSET_MANIFEST.bg).map(([key, src]) =>
      this._probeImage(src).then(img => { if (img) this.loadedBg[key] = src; })
    );
    const iconPromises = Object.entries(ASSET_MANIFEST.icons).map(([key, src]) =>
      this._probeImage(src).then(img => { if (img) this.loadedIcons[key] = src; })
    );
    const fxPromises = Object.entries(ASSET_MANIFEST.fx).map(([key, src]) =>
      this._probeImage(src).then(img => {
        if (img) {
          const frames = Math.max(1, Math.round(img.naturalWidth / img.naturalHeight));
          this.loadedFx[key] = { src, frames, fps: 16 };
        }
      })
    );
    const spPromises = Object.entries(ASSET_MANIFEST.sprites).map(([key, cfg]) =>
      this._probeImage(cfg.src).then(img => {
        if (img) {
          const vertical = cfg.vertical !== undefined
            ? cfg.vertical
            : img.naturalHeight >= img.naturalWidth * 1.5;

          let frames = cfg.frames;
          if (frames === "auto") {
            if (vertical) {
              frames = Math.max(1, Math.round(img.naturalHeight / img.naturalWidth));
            } else if (img.naturalWidth >= img.naturalHeight * 1.5) {
              frames = Math.max(1, Math.round(img.naturalWidth / img.naturalHeight));
            } else {
              frames = 1;
            }
          }

          this.loadedSprites[key] = {
            src: cfg.src,
            frames,
            vertical,
            fps: cfg.fps || 6,
            w: img.naturalWidth,
            h: img.naturalHeight
          };
        }
      })
    );
    await Promise.all([...bgPromises, ...iconPromises, ...fxPromises, ...spPromises]);
  },

  _probeImage(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  },

  getStatus() {
    return {
      bgLoaded: Object.keys(this.loadedBg).length,
      bgTotal: Object.keys(ASSET_MANIFEST.bg).length,
      spritesLoaded: Object.keys(this.loadedSprites).length,
      spritesTotal: Object.keys(ASSET_MANIFEST.sprites).length
    };
  },

  iconHtml(item) {
    if (!item) return "";
    const src = this.loadedIcons[item.id] || this.loadedIcons[item.type];
    if (src) {
      return `<img src="${src}" class="loot-icon-img" alt="" />`;
    }
    return item.icon || "";
  },

  playFx(layer, fxKey, target = "enemy", size = 128) {
    const fx = this.loadedFx[fxKey];
    if (!layer || !fx) return false;

    const el = document.createElement("div");
    el.className = "pixel-fx-burst";
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.left = target === "enemy" ? "72%" : "28%";
    el.style.top = "54%";
    el.style.backgroundImage = `url('${fx.src}')`;
    el.style.backgroundSize = `${size * fx.frames}px ${size}px`;

    const durMs = Math.max(320, Math.round((fx.frames / fx.fps) * 1000));
    const animName = `fx_${Math.random().toString(36).slice(2, 8)}`;
    const style = document.createElement("style");
    style.textContent = `@keyframes ${animName} { from { background-position: 0 0; } to { background-position: -${size * fx.frames}px 0; } }`;
    el.appendChild(style);
    el.style.animation = `${animName} ${durMs}ms steps(${fx.frames}) 1 forwards`;

    layer.appendChild(el);
    setTimeout(() => el.remove(), durMs + 40);
    return true;
  },

  playEnemyAnim(container, enemy, animType, size = 92, durationMs = 460) {
    if (!container || !enemy) return;
    const key = `${enemy.id}_${animType}`;
    if (!this.loadedSprites[key]) return;

    clearTimeout(this._animTimers.enemy);
    this.renderSpriteStrip(container, this.loadedSprites[key], size);
    const currentEnemy = enemy;
    this._animTimers.enemy = setTimeout(() => {
      if (document.body.contains(container) && currentEnemy && currentEnemy.hp > 0) {
        this.renderEnemy(container, currentEnemy, size);
      }
    }, durationMs);
  },

  applyBackdrop(el, bgKey) {
    const resolvedKey = (bgKey === "bg_brim_haven" && !this.loadedBg[bgKey])
      ? "bg_nocturne_isles"
      : bgKey;
    if (this.loadedBg[resolvedKey]) {
      el.style.backgroundImage = `url('${this.loadedBg[resolvedKey]}')`;
      return;
    }
    if (!this.proceduralBg[bgKey]) {
      this.proceduralBg[bgKey] = this._generateGbaBackdrop(bgKey);
    }
    el.style.backgroundImage = `url('${this.proceduralBg[bgKey]}')`;
  },

  _generateGbaBackdrop(bgKey) {
    const c = document.createElement("canvas");
    c.width = 240;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const px = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };

    if (bgKey === "bg_port_salis") {
      px(0, 0, 240, 62, "#5cb8f5");
      px(0, 32, 240, 30, "#85d2ff");
      [[22,14,34,10],[110,10,44,12],[188,20,30,9]].forEach(([x,y,w,h]) => {
        px(x, y, w, h, "#ffffff");
        px(x+4, y-4, w-8, 5, "#ffffff");
        px(x+2, y+h-2, w-4, 2, "#c8e8ff");
      });
      px(0, 60, 240, 42, "#2476b8");
      px(0, 60, 240, 6, "#3b96d9");
      for (let i = 0; i < 36; i++) {
        px((i * 29) % 230, 66 + ((i * 11) % 30), 8 + (i % 6), 2, i % 2 ? "#7cd4ff" : "#d9f6ff");
      }
      px(0, 98, 240, 6, "#6b7382");
      px(0, 104, 240, 56, "#d9c296");
      for (let y = 106; y < 160; y += 10) {
        for (let x = (y % 20 === 0 ? 0 : 12); x < 240; x += 24) {
          px(x, y, 22, 8, "#e8d6b0");
          px(x, y + 8, 22, 2, "#b59b6d");
        }
      }
      [26, 204].forEach(x => {
        px(x, 86, 10, 22, "#734624");
        px(x + 2, 86, 4, 20, "#9c6236");
        px(x, 84, 10, 3, "#c48854");
      });
    } else if (bgKey === "bg_nocturne_isles") {
      px(0, 0, 240, 72, "#13112b");
      px(0, 44, 240, 28, "#221a47");
      px(186, 14, 18, 18, "#fff2b3");
      px(191, 12, 15, 15, "#13112b");
      for (let i = 0; i < 28; i++) {
        px((i * 37 + 11) % 236, (i * 19 + 5) % 52, 2, 2, i % 3 ? "#c7c4ff" : "#ffe680");
      }
      px(0, 64, 240, 26, "#1f193b");
      [20, 62, 158, 204].forEach(x => {
        px(x, 38, 16, 54, "#3b355c");
        px(x + 2, 38, 5, 54, "#544c80");
        px(x - 2, 36, 20, 4, "#6c639c");
        px(x + 6, 54, 4, 10, "#b86bff");
        px(x + 7, 56, 2, 6, "#f2d6ff");
      });
      px(0, 90, 240, 70, "#24203d");
      for (let y = 94; y < 160; y += 12) {
        for (let x = (y % 24 === 0 ? 4 : 18); x < 240; x += 28) {
          px(x, y, 24, 9, "#322c52");
          px(x + 2, y + 1, 20, 2, "#453d6e");
        }
      }
      for (let i = 0; i < 18; i++) {
        px((i * 41) % 232, 96 + ((i * 17) % 58), 3, 2, "#6cf0c8");
      }
    } else if (bgKey === "bg_guildhall") {
      px(0, 0, 240, 94, "#3d2720");
      for (let x = 0; x < 240; x += 32) px(x, 0, 6, 94, "#291813");
      [48, 120, 192].forEach(x => {
        px(x - 8, 28, 16, 16, "rgba(255, 196, 87, 0.25)");
        px(x - 3, 32, 6, 8, "#ffd466");
        px(x - 1, 34, 2, 4, "#ffffff");
      });
      px(0, 94, 240, 66, "#694128");
      for (let y = 96; y < 160; y += 8) px(0, y, 240, 1, "#4a2c1a");
      px(24, 108, 192, 36, "#8c262e");
      px(24, 110, 192, 2, "#e8be5a");
      px(24, 140, 192, 2, "#e8be5a");
    } else {
      px(0, 0, 240, 48, "#6ac9ff");
      px(0, 28, 240, 22, "#a3e4ff");
      px(0, 38, 240, 56, "#1f5932");
      for (let x = -8; x < 248; x += 22) {
        px(x, 26 + ((x * 7) % 12), 26, 26, "#2c783f");
        px(x + 4, 22 + ((x * 7) % 12), 18, 16, "#46a34c");
        px(x + 7, 24 + ((x * 7) % 12), 10, 6, "#75cc5c");
      }
      [8, 34, 194, 218].forEach(x => {
        px(x, 54, 14, 48, "#5e3b24");
        px(x + 2, 54, 5, 48, "#7d5133");
      });
      px(0, 86, 240, 74, "#4aa848");
      px(0, 86, 240, 6, "#2d7536");
      px(28, 102, 184, 48, "#d9c296");
      px(36, 98, 168, 54, "#e8d6b0");
      px(44, 104, 152, 40, "#efe1c2");
      for (let i = 0; i < 34; i++) {
        const gx = (i * 31 + 7) % 232;
        const gy = 92 + ((i * 19) % 64);
        if (gx < 34 || gx > 202 || gy < 100 || gy > 148) {
          px(gx, gy, 4, 3, i % 3 === 0 ? "#75cc5c" : "#35873e");
          if (i % 5 === 0) px(gx + 1, gy - 1, 2, 2, i % 2 ? "#ffe866" : "#ff85a2");
        } else {
          px(gx, gy, 5, 2, "#ccb384");
        }
      }
      [[0,0,54,28],[186,0,54,28]].forEach(([x,y,w,h]) => {
        px(x, y, w, h, "#1b4d2b");
        px(x + 4, y, w - 8, h - 6, "#2e7d3f");
        px(x + 8, y, w - 16, h - 12, "#54b352");
      });
    }
    return c.toDataURL();
  },

  renderSpriteStrip(container, stripCfg, size = 84) {
    container.innerHTML = "";
    const box = document.createElement("div");
    box.style.backgroundImage = `url('${stripCfg.src}')`;
    box.style.backgroundRepeat = "no-repeat";
    box.style.imageRendering = "pixelated";
    box.style.margin = "0 auto";

    const frames = stripCfg.frames || 1;
    const fps = stripCfg.fps || 6;

    if (stripCfg.vertical) {
      const fw = stripCfg.w || 32;
      const fh = (stripCfg.h || 288) / frames;
      const boxH = size;
      const boxW = Math.round(size * (fw / fh));

      box.style.width = `${boxW}px`;
      box.style.height = `${boxH}px`;
      box.style.backgroundSize = `${boxW}px ${boxH * frames}px`;

      if (frames > 1) {
        const animName = `vstrip_${Math.random().toString(36).slice(2, 8)}`;
        const style = document.createElement("style");
        style.textContent = `@keyframes ${animName} { from { background-position: 0 0; } to { background-position: 0 -${boxH * frames}px; } }`;
        box.appendChild(style);
        box.style.animation = `${animName} ${(frames / fps).toFixed(2)}s steps(${frames}) infinite`;
      }
    } else {
      box.style.width = `${size}px`;
      box.style.height = `${size}px`;
      box.style.backgroundSize = `${size * frames}px ${size}px`;

      if (frames > 1) {
        const animName = `hstrip_${Math.random().toString(36).slice(2, 8)}`;
        const style = document.createElement("style");
        style.textContent = `@keyframes ${animName} { from { background-position: 0 0; } to { background-position: -${size * frames}px 0; } }`;
        box.appendChild(style);
        box.style.animation = `${animName} ${(frames / fps).toFixed(2)}s steps(${frames}) infinite`;
      }
    }

    container.appendChild(box);
  },

  renderHero(container, hero, size = 84, forceProcedural = false, forbiddenAura = false) {
    if (!container) return;
    const h = hero || {};
    const level = h.level || 1;
    const tier = level >= 35 ? 5 : level >= 20 ? 4 : level >= 10 ? 3 : level >= 5 ? 2 : 1;
    const tierCfg = EVO_TIERS[tier] || EVO_TIERS[1];

    if (!forceProcedural && this.useHeroSprites && this.customOverrides.hero) {
      this.renderSpriteStrip(container, this.customOverrides.hero, size);
      return;
    }

    const look = h.look || {
      skin: "#f0be96", hairStyle: "long", hairColor: "#5e3624",
      eyeColor: "#4298f5", hat: "#2f4785", robe: "#253563", trim: "#f2c96b",
      hatStyle: "classic", veil: "none"
    };

    const hatHi = shadeHex(look.hat, 34), hatSh = shadeHex(look.hat, -38);
    const robeHi = shadeHex(look.robe, 28), robeSh = shadeHex(look.robe, -38);
    const hairHi = shadeHex(look.hairColor, 26), hairSh = shadeHex(look.hairColor, -34);
    const skinSh = shadeHex(look.skin, -24);
    const trimBase = shadeHex(look.trim, tierCfg.trimBoost);
    const trimHi = shadeHex(trimBase, 35), trimSh = shadeHex(trimBase, -35);

    const hairBack = {
      long: `<rect x="8" y="13" width="15" height="12" fill="${hairSh}"/><rect x="9" y="13" width="13" height="10" fill="${look.hairColor}"/>`,
      bob: `<rect x="9" y="13" width="13" height="7" fill="${hairSh}"/><rect x="10" y="13" width="11" height="6" fill="${look.hairColor}"/>`,
      twintails: `<rect x="6" y="14" width="4" height="11" fill="${hairSh}"/><rect x="7" y="14" width="2" height="9" fill="${look.hairColor}"/><rect x="21" y="14" width="4" height="11" fill="${hairSh}"/><rect x="22" y="14" width="2" height="9" fill="${look.hairColor}"/>`,
      braids: `<rect x="7" y="14" width="3" height="12" fill="${hairSh}"/><rect x="8" y="15" width="1" height="10" fill="${hairHi}"/><rect x="21" y="14" width="3" height="12" fill="${hairSh}"/><rect x="22" y="15" width="1" height="10" fill="${hairHi}"/>`
    }[look.hairStyle] || "";

    const hatStyle = look.hatStyle || "classic";
    const veil = look.veil || "none";

    const hatSvg = hatStyle === "brim"
      ? `
        <rect x="2" y="10" width="28" height="3" fill="${hatSh}"/>
        <rect x="3" y="9" width="26" height="2" fill="${look.hat}"/>
        <rect x="6" y="9" width="16" height="1" fill="${hatHi}"/>
        <rect x="8" y="6" width="16" height="3" fill="${look.hat}"/>
        <rect x="9" y="6" width="9" height="2" fill="${hatHi}"/>
        <rect x="19" y="6" width="5" height="3" fill="${hatSh}"/>
        <rect x="11" y="3" width="9" height="3" fill="${look.hat}"/>
        <rect x="12" y="3" width="5" height="2" fill="${hatHi}"/>
        <rect x="14" y="1" width="5" height="2" fill="${look.hat}"/>
      `
      : hatStyle === "coven"
        ? `
          <rect x="1" y="11" width="30" height="2" fill="${hatSh}"/>
          <rect x="3" y="9" width="26" height="2" fill="${look.hat}"/>
          <rect x="6" y="9" width="16" height="1" fill="${hatHi}"/>
          <rect x="8" y="6" width="15" height="3" fill="${look.hat}"/>
          <rect x="9" y="6" width="8" height="2" fill="${hatHi}"/>
          <rect x="10" y="3" width="8" height="3" fill="${look.hat}"/>
          <rect x="7" y="1" width="6" height="3" fill="${look.hat}"/>
          <rect x="5" y="2" width="3" height="2" fill="${hatSh}"/>
        `
        : `
          <rect x="5" y="10" width="21" height="2" fill="${hatSh}"/>
          <rect x="6" y="9" width="19" height="2" fill="${look.hat}"/>
          <rect x="8" y="9" width="12" height="1" fill="${hatHi}"/>
          <rect x="9" y="6" width="13" height="3" fill="${look.hat}"/>
          <rect x="10" y="6" width="7" height="2" fill="${hatHi}"/>
          <rect x="18" y="6" width="4" height="3" fill="${hatSh}"/>
          <rect x="12" y="3" width="7" height="3" fill="${look.hat}"/>
          <rect x="13" y="3" width="4" height="2" fill="${hatHi}"/>
          <rect x="15" y="1" width="4" height="2" fill="${look.hat}"/>
          <rect x="18" y="2" width="2" height="2" fill="${hatSh}"/>
        `;

    const veilSvg = veil === "shadow"
      ? `
        <rect x="10" y="12" width="11" height="4" fill="#120c18" opacity="0.88"/>
        <rect x="12" y="14" width="2" height="2" fill="${look.eyeColor}"/>
        <rect x="17" y="14" width="2" height="2" fill="${look.eyeColor}"/>
      `
      : veil === "mask"
        ? `
          <rect x="10" y="12" width="11" height="7" fill="#140e1a"/>
          <rect x="10" y="18" width="11" height="1" fill="${trimSh}"/>
          <rect x="12" y="14" width="2" height="2" fill="${look.eyeColor}"/>
          <rect x="17" y="14" width="2" height="2" fill="${look.eyeColor}"/>
          <rect x="12" y="14" width="1" height="1" fill="#ffffff"/>
          <rect x="17" y="14" width="1" height="1" fill="#ffffff"/>
        `
        : "";

    const tierCrown = tierCfg.crown
      ? `<rect x="13" y="0" width="6" height="2" fill="#ffd466"/><rect x="15" y="0" width="2" height="1" fill="#ffffff"/>`
      : tier === 2
        ? `<rect x="15" y="0" width="2" height="1" fill="#7dd3fc"/>`
        : "";

    const forbiddenGlow = forbiddenAura
      ? "drop-shadow(0 0 7px rgba(255, 42, 75, 0.9))"
      : "";
    const clsId = h.classId || "scholar";
    const t5CrownMap = {
      scholar: `<rect x="12" y="1" width="8" height="1" fill="#fde68a"/><rect x="14" y="0" width="4" height="1" fill="#fef9c3"/><rect x="15" y="0" width="2" height="2" fill="#7dd3fc"/>`,
      frost:   `<rect x="11" y="1" width="2" height="2" fill="#bae6fd"/><rect x="15" y="0" width="2" height="3" fill="#e0f2fe"/><rect x="19" y="1" width="2" height="2" fill="#bae6fd"/>`,
      druid:   `<rect x="10" y="1" width="2" height="2" fill="#86efac"/><rect x="12" y="0" width="2" height="1" fill="#4ade80"/><rect x="18" y="0" width="2" height="1" fill="#4ade80"/><rect x="20" y="1" width="2" height="2" fill="#86efac"/><rect x="15" y="1" width="2" height="1" fill="#fde047"/>`,
      hexer:   `<rect x="11" y="0" width="2" height="3" fill="#c084fc"/><rect x="19" y="0" width="2" height="3" fill="#c084fc"/><rect x="13" y="1" width="6" height="1" fill="#f472b6"/><rect x="15" y="0" width="2" height="1" fill="#fdf2f8"/>`,
      pyro:    `<rect x="11" y="1" width="2" height="2" fill="#fb923c"/><rect x="13" y="0" width="2" height="2" fill="#fde047"/><rect x="16" y="0" width="2" height="2" fill="#f97316"/><rect x="19" y="1" width="2" height="2" fill="#ef4444"/>`
    };
    const t5StaffMap = {
      scholar: `<rect x="24" y="3" width="4" height="1" fill="#fde68a"/><rect x="25" y="2" width="2" height="4" fill="#7dd3fc"/><rect x="25" y="4" width="2" height="1" fill="#ffffff"/>`,
      frost:   `<rect x="25" y="2" width="2" height="4" fill="#e0f2fe"/><rect x="23" y="4" width="2" height="2" fill="#7dd3fc"/><rect x="27" y="4" width="2" height="2" fill="#7dd3fc"/>`,
      druid:   `<rect x="24" y="3" width="4" height="3" fill="#4ade80"/><rect x="25" y="2" width="2" height="1" fill="#fde047"/><rect x="23" y="4" width="1" height="2" fill="#86efac"/><rect x="28" y="4" width="1" height="2" fill="#86efac"/>`,
      hexer:   `<rect x="24" y="3" width="4" height="4" fill="#a855f7"/><rect x="25" y="4" width="2" height="2" fill="#0f0720"/><rect x="25" y="4" width="1" height="1" fill="#f472b6"/>`,
      pyro:    `<rect x="24" y="3" width="4" height="4" fill="#f97316"/><rect x="25" y="2" width="2" height="2" fill="#fde047"/><rect x="25" y="4" width="2" height="2" fill="#fef08a"/>`
    };
    const t5Crown = tier >= 5 ? (t5CrownMap[clsId] || t5CrownMap.scholar) : "";
    const t5Staff = tier >= 5 ? (t5StaffMap[clsId] || t5StaffMap.scholar) : "";

    const outline = `filter:drop-shadow(1px 0 0 #14101f) drop-shadow(-1px 0 0 #14101f) drop-shadow(0 1px 0 #14101f) drop-shadow(0 -1px 0 #14101f) ${tierCfg.glow === "none" ? "" : tierCfg.glow} ${forbiddenGlow};`;

    container.dataset.evoTier = String(tier);
    container.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 32 32" shape-rendering="crispEdges" style="${outline}">
        <rect x="25" y="11" width="2" height="19" fill="#54331a"/>
        <rect x="25" y="11" width="1" height="19" fill="#8c5830"/>
        <rect x="24" y="10" width="4" height="2" fill="${trimSh}"/>
        <rect x="24" y="6" width="4" height="4" fill="${trimBase}"/>
        <rect x="25" y="7" width="2" height="2" fill="${trimHi}"/>
        <rect x="25" y="7" width="1" height="1" fill="#ffffff"/>
        ${hairBack}
        <rect x="10" y="27" width="5" height="3" fill="#2e1e19"/>
        <rect x="11" y="27" width="2" height="1" fill="#593d33"/>
        <rect x="16" y="27" width="5" height="3" fill="#2e1e19"/>
        <rect x="17" y="27" width="2" height="1" fill="#593d33"/>
        <rect x="9" y="19" width="13" height="9" fill="${robeSh}"/>
        <rect x="10" y="19" width="11" height="8" fill="${look.robe}"/>
        <rect x="8" y="23" width="15" height="5" fill="${look.robe}"/>
        <rect x="8" y="26" width="15" height="2" fill="${robeSh}"/>
        <rect x="10" y="20" width="2" height="6" fill="${robeHi}"/>
        <rect x="14" y="19" width="3" height="9" fill="${trimBase}"/>
        <rect x="15" y="19" width="1" height="8" fill="${trimHi}"/>
        <rect x="8" y="26" width="15" height="1" fill="${trimBase}"/>
        <rect x="7" y="20" width="3" height="4" fill="${robeSh}"/>
        <rect x="8" y="23" width="2" height="2" fill="${look.skin}"/>
        <rect x="21" y="20" width="4" height="3" fill="${look.robe}"/>
        <rect x="23" y="21" width="2" height="2" fill="${look.skin}"/>
        <rect x="10" y="12" width="11" height="7" fill="${look.skin}"/>
        <rect x="10" y="18" width="11" height="1" fill="${skinSh}"/>
        <rect x="10" y="13" width="11" height="1" fill="${skinSh}"/>
        <rect x="12" y="14" width="2" height="3" fill="#181424"/>
        <rect x="12" y="15" width="2" height="2" fill="${look.eyeColor}"/>
        <rect x="12" y="14" width="1" height="1" fill="#ffffff"/>
        <rect x="17" y="14" width="2" height="3" fill="#181424"/>
        <rect x="17" y="15" width="2" height="2" fill="${look.eyeColor}"/>
        <rect x="17" y="14" width="1" height="1" fill="#ffffff"/>
        <rect x="11" y="17" width="1" height="1" fill="#f08c99" opacity="0.7"/>
        <rect x="19" y="17" width="1" height="1" fill="#f08c99" opacity="0.7"/>
        ${veilSvg}
        <rect x="10" y="11" width="11" height="3" fill="${look.hairColor}"/>
        <rect x="11" y="11" width="9" height="1" fill="${hairHi}"/>
        <rect x="10" y="13" width="2" height="2" fill="${look.hairColor}"/>
        <rect x="19" y="13" width="2" height="2" fill="${look.hairColor}"/>
        ${hatSvg}
        
        ${tier >= 4 ? `<rect x="12" y="17" width="7" height="4" fill="#e2e8f0" opacity="0.92"/><rect x="14" y="21" width="3" height="2" fill="#cbd5e1"/>` : ""}
        ${tier >= 4 ? `<rect x="7" y="19" width="2" height="5" fill="${trimBase}" opacity="0.85"/><rect x="22" y="19" width="2" height="5" fill="${trimBase}" opacity="0.85"/>` : ""}
        ${tier >= 5 ? `<g id="sage-halo" opacity="0.85"><rect x="10" y="3" width="12" height="1" fill="#fde68a"/><rect x="9" y="4" width="1" height="8" fill="#fcd34d"/><rect x="22" y="4" width="1" height="8" fill="#fcd34d"/><rect x="4" y="12" width="2" height="2" fill="#7dd3fc"/><rect x="27" y="14" width="2" height="2" fill="#f9a8d4"/></g>` : ""}
        ${tierCrown}
        ${t5Crown}
        ${t5Staff}
        <rect x="9" y="8" width="13" height="1" fill="${trimBase}"/>
        <rect x="14" y="7" width="3" height="3" fill="${trimHi}"/>
        <rect x="15" y="8" width="1" height="1" fill="${hatSh}"/>
      </svg>
    `;
  },

  renderEnemy(container, enemy, size = 84) {
    if (this.customOverrides.enemy) {
      this.renderSpriteStrip(container, this.customOverrides.enemy, size);
      return;
    }
    const key = `${enemy.id}_idle`;
    if (this.loadedSprites[key]) {
      this.renderSpriteStrip(container, this.loadedSprites[key], size);
      return;
    }

    const outline = "filter:drop-shadow(1px 0 0 #14101f) drop-shadow(-1px 0 0 #14101f) drop-shadow(0 1px 0 #14101f) drop-shadow(0 -1px 0 #14101f);";
    let art = "";

    if (enemy.id === "dune_stalker") {
      art = `
        <rect x="9" y="5" width="14" height="8" fill="#8f5a2b"/>
        <rect x="10" y="4" width="12" height="3" fill="#c48a47"/>
        <rect x="10" y="9" width="12" height="4" fill="#3a2314"/>
        <rect x="12" y="10" width="2" height="2" fill="#ffe066"/>
        <rect x="18" y="10" width="2" height="2" fill="#ffe066"/>
        <rect x="8" y="13" width="16" height="11" fill="#d49a4a"/>
        <rect x="9" y="14" width="5" height="9" fill="#e8bc6e"/>
        <rect x="8" y="20" width="16" height="2" fill="#5e3419"/>
        <rect x="10" y="24" width="4" height="6" fill="#4d3221"/>
        <rect x="18" y="24" width="4" height="6" fill="#4d3221"/>
        <rect x="3" y="16" width="6" height="2" fill="#e6f2ff"/>
        <rect x="2" y="14" width="3" height="2" fill="#9fd6ff"/>
      `;
    } else if (enemy.id === "cinder_scarab") {
      art = `
        <rect x="8" y="14" width="16" height="10" fill="#5c1f14"/>
        <rect x="10" y="12" width="12" height="9" fill="#b8421d"/>
        <rect x="12" y="11" width="8" height="4" fill="#ff7847"/>
        <rect x="15" y="11" width="2" height="12" fill="#ffe066"/>
        <rect x="10" y="17" width="2" height="2" fill="#ffe066"/>
        <rect x="20" y="17" width="2" height="2" fill="#ffe066"/>
        <rect x="6" y="20" width="3" height="2" fill="#3b150e"/>
        <rect x="23" y="20" width="3" height="2" fill="#3b150e"/>
        <rect x="7" y="24" width="3" height="2" fill="#3b150e"/>
        <rect x="22" y="24" width="3" height="2" fill="#3b150e"/>
        <rect x="13" y="8" width="2" height="4" fill="#f2c96b"/>
        <rect x="17" y="8" width="2" height="4" fill="#f2c96b"/>
      `;
    } else if (enemy.id === "glass_basilisk") {
      art = `
        <rect x="6" y="22" width="20" height="6" fill="#8f6327"/>
        <rect x="8" y="19" width="16" height="5" fill="#d9a14a"/>
        <rect x="14" y="12" width="8" height="9" fill="#66d9ff"/>
        <rect x="15" y="13" width="6" height="7" fill="#c2f2ff"/>
        <rect x="12" y="7" width="11" height="7" fill="#3c91b5"/>
        <rect x="13" y="8" width="9" height="4" fill="#80e5ff"/>
        <rect x="14" y="9" width="2" height="2" fill="#ffe066"/>
        <rect x="19" y="9" width="2" height="2" fill="#ffe066"/>
        <rect x="10" y="12" width="3" height="2" fill="#ff5e78"/>
        <rect x="11" y="5" width="3" height="3" fill="#ffe066"/>
      `;
    } else if (enemy.id === "tomb_acolyte") {
      art = `
        <rect x="10" y="5" width="12" height="9" fill="#2f2540"/>
        <rect x="12" y="4" width="8" height="3" fill="#e6b85c"/>
        <rect x="12" y="9" width="2" height="2" fill="#66d9ff"/>
        <rect x="18" y="9" width="2" height="2" fill="#66d9ff"/>
        <rect x="9" y="14" width="14" height="14" fill="#46365e"/>
        <rect x="14" y="14" width="4" height="14" fill="#e6b85c"/>
        <rect x="11" y="18" width="10" height="2" fill="#9c7ad1"/>
        <rect x="5" y="10" width="2" height="18" fill="#a87c3e"/>
        <rect x="4" y="7" width="4" height="4" fill="#66d9ff"/>
      `;
    } else if (enemy.id === "sandwyrm_sovereign") {
      art = `
        <rect x="3" y="21" width="26" height="8" fill="#7a4c1d"/>
        <rect x="5" y="18" width="22" height="7" fill="#c78b36"/>
        <rect x="7" y="15" width="18" height="6" fill="#e6b85c"/>
        <rect x="9" y="7" width="14" height="10" fill="#a66921"/>
        <rect x="10" y="5" width="12" height="9" fill="#f2c96b"/>
        <rect x="12" y="8" width="8" height="5" fill="#2b0f12"/>
        <rect x="13" y="8" width="2" height="2" fill="#fff2d6"/>
        <rect x="17" y="8" width="2" height="2" fill="#fff2d6"/>
        <rect x="11" y="6" width="2" height="2" fill="#ff3b4e"/>
        <rect x="19" y="6" width="2" height="2" fill="#ff3b4e"/>
        <rect x="13" y="2" width="2" height="4" fill="#ffe066"/>
        <rect x="17" y="2" width="2" height="4" fill="#ffe066"/>
        <rect x="15" y="1" width="2" height="4" fill="#ff7847"/>
      `;
    } else if (enemy.id === "moss_slime") {
      art = `
        <rect x="6" y="18" width="20" height="10" fill="#2d7a3e"/>
        <rect x="7" y="16" width="18" height="10" fill="#4ec25e"/>
        <rect x="9" y="13" width="14" height="7" fill="#6ee075"/>
        <rect x="12" y="11" width="8" height="3" fill="#9cf29e"/>
        <rect x="10" y="14" width="3" height="2" fill="#e6ffe8"/>
        <rect x="10" y="20" width="3" height="3" fill="#122618"/>
        <rect x="19" y="20" width="3" height="3" fill="#122618"/>
        <rect x="10" y="20" width="1" height="1" fill="#ffffff"/>
        <rect x="19" y="20" width="1" height="1" fill="#ffffff"/>
        <rect x="14" y="9" width="2" height="3" fill="#3a9c49"/>
        <rect x="16" y="8" width="2" height="2" fill="#9cf29e"/>
      `;
    } else if (enemy.id === "bandit_scout" || enemy.id === "bandit_captain") {
      const isCap = enemy.id === "bandit_captain";
      const scarf = isCap ? "#d93644" : "#b8402e";
      const coat = isCap ? "#2b2436" : "#4d4039";
      const coatHi = isCap ? "#4a3f5c" : "#6e5c52";
      art = `
        <rect x="10" y="6" width="12" height="8" fill="#d9a173"/>
        <rect x="9" y="5" width="14" height="3" fill="${scarf}"/>
        ${isCap ? `<rect x="7" y="4" width="18" height="2" fill="#1e1926"/><rect x="14" y="2" width="4" height="3" fill="#f2c96b"/>` : ""}
        <rect x="10" y="11" width="12" height="3" fill="${scarf}"/>
        <rect x="12" y="9" width="2" height="2" fill="#14101f"/>
        <rect x="18" y="9" width="2" height="2" fill="#14101f"/>
        <rect x="9" y="14" width="14" height="11" fill="${coat}"/>
        <rect x="10" y="15" width="4" height="9" fill="${coatHi}"/>
        <rect x="9" y="21" width="14" height="2" fill="#f2c96b"/>
        <rect x="10" y="25" width="4" height="5" fill="#1f1a18"/>
        <rect x="18" y="25" width="4" height="5" fill="#1f1a18"/>
        <rect x="4" y="15" width="6" height="2" fill="#e1eaf5"/>
        <rect x="3" y="14" width="2" height="4" fill="#f2c96b"/>
      `;
    } else if (enemy.id === "forest_beast") {
      art = `
        <rect x="5" y="15" width="20" height="9" fill="#523f31"/>
        <rect x="6" y="14" width="18" height="7" fill="#735a47"/>
        <rect x="7" y="14" width="10" height="3" fill="#94765e"/>
        <rect x="6" y="9" width="10" height="7" fill="#735a47"/>
        <rect x="6" y="6" width="3" height="4" fill="#47362a"/>
        <rect x="13" y="6" width="3" height="4" fill="#47362a"/>
        <rect x="8" y="11" width="2" height="2" fill="#ffe066"/>
        <rect x="6" y="24" width="4" height="6" fill="#47362a"/>
        <rect x="20" y="24" width="4" height="6" fill="#47362a"/>
        <rect x="24" y="12" width="5" height="4" fill="#523f31"/>
        <rect x="12" y="13" width="6" height="2" fill="#3a8c45"/>
      `;
    } else if (enemy.id === "harbor_crab") {
      art = `
        <rect x="7" y="15" width="18" height="10" fill="#a83a2c"/>
        <rect x="8" y="13" width="16" height="9" fill="#d95745"/>
        <rect x="10" y="12" width="12" height="4" fill="#f57c67"/>
        <rect x="3" y="10" width="6" height="7" fill="#d95745"/>
        <rect x="4" y="10" width="3" height="3" fill="#f57c67"/>
        <rect x="23" y="10" width="6" height="7" fill="#d95745"/>
        <rect x="24" y="10" width="3" height="3" fill="#f57c67"/>
        <rect x="11" y="16" width="2" height="3" fill="#14101f"/>
        <rect x="19" y="16" width="2" height="3" fill="#14101f"/>
        <rect x="11" y="16" width="1" height="1" fill="#ffffff"/>
        <rect x="19" y="16" width="1" height="1" fill="#ffffff"/>
        <rect x="6" y="25" width="3" height="4" fill="#82291e"/>
        <rect x="23" y="25" width="3" height="4" fill="#82291e"/>
      `;
    } else if (enemy.id === "frost_wraith") {
      art = `
        <rect x="8" y="8" width="16" height="15" fill="#358ab8"/>
        <rect x="9" y="6" width="14" height="14" fill="#63c7f2"/>
        <rect x="11" y="5" width="10" height="5" fill="#b3eeff"/>
        <rect x="7" y="23" width="4" height="5" fill="#2a6d94"/>
        <rect x="14" y="23" width="4" height="6" fill="#2a6d94"/>
        <rect x="21" y="23" width="4" height="5" fill="#2a6d94"/>
        <rect x="11" y="12" width="3" height="3" fill="#ffffff"/>
        <rect x="18" y="12" width="3" height="3" fill="#ffffff"/>
        <rect x="12" y="13" width="1" height="1" fill="#163c59"/>
        <rect x="19" y="13" width="1" height="1" fill="#163c59"/>
      `;
    } else if (enemy.id === "nocturne_knight") {
      art = `
        <rect x="10" y="6" width="12" height="8" fill="#324069"/>
        <rect x="11" y="6" width="5" height="6" fill="#5268a3"/>
        <rect x="11" y="10" width="10" height="2" fill="#121729"/>
        <rect x="13" y="10" width="2" height="2" fill="#8ceeff"/>
        <rect x="17" y="10" width="2" height="2" fill="#8ceeff"/>
        <rect x="8" y="14" width="16" height="11" fill="#273254"/>
        <rect x="9" y="14" width="6" height="9" fill="#46598f"/>
        <rect x="14" y="16" width="4" height="4" fill="#f2c96b"/>
        <rect x="9" y="25" width="5" height="5" fill="#1d2540"/>
        <rect x="18" y="25" width="5" height="5" fill="#1d2540"/>
        <rect x="4" y="13" width="4" height="11" fill="#5268a3"/>
        <rect x="5" y="14" width="2" height="9" fill="#8ceeff"/>
      `;
    } else if (enemy.id === "eclipse_leviathan") {
      art = `
        <rect x="3" y="10" width="26" height="16" fill="#3a1c5e"/>
        <rect x="5" y="8" width="22" height="13" fill="#5b2d91"/>
        <rect x="8" y="7" width="16" height="5" fill="#824bc2"/>
        <rect x="1" y="9" width="5" height="10" fill="#281142"/>
        <rect x="26" y="9" width="5" height="10" fill="#281142"/>
        <rect x="7" y="2" width="4" height="6" fill="#f2c96b"/>
        <rect x="21" y="2" width="4" height="6" fill="#f2c96b"/>
        <rect x="9" y="13" width="4" height="3" fill="#ff4778"/>
        <rect x="19" y="13" width="4" height="3" fill="#ff4778"/>
        <rect x="10" y="13" width="1" height="1" fill="#ffffff"/>
        <rect x="20" y="13" width="1" height="1" fill="#ffffff"/>
        <rect x="10" y="20" width="12" height="4" fill="#170a24"/>
        <rect x="11" y="20" width="2" height="2" fill="#ffffff"/>
        <rect x="15" y="20" width="2" height="2" fill="#ffffff"/>
        <rect x="19" y="20" width="2" height="2" fill="#ffffff"/>
      `;
    } else {
      const isArchon = enemy.id === "abyssal_archon";
      const cloak = isArchon ? "#6b1846" : "#4b2475";
      const cloakHi = isArchon ? "#9c2868" : "#703aa8";
      const eye = isArchon ? "#ff3b6b" : "#ffe066";
      art = `
        <rect x="9" y="18" width="14" height="11" fill="${cloak}"/>
        <rect x="10" y="18" width="5" height="10" fill="${cloakHi}"/>
        <rect x="14" y="18" width="3" height="11" fill="#1c0d29"/>
        <rect x="11" y="12" width="10" height="6" fill="#261436"/>
        <rect x="12" y="14" width="2" height="2" fill="${eye}"/>
        <rect x="18" y="14" width="2" height="2" fill="${eye}"/>
        <rect x="5" y="10" width="22" height="2" fill="#1c0d29"/>
        <rect x="9" y="6" width="14" height="4" fill="${cloak}"/>
        <rect x="12" y="3" width="8" height="3" fill="${cloakHi}"/>
        <rect x="9" y="9" width="14" height="1" fill="${eye}"/>
      `;
    }

    container.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 32 32" shape-rendering="crispEdges" style="${outline}">${art}</svg>`;
  }
};
