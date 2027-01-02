/**
 * D&D 5.5e (2024 Player's Handbook) Character Sheet & Builder — Application Logic
 * Single JSON source of truth, localStorage persistence, live auto-calculations.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'dnd2024_character_sheet_v1';
  const D = window.DND2024;
  const MASTERY_LIST = ['', ...Object.keys(D.WEAPON_MASTERIES)];

  let state = loadFromStorage();
  let toastTimer = null;
  let saveTimer = null;
  let lastArmorSelectSig = '';
  let lastAttackCatalogSig = '';
  let activeAttackNotesIdx = -1;

  // --- Utility Helpers ---

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') {
        cur[parts[i]] = {};
      }
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function escapeAttr(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return D.normalizeImportedCharacter(JSON.parse(raw));
      }
    } catch (err) {
      console.warn('Could not load saved character:', err);
    }
    return D.recomputeDerived(D.createDefaultCharacter());
  }

  function persistState() {
    D.recomputeDerived(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const statusEl = document.getElementById('save-status');
      if (statusEl) {
        statusEl.textContent = 'Saving…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          statusEl.textContent = 'Saved locally';
        }, 350);
      }
    } catch (err) {
      console.warn('localStorage save failed (likely image too large):', err);
      showToast('Warning: Browser storage quota exceeded. Export JSON to save.');
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  // --- Sync Bound Inputs & Calculated Outputs (Never Loses Active Focus) ---

  function syncBoundInputs(skipEl) {
    const els = document.querySelectorAll('[data-bind]');
    els.forEach(el => {
      if (el === skipEl) return;
      const path = el.getAttribute('data-bind');
      const val = getByPath(state, path);
      if (el.type === 'checkbox') {
        el.checked = !!val;
      } else {
        const strVal = val === null || val === undefined ? '' : String(val);
        if (el.value !== strVal) {
          el.value = strVal;
        }
      }
    });
  }

  function getArmorShortSource(acInfo) {
    const info = acInfo || D.calcACDetails(state);
    if (info.isOverride) return 'Override';
    let label = info.armor.shortName;
    if (label.startsWith('Unarmored Defense')) label = 'Unarmored Def';
    if (label.startsWith('Mage Armor')) label = 'Mage Armor';
    if (info.shieldEquipped && !info.penalties.monkShieldConflict) {
      label += ' + Shd';
    }
    return label;
  }

  function renderArmorDropdowns() {
    const profs = D.getArmorProficiencies(state);
    const clsLower = ((state.identity && state.identity.class) || '').toLowerCase();
    const sig = `${profs.light}|${profs.medium}|${profs.heavy}|${profs.shields}|${clsLower}`;
    const armorId = state.combat.equippedArmor || 'none';
    const selectedArmor = D.getArmorDef(armorId);
    const selectedElig = D.getArmorEligibility(state, selectedArmor);

    const selects = [
      { id: 'p1-armor-select', compact: true },
      { id: 'm-armor-select', compact: false },
      { id: 'd-armor-select', compact: false }
    ];

    if (sig !== lastArmorSelectSig) {
      lastArmorSelectSig = sig;
      selects.forEach(({ id, compact }) => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const groupsHtml = D.ARMOR_GROUPS.map(grp => {
          const optsHtml = D.ARMOR_TYPES
            .filter(a => a.group === grp.key)
            .map(a => {
              const elig = D.getArmorEligibility(state, a);
              const baseLabel = compact ? a.name : a.name;
              const fullLabel = elig.tag ? `${baseLabel} — ${elig.tag}` : baseLabel;
              const unprofAttrs = elig.greyedOut
                ? ' class="armor-opt-unprof" style="color:#888;font-style:italic;"'
                : '';
              return `<option value="${a.id}"${unprofAttrs}>${escapeAttr(fullLabel)}</option>`;
            })
            .join('');
          return `<optgroup label="${escapeAttr(grp.label)}">${optsHtml}</optgroup>`;
        }).join('');
        sel.innerHTML = groupsHtml;
      });
    }

    selects.forEach(({ id }) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      if (sel.value !== armorId) sel.value = armorId;
      sel.classList.toggle('is-unproficient', selectedElig.greyedOut);
    });

    // Grey out Shield checkbox labels when character lacks Shield proficiency (still clickable!)
    const shieldNotProf = !profs.shields;
    ['p1-shield-label', 'm-shield-label', 'd-shield-label'].forEach(lblId => {
      const lbl = document.getElementById(lblId);
      if (!lbl) return;
      lbl.classList.toggle('is-unprof-label', shieldNotProf);
      const span = lbl.querySelector('span');
      if (span) {
        if (lblId === 'p1-shield-label') {
          span.textContent = shieldNotProf ? 'Shield (+2) · NP' : 'Shield (+2)';
        } else {
          span.textContent = shieldNotProf ? 'Wielding Shield (+2 AC) — Not Proficient' : 'Wielding Shield (+2 AC)';
        }
      }
      lbl.title = shieldNotProf
        ? 'Not proficient with Shields (Disadvantage on STR/DEX D20 Tests; cannot cast spells)'
        : 'Toggle Shield (+2 AC)';
    });
  }

  function renderACWarningsAndSpeed(acInfo) {
    const warnings = acInfo.penalties.warnings || [];
    const badgesHtml = warnings.map(w => {
      const cls = w.type === 'stealth' ? 'ac-warning-badge is-stealth' : 'ac-warning-badge';
      return `<span class="${cls}" title="${escapeAttr(w.detail)}"><strong>${escapeAttr(w.badge)}:</strong> ${escapeAttr(w.detail)}</span>`;
    }).join('');

    ['p1-ac-warnings', 'm-stats-ac-warnings', 'm-combat-ac-warnings', 'd-ac-warnings'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (warnings.length === 0) {
        el.innerHTML = '';
        el.hidden = true;
      } else {
        el.innerHTML = badgesHtml;
        el.hidden = false;
      }
    });

    // Speed penalty flag when STR < Heavy Armor requirement
    const baseSpeed = Number(state.combat.speed) || 0;
    const effSpeed = Math.max(0, baseSpeed - acInfo.penalties.speedPenalty);
    const p1SpdFlag = document.getElementById('p1-speed-penalty');
    const mSpdFlag = document.getElementById('m-speed-penalty');
    if (acInfo.penalties.strLow) {
      if (p1SpdFlag) {
        p1SpdFlag.textContent = `Eff: ${effSpeed} ft (−10 STR)`;
        p1SpdFlag.title = `${acInfo.armor.shortName} requires STR ${acInfo.penalties.strReq}: Speed reduced by 10 ft`;
        p1SpdFlag.hidden = false;
      }
      if (mSpdFlag) {
        mSpdFlag.textContent = `Eff: ${effSpeed} (−10 STR)`;
        mSpdFlag.hidden = false;
      }
    } else {
      if (p1SpdFlag) { p1SpdFlag.textContent = ''; p1SpdFlag.hidden = true; }
      if (mSpdFlag) { mSpdFlag.textContent = ''; mSpdFlag.hidden = true; }
    }

    // Stealth Disadvantage 'D' badge next to Stealth in Skills list
    document.querySelectorAll('[data-stealth-badge]').forEach(badge => {
      badge.hidden = !acInfo.penalties.stealthDisadv;
    });

    // Hover tooltip on AC boxes
    const tooltipText = state.combat.acNotes
      ? `${acInfo.formula} · Notes: ${state.combat.acNotes}`
      : acInfo.formula;
    const p1AcBox = document.getElementById('p1-ac-box');
    if (p1AcBox) p1AcBox.title = tooltipText;
    const mAcTile = document.getElementById('m-ac-tile');
    if (mAcTile) mAcTile.title = tooltipText;
  }

  function calcTotalWeight() {
    const total = (state.inventory.items || []).reduce((sum, item) => {
      const q = Number(item.qty) || 0;
      const w = Number(item.weight) || 0;
      return sum + q * w;
    }, 0);
    return Math.round(total * 100) / 100;
  }

  function calcTotalItemQty() {
    return (state.inventory.items || []).reduce((sum, item) => {
      const q = Number(item.qty) || 0;
      return sum + (q > 0 ? q : 0);
    }, 0);
  }

  function calcCarryCapacity() {
    return (Number(state.abilities.str) || 10) * 15;
  }

  function getAttackCatalogSig() {
    const wp = D.getWeaponProficiencies(state);
    return `${state.identity.class}|${state.identity.subclass}|${state.identity.level}|${wp.simple}|${wp.martial}|${wp.martialFinesse}|${wp.martialLight}|${wp.raw}|${(state.features && state.features.originFeats) || ''}`;
  }

  function buildAttackCatalogOptionsHtml(selectedVal) {
    const profWeapons = [];
    const otherWeapons = [];
    D.WEAPONS.forEach(w => {
      if (D.isProficientWithWeapon(state, w)) profWeapons.push(w);
      else otherWeapons.push(w);
    });

    const spells = D.getAvailableCombatSpells(state).slice().sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    const clsName = state.identity.class || 'All Classes';
    const lvl = state.identity.level || 1;

    const parts = [`<option value=""${selectedVal === '' ? ' selected' : ''}>— Weapon / Spell —</option>`];

    if (profWeapons.length > 0) {
      const wOpts = profWeapons.map(w => {
        const val = `weapon:${w.name}`;
        return `<option value="${escapeAttr(val)}"${selectedVal === val ? ' selected' : ''}>${escapeAttr(w.name)}</option>`;
      }).join('');
      parts.push(`<optgroup label="Weapons (${escapeAttr(clsName)})">${wOpts}</optgroup>`);
    }

    if (spells.length > 0) {
      const sOpts = spells.map(sp => {
        const val = `spell:${sp.name}`;
        const lvlTag = sp.level === 0 ? 'C' : `Lv ${sp.level}`;
        return `<option value="${escapeAttr(val)}"${selectedVal === val ? ' selected' : ''}>${escapeAttr(sp.name)} (${lvlTag})</option>`;
      }).join('');
      parts.push(`<optgroup label="Spells (${escapeAttr(clsName)} · Lv ${lvl})">${sOpts}</optgroup>`);
    }

    if (otherWeapons.length > 0) {
      const oOpts = otherWeapons.map(w => {
        const val = `weapon:${w.name}`;
        return `<option value="${escapeAttr(val)}" class="armor-opt-unprof" style="color:#888;font-style:italic;"${selectedVal === val ? ' selected' : ''}>${escapeAttr(w.name)} — NP</option>`;
      }).join('');
      parts.push(`<optgroup label="Other Weapons (Not Proficient)">${oOpts}</optgroup>`);
    }

    parts.push(`<option value="__custom__"${selectedVal === '__custom__' ? ' selected' : ''}>Custom…</option>`);
    return parts.join('');
  }

  function getAbilityNetDelta() {
    if (!state.meta.abilityBonus) {
      state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    }
    return D.ABILITIES.reduce((sum, a) => sum + (Number(state.meta.abilityBonus[a.key]) || 0), 0);
  }

  function updateDerivedUI() {
    D.recomputeDerived(state);
    const pb = state.combat.proficiencyBonus;
    const acInfo = D.calcACDetails(state);
    const autoAC = acInfo.autoAC;
    const acFormulaDisp = state.combat.acNotes
      ? `${acInfo.formula} · ${state.combat.acNotes}`
      : acInfo.formula;
    const passivePerc = 10 + D.calcSkillTotal(state, 'perception');
    const spellDC = state.spells.saveDC != null ? String(state.spells.saveDC) : '—';
    const spellAtk = state.spells.attackBonus != null ? D.formatMod(state.spells.attackBonus) : '—';
    const nameDisp = (state.identity.name || '').trim() || 'Unnamed Character';
    const classParts = [];
    if (state.identity.species) classParts.push(state.identity.species);
    if (state.identity.class) {
      classParts.push(state.identity.subclass ? `${state.identity.class} (${state.identity.subclass})` : state.identity.class);
    }
    classParts.push(`Level ${state.identity.level}`);
    const classLevelDisp = classParts.join(' · ');

    const portraitSpeciesFile = (state.portrait && state.portrait.species) || '';
    const portraitSpeciesMatch = D.PORTRAIT_ASSETS.speciesFiles.find(s => s.file === portraitSpeciesFile);
    const portraitLayerHint = state.identity.portraitBase64
      ? 'Custom upload active'
      : (portraitSpeciesMatch ? `Species: ${portraitSpeciesMatch.label}` : 'Species: None');

    const totalWt = calcTotalWeight();
    const carryCap = calcCarryCapacity();
    const calcMap = {
      proficiencyBonus: D.formatMod(pb),
      passivePerception: String(passivePerc),
      ac: String(acInfo.ac),
      autoAC: String(autoAC),
      acSource: getArmorShortSource(acInfo),
      acFormula: acFormulaDisp,
      acPrintSummary: acInfo.printLabel,
      initiative: D.formatMod(state.combat.initiative),
      speed: String(state.combat.speed ?? 30),
      hpCurrent: String(state.combat.hp.current ?? 0),
      hpMax: String(state.combat.hp.max ?? 0),
      spellSaveDC: spellDC,
      spellAttackBonus: spellAtk,
      totalWeight: String(totalWt),
      totalItemQty: String(calcTotalItemQty()),
      carryCapacity: totalWt > carryCap ? `Over Cap (${carryCap} lb)` : `Cap: ${carryCap} lb`,
      nameDisplay: nameDisp,
      classLevelDisplay: classLevelDisp,
      levelDisplay: String(state.identity.level),
      abilityPtsBadge: `Adj: ${D.formatMod(getAbilityNetDelta())}`,
      portraitLayerHint: portraitLayerHint
    };

    document.querySelectorAll('[data-calc]').forEach(el => {
      const key = el.getAttribute('data-calc');
      if (Object.prototype.hasOwnProperty.call(calcMap, key)) {
        el.textContent = calcMap[key];
      }
      if (key === 'carryCapacity') {
        el.classList.toggle('is-over-capacity', totalWt > carryCap);
      }
    });

    // XP / Milestone caption (Desktop & Mobile)
    const xpCap = document.getElementById('p1-xp-caption');
    if (xpCap) {
      xpCap.textContent = state.identity.milestoneToggle ? 'Milestone' : 'Experience Points';
    }
    const mXpCap = document.getElementById('m-xp-caption');
    if (mXpCap) {
      mXpCap.textContent = state.identity.milestoneToggle ? 'Milestone' : 'XP / Milestone';
    }

    // Heroic Inspiration buttons
    document.querySelectorAll('[data-action="toggle-inspiration"]').forEach(btn => {
      btn.setAttribute('aria-pressed', state.combat.heroicInspiration ? 'true' : 'false');
    });

    // Death Saves pips
    document.querySelectorAll('[data-ds-type]').forEach(group => {
      const type = group.getAttribute('data-ds-type');
      const count = Number(state.combat.deathSaves[type]) || 0;
      group.querySelectorAll('.ds-pip').forEach(pip => {
        const idx = Number(pip.getAttribute('data-ds-index'));
        pip.classList.toggle('is-filled', idx <= count);
      });
    });

    // Update Ability Modifiers, Uncapped + / − Stepper States, Saves & Skills values in-place
    D.ABILITIES.forEach(a => {
      const score = Number(state.abilities[a.key]) || 10;
      const modStr = D.formatMod(D.calcModifier(score));
      document.querySelectorAll(`[data-abil-mod="${a.key}"]`).forEach(el => {
        el.textContent = modStr;
      });
      const bonus = Number(state.meta.abilityBonus && state.meta.abilityBonus[a.key]) || 0;
      document.querySelectorAll(`[data-abil-delta="${a.key}"]`).forEach(el => {
        el.textContent = bonus !== 0 ? D.formatMod(bonus) : '';
      });
      document.querySelectorAll(`[data-abil-step="${a.key}"][data-abil-dir="-1"]`).forEach(btn => {
        btn.disabled = score <= 1;
      });
      document.querySelectorAll(`[data-abil-step="${a.key}"][data-abil-dir="1"]`).forEach(btn => {
        btn.disabled = score >= 30;
      });
      const saveStr = D.formatMod(D.calcSaveTotal(state, a.key));
      const isProf = !!state.proficiencies.savingThrows[a.key];
      document.querySelectorAll(`[data-save-row="${a.key}"]`).forEach(row => {
        const valEl = row.querySelector('.prof-bonus-val');
        const pipEl = row.querySelector('.prof-pip');
        if (valEl) valEl.textContent = saveStr;
        if (pipEl) pipEl.classList.toggle('is-proficient', isProf);
      });
    });

    // Background ability suggestion hint inside Drawer
    const asiHint = document.getElementById('d-asi-hint');
    if (asiHint) {
      const bgDef = D.BACKGROUNDS[state.identity.background];
      if (bgDef && bgDef.abilities) {
        asiHint.textContent = `${state.identity.background} suggests: ${bgDef.abilities.map(k => k.toUpperCase()).join(', ')}. Use + / − on any ability to adjust up or down freely.`;
      } else {
        asiHint.textContent = 'Use + / − on any ability to adjust scores up or down freely (2024 Background default is +3 total).';
      }
    }

    D.SKILLS.forEach(s => {
      const totalStr = D.formatMod(D.calcSkillTotal(state, s.key));
      const st = state.proficiencies.skills[s.key] || 'none';
      document.querySelectorAll(`[data-skill-row="${s.key}"]`).forEach(row => {
        const valEl = row.querySelector('.prof-bonus-val');
        const pipEl = row.querySelector('.prof-pip');
        if (valEl) valEl.textContent = totalStr;
        if (pipEl) {
          pipEl.classList.toggle('is-proficient', st === 'proficient');
          pipEl.classList.toggle('is-expertise', st === 'expertise');
        }
      });
    });

    // Update calculated attack hit bonuses & stat-scaled damage in-place without destroying focus
    state.attacks.forEach((atk, i) => {
      const hitStr = D.calcAttackHitBonus(state, atk);
      const dmgStr = D.calcAttackDamageDisplay(state, atk);
      document.querySelectorAll(`[data-atk-hit-display="${i}"]`).forEach(el => {
        if (el.tagName === 'INPUT') {
          if (document.activeElement !== el) el.value = hitStr;
        } else {
          el.textContent = hitStr;
        }
      });
      document.querySelectorAll(`[data-atk-dmg-display="${i}"]`).forEach(el => {
        if (el.tagName === 'INPUT') {
          if (document.activeElement !== el) el.value = dmgStr;
        } else {
          el.textContent = dmgStr;
        }
      });
    });

    // Refresh attack dropdown options if class/level/proficiencies changed
    const curAtkSig = getAttackCatalogSig();
    if (curAtkSig !== lastAttackCatalogSig) {
      lastAttackCatalogSig = curAtkSig;
      if (state.attacks.length > 0) renderAttacks();
    }

    // Keep synced Carried Gear weapon stats up to date if ability scores/level changed
    D.syncEquippedWeaponsToInventory(state);
    state.inventory.items.forEach((it, idx) => {
      if (it && it.autoSource === 'equippedWeapon') {
        document.querySelectorAll(`[data-item-idx="${idx}"] [data-item-field="notes"]`).forEach(el => {
          if (document.activeElement !== el && el.value !== it.notes) {
            el.value = it.notes;
          }
        });
      }
    });

    // Update Armor dropdown proficiency grey-outs, warnings, Speed penalty & Stealth badge
    renderArmorDropdowns();
    renderACWarningsAndSpeed(acInfo);

    // Update Portrait & Sketch images
    updateMediaDisplays();
    // Sync drawer preset selectors if matching
    syncDrawerPresetSelectors();
  }

  function setPortraitLayerImg(imgEl, src) {
    if (!imgEl) return;
    if (src) {
      if (imgEl.getAttribute('src') !== src) {
        imgEl.hidden = false;
        imgEl.src = src;
      } else if (!imgEl.complete || imgEl.naturalWidth > 0) {
        imgEl.hidden = false;
      }
    } else {
      imgEl.removeAttribute('src');
      imgEl.hidden = true;
    }
  }

  const PORTRAIT_ASSET_VER = '3';
  const PORTRAIT_LAYER_ORDER = [
    { key: 'species', baseProp: 'speciesBasePath' },
    { key: 'armor', baseProp: 'armorBasePath' },
    { key: 'facialHair', baseProp: 'facialHairBasePath' },
    { key: 'hair', baseProp: 'hairBasePath' },
    { key: 'headgear', baseProp: 'headgearBasePath' }
  ];

  function ensurePortraitState() {
    if (!state.portrait || typeof state.portrait !== 'object') {
      state.portrait = {
        species: D.resolveSpeciesPortraitFile(state.identity.species),
        armor: D.resolveArmorPortraitFile(state.combat.equippedArmor, state.combat.shieldEquipped),
        facialHair: '',
        hair: '',
        headgear: ''
      };
    } else {
      if (typeof state.portrait.species !== 'string') state.portrait.species = D.resolveSpeciesPortraitFile(state.identity.species);
      if (typeof state.portrait.armor !== 'string') state.portrait.armor = '';
      if (typeof state.portrait.facialHair !== 'string') state.portrait.facialHair = '';
      if (typeof state.portrait.hair !== 'string') state.portrait.hair = '';
      if (typeof state.portrait.headgear !== 'string') state.portrait.headgear = '';
    }
    return state.portrait;
  }

  function buildPortraitAssetUrl(basePath, filename) {
    return filename ? `${basePath}${filename}?v=${PORTRAIT_ASSET_VER}` : '';
  }

  function updateMediaDisplays() {
    const pState = ensurePortraitState();
    const portraitSrc = state.identity.portraitBase64 || '';

    // Five-layer paper-doll stack (bottom -> top: Species, Armor, Facial Hair, Hair, Headgear)
    PORTRAIT_LAYER_ORDER.forEach(layer => {
      const file = pState[layer.key] || '';
      const url = !portraitSrc ? buildPortraitAssetUrl(D.PORTRAIT_ASSETS[layer.baseProp], file) : '';
      setPortraitLayerImg(document.getElementById(`p1-portrait-${layer.key}`), url);
      setPortraitLayerImg(document.getElementById(`m-portrait-${layer.key}`), url);
    });

    // Sync Customize Portrait dropdowns across Desktop & Mobile
    document.querySelectorAll('[data-portrait-layer]').forEach(sel => {
      const key = sel.getAttribute('data-portrait-layer');
      const val = pState[key] || '';
      if (sel.value !== val) sel.value = val;
    });

    // Optional uploaded custom portrait image
    const p1Img = document.getElementById('p1-portrait-img');
    const p1Rem = document.getElementById('p1-portrait-remove');
    const mImg = document.getElementById('m-portrait-img');
    const mRem = document.getElementById('m-portrait-remove');

    [p1Img, mImg].forEach(img => {
      if (!img) return;
      if (portraitSrc) {
        img.src = portraitSrc;
        img.hidden = false;
      } else {
        img.removeAttribute('src');
        img.hidden = true;
      }
    });
    [p1Rem, mRem].forEach(btn => {
      if (btn) btn.hidden = !portraitSrc;
    });

    const sketchSrc = state.identity.sketchBase64 || '';
    const sImg = document.getElementById('p2-sketch-img');
    const sRem = document.getElementById('p2-sketch-remove');
    if (sImg) {
      if (sketchSrc) {
        sImg.src = sketchSrc;
        sImg.hidden = false;
      } else {
        sImg.removeAttribute('src');
        sImg.hidden = true;
      }
    }
    if (sRem) sRem.hidden = !sketchSrc;
  }

  // --- Initial Static Skeleton Builders (Abilities, Saves, Skills) ---

  function buildAbilitySaveSkillContainers() {
    // Abilities (Desktop & Mobile — with + / − buttons for the 3-point adjustment pool)
    const abilHtml = D.ABILITIES.map(a => `
      <div class="ability-card">
        <div class="ability-abbr">
          <span>${a.abbr}</span>
          <span class="abil-delta-tag no-print" data-abil-delta="${a.key}"></span>
        </div>
        <div class="ability-mod" data-abil-mod="${a.key}">+0</div>
        <div class="ability-score-wrap">
          <button type="button" class="abil-step-btn no-print" data-abil-step="${a.key}" data-abil-dir="-1" title="Decrease ${a.label} by 1" aria-label="Decrease ${a.label}">−</button>
          <input type="number" class="ability-score-input" data-bind="abilities.${a.key}" min="1" max="30" aria-label="${a.label} Score">
          <button type="button" class="abil-step-btn no-print" data-abil-step="${a.key}" data-abil-dir="1" title="Increase ${a.label} by 1" aria-label="Increase ${a.label}">+</button>
        </div>
      </div>
    `).join('');

    document.getElementById('p1-abilities-grid').innerHTML = abilHtml;
    document.getElementById('m-abilities-grid').innerHTML = abilHtml;

    // Saving Throws
    const savesHtml = D.ABILITIES.map(a => `
      <div class="save-row" data-save-row="${a.key}" role="button" tabindex="0" aria-label="Toggle ${a.label} Saving Throw Proficiency">
        <span class="prof-pip"></span>
        <span class="prof-bonus-val">+0</span>
        <span class="prof-name">${a.abbr}</span>
      </div>
    `).join('');

    document.getElementById('p1-saves-grid').innerHTML = savesHtml;
    document.getElementById('m-saves-grid').innerHTML = savesHtml;

    // Skills (All 18)
    const skillsHtml = D.SKILLS.map(s => `
      <div class="skill-row" data-skill-row="${s.key}" role="button" tabindex="0" aria-label="Cycle ${s.label} Proficiency">
        <span class="prof-pip"></span>
        <span class="prof-bonus-val">+0</span>
        <span class="prof-name">${s.label}</span>
        ${s.key === 'stealth' ? '<span class="stealth-disadv-badge" data-stealth-badge hidden title="Disadvantage on Stealth checks from equipped armor">D</span>' : ''}
        <span class="skill-abil">${s.ability}</span>
      </div>
    `).join('');

    document.getElementById('p1-skills-list').innerHTML = skillsHtml;
    document.getElementById('m-skills-list').innerHTML = skillsHtml;
  }

  // --- Dynamic List Renderers (Attacks, Spell Slots, Spells, Inventory) ---

  function renderAttacks() {
    // Desktop Table (min 8 visible rows so printed sheet has clean lined blank rows and fits Page 1)
    const tbody = document.getElementById('p1-attacks-body');
    const minRows = 8;
    const rowsHtml = [];
    lastAttackCatalogSig = getAttackCatalogSig();

    state.attacks.forEach((atk, i) => {
      const hitVal = D.calcAttackHitBonus(state, atk);
      const dmgDisp = D.calcAttackDamageDisplay(state, atk);
      const masteryOptions = MASTERY_LIST.map(m =>
        `<option value="${m}" ${atk.mastery === m ? 'selected' : ''}>${m || '—'}</option>`
      ).join('');
      const isCustom = atk.kind === 'custom';
      const selectedCatalogVal = atk.kind === 'weapon' && atk.weaponName
        ? `weapon:${atk.weaponName}`
        : atk.kind === 'spell' && atk.spellName
          ? `spell:${atk.spellName}`
          : '';
      const hasNotes = !!(atk.notes && atk.notes.trim()) || !!(Number(atk.magicBonus));
      const notesBtnTitle = hasNotes
        ? `Notes${atk.magicBonus ? ` (${D.formatMod(atk.magicBonus)} bonus)` : ''}: ${atk.notes || '(click to edit)'}`
        : 'Add weapon / spell notes';

      const nameCellHtml = isCustom
        ? `<div class="atk-custom-wrap">
             <input type="text" class="tbl-input" data-atk-field="name" value="${escapeAttr(atk.name)}" placeholder="Custom weapon/spell">
             <button type="button" class="p1-back-select-btn no-print" data-atk-back-select="${i}" title="Back to class weapons & spells list">▾</button>
           </div>`
        : `<select class="tbl-select atk-name-select${atk.kind === 'weapon' && atk.proficient === false ? ' is-unproficient' : ''}" data-atk-select="${i}" aria-label="Weapon or Spell">
             ${buildAttackCatalogOptionsHtml(selectedCatalogVal)}
           </select>`;

      const hitTooltip = atk.attackType === 'save'
        ? `Spell Save DC (${(atk.ability || '').toUpperCase()}). Type to override or clear for auto.`
        : atk.attackType === 'auto'
          ? 'Automatic hit / effect. Type to override or clear for auto.'
          : `Auto from ${(atk.ability || 'str').toUpperCase()}${atk.proficient === false ? ' (Not Proficient)' : ' + PB'}. Type to override or clear for auto.`;

      rowsHtml.push(`
        <tr data-atk-idx="${i}">
          <td>${nameCellHtml}</td>
          <td class="atk-hit-cell">
            <input type="text" class="tbl-input atk-hit-input" data-atk-field="hitOverride" data-atk-hit-display="${i}" value="${escapeAttr(hitVal)}" title="${escapeAttr(hitTooltip)}">
          </td>
          <td><input type="text" class="tbl-input" data-atk-field="damageCombined" data-atk-dmg-display="${i}" value="${escapeAttr(dmgDisp)}" placeholder="1d8 Slashing" title="Auto-calculated with weapon stat; type to override or clear for auto."></td>
          <td>
            <select class="tbl-select" data-atk-field="mastery" title="${escapeAttr(D.WEAPON_MASTERIES[atk.mastery] || '2024 Weapon Mastery')}">
              ${masteryOptions}
            </select>
          </td>
          <td><input type="text" class="tbl-input" data-atk-field="properties" value="${escapeAttr(atk.properties || '')}" placeholder="Properties"></td>
          <td class="atk-actions-cell no-print">
            <button type="button" class="atk-notes-btn${hasNotes ? ' has-notes' : ''}" data-open-atk-notes="${i}" title="${escapeAttr(notesBtnTitle)}" aria-label="Edit Notes">N</button><button type="button" class="row-del-btn" data-del-attack="${i}" aria-label="Delete Attack">&times;</button>
          </td>
        </tr>
      `);
    });

    for (let r = state.attacks.length; r < minRows; r++) {
      rowsHtml.push(`
        <tr class="blank-print-row" data-blank-attack="true">
          <td></td><td></td><td></td><td></td><td></td><td class="no-print"></td>
        </tr>
      `);
    }
    tbody.innerHTML = rowsHtml.join('');

    // Mobile Cards
    const mList = document.getElementById('m-attacks-list');
    if (state.attacks.length === 0) {
      mList.innerHTML = '<div class="m-empty-msg">No attacks yet. Tap + Add to choose a class weapon or spell.</div>';
    } else {
      mList.innerHTML = state.attacks.map((atk, i) => {
        const hitVal = D.calcAttackHitBonus(state, atk);
        const dmgDisp = D.calcAttackDamageDisplay(state, atk);
        const abilOpts = ['str', 'dex', 'con', 'int', 'wis', 'cha', 'none'].map(ab =>
          `<option value="${ab}" ${(atk.ability || 'str') === ab ? 'selected' : ''}>${ab.toUpperCase()}</option>`
        ).join('');
        const masteryOpts = MASTERY_LIST.map(m =>
          `<option value="${m}" ${atk.mastery === m ? 'selected' : ''}>${m || 'No Mastery'}</option>`
        ).join('');
        const isCustom = atk.kind === 'custom';
        const selectedCatalogVal = atk.kind === 'weapon' && atk.weaponName
          ? `weapon:${atk.weaponName}`
          : atk.kind === 'spell' && atk.spellName
            ? `spell:${atk.spellName}`
            : '';
        const hasNotes = !!(atk.notes && atk.notes.trim()) || !!(Number(atk.magicBonus));
        const masteryDesc = atk.mastery && D.WEAPON_MASTERIES[atk.mastery]
          ? `<div class="m-mastery-hint"><strong>${atk.mastery}:</strong> ${D.WEAPON_MASTERIES[atk.mastery]}</div>`
          : '';
        const notesPreview = atk.notes && atk.notes.trim()
          ? `<div class="m-mastery-hint"><strong>Notes:</strong> ${escapeAttr(atk.notes)}</div>`
          : '';
        return `
          <div class="m-row-card" data-atk-idx="${i}">
            <div class="m-row-top">
              ${isCustom
                ? `<input type="text" data-atk-field="name" value="${escapeAttr(atk.name)}" placeholder="Custom Weapon / Spell">`
                : `<select style="flex:1;min-height:36px;border:1px solid var(--ink-rule);background:var(--paper);padding:4px 6px;font-size:14px;font-weight:700;" data-atk-select="${i}" aria-label="Weapon or Spell">${buildAttackCatalogOptionsHtml(selectedCatalogVal)}</select>`}
              <span class="m-badge-hit" data-atk-hit-display="${i}">${escapeAttr(hitVal)}</span>
              <button type="button" class="row-del-btn" data-del-attack="${i}" aria-label="Delete">&times;</button>
            </div>
            <div class="m-row-grid">
              <select data-atk-field="ability" aria-label="Attack Ability">${abilOpts}</select>
              <select data-atk-field="mastery" aria-label="Weapon Mastery">${masteryOpts}</select>
              <input type="text" data-atk-field="damageCombined" data-atk-dmg-display="${i}" value="${escapeAttr(dmgDisp)}" placeholder="Damage & Type">
              <button type="button" class="m-atk-notes-btn${hasNotes ? ' has-notes' : ''}" data-open-atk-notes="${i}">${hasNotes ? 'Edit Notes ●' : '+ Notes'}</button>
            </div>
            <input type="text" class="d-input" data-atk-field="properties" value="${escapeAttr(atk.properties || '')}" placeholder="Properties">
            ${masteryDesc}
            ${notesPreview}
          </div>
        `;
      }).join('');
    }
  }

  function renderSpellSlots() {
    // Desktop 9-column strip
    const dStrip = document.getElementById('p2-spell-slots');
    const mStrip = document.getElementById('m-spell-slots');
    const dHtml = [];
    const mHtml = [];

    for (let lvl = 1; lvl <= 9; lvl++) {
      const k = String(lvl);
      const slot = state.spells.slots[k] || { max: 0, used: 0 };
      const max = Math.max(0, Math.min(9, Number(slot.max) || 0));
      const used = Math.max(0, Math.min(max, Number(slot.used) || 0));

      let bubbles = '';
      if (max === 0) {
        bubbles = '<span class="slot-empty-dash">—</span>';
      } else {
        for (let b = 1; b <= max; b++) {
          bubbles += `<button type="button" class="slot-bubble ${b <= used ? 'is-used' : ''}" data-slot-lvl="${k}" data-slot-idx="${b}" aria-label="Level ${lvl} Slot ${b}"></button>`;
        }
      }

      dHtml.push(`
        <div class="slot-col">
          <div class="slot-lvl-hdr">Lv ${lvl}</div>
          <div class="slot-max-row">
            <input type="number" class="slot-max-input" data-slot-max="${k}" min="0" max="9" value="${max}" aria-label="Level ${lvl} Max Slots">
          </div>
          <div class="slot-bubbles">${bubbles}</div>
        </div>
      `);

      mHtml.push(`
        <div class="m-slot-row">
          <span class="m-slot-lvl">Lv ${lvl}</span>
          <div class="m-slot-bubbles">${bubbles}</div>
          <label class="m-slot-max-wrap">Max
            <input type="number" data-slot-max="${k}" min="0" max="9" value="${max}">
          </label>
        </div>
      `);
    }

    dStrip.innerHTML = dHtml.join('');
    mStrip.innerHTML = mHtml.join('');
  }

  function renderSpells() {
    const leftBody = document.getElementById('p2-spells-left');
    const rightBody = document.getElementById('p2-spells-right');
    const rowsPerCol = 13;

    const makeRow = (sp, idx) => {
      const lvlOpts = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map(l =>
        `<option value="${l}" ${String(sp.level) === l ? 'selected' : ''}>${l === '0' ? 'C' : l}</option>`
      ).join('');
      const hasDesc = !!(sp.name && D.getSpellDetails && D.getSpellDetails(sp.name));
      return `
        <tr data-spell-idx="${idx}">
          <td class="text-center">
            <button type="button" class="spell-prep-btn ${sp.prepared ? 'is-prepared' : ''}" data-toggle-spell-prep="${idx}" aria-label="Toggle Prepared"></button>
          </td>
          <td class="text-center">
            <select class="tbl-select text-center" data-spell-field="level">${lvlOpts}</select>
          </td>
          <td><input type="text" class="tbl-input" data-spell-field="name" value="${escapeAttr(sp.name)}" placeholder="Spell name"></td>
          <td><input type="text" class="tbl-input" data-spell-field="notes" value="${escapeAttr(sp.notes)}" placeholder="C / R / Range"></td>
          <td class="atk-actions-cell no-print"><button type="button" class="atk-notes-btn${hasDesc ? ' has-notes' : ''}" data-open-spell-row-info="${idx}" title="Read ${escapeAttr(sp.name || 'spell')} description" aria-label="Read Spell Description">N</button><button type="button" class="row-del-btn" data-del-spell="${idx}" aria-label="Delete Spell">&times;</button></td>
        </tr>
      `;
    };

    const blankRow = `
      <tr class="blank-print-row" data-blank-spell="true">
        <td class="text-center"><span class="spell-prep-btn" style="pointer-events:none;opacity:0.45"></span></td>
        <td></td><td></td><td></td><td class="no-print"></td>
      </tr>
    `;

    const leftRows = [];
    const rightRows = [];
    state.spells.list.forEach((sp, i) => {
      if (i < rowsPerCol) leftRows.push(makeRow(sp, i));
      else rightRows.push(makeRow(sp, i));
    });

    while (leftRows.length < rowsPerCol) leftRows.push(blankRow);
    while (rightRows.length < rowsPerCol) rightRows.push(blankRow);

    leftBody.innerHTML = leftRows.join('');
    rightBody.innerHTML = rightRows.join('');

    // Mobile Spells List
    const mList = document.getElementById('m-spells-list');
    if (state.spells.list.length === 0) {
      mList.innerHTML = '<div class="m-empty-msg">No spells added yet. Tap + Add Spell above.</div>';
    } else {
      mList.innerHTML = state.spells.list.map((sp, i) => {
        const lvlOpts = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map(l =>
          `<option value="${l}" ${String(sp.level) === l ? 'selected' : ''}>${l === '0' ? 'Cantrip' : 'Level ' + l}</option>`
        ).join('');
        return `
          <div class="m-row-card" data-spell-idx="${i}">
            <div class="m-row-top">
              <button type="button" class="spell-prep-btn ${sp.prepared ? 'is-prepared' : ''}" style="width:20px;height:20px;" data-toggle-spell-prep="${i}" aria-label="Prepared"></button>
              <input type="text" data-spell-field="name" value="${escapeAttr(sp.name)}" placeholder="Spell Name">
              <button type="button" class="spell-desc-btn" data-open-spell-row-info="${i}" title="Read spell description">Notes</button>
              <button type="button" class="row-del-btn" data-del-spell="${i}" aria-label="Delete">&times;</button>
            </div>
            <div class="m-row-grid">
              <select data-spell-field="level">${lvlOpts}</select>
              <input type="text" data-spell-field="notes" value="${escapeAttr(sp.notes)}" placeholder="C / R / Range / Effect">
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderInventory() {
    const tbody = document.getElementById('p2-inventory-body');
    const minRows = 16;
    const rows = [];

    state.inventory.items.forEach((item, i) => {
      const isEquipped = item.autoSource === 'equippedArmor' || item.autoSource === 'equippedShield' || item.autoSource === 'equippedWeapon';
      const notesPlaceholder = item.autoSource === 'equippedArmor'
        ? 'Armor notes...'
        : item.autoSource === 'equippedShield'
          ? 'Shield notes...'
          : item.autoSource === 'equippedWeapon'
            ? 'Weapon stats & notes...'
            : 'Add notes...';
      rows.push(`
        <tr data-item-idx="${i}"${isEquipped ? ' class="is-equipped-gear"' : ''}>
          <td><input type="text" class="tbl-input${isEquipped ? ' inv-equipped-name' : ''}" data-item-field="name" value="${escapeAttr(item.name)}" placeholder="Item name"></td>
          <td><input type="number" class="tbl-input text-center" data-item-field="qty" min="0" value="${escapeAttr(item.qty)}"></td>
          <td><input type="number" class="tbl-input text-center" data-item-field="weight" min="0" step="0.1" value="${escapeAttr(item.weight)}"></td>
          <td><input type="text" class="tbl-input inv-notes-input" data-item-field="notes" value="${escapeAttr(item.notes)}" placeholder="${notesPlaceholder}" aria-label="${escapeAttr(item.name || 'Item')} Notes"></td>
          <td class="no-print"><button type="button" class="row-del-btn" data-del-item="${i}" aria-label="Delete Item">&times;</button></td>
        </tr>
      `);
    });

    for (let r = state.inventory.items.length; r < minRows; r++) {
      rows.push(`
        <tr class="blank-print-row" data-blank-item="true">
          <td></td><td></td><td></td><td></td><td class="no-print"></td>
        </tr>
      `);
    }
    tbody.innerHTML = rows.join('');

    // Mobile Inventory
    const mList = document.getElementById('m-inventory-list');
    if (state.inventory.items.length === 0) {
      mList.innerHTML = '<div class="m-empty-msg">No items listed. Tap + Add Item above.</div>';
    } else {
      mList.innerHTML = state.inventory.items.map((item, i) => {
        const isEquipped = item.autoSource === 'equippedArmor' || item.autoSource === 'equippedShield' || item.autoSource === 'equippedWeapon';
        const notesPlaceholder = item.autoSource === 'equippedArmor'
          ? 'Armor notes (e.g. +1, Mithral, fitted)...'
          : item.autoSource === 'equippedShield'
            ? 'Shield notes (e.g. +1, emblem)...'
            : item.autoSource === 'equippedWeapon'
              ? 'Weapon stats & notes...'
              : 'Notes';
        return `
        <div class="m-row-card${isEquipped ? ' is-equipped-gear' : ''}" data-item-idx="${i}">
          <div class="m-row-top">
            <input type="text" data-item-field="name" value="${escapeAttr(item.name)}" placeholder="Item Name">
            ${isEquipped ? '<span class="m-equipped-pill">Equipped</span>' : ''}
            <button type="button" class="row-del-btn" data-del-item="${i}" aria-label="Delete">&times;</button>
          </div>
          <div class="m-row-grid">
            <input type="number" data-item-field="qty" min="0" value="${escapeAttr(item.qty)}" placeholder="Qty">
            <input type="number" data-item-field="weight" min="0" step="0.1" value="${escapeAttr(item.weight)}" placeholder="Weight (lb)">
          </div>
          <input type="text" class="d-input" data-item-field="notes" value="${escapeAttr(item.notes)}" placeholder="${notesPlaceholder}">
        </div>
      `;
      }).join('');
    }
  }

  // --- Drawer Ability Score Methods (Standard Array / Point Buy / Manual) ---

  function calcPointBuySpent() {
    return D.ABILITIES.reduce((sum, a) => {
      const base = Math.max(8, Math.min(15, Number(state.meta.abilityBase[a.key]) || 8));
      return sum + (D.POINT_BUY_COSTS[base] ?? 0);
    }, 0);
  }

  function applyBasePlusBonusToAbilities() {
    D.ABILITIES.forEach(a => {
      const base = Number(state.meta.abilityBase[a.key]) || 10;
      const bonus = Number(state.meta.abilityBonus[a.key]) || 0;
      state.abilities[a.key] = Math.max(1, Math.min(30, base + bonus));
    });
  }

  function renderAbilityDrawer() {
    const method = state.meta.abilityMethod || 'manual';
    document.querySelectorAll('[data-ability-method]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-ability-method') === method);
    });

    const statusEl = document.getElementById('ability-method-status');
    const editorEl = document.getElementById('d-abilities-editor');
    const asiBox = document.getElementById('d-asi-helper');

    if (method === 'standard') {
      asiBox.hidden = false;
      const usedCounts = {};
      D.ABILITIES.forEach(a => {
        const v = Number(state.meta.abilityBase[a.key]);
        if (D.STANDARD_ARRAY.includes(v)) usedCounts[v] = (usedCounts[v] || 0) + 1;
      });
      const dupes = Object.keys(usedCounts).filter(k => usedCounts[k] > 1);
      const remaining = D.STANDARD_ARRAY.filter(v => !usedCounts[v]);

      statusEl.innerHTML = dupes.length
        ? `<strong>Duplicate value(s):</strong> ${dupes.join(', ')}. Each Standard Array value (15, 14, 13, 12, 10, 8) should be used once.`
        : remaining.length
          ? `<strong>Unassigned:</strong> ${remaining.join(', ')}`
          : `<strong>Standard Array complete!</strong> (15, 14, 13, 12, 10, 8 assigned)`;

      editorEl.innerHTML = D.ABILITIES.map(a => {
        const base = Number(state.meta.abilityBase[a.key]) || 10;
        const bonus = Number(state.meta.abilityBonus[a.key]) || 0;
        const total = state.abilities[a.key];
        const mod = D.formatMod(D.calcModifier(total));
        const opts = D.STANDARD_ARRAY.map(v => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('');
        return `
          <div class="d-abil-row">
            <span class="d-abil-name">${a.abbr}</span>
            <select class="d-select" data-sa-select="${a.key}">${opts}</select>
            <span class="d-abil-total">${bonus ? `+${bonus} = ` : ''}<strong>${total}</strong></span>
            <span class="d-abil-mod">${mod}</span>
          </div>
        `;
      }).join('');
    } else if (method === 'pointbuy') {
      asiBox.hidden = false;
      const spent = calcPointBuySpent();
      const rem = D.POINT_BUY_BUDGET - spent;
      statusEl.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span><strong>Point Buy:</strong> ${rem} / ${D.POINT_BUY_BUDGET} pts remaining ${rem < 0 ? '(Over budget!)' : ''}</span>
        <button type="button" class="d-btn-sm" id="btn-reset-pointbuy" style="padding:2px 7px;font-size:11px;">Reset to 8s</button>
      </div>`;

      editorEl.innerHTML = D.ABILITIES.map(a => {
        const base = Math.max(8, Math.min(15, Number(state.meta.abilityBase[a.key]) || 8));
        const bonus = Number(state.meta.abilityBonus[a.key]) || 0;
        const total = state.abilities[a.key];
        const mod = D.formatMod(D.calcModifier(total));
        return `
          <div class="d-abil-row">
            <span class="d-abil-name">${a.abbr}</span>
            <div class="d-pb-stepper">
              <button type="button" data-pb-step="${a.key}" data-pb-delta="-1" ${base <= 8 ? 'disabled' : ''}>−</button>
              <span>${base}</span>
              <button type="button" data-pb-step="${a.key}" data-pb-delta="1" ${base >= 15 ? 'disabled' : ''}>+</button>
            </div>
            <span class="d-abil-total">${bonus ? `+${bonus} = ` : ''}<strong>${total}</strong></span>
            <span class="d-abil-mod">${mod}</span>
          </div>
        `;
      }).join('');
    } else {
      asiBox.hidden = true;
      statusEl.innerHTML = '<strong>Manual Entry:</strong> Enter rolled or custom ability scores directly (1–30).';
      editorEl.innerHTML = D.ABILITIES.map(a => {
        const total = state.abilities[a.key];
        const mod = D.formatMod(D.calcModifier(total));
        return `
          <div class="d-abil-row">
            <span class="d-abil-name">${a.abbr}</span>
            <input type="number" class="d-input text-center" data-manual-abil="${a.key}" min="1" max="30" value="${total}">
            <span class="d-abil-total">Score</span>
            <span class="d-abil-mod">${mod}</span>
          </div>
        `;
      }).join('');
    }

    // Ability Bonus/Adjustment Controls in Drawer (supports negative or positive adjustments)
    const asiGrid = document.getElementById('d-asi-controls');
    asiGrid.innerHTML = D.ABILITIES.map(a => {
      const b = Number(state.meta.abilityBonus[a.key]) || 0;
      const disp = b === 0 ? '0' : D.formatMod(b);
      return `
        <div class="d-asi-item">
          <span>${a.abbr}</span>
          <div class="d-pb-stepper" style="gap:3px;">
            <button type="button" data-abil-step="${a.key}" data-abil-dir="-1" style="width:22px;height:22px;font-size:12px;">−</button>
            <span style="min-width:22px;font-size:11.5px;">${disp}</span>
            <button type="button" data-abil-step="${a.key}" data-abil-dir="1" style="width:22px;height:22px;font-size:12px;">+</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Drawer & Mobile Preset Dropdowns Setup ---

  function populateDrawerPresets() {
    const classOpts = Object.keys(D.CLASSES).map(c => `<option value="${c}">${c}</option>`).join('');
    const speciesOpts = Object.keys(D.SPECIES).map(s => `<option value="${s}">${s}</option>`).join('');
    const bgOptsDrawer = Object.keys(D.BACKGROUNDS).map(b => `<option value="${b}">${b} (${D.BACKGROUNDS[b].feat})</option>`).join('');
    const bgOptsMobile = Object.keys(D.BACKGROUNDS).map(b => `<option value="${b}">${b}</option>`).join('');
    const alignOpts = D.ALIGNMENTS.map(al => `<option value="${al}">${al}</option>`).join('');

    // Drawer Selects
    document.getElementById('d-class-preset').innerHTML = '<option value="">— None / Clear —</option>' + classOpts;
    document.getElementById('d-species-preset').innerHTML = '<option value="">— None / Clear —</option>' + speciesOpts;
    document.getElementById('d-background-preset').innerHTML = '<option value="">— None / Clear —</option>' + bgOptsDrawer;
    document.getElementById('d-alignment-preset').innerHTML = '<option value="">— None / Clear —</option>' + alignOpts;

    // Desktop Page 1 Native Selects (always re-openable on Windows/macOS + Custom...)
    const p1Class = document.getElementById('p1-class-select');
    if (p1Class) p1Class.innerHTML = '<option value="">—</option>' + classOpts + '<option value="__custom__">Custom…</option>';
    const p1Species = document.getElementById('p1-species-select');
    if (p1Species) p1Species.innerHTML = '<option value="">—</option>' + speciesOpts + '<option value="__custom__">Custom…</option>';
    const p1Bg = document.getElementById('p1-background-select');
    if (p1Bg) p1Bg.innerHTML = '<option value="">—</option>' + bgOptsMobile + '<option value="__custom__">Custom…</option>';
    const p1Align = document.getElementById('p1-alignment-select');
    if (p1Align) p1Align.innerHTML = '<option value="">—</option>' + alignOpts + '<option value="__custom__">Custom…</option>';

    // Mobile Native Selects (always re-openable with all options + Custom...)
    const mClass = document.getElementById('m-class-select');
    if (mClass) mClass.innerHTML = '<option value="">— Select Class —</option>' + classOpts + '<option value="__custom__">Custom…</option>';
    const mSpecies = document.getElementById('m-species-select');
    if (mSpecies) mSpecies.innerHTML = '<option value="">— Select Species —</option>' + speciesOpts + '<option value="__custom__">Custom…</option>';
    const mBg = document.getElementById('m-background-select');
    if (mBg) mBg.innerHTML = '<option value="">— Select Origin —</option>' + bgOptsMobile + '<option value="__custom__">Custom…</option>';
    const mAlign = document.getElementById('m-alignment-select');
    if (mAlign) mAlign.innerHTML = '<option value="">— Select —</option>' + alignOpts + '<option value="__custom__">Custom…</option>';

    // Armor dropdowns (Desktop Page 1, Mobile Combat tab, Drawer) — grouped & proficiency-aware
    lastArmorSelectSig = '';
    renderArmorDropdowns();

    // Portrait Layer Dropdowns (Desktop Page 1 & Mobile Gear/Bio) — wired to exact PNG filenames
    const layerCatalogs = {
      armor: D.PORTRAIT_ASSETS.armorFiles,
      facialHair: D.PORTRAIT_ASSETS.facialHairFiles,
      hair: D.PORTRAIT_ASSETS.hairFiles,
      headgear: D.PORTRAIT_ASSETS.headgearFiles
    };
    document.querySelectorAll('[data-portrait-layer]').forEach(sel => {
      const key = sel.getAttribute('data-portrait-layer');
      const list = layerCatalogs[key] || [];
      sel.innerHTML = list.map(item =>
        `<option value="${escapeAttr(item.file)}">${escapeAttr(item.label)}</option>`
      ).join('');
    });

    // Inline Datalists for Desktop free-entry inputs
    const dlClasses = document.getElementById('datalist-classes');
    if (dlClasses) dlClasses.innerHTML = Object.keys(D.CLASSES).map(c => `<option value="${c}">`).join('');
    const dlSpecies = document.getElementById('datalist-species');
    if (dlSpecies) dlSpecies.innerHTML = Object.keys(D.SPECIES).map(s => `<option value="${s}">`).join('');
    const dlBgs = document.getElementById('datalist-backgrounds');
    if (dlBgs) dlBgs.innerHTML = Object.keys(D.BACKGROUNDS).map(b => `<option value="${b}">`).join('');
    const dlAlign = document.getElementById('datalist-alignments');
    if (dlAlign) dlAlign.innerHTML = D.ALIGNMENTS.map(a => `<option value="${a}">`).join('');

    // Weapons
    const weapSel = document.getElementById('d-weapon-preset');
    weapSel.innerHTML = D.WEAPONS.map((w, idx) =>
      `<option value="${idx}">${w.name} (${w.damage} ${w.damageType}${w.mastery ? ', ' + w.mastery : ''})</option>`
    ).join('');
    updateWeaponPreview();

    // Mastery Reference
    const mRef = document.getElementById('d-mastery-ref');
    mRef.innerHTML = Object.entries(D.WEAPON_MASTERIES).map(([name, desc]) =>
      `<div><strong>${name}:</strong> ${desc}</div>`
    ).join('');

    // Origin Feats
    const featSel = document.getElementById('d-origin-feat-preset');
    featSel.innerHTML = D.ORIGIN_FEATS.map((f, idx) =>
      `<option value="${idx}">${f.name}</option>`
    ).join('');
    updateFeatPreview();
  }

  function populateSubclassDropdown() {
    const subSel = document.getElementById('d-subclass-preset');
    const p1SubSel = document.getElementById('p1-subclass-select');
    const mSubSel = document.getElementById('m-subclass-select');
    const dlSub = document.getElementById('datalist-subclasses');
    const cls = D.CLASSES[state.identity.class];

    if (cls && cls.subclasses) {
      const subOpts = cls.subclasses.map(sc => `<option value="${sc}">${sc}</option>`).join('');
      if (subSel) subSel.innerHTML = '<option value="">— Select Subclass —</option>' + subOpts;
      if (p1SubSel) p1SubSel.innerHTML = '<option value="">—</option>' + subOpts + '<option value="__custom__">Custom…</option>';
      if (mSubSel) mSubSel.innerHTML = '<option value="">— Select Subclass —</option>' + subOpts + '<option value="__custom__">Custom…</option>';
      if (dlSub) dlSub.innerHTML = cls.subclasses.map(sc => `<option value="${sc}">`).join('');
    } else {
      if (subSel) subSel.innerHTML = '<option value="">— Custom Subclass —</option>';
      if (p1SubSel) p1SubSel.innerHTML = '<option value="">—</option><option value="__custom__">Custom…</option>';
      if (mSubSel) mSubSel.innerHTML = '<option value="">— Select Class First —</option><option value="__custom__">Custom…</option>';
      if (dlSub) dlSub.innerHTML = '';
    }
  }

  function syncDesktopSelectWithCustom(prefix, value, validList) {
    const sel = document.getElementById(`${prefix}-select`);
    const wrap = document.getElementById(`${prefix}-custom-wrap`);
    const inp = document.getElementById(`${prefix}-custom`);
    if (!sel || !wrap || !inp) return;
    if (!value) {
      if (document.activeElement !== inp) {
        sel.value = '';
        sel.hidden = false;
        wrap.hidden = true;
      }
    } else if (validList.includes(value)) {
      sel.value = value;
      sel.hidden = false;
      wrap.hidden = true;
    } else {
      sel.value = '__custom__';
      sel.hidden = true;
      wrap.hidden = false;
    }
  }

  function syncMobileSelectWithCustom(selectId, customInputId, value, validList) {
    const sel = document.getElementById(selectId);
    const inp = document.getElementById(customInputId);
    if (!sel || !inp) return;
    if (!value) {
      if (sel.value !== '__custom__' || document.activeElement !== inp) {
        sel.value = '';
        inp.hidden = true;
      }
    } else if (validList.includes(value)) {
      sel.value = value;
      inp.hidden = true;
    } else {
      sel.value = '__custom__';
      inp.hidden = false;
    }
  }

  function syncDrawerPresetSelectors() {
    const classNames = Object.keys(D.CLASSES);
    const speciesNames = Object.keys(D.SPECIES);
    const bgNames = Object.keys(D.BACKGROUNDS);

    const classSel = document.getElementById('d-class-preset');
    if (classSel) classSel.value = D.CLASSES[state.identity.class] ? state.identity.class : '';

    populateSubclassDropdown();
    const cls = D.CLASSES[state.identity.class];
    const validSubs = (cls && cls.subclasses) ? cls.subclasses : [];
    const subSel = document.getElementById('d-subclass-preset');
    if (subSel) subSel.value = validSubs.includes(state.identity.subclass) ? state.identity.subclass : '';

    const spSel = document.getElementById('d-species-preset');
    if (spSel) spSel.value = D.SPECIES[state.identity.species] ? state.identity.species : '';

    const bgSel = document.getElementById('d-background-preset');
    if (bgSel) bgSel.value = D.BACKGROUNDS[state.identity.background] ? state.identity.background : '';

    const alignSel = document.getElementById('d-alignment-preset');
    if (alignSel) alignSel.value = D.ALIGNMENTS.includes(state.identity.alignment) ? state.identity.alignment : '';

    // Sync Desktop Page 1 Selects + Custom Inputs
    syncDesktopSelectWithCustom('p1-class', state.identity.class, classNames);
    syncDesktopSelectWithCustom('p1-subclass', state.identity.subclass, validSubs);
    syncDesktopSelectWithCustom('p1-species', state.identity.species, speciesNames);
    syncDesktopSelectWithCustom('p1-background', state.identity.background, bgNames);
    syncDesktopSelectWithCustom('p1-alignment', state.identity.alignment, D.ALIGNMENTS);

    // Sync Mobile Selects + Custom Inputs
    syncMobileSelectWithCustom('m-class-select', 'm-class-custom', state.identity.class, classNames);
    syncMobileSelectWithCustom('m-subclass-select', 'm-subclass-custom', state.identity.subclass, validSubs);
    syncMobileSelectWithCustom('m-species-select', 'm-species-custom', state.identity.species, speciesNames);
    syncMobileSelectWithCustom('m-background-select', 'm-background-custom', state.identity.background, bgNames);
    syncMobileSelectWithCustom('m-alignment-select', 'm-alignment-custom', state.identity.alignment, D.ALIGNMENTS);

    // Show Class Notes button next to Class whenever a 2024 Class is selected
    const hasClsDef = !!D.CLASSES[state.identity.class];
    ['p1-class-notes-btn', 'm-class-notes-btn', 'd-class-notes-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.hidden = !hasClsDef;
    });

    // Show Subclass Notes button next to Subclass whenever a 2024 Subclass is selected
    const hasSubDef = !!D.SUBCLASS_DATA[state.identity.subclass];
    ['p1-subclass-notes-btn', 'm-subclass-notes-btn', 'd-subclass-notes-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.hidden = !hasSubDef;
    });

    // Show Species Notes button next to Species whenever a 2024 Species is selected
    const hasSpDef = !!D.SPECIES[state.identity.species];
    ['p1-species-notes-btn', 'm-species-notes-btn', 'd-species-notes-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.hidden = !hasSpDef;
    });

    // Show Origin Notes button next to Background (Origin) whenever a 2024 Origin is selected
    const hasBgDef = !!D.BACKGROUNDS[state.identity.background];
    ['p1-bg-notes-btn', 'm-bg-notes-btn', 'd-bg-notes-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.hidden = !hasBgDef;
    });
  }

  // --- Cascading 2024 Choice Helpers (Cleanly Reset Dependent Choices When Changing) ---

  function replaceAutoLine(text, oldLine, newLine) {
    let lines = String(text || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (oldLine) {
      lines = lines.filter(l => l !== oldLine.trim());
    }
    if (newLine && !lines.includes(newLine.trim())) {
      lines.unshift(newLine.trim());
    }
    return lines.join('\n');
  }

  function replaceCommaToken(text, oldToken, newToken) {
    let items = String(text || '').split(',').map(s => s.trim()).filter(Boolean);
    if (oldToken) {
      items = items.filter(s => s.toLowerCase() !== oldToken.toLowerCase());
    }
    if (newToken && !items.some(s => s.toLowerCase() === newToken.toLowerCase())) {
      items.push(newToken);
    }
    return items.join(', ');
  }

  function syncLevel1HPForConChange(oldConMod, newConMod) {
    if (state.identity.level !== 1 || oldConMod === newConMod) return;
    const cls = D.CLASSES[state.identity.class];
    if (!cls) return;
    const dieMax = parseInt(cls.hitDie.slice(1), 10) || 8;
    const oldExpected = Math.max(1, dieMax + oldConMod);
    if (state.combat.hp.max === oldExpected) {
      const nextHp = Math.max(1, dieMax + newConMod);
      state.combat.hp.max = nextHp;
      if (state.combat.hp.current === oldExpected) {
        state.combat.hp.current = nextHp;
      }
    }
  }

  function adjustAbilityBonus(key, delta) {
    if (!state.meta.abilityBonus) {
      state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    }
    if (!state.meta.abilityBase) {
      state.meta.abilityBase = Object.assign({}, state.abilities);
    }
    const base = Number(state.meta.abilityBase[key]) || 10;
    const curBonus = Number(state.meta.abilityBonus[key]) || 0;
    const nextTotal = base + curBonus + delta;
    if (nextTotal < 1 || nextTotal > 30) return;

    const oldConMod = D.calcModifier(state.abilities.con);
    state.meta.abilityBonus[key] = curBonus + delta;
    applyBasePlusBonusToAbilities();
    const newConMod = D.calcModifier(state.abilities.con);
    syncLevel1HPForConChange(oldConMod, newConMod);

    persistState();
    syncBoundInputs();
    renderAbilityDrawer();
    updateDerivedUI();
  }

  function maybeApplyClassStatLine(force) {
    const clsName = state.identity.class;
    const clsDef = D.CLASSES[clsName];
    if (!clsDef || !clsDef.recommendedStats) return false;
    if (!force && !state.identity.species) return false;
    if (!force && state.meta.appliedStatLineClass === clsName) return false;

    const oldConMod = D.calcModifier(state.abilities.con);
    state.meta.abilityBase = Object.assign({}, clsDef.recommendedStats);
    state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    if (state.meta.appliedBgAbilities && typeof state.meta.appliedBgAbilities === 'object') {
      Object.entries(state.meta.appliedBgAbilities).forEach(([k, v]) => {
        if (Object.prototype.hasOwnProperty.call(state.meta.abilityBonus, k)) {
          state.meta.abilityBonus[k] = Number(v) || 0;
        }
      });
    }
    state.meta.abilityMethod = 'standard';
    applyBasePlusBonusToAbilities();
    state.meta.appliedStatLineClass = clsName;

    const newConMod = D.calcModifier(state.abilities.con);
    const toughBonus = Number(state.meta.appliedBgHpBonus) || 0;
    if (state.identity.level === 1) {
      const dieMax = parseInt(clsDef.hitDie.slice(1), 10) || 8;
      const oldExpected = Math.max(1, dieMax + oldConMod + toughBonus);
      if (state.combat.hp.max === 10 + toughBonus || state.combat.hp.max === 10 || state.combat.hp.max === oldExpected) {
        const hp1 = Math.max(1, dieMax + newConMod + toughBonus);
        state.combat.hp.max = hp1;
        state.combat.hp.current = hp1;
      }
    }
    return true;
  }

  function applyClassSelection(newClass, applyDefaults) {
    const prevApplied = state.meta.appliedClass || '';
    const prevClsDef = D.CLASSES[prevApplied];
    const newClsDef = D.CLASSES[newClass];
    const classChanged = newClass !== state.identity.class;

    state.identity.class = newClass;

    // Reset Subclass if it no longer applies to the newly chosen class
    if (classChanged) {
      const validSubs = (newClsDef && newClsDef.subclasses) ? newClsDef.subclasses : [];
      if (state.identity.subclass && !validSubs.includes(state.identity.subclass)) {
        syncSubclassToSheet('');
        state.identity.subclass = '';
      }
      if (!newClsDef) {
        state.meta.appliedStatLineClass = '';
      }
    }

    let statLineApplied = false;
    if (applyDefaults) {
      // Remove previously auto-inserted class starter features line
      const oldFeaturesLine = prevClsDef ? prevClsDef.level1Features : '';
      const newFeaturesLine = newClsDef ? newClsDef.level1Features : '';
      state.features.classFeatures = replaceAutoLine(state.features.classFeatures, oldFeaturesLine, newFeaturesLine);

      if (newClsDef) {
        // Update Saving Throw proficiencies to the new class
        D.ABILITIES.forEach(a => {
          state.proficiencies.savingThrows[a.key] = newClsDef.saves.includes(a.key);
        });
        state.combat.hitDice = `${state.identity.level}${newClsDef.hitDie}`;
        state.proficiencies.armor = newClsDef.armorProf;
        state.proficiencies.weapons = newClsDef.weaponProf;
        // Update or clear spellcasting ability (e.g., Wizard -> Fighter clears INT)
        state.spells.spellcastingAbility = newClsDef.spellAbility || '';

        // Auto-fill 2024 PHB class stat line once both Class and Species are chosen
        statLineApplied = maybeApplyClassStatLine(false);

        // Update Level 1 starter HP if still at default 10 or previous class's L1 HP
        const conMod = D.calcModifier(state.abilities.con);
        const prevDieMax = prevClsDef ? (parseInt(prevClsDef.hitDie.slice(1), 10) || 8) : null;
        const prevExpectedL1 = prevDieMax ? Math.max(1, prevDieMax + conMod) : null;
        const newDieMax = parseInt(newClsDef.hitDie.slice(1), 10) || 8;
        if (state.identity.level === 1 && (state.combat.hp.max === 10 || (prevExpectedL1 !== null && state.combat.hp.max === prevExpectedL1) || statLineApplied)) {
          const hp1 = Math.max(1, newDieMax + conMod);
          state.combat.hp.max = hp1;
          state.combat.hp.current = hp1;
        }
        state.meta.appliedClass = newClass;
      } else {
        // Cleared to blank / custom: reset old class-applied saves & spellcasting
        if (prevClsDef) {
          D.ABILITIES.forEach(a => { state.proficiencies.savingThrows[a.key] = false; });
          if (state.spells.spellcastingAbility === prevClsDef.spellAbility) {
            state.spells.spellcastingAbility = '';
          }
        }
        state.meta.appliedClass = '';
        state.meta.appliedStatLineClass = '';
      }
    }

    persistState();
    renderAll();
    return statLineApplied;
  }

  function syncSubclassToSheet(subName) {
    const prevApplied = state.meta.appliedSubclass || '';
    const prevSubDef = D.SUBCLASS_DATA[prevApplied];
    const newSubDef = D.SUBCLASS_DATA[subName];
    const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));

    // 1. Update Class Features box with level-applicable subclass features
    const oldSubLine = state.meta.appliedSubclassFeatureLine || '';
    const unlockedFeats = newSubDef ? D.getSubclassFeaturesForLevel(subName, lvl) : [];
    const newSubLine = unlockedFeats.length > 0
      ? `${subName}: ${unlockedFeats.map(f => `${f.name} (Lv ${f.level})`).join(', ')}`
      : '';
    state.features.classFeatures = replaceAutoLine(state.features.classFeatures, oldSubLine, newSubLine);
    state.meta.appliedSubclassFeatureLine = newSubLine;

    // 2. Sync Always Prepared Subclass Spells for current level
    state.spells.list = (state.spells.list || []).filter(sp => !(sp && sp.autoSource === 'subclassSpell'));
    if (newSubDef) {
      const unlockedSpells = D.getSubclassSpellsForLevel(subName, lvl);
      const existingNames = new Set(state.spells.list.map(s => String(s.name || '').trim().toLowerCase()));
      unlockedSpells.forEach(sp => {
        if (!existingNames.has(sp.name.toLowerCase())) {
          state.spells.list.push({
            name: sp.name,
            level: Number(sp.level) || 0,
            prepared: true,
            notes: sp.notes || subName,
            autoSource: 'subclassSpell'
          });
          existingNames.add(sp.name.toLowerCase());
        }
      });
    }

    // 3. Subclass Spellcasting Ability & 1/3-Caster Spell Slots (Eldritch Knight / Arcane Trickster)
    if (state.meta.appliedSubclassSpellAbil && (!newSubDef || !newSubDef.spellAbility || lvl < 3)) {
      const clsDef = D.CLASSES[state.identity.class];
      state.spells.spellcastingAbility = (clsDef && clsDef.spellAbility) || '';
      state.meta.appliedSubclassSpellAbil = false;
    }
    if (newSubDef && newSubDef.spellAbility && lvl >= 3) {
      state.spells.spellcastingAbility = newSubDef.spellAbility;
      state.meta.appliedSubclassSpellAbil = true;
      const thirdArr = D.THIRD_CASTER_SLOTS[lvl] || [];
      for (let i = 1; i <= 9; i++) {
        const curSlot = state.spells.slots[String(i)] || { max: 0, used: 0 };
        state.spells.slots[String(i)] = {
          max: thirdArr[i - 1] || 0,
          used: Math.min(curSlot.used || 0, thirdArr[i - 1] || 0)
        };
      }
    }

    // 4. Subclass Armor / Weapon Proficiencies (e.g., College of Valor at Lv 3+)
    if (prevSubDef && prevSubDef.armorProf) {
      prevSubDef.armorProf.split(',').forEach(tok => {
        state.proficiencies.armor = replaceCommaToken(state.proficiencies.armor, tok.trim(), '');
      });
    }
    if (prevSubDef && prevSubDef.weaponProf) {
      prevSubDef.weaponProf.split(',').forEach(tok => {
        state.proficiencies.weapons = replaceCommaToken(state.proficiencies.weapons, tok.trim(), '');
      });
    }
    if (newSubDef && lvl >= 3) {
      if (newSubDef.armorProf) {
        newSubDef.armorProf.split(',').forEach(tok => {
          state.proficiencies.armor = replaceCommaToken(state.proficiencies.armor, '', tok.trim());
        });
      }
      if (newSubDef.weaponProf) {
        newSubDef.weaponProf.split(',').forEach(tok => {
          state.proficiencies.weapons = replaceCommaToken(state.proficiencies.weapons, '', tok.trim());
        });
      }
    }

    // 5. Subclass HP-per-level bonus (Draconic Sorcery: +1 HP/level at Lv 3+)
    const oldSubHp = Number(state.meta.appliedSubclassHpBonus) || 0;
    if (oldSubHp > 0) {
      const wasFull = state.combat.hp.current === state.combat.hp.max;
      state.combat.hp.max = Math.max(1, (Number(state.combat.hp.max) || 1) - oldSubHp);
      if (wasFull) state.combat.hp.current = state.combat.hp.max;
      state.meta.appliedSubclassHpBonus = 0;
    }
    if (newSubDef && newSubDef.hpPerLevel && lvl >= 3) {
      const addHp = newSubDef.hpPerLevel * lvl;
      const wasFull = state.combat.hp.current === state.combat.hp.max;
      state.combat.hp.max = (Number(state.combat.hp.max) || 0) + addHp;
      if (wasFull) state.combat.hp.current = state.combat.hp.max;
      state.meta.appliedSubclassHpBonus = addHp;
    }

    state.meta.appliedSubclass = newSubDef ? subName : '';
  }

  function applySubclassSelection(newSub) {
    state.identity.subclass = newSub;
    syncSubclassToSheet(newSub);
    persistState();
    renderAll();
  }

  function applySpeciesSelection(newSpecies, applyDefaults) {
    const prevApplied = state.meta.appliedSpecies || '';
    const prevSpDef = D.SPECIES[prevApplied];
    const newSpDef = D.SPECIES[newSpecies];

    state.identity.species = newSpecies;
    ensurePortraitState().species = D.resolveSpeciesPortraitFile(newSpecies);

    let statLineApplied = false;
    if (applyDefaults) {
      state.features.speciesTraits = replaceAutoLine(
        state.features.speciesTraits,
        prevSpDef ? prevSpDef.traits : '',
        newSpDef ? newSpDef.traits : ''
      );
      if (newSpDef) {
        state.combat.speed = newSpDef.speed;
        state.meta.appliedSpecies = newSpecies;
      } else {
        if (prevSpDef) state.combat.speed = 30;
        state.meta.appliedSpecies = '';
      }
      // Auto-fill 2024 PHB class stat line once both Class and Species are chosen
      statLineApplied = maybeApplyClassStatLine(false);
    }

    persistState();
    renderAll();
    return statLineApplied;
  }

  function applyOriginAbilitySplit(newSplit) {
    if (!state.meta.abilityBonus) {
      state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
    }
    if (!state.meta.abilityBase) {
      state.meta.abilityBase = {};
      D.ABILITIES.forEach(a => {
        const cur = Number(state.abilities[a.key]) || 10;
        const b = Number(state.meta.abilityBonus[a.key]) || 0;
        state.meta.abilityBase[a.key] = Math.max(1, cur - b);
      });
    }
    const oldConMod = D.calcModifier(state.abilities.con);
    // Revert previous origin ability bonuses
    if (state.meta.appliedBgAbilities && typeof state.meta.appliedBgAbilities === 'object') {
      Object.entries(state.meta.appliedBgAbilities).forEach(([k, v]) => {
        if (Object.prototype.hasOwnProperty.call(state.meta.abilityBonus, k)) {
          state.meta.abilityBonus[k] = (Number(state.meta.abilityBonus[k]) || 0) - (Number(v) || 0);
        }
      });
    }
    // Apply new origin ability bonuses
    if (newSplit && typeof newSplit === 'object') {
      Object.entries(newSplit).forEach(([k, v]) => {
        if (Object.prototype.hasOwnProperty.call(state.meta.abilityBonus, k)) {
          state.meta.abilityBonus[k] = (Number(state.meta.abilityBonus[k]) || 0) + (Number(v) || 0);
        }
      });
      state.meta.appliedBgAbilities = Object.assign({}, newSplit);
    } else {
      state.meta.appliedBgAbilities = null;
    }
    applyBasePlusBonusToAbilities();
    syncLevel1HPForConChange(oldConMod, D.calcModifier(state.abilities.con));
  }

  function applyOriginEquipment(bgDef, mode) {
    state.inventory = state.inventory || { coins: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }, items: [] };
    if (!Array.isArray(state.inventory.items)) state.inventory.items = [];

    // Remove previous origin equipment items
    state.inventory.items = state.inventory.items.filter(it => !(it && it.autoSource === 'originEquipment'));

    // Revert previous origin starting gold
    const prevGold = Number(state.meta.appliedBgGold) || 0;
    if (prevGold > 0) {
      state.inventory.coins.gp = Math.max(0, (Number(state.inventory.coins.gp) || 0) - prevGold);
    }

    if (!bgDef) {
      state.meta.appliedBgGold = 0;
      state.meta.appliedBgEquipMode = 'A';
      return;
    }

    const equipMode = mode === 'B' ? 'B' : 'A';
    state.meta.appliedBgEquipMode = equipMode;

    if (equipMode === 'B') {
      state.inventory.coins.gp = (Number(state.inventory.coins.gp) || 0) + 50;
      state.meta.appliedBgGold = 50;
    } else {
      const equipList = Array.isArray(bgDef.equipment) ? bgDef.equipment : [];
      equipList.forEach(item => {
        state.inventory.items.push({
          name: item.name,
          qty: Number(item.qty) || 1,
          weight: Number(item.weight) || 0,
          notes: item.notes || '',
          autoSource: 'originEquipment'
        });
      });
      const startGp = Number(bgDef.gold) || 0;
      state.inventory.coins.gp = (Number(state.inventory.coins.gp) || 0) + startGp;
      state.meta.appliedBgGold = startGp;
    }
  }

  function applyBackgroundSelection(newBg, applyDefaults) {
    const prevApplied = state.meta.appliedBackground || '';
    const prevBgDef = D.BACKGROUNDS[prevApplied];
    const newBgDef = D.BACKGROUNDS[newBg];

    state.identity.background = newBg;

    if (applyDefaults) {
      // 1. Revert previous background's 2 auto-granted skills (keeping expertise untouched)
      if (prevBgDef) {
        prevBgDef.skills.forEach(sk => {
          if (state.proficiencies.skills[sk] === 'proficient') {
            state.proficiencies.skills[sk] = 'none';
          }
        });
      }

      // 2. Update Origin Feat & mechanical bonuses (Tough +2 HP/lvl, Alert +PB Init)
      const oldHpBonus = Number(state.meta.appliedBgHpBonus) || 0;
      if (oldHpBonus > 0) {
        const wasFull = state.combat.hp.current === state.combat.hp.max;
        state.combat.hp.max = Math.max(1, (Number(state.combat.hp.max) || 1) - oldHpBonus);
        if (wasFull) state.combat.hp.current = state.combat.hp.max;
        state.meta.appliedBgHpBonus = 0;
      }
      const oldInitBonus = Number(state.meta.appliedBgInitBonus) || 0;
      if (oldInitBonus > 0) {
        state.combat.initiativeBonus = (Number(state.combat.initiativeBonus) || 0) - oldInitBonus;
        state.meta.appliedBgInitBonus = 0;
      }

      const oldFeatDef = prevBgDef ? D.ORIGIN_FEATS.find(f => f.name === prevBgDef.feat) : null;
      const oldFeatLine = prevBgDef ? (oldFeatDef ? `${oldFeatDef.name}: ${oldFeatDef.summary}` : prevBgDef.feat) : '';
      const newFeatDef = newBgDef ? D.ORIGIN_FEATS.find(f => f.name === newBgDef.feat) : null;
      const newFeatLine = newBgDef ? (newFeatDef ? `${newFeatDef.name}: ${newFeatDef.summary}` : newBgDef.feat) : '';

      state.features.originFeats = replaceAutoLine(state.features.originFeats, oldFeatLine, newFeatLine);

      // 3. Update Tool Proficiencies
      state.proficiencies.tools = replaceCommaToken(
        state.proficiencies.tools,
        prevBgDef ? prevBgDef.tool : '',
        newBgDef ? newBgDef.tool : ''
      );

      if (newBgDef) {
        // 4. Apply 2 Skill Proficiencies
        newBgDef.skills.forEach(sk => {
          if (state.proficiencies.skills[sk] === 'none') {
            state.proficiencies.skills[sk] = 'proficient';
          }
        });

        // 5. Apply Ability Score bonuses (+1 to each of the 3 Origin abilities by default)
        const defaultSplit = {};
        (newBgDef.abilities || []).forEach(ab => { defaultSplit[ab] = 1; });
        applyOriginAbilitySplit(defaultSplit);

        // Apply Tough / Alert mechanical bonuses
        if (newBgDef.feat === 'Tough') {
          const hpAdd = 2 * (Number(state.identity.level) || 1);
          const wasFull = state.combat.hp.current === state.combat.hp.max;
          state.combat.hp.max = (Number(state.combat.hp.max) || 0) + hpAdd;
          if (wasFull) state.combat.hp.current = state.combat.hp.max;
          state.meta.appliedBgHpBonus = hpAdd;
        } else if (newBgDef.feat === 'Alert') {
          const pbAdd = D.calcProficiencyBonus(state.identity.level);
          state.combat.initiativeBonus = (Number(state.combat.initiativeBonus) || 0) + pbAdd;
          state.meta.appliedBgInitBonus = pbAdd;
        }

        // 6. Apply Starting Equipment & GP (Option A by default)
        applyOriginEquipment(newBgDef, 'A');
        state.meta.appliedBackground = newBg;
      } else {
        applyOriginAbilitySplit(null);
        applyOriginEquipment(null, 'A');
        state.meta.appliedBackground = '';
      }
    }

    persistState();
    renderAll();
  }

  function renderOriginModalContent() {
    const bgName = state.identity.background;
    const bgDef = D.BACKGROUNDS[bgName];
    if (!bgDef) return false;

    const featDef = D.ORIGIN_FEATS.find(f => f.name === bgDef.feat);
    const skillNames = (bgDef.skills || []).map(k => {
      const sk = D.SKILLS.find(s => s.key === k);
      return sk ? sk.label : k;
    }).join(', ');
    const abilNames = (bgDef.abilities || []).map(k => k.toUpperCase()).join(', ');
    const equipSummary = (bgDef.equipment || []).map(it =>
      `${it.qty > 1 ? it.qty + '× ' : ''}${it.name}${it.weight ? ` (${Math.round(it.qty * it.weight * 100) / 100} lb)` : ''}`
    ).join(', ');

    document.getElementById('origin-modal-title').textContent = `${bgName} — 2024 Background (Origin)`;
    document.getElementById('origin-modal-desc').textContent = bgDef.description || '';

    document.getElementById('origin-modal-details').innerHTML = `
      <div class="atk-notes-rule-group">
        <div class="atk-notes-rule-heading">Origin Benefits</div>
        <div class="atk-notes-rule-item"><strong>Ability Scores:</strong> ${escapeAttr(abilNames)} (+2/+1 or +1/+1/+1)</div>
        <div class="atk-notes-rule-item"><strong>Origin Feat:</strong> ${escapeAttr(bgDef.feat)}${featDef ? ` — ${escapeAttr(featDef.summary)}` : ''}</div>
        <div class="atk-notes-rule-item"><strong>Skill Proficiencies:</strong> ${escapeAttr(skillNames)}</div>
        <div class="atk-notes-rule-item"><strong>Tool Proficiency:</strong> ${escapeAttr(bgDef.tool)}</div>
        <div class="atk-notes-rule-item"><strong>Equipment (Option A):</strong> ${escapeAttr(equipSummary)}, ${bgDef.gold} GP</div>
        <div class="atk-notes-rule-item"><strong>Equipment (Option B):</strong> 50 GP</div>
      </div>
    `;

    // Build Ability Score distribution buttons (+1/+1/+1 and all +2/+1 combos)
    const [a1, a2, a3] = bgDef.abilities || [];
    const curSplit = state.meta.appliedBgAbilities || {};
    const splitMatch = (obj) =>
      Object.keys(obj).length === Object.keys(curSplit).length &&
      Object.entries(obj).every(([k, v]) => Number(curSplit[k]) === v);

    const splits = [
      { label: `+1 ${a1.toUpperCase()} / +1 ${a2.toUpperCase()} / +1 ${a3.toUpperCase()}`, map: { [a1]: 1, [a2]: 1, [a3]: 1 } },
      { label: `+2 ${a1.toUpperCase()} / +1 ${a2.toUpperCase()}`, map: { [a1]: 2, [a2]: 1 } },
      { label: `+2 ${a1.toUpperCase()} / +1 ${a3.toUpperCase()}`, map: { [a1]: 2, [a3]: 1 } },
      { label: `+2 ${a2.toUpperCase()} / +1 ${a1.toUpperCase()}`, map: { [a2]: 2, [a1]: 1 } },
      { label: `+2 ${a2.toUpperCase()} / +1 ${a3.toUpperCase()}`, map: { [a2]: 2, [a3]: 1 } },
      { label: `+2 ${a3.toUpperCase()} / +1 ${a1.toUpperCase()}`, map: { [a3]: 2, [a1]: 1 } },
      { label: `+2 ${a3.toUpperCase()} / +1 ${a2.toUpperCase()}`, map: { [a3]: 2, [a2]: 1 } }
    ];

    document.getElementById('origin-modal-asi-btns').innerHTML = splits.map(sp =>
      `<button type="button" class="origin-choice-btn${splitMatch(sp.map) ? ' is-active' : ''}" data-origin-asi='${escapeAttr(JSON.stringify(sp.map))}'>${escapeAttr(sp.label)}</button>`
    ).join('');

    const curMode = state.meta.appliedBgEquipMode === 'B' ? 'B' : 'A';
    document.getElementById('origin-modal-equip-btns').innerHTML = `
      <button type="button" class="origin-choice-btn${curMode === 'A' ? ' is-active' : ''}" data-origin-equip="A">Option A: Starting Gear + ${bgDef.gold} GP</button>
      <button type="button" class="origin-choice-btn${curMode === 'B' ? ' is-active' : ''}" data-origin-equip="B">Option B: 50 GP Only</button>
    `;

    // If Origin grants Magic Initiate (Cleric / Druid / Wizard), show eligible Cantrips & Lv 1 spells with Info buttons
    const originSpellsWrap = document.getElementById('origin-modal-spells-wrap');
    if (originSpellsWrap) {
      const miMatch = String(bgDef.feat || '').match(/Magic Initiate \((Cleric|Druid|Wizard)\)/i);
      if (miMatch) {
        const miClass = miMatch[1];
        const seen = new Set();
        const miSpells = [];
        (D.COMBAT_SPELLS || []).forEach(s => {
          if (s.level <= 1 && s.classes.includes(miClass) && !seen.has(s.name)) {
            seen.add(s.name);
            miSpells.push({ name: s.name, level: s.level, notes: `${s.damage} ${s.damageType}` });
          }
        });
        (D.UTILITY_SPELLS || []).forEach(s => {
          if (s.level <= 1 && s.classes.includes(miClass) && !seen.has(s.name)) {
            seen.add(s.name);
            miSpells.push({ name: s.name, level: s.level, notes: s.notes || '' });
          }
        });
        miSpells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
        const preparedNames = new Set((state.spells.list || []).map(s => String(s.name || '').trim().toLowerCase()));
        const rowsHtml = miSpells.map(sp => {
          const added = preparedNames.has(sp.name.toLowerCase());
          const tag = sp.level === 0 ? 'Cantrip' : 'Lv 1';
          return `
            <div class="class-spell-row">
              <div class="class-spell-info">
                <span class="class-feat-lvl">${tag}</span>
                <strong>${escapeAttr(sp.name)}</strong>
                <span class="class-spell-notes">${escapeAttr(sp.notes)}</span>
              </div>
              <div class="class-spell-actions">
                <button type="button" class="class-spell-add-btn${added ? ' is-added' : ''}" data-add-modal-spell="${escapeAttr(sp.name)}" data-add-modal-spell-lvl="${sp.level}" data-add-modal-spell-notes="Magic Initiate (${escapeAttr(miClass)})" data-add-modal-source="origin" ${added ? 'disabled' : ''}>${added ? 'Added' : '+ Prepare'}</button>
                <button type="button" class="spell-desc-btn" data-open-spell-info="${escapeAttr(sp.name)}" title="Read ${escapeAttr(sp.name)} description">Info</button>
              </div>
            </div>
          `;
        }).join('');
        originSpellsWrap.innerHTML = `
          <div class="class-section-hdr">
            <span>Magic Initiate (${escapeAttr(miClass)}) Spells</span>
            <span class="d-hint">Pick 2 Cantrips + 1 Lv 1</span>
          </div>
          <div class="class-spells-groups">${rowsHtml}</div>
        `;
        originSpellsWrap.hidden = false;
      } else {
        originSpellsWrap.innerHTML = '';
        originSpellsWrap.hidden = true;
      }
    }
    return true;
  }

  function openOriginModal() {
    if (!renderOriginModalContent()) return;
    document.getElementById('origin-notes-modal').hidden = false;
  }

  function renderClassModalContent() {
    const clsName = state.identity.class;
    const clsDef = D.CLASSES[clsName];
    if (!clsDef) return false;

    const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));
    const pb = D.calcProficiencyBonus(lvl);
    const sub = state.identity.subclass || '';
    const scalingInfo = D.getClassScalingInfo(clsName, lvl);
    const savesStr = (clsDef.saves || []).map(k => k.toUpperCase()).join(', ');

    document.getElementById('class-modal-title').textContent =
      `${clsName}${sub ? ` (${sub})` : ''} — Level ${lvl}`;
    document.getElementById('class-modal-subtitle').textContent =
      `Saves: ${savesStr} · Armor: ${clsDef.armorProf} · Weapons: ${clsDef.weaponProf}${scalingInfo ? ` · ${scalingInfo}` : ''}`;

    // Core Level Stat Chips (Level, Proficiency Bonus, Hit Die, Spell Save DC / Attack)
    const slotInfo = D.getClassSlotsForLevel(state);
    const spellAbil = D.getCharacterSpellAbility(state);
    const isCaster = slotInfo.casterType !== 'none';
    const spellMod = D.calcModifier(state.abilities[spellAbil] ?? 10);
    const saveDC = 8 + pb + spellMod;
    const spellAtk = D.formatMod(pb + spellMod);

    const chips = [
      { lbl: 'Level', val: String(lvl) },
      { lbl: 'Proficiency Bonus', val: D.formatMod(pb) },
      { lbl: 'Hit Dice', val: `${lvl}${clsDef.hitDie}` }
    ];
    if (isCaster) {
      chips.push({ lbl: `Spell Save DC (${spellAbil.toUpperCase()})`, val: String(saveDC) });
      chips.push({ lbl: 'Spell Attack', val: spellAtk });
    }
    document.getElementById('class-modal-stats').innerHTML = chips.map(ch => `
      <div class="class-stat-chip">
        <span class="class-stat-chip-lbl">${escapeAttr(ch.lbl)}</span>
        <span class="class-stat-chip-val">${escapeAttr(ch.val)}</span>
      </div>
    `).join('');

    // Spell Slots Section
    const slotsWrap = document.getElementById('class-modal-slots-wrap');
    if (slotInfo.casterType === 'none') {
      slotsWrap.innerHTML = `
        <div class="class-section-hdr"><span>Spell Slots (Level ${lvl})</span></div>
        <div class="d-hint">No spell slots for ${escapeAttr(clsName)}${sub ? ` (${escapeAttr(sub)})` : ''} at Level ${lvl}.</div>
      `;
    } else {
      const pills = [];
      if (slotInfo.casterType === 'pact' && slotInfo.pactSlot) {
        pills.push(`<span class="class-slot-pill">Pact Slots: ${slotInfo.pactSlot.count} × Level ${slotInfo.pactSlot.level} (Short Rest)</span>`);
        slotInfo.arcanumLevels.forEach(al => {
          pills.push(`<span class="class-slot-pill">Mystic Arcanum: Lv ${al} (1/LR)</span>`);
        });
      } else {
        slotInfo.slots.forEach((cnt, idx) => {
          if (cnt > 0) {
            pills.push(`<span class="class-slot-pill">Lv ${idx + 1}: ${cnt}</span>`);
          }
        });
      }
      slotsWrap.innerHTML = `
        <div class="class-section-hdr">
          <span>Spell Slots (Level ${lvl})</span>
          <button type="button" class="inline-add-btn" data-action="apply-class-slots">Apply Slots to Sheet</button>
        </div>
        <div class="class-slots-pills">${pills.join('')}</div>
      `;
    }

    // Class Features Applicable Up To Current Level
    const feats = D.getClassFeaturesForLevel(clsName, lvl);
    const featsHtml = feats.map(f => `
      <div class="class-feat-row${f.level === lvl ? ' is-current-lvl' : ''}">
        <span class="class-feat-lvl">Lv ${f.level}</span>
        <strong>${escapeAttr(f.name)}:</strong> ${escapeAttr(f.summary)}
      </div>
    `).join('');
    document.getElementById('class-modal-features-wrap').innerHTML = `
      <div class="class-section-hdr">
        <span>Class Features (Levels 1–${lvl})</span>
        <span class="d-hint">${feats.length} unlocked</span>
      </div>
      <div class="class-features-list">${featsHtml}</div>
    `;

    return true;
  }

  function openClassModal() {
    if (!renderClassModalContent()) return;
    document.getElementById('class-notes-modal').hidden = false;
  }

  function renderSubclassModalContent() {
    const subName = state.identity.subclass;
    const subDef = D.SUBCLASS_DATA[subName];
    if (!subDef) return false;

    const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));
    const clsName = state.identity.class || subDef.className || '';
    const unlockedFeats = D.getSubclassFeaturesForLevel(subName, lvl);
    const allFeats = subDef.features || [];
    const upcomingFeats = allFeats.filter(f => f.level > lvl);

    document.getElementById('subclass-modal-title').textContent = `${subName} — Level ${lvl}`;
    document.getElementById('subclass-modal-subtitle').textContent =
      `${clsName} Subclass (2024 Rules)${lvl < 3 ? ' · Subclass features unlock at Level 3' : ''}`;
    document.getElementById('subclass-modal-desc').textContent = subDef.description || '';

    // Features section (unlocked for current level, plus upcoming preview)
    let featsBody = '';
    if (unlockedFeats.length === 0) {
      featsBody = `<div class="d-hint" style="margin-bottom:6px;">No subclass features unlocked yet at Level ${lvl} (unlocks at Level 3). Preview of upcoming features:</div>`;
    } else {
      featsBody = unlockedFeats.map(f => `
        <div class="class-feat-row${f.level === lvl ? ' is-current-lvl' : ''}">
          <span class="class-feat-lvl">Lv ${f.level}</span>
          <strong>${escapeAttr(f.name)}:</strong> ${escapeAttr(f.summary)}
        </div>
      `).join('');
    }
    if (upcomingFeats.length > 0) {
      const upHtml = upcomingFeats.map(f => `
        <div class="class-feat-row" style="opacity:0.65;">
          <span class="class-feat-lvl">Lv ${f.level}</span>
          <strong>${escapeAttr(f.name)}:</strong> ${escapeAttr(f.summary)}
        </div>
      `).join('');
      featsBody += (unlockedFeats.length > 0
        ? `<div class="class-spell-grp-hdr" style="margin-top:6px;">Upcoming Features</div>${upHtml}`
        : upHtml);
    }

    document.getElementById('subclass-modal-features-wrap').innerHTML = `
      <div class="class-section-hdr">
        <span>Subclass Features (Level ${lvl})</span>
        <span class="d-hint">${unlockedFeats.length} / ${allFeats.length} unlocked</span>
      </div>
      <div class="class-features-list">${featsBody}</div>
    `;

    // Subclass Spells section
    const unlockedSpells = D.getSubclassSpellsForLevel(subName, lvl);
    const allSubSpells = subDef.spells || [];
    const spellsWrap = document.getElementById('subclass-modal-spells-wrap');
    if (allSubSpells.length === 0) {
      // Check if 1/3 caster (Eldritch Knight / Arcane Trickster)
      if (subDef.spellAbility) {
        const slotInfo = D.getClassSlotsForLevel(state);
        const pills = slotInfo.slots
          .map((cnt, i) => cnt > 0 ? `<span class="class-slot-pill">Lv ${i + 1}: ${cnt}</span>` : '')
          .filter(Boolean).join('');
        spellsWrap.innerHTML = `
          <div class="class-section-hdr">
            <span>1/3-Caster Wizard Spellcasting (${subDef.spellAbility.toUpperCase()})</span>
            ${lvl >= 3 ? '<button type="button" class="inline-add-btn" data-action="apply-class-slots">Apply Slots</button>' : ''}
          </div>
          ${lvl >= 3
            ? `<div class="class-slots-pills">${pills}</div><div class="d-hint d-mt-xs">Click <strong>+ Add Spell</strong> in the Spellcasting box (Page 2) to browse and prepare available Wizard spells for Level ${lvl}.</div>`
            : `<div class="d-hint">1/3-Caster Wizard Spellcasting unlocks at Level 3.</div>`}
        `;
        spellsWrap.hidden = false;
      } else {
        spellsWrap.innerHTML = '';
        spellsWrap.hidden = true;
      }
    } else {
      const preparedNames = new Set((state.spells.list || []).map(s => String(s.name || '').trim().toLowerCase()));
      const spellRows = allSubSpells.map(sp => {
        const unlocked = sp.unlockLevel <= lvl;
        const added = preparedNames.has(sp.name.toLowerCase());
        const lvlTag = sp.level === 0 ? 'Cantrip' : `Lv ${sp.level}`;
        return `
          <div class="class-spell-row"${unlocked ? '' : ' style="opacity:0.58;"'}>
            <div class="class-spell-info">
              <span class="class-feat-lvl">Lv ${sp.unlockLevel}</span>
              <strong>${escapeAttr(sp.name)}</strong>
              <span class="class-spell-notes">(${lvlTag}) ${escapeAttr(sp.notes || '')}</span>
            </div>
            <div class="class-spell-actions">
              ${unlocked
                ? `<button type="button" class="class-spell-add-btn${added ? ' is-added' : ''}" data-add-subclass-spell="${escapeAttr(sp.name)}" data-add-subclass-spell-lvl="${sp.level}" data-add-subclass-spell-notes="${escapeAttr(sp.notes || subName)}" ${added ? 'disabled' : ''}>${added ? 'Prepared' : '+ Prepare'}</button>`
                : `<span class="d-hint">Unlocks Lv ${sp.unlockLevel}</span>`}
              <button type="button" class="spell-desc-btn" data-open-spell-info="${escapeAttr(sp.name)}" title="Read ${escapeAttr(sp.name)} description">Info</button>
            </div>
          </div>
        `;
      }).join('');
      spellsWrap.innerHTML = `
        <div class="class-section-hdr">
          <span>Subclass Spells (${unlockedSpells.length} / ${allSubSpells.length} unlocked)</span>
          <span class="d-hint">Auto-added to Prepared Spells</span>
        </div>
        <div class="class-spells-groups">${spellRows}</div>
      `;
      spellsWrap.hidden = false;
    }
    return true;
  }

  function openSubclassModal() {
    if (!renderSubclassModalContent()) return;
    document.getElementById('subclass-notes-modal').hidden = false;
  }

  function renderSpeciesModalContent() {
    const spName = state.identity.species;
    const spDef = D.SPECIES[spName];
    if (!spDef) return false;

    const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));
    document.getElementById('species-modal-title').textContent = `${spName} — 2024 Species`;
    document.getElementById('species-modal-subtitle').textContent = `Humanoid · Level ${lvl}`;
    document.getElementById('species-modal-desc').textContent = spDef.description || '';

    const chips = [
      { lbl: 'Size', val: spDef.size || 'Medium' },
      { lbl: 'Speed', val: `${spDef.speed || 30} ft` },
      { lbl: 'Darkvision', val: spDef.darkvision || 'None' }
    ];
    document.getElementById('species-modal-stats').innerHTML = chips.map(ch => `
      <div class="class-stat-chip">
        <span class="class-stat-chip-lbl">${escapeAttr(ch.lbl)}</span>
        <span class="class-stat-chip-val">${escapeAttr(ch.val)}</span>
      </div>
    `).join('');

    const traits = Array.isArray(spDef.traitList) ? spDef.traitList : [];
    const traitsHtml = traits.map(t => {
      const unlocked = (t.level || 1) <= lvl;
      return `
        <div class="class-feat-row${(t.level || 1) === lvl && lvl > 1 ? ' is-current-lvl' : ''}"${unlocked ? '' : ' style="opacity:0.6;"'}>
          <span class="class-feat-lvl">Lv ${t.level || 1}</span>
          <strong>${escapeAttr(t.name)}:</strong> ${escapeAttr(t.summary)}
        </div>
      `;
    }).join('');
    document.getElementById('species-modal-traits-wrap').innerHTML = `
      <div class="class-section-hdr">
        <span>Species Traits</span>
        <span class="d-hint">${traits.filter(t => (t.level || 1) <= lvl).length} / ${traits.length} unlocked</span>
      </div>
      <div class="class-features-list">${traitsHtml || '<div class="d-hint">No preset traits.</div>'}</div>
    `;

    const allSpSpells = Array.isArray(spDef.spells) ? spDef.spells : [];
    const spSpellsWrap = document.getElementById('species-modal-spells-wrap');
    if (allSpSpells.length === 0) {
      spSpellsWrap.innerHTML = '';
      spSpellsWrap.hidden = true;
    } else {
      const preparedNames = new Set((state.spells.list || []).map(s => String(s.name || '').trim().toLowerCase()));
      const rows = allSpSpells.map(sp => {
        const unlocked = sp.unlockLevel <= lvl;
        const added = preparedNames.has(sp.name.toLowerCase());
        const lvlTag = sp.level === 0 ? 'Cantrip' : `Lv ${sp.level}`;
        return `
          <div class="class-spell-row"${unlocked ? '' : ' style="opacity:0.58;"'}>
            <div class="class-spell-info">
              <span class="class-feat-lvl">Lv ${sp.unlockLevel}</span>
              <strong>${escapeAttr(sp.name)}</strong>
              <span class="class-spell-notes">(${lvlTag}) ${escapeAttr(sp.notes || '')}</span>
            </div>
            <div class="class-spell-actions">
              ${unlocked
                ? `<button type="button" class="class-spell-add-btn${added ? ' is-added' : ''}" data-add-modal-spell="${escapeAttr(sp.name)}" data-add-modal-spell-lvl="${sp.level}" data-add-modal-spell-notes="${escapeAttr(sp.notes || spName)}" data-add-modal-source="species" ${added ? 'disabled' : ''}>${added ? 'Prepared' : '+ Prepare'}</button>`
                : `<span class="d-hint">Unlocks Lv ${sp.unlockLevel}</span>`}
              <button type="button" class="spell-desc-btn" data-open-spell-info="${escapeAttr(sp.name)}" title="Read ${escapeAttr(sp.name)} description">Info</button>
            </div>
          </div>
        `;
      }).join('');
      spSpellsWrap.innerHTML = `
        <div class="class-section-hdr">
          <span>Innate Species Spells</span>
          <span class="d-hint">${allSpSpells.filter(s => s.unlockLevel <= lvl).length} / ${allSpSpells.length} unlocked</span>
        </div>
        <div class="class-spells-groups">${rows}</div>
      `;
      spSpellsWrap.hidden = false;
    }
    return true;
  }

  function openSpeciesModal() {
    if (!renderSpeciesModalContent()) return;
    document.getElementById('species-notes-modal').hidden = false;
  }

  function renderAddSpellModalContent() {
    const clsName = state.identity.class || '';
    const subName = state.identity.subclass || '';
    const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));
    const searchEl = document.getElementById('add-spell-search');
    const showAllEl = document.getElementById('add-spell-show-all');
    const query = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const showAll = !!(showAllEl && showAllEl.checked);

    let spellPool = [];
    if (showAll) {
      spellPool = Object.values(D.SPELL_DETAILS || {}).map(d => ({
        name: d.name,
        level: d.level,
        notes: `${d.castingTime}, ${d.range}${d.duration && d.duration.includes('Concentration') ? ', C' : ''}`
      })).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    } else {
      spellPool = D.getAvailableClassSpells(state);
      // If character has no class spells (e.g. blank sheet or non-caster), show Cantrips & Lv 1+ spells up to level if blank
      if (spellPool.length === 0 && !clsName) {
        const maxL = Math.min(9, Math.ceil(lvl / 2));
        spellPool = Object.values(D.SPELL_DETAILS || {})
          .filter(d => d.level <= maxL)
          .map(d => ({
            name: d.name,
            level: d.level,
            notes: `${d.castingTime}, ${d.range}`
          }))
          .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
      }
    }

    if (query) {
      spellPool = spellPool.filter(sp => {
        const det = D.getSpellDetails ? D.getSpellDetails(sp.name) : null;
        return sp.name.toLowerCase().includes(query) ||
          String(sp.notes || '').toLowerCase().includes(query) ||
          (det && det.description.toLowerCase().includes(query));
      });
    }

    const titleEl = document.getElementById('add-spell-modal-title');
    const subEl = document.getElementById('add-spell-modal-subtitle');
    if (showAll) {
      titleEl.textContent = 'All 2024 Spells';
      subEl.textContent = `Showing all ${spellPool.length} spells in the 2024 reference list`;
    } else if (clsName) {
      titleEl.textContent = `Available Spells — ${clsName}${subName ? ` (${subName})` : ''} Lv ${lvl}`;
      subEl.textContent = spellPool.length > 0
        ? `${spellPool.length} spells available for your class, origin & level`
        : `No class spells unlocked for ${clsName} at Level ${lvl}. Check "All 2024 Spells" or add a custom spell below.`;
    } else {
      titleEl.textContent = `Available Spells — Level ${lvl}`;
      subEl.textContent = `Pick a Class to filter by class list, or choose from ${spellPool.length} spells up to Level ${lvl}`;
    }

    const listWrap = document.getElementById('add-spell-modal-list');
    if (spellPool.length === 0) {
      listWrap.innerHTML = `<div class="d-hint" style="padding:8px 2px;">No matching spells found. Try clearing the search filter, checking <strong>All 2024 Spells</strong>, or clicking <strong>+ Custom Blank Spell</strong>.</div>`;
      return;
    }

    const preparedNames = new Set((state.spells.list || []).map(s => String(s.name || '').trim().toLowerCase()));
    const byLevel = new Map();
    spellPool.forEach(sp => {
      if (!byLevel.has(sp.level)) byLevel.set(sp.level, []);
      byLevel.get(sp.level).push(sp);
    });

    const groupsHtml = Array.from(byLevel.entries()).map(([spLvl, list]) => {
      const hdr = spLvl === 0 ? 'Cantrips (Level 0)' : `Level ${spLvl} Spells`;
      const rows = list.map(sp => {
        const added = preparedNames.has(sp.name.toLowerCase());
        return `
          <div class="class-spell-row">
            <div class="class-spell-info">
              <strong>${escapeAttr(sp.name)}</strong>
              <span class="class-spell-notes">${escapeAttr(sp.notes || '')}</span>
            </div>
            <div class="class-spell-actions">
              <button type="button" class="class-spell-add-btn${added ? ' is-added' : ''}" data-add-picker-spell="${escapeAttr(sp.name)}" data-add-picker-spell-lvl="${sp.level}" data-add-picker-spell-notes="${escapeAttr(sp.notes || '')}" ${added ? 'disabled' : ''}>${added ? 'Added' : '+ Add'}</button>
              <button type="button" class="spell-desc-btn" data-open-spell-info="${escapeAttr(sp.name)}" title="Read ${escapeAttr(sp.name)} description">Notes</button>
            </div>
          </div>
        `;
      }).join('');
      return `
        <div>
          <div class="class-spell-grp-hdr">${hdr}</div>
          <div class="class-spell-rows">${rows}</div>
        </div>
      `;
    }).join('');

    listWrap.innerHTML = `<div class="class-spells-groups">${groupsHtml}</div>`;
  }

  function openAddSpellModal() {
    const searchEl = document.getElementById('add-spell-search');
    if (searchEl) searchEl.value = '';
    renderAddSpellModalContent();
    document.getElementById('add-spell-modal').hidden = false;
    if (searchEl) searchEl.focus();
  }

  function openSpellInfoModal(spellName, fallbackSpell) {
    const details = D.getSpellDetails ? D.getSpellDetails(spellName) : null;
    if (!details) {
      if (fallbackSpell && (fallbackSpell.name || fallbackSpell.notes)) {
        const lvlLabel = Number(fallbackSpell.level) === 0 ? 'Cantrip' : `Level ${fallbackSpell.level || 1}`;
        document.getElementById('spell-info-title').textContent = fallbackSpell.name || 'Custom Spell';
        document.getElementById('spell-info-sub').textContent = `${lvlLabel} · Custom Spell`;
        document.getElementById('spell-info-meta').innerHTML = `<div><strong>Notes:</strong> Custom / Homebrew entry</div>`;
        document.getElementById('spell-info-desc').textContent = fallbackSpell.notes || 'No description entered yet. Add details in the spell\'s Notes field.';
        document.getElementById('spell-info-modal').hidden = false;
        return;
      }
      showToast(`No description found for "${spellName || 'spell'}"`);
      return;
    }
    const lvlLabel = details.level === 0 ? 'Cantrip' : `Level ${details.level}`;
    document.getElementById('spell-info-title').textContent = details.name;
    document.getElementById('spell-info-sub').textContent = `${lvlLabel} · ${details.school}`;
    document.getElementById('spell-info-meta').innerHTML = `
      <div><strong>Casting Time:</strong> ${escapeAttr(details.castingTime)}</div>
      <div><strong>Range:</strong> ${escapeAttr(details.range)}</div>
      <div><strong>Components:</strong> ${escapeAttr(details.components)}</div>
      <div><strong>Duration:</strong> ${escapeAttr(details.duration)}</div>
    `;
    document.getElementById('spell-info-desc').textContent = details.description;
    document.getElementById('spell-info-modal').hidden = false;
  }

  function updateWeaponPreview() {
    const sel = document.getElementById('d-weapon-preset');
    const prev = document.getElementById('d-weapon-preview');
    const w = D.WEAPONS[Number(sel.value)];
    if (!w || !prev) return;
    const masteryText = w.mastery ? `Mastery — ${w.mastery}: ${D.WEAPON_MASTERIES[w.mastery]}` : 'No Weapon Mastery';
    prev.textContent = `${w.damage} ${w.damageType}${w.notes ? ' · ' + w.notes : ''} · ${masteryText}`;
  }

  function updateFeatPreview() {
    const sel = document.getElementById('d-origin-feat-preset');
    const prev = document.getElementById('d-feat-preview');
    const f = D.ORIGIN_FEATS[Number(sel.value)];
    if (!f || !prev) return;
    prev.textContent = f.summary;
  }

  // --- Full Render ---

  function renderAll(skipEl) {
    syncBoundInputs(skipEl);
    renderAttacks();
    renderSpellSlots();
    renderSpells();
    renderInventory();
    renderAbilityDrawer();
    updateDerivedUI();
  }

  // --- Image Upload Helper (Client-side Resize to Keep JSON Clean & Compact) ---

  function handleImageUpload(file, targetField) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (evt) {
      const img = new Image();
      img.onload = function () {
        const maxDim = 680;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        state.identity[targetField] = dataUrl;
        persistState();
        updateMediaDisplays();
        showToast(targetField === 'portraitBase64' ? 'Portrait updated' : 'Sketch image uploaded');
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  // --- Offscreen 512x512 Portrait Compositor & Whiteboard PNG Export ---

  function getSafeCharFileStem() {
    const rawName = (state.identity.name || 'character-sheet').trim().toLowerCase();
    return rawName.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'character-sheet';
  }

  function loadImageForCanvas(src) {
    return new Promise(resolve => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawImageContain(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return;
    const scale = Math.min(dw / srcW, dh / srcH);
    const w = srcW * scale;
    const h = srcH * scale;
    ctx.drawImage(img, dx + (dw - w) / 2, dy + (dh - h) / 2, w, h);
  }

  function drawImageCover(ctx, img, dx, dy, dw, dh) {
    if (!img) return;
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return;
    const scale = Math.max(dw / srcW, dh / srcH);
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (srcW - sw) / 2;
    const sy = (srcH - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  async function flattenPortraitCanvas(options) {
    const opts = options || {};
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (opts.fillColor) {
      ctx.fillStyle = opts.fillColor;
      ctx.fillRect(0, 0, size, size);
    }

    if (state.identity.portraitBase64) {
      const customImg = await loadImageForCanvas(state.identity.portraitBase64);
      if (customImg) drawImageCover(ctx, customImg, 0, 0, size, size);
      return canvas;
    }

    const pState = ensurePortraitState();
    // Bottom-to-top composite order: 1. Species, 2. Armor, 3. Facial Hair, 4. Hair, 5. Headgear
    const layerImgs = await Promise.all(
      PORTRAIT_LAYER_ORDER.map(layer => {
        const file = pState[layer.key] || '';
        const src = buildPortraitAssetUrl(D.PORTRAIT_ASSETS[layer.baseProp], file);
        return loadImageForCanvas(src);
      })
    );

    layerImgs.forEach(img => {
      if (img) drawImageContain(ctx, img, 0, 0, size, size);
    });
    return canvas;
  }

  function downloadCanvasPNG(canvas, filename) {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    } catch (err) {
      console.error('PNG export failed:', err);
      showToast('PNG export requires http/https (e.g. GitHub Pages) to flatten local images.');
      return false;
    }
  }

  function drawWrappedLines(ctx, text, x, y, maxW, lineH, maxLines) {
    const paragraphs = String(text || '').split('\n');
    let curY = y;
    let drawn = 0;
    for (let p = 0; p < paragraphs.length; p++) {
      const words = paragraphs[p].trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) continue;
      let line = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = `${line} ${words[i]}`;
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, x, curY);
          curY += lineH;
          drawn++;
          if (drawn >= maxLines) return curY;
          line = words[i];
        } else {
          line = test;
        }
      }
      ctx.fillText(line, x, curY);
      curY += lineH;
      drawn++;
      if (drawn >= maxLines) return curY;
    }
    return curY;
  }

  async function exportPortraitOnlyPNG() {
    D.recomputeDerived(state);
    const portraitCanvas = await flattenPortraitCanvas({ fillColor: null });
    const stem = getSafeCharFileStem();
    if (downloadCanvasPNG(portraitCanvas, `${stem}-portrait.png`)) {
      showToast(`Exported ${stem}-portrait.png (512×512)`);
    }
  }

  async function exportWhiteboardPNG() {
    D.recomputeDerived(state);

    // Step 1: Flatten active Species + Hair layers onto an offscreen 512x512 canvas
    const portraitCanvas = await flattenPortraitCanvas({ fillColor: '#fbf8f1' });

    // Step 2: Compose the crisp 2024 Whiteboard Character Sheet PNG and stamp the 512x512 portrait
    const W = 1200;
    const H = 1550;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const PAPER = '#fbf8f1';
    const BAND = '#f1eadb';
    const INK = '#1f1f1f';
    const MUTED = '#585147';
    const RULE = '#bdb4a4';
    const SERIF = 'Georgia, "Times New Roman", serif';
    const SANS = '"Segoe UI", Arial, sans-serif';

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    const drawBox = (x, y, w, h, title) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(x, y, w, h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.strokeRect(x, y, w, h);
      if (title) {
        ctx.fillStyle = BAND;
        ctx.fillRect(x + 1, y + 1, w - 2, 28);
        ctx.beginPath();
        ctx.moveTo(x, y + 29);
        ctx.lineTo(x + w, y + 29);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = `bold 13px ${SERIF}`;
        ctx.fillText(title.toUpperCase(), x + 10, y + 19);
      }
    };

    const pad = 28;
    // Header Banner
    drawBox(pad, pad, W - pad * 2, 108, '');
    ctx.fillStyle = INK;
    ctx.font = `bold 32px ${SERIF}`;
    ctx.fillText((state.identity.name || 'Unnamed Character').trim(), pad + 18, pad + 48);
    ctx.fillStyle = MUTED;
    ctx.font = `600 12px ${SANS}`;
    ctx.fillText('CHARACTER NAME', pad + 18, pad + 68);

    const metaItems = [
      ['CLASS', state.identity.class || '—'],
      ['SUBCLASS', state.identity.subclass || '—'],
      ['LEVEL', String(state.identity.level || 1)],
      ['SPECIES', state.identity.species || '—'],
      ['BACKGROUND', state.identity.background || '—'],
      ['ALIGNMENT', state.identity.alignment || '—']
    ];
    metaItems.forEach(([lbl, val], idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const mx = pad + 420 + col * 240;
      const my = pad + 32 + row * 46;
      ctx.fillStyle = INK;
      ctx.font = `bold 16px ${SANS}`;
      ctx.fillText(String(val).slice(0, 24), mx, my);
      ctx.fillStyle = MUTED;
      ctx.font = `600 11px ${SANS}`;
      ctx.fillText(lbl, mx, my + 16);
    });

    const bodyY = pad + 122;
    const bodyH = H - bodyY - 40;
    const col1X = pad;
    const col1W = 340;
    const col2X = col1X + col1W + 14;
    const col2W = 430;
    const col3X = col2X + col2W + 14;
    const col3W = W - pad - col3X;

    // --- LEFT COLUMN: PB, PASSIVE, ABILITIES, SAVES, SKILLS ---
    const pb = state.combat.proficiencyBonus;
    const passivePerc = 10 + D.calcSkillTotal(state, 'perception');
    drawBox(col1X, bodyY, 165, 50, '');
    ctx.fillStyle = INK;
    ctx.font = `bold 22px ${SERIF}`;
    ctx.fillText(D.formatMod(pb), col1X + 12, bodyY + 33);
    ctx.font = `bold 11px ${SANS}`;
    ctx.fillStyle = MUTED;
    ctx.fillText('PROF. BONUS', col1X + 58, bodyY + 29);

    drawBox(col1X + 175, bodyY, 165, 50, '');
    ctx.fillStyle = INK;
    ctx.font = `bold 22px ${SERIF}`;
    ctx.fillText(String(passivePerc), col1X + 187, bodyY + 33);
    ctx.font = `bold 11px ${SANS}`;
    ctx.fillStyle = MUTED;
    ctx.fillText('PASSIVE PERC.', col1X + 228, bodyY + 29);

    // Ability Scores (2x3)
    const abilY = bodyY + 62;
    const abilH = 290;
    drawBox(col1X, abilY, col1W, abilH, 'Ability Scores');
    D.ABILITIES.forEach((a, idx) => {
      const c = idx % 2;
      const r = Math.floor(idx / 2);
      const ax = col1X + 12 + c * 162;
      const ay = abilY + 40 + r * 80;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(ax, ay, 152, 72);
      ctx.fillStyle = MUTED;
      ctx.font = `bold 12px ${SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText(a.abbr, ax + 76, ay + 16);
      ctx.fillStyle = INK;
      ctx.font = `bold 26px ${SERIF}`;
      ctx.fillText(D.formatMod(D.calcModifier(state.abilities[a.key])), ax + 76, ay + 45);
      ctx.font = `bold 13px ${SANS}`;
      ctx.fillText(String(state.abilities[a.key]), ax + 76, ay + 64);
      ctx.textAlign = 'left';
    });

    // Saving Throws
    const savesY = abilY + abilH + 12;
    const savesH = 128;
    drawBox(col1X, savesY, col1W, savesH, 'Saving Throws');
    D.ABILITIES.forEach((a, idx) => {
      const c = idx % 2;
      const r = Math.floor(idx / 2);
      const sx = col1X + 14 + c * 164;
      const sy = savesY + 50 + r * 28;
      const prof = !!state.proficiencies.savingThrows[a.key];
      ctx.beginPath();
      ctx.arc(sx + 6, sy - 4, 5.5, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (prof) {
        ctx.fillStyle = INK;
        ctx.fill();
      }
      ctx.fillStyle = INK;
      ctx.font = `bold 14px ${SANS}`;
      ctx.fillText(D.formatMod(D.calcSaveTotal(state, a.key)), sx + 20, sy);
      ctx.font = `14px ${SANS}`;
      ctx.fillText(a.abbr, sx + 56, sy);
    });

    // Skills (All 18)
    const skillsY = savesY + savesH + 12;
    const skillsH = bodyY + bodyH - skillsY;
    drawBox(col1X, skillsY, col1W, skillsH, 'Skills');
    const skillStep = Math.floor((skillsH - 42) / D.SKILLS.length);
    D.SKILLS.forEach((s, idx) => {
      const sy = skillsY + 48 + idx * skillStep;
      const st = state.proficiencies.skills[s.key] || 'none';
      ctx.beginPath();
      ctx.arc(col1X + 18, sy - 4, 5, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      if (st === 'proficient') {
        ctx.fillStyle = INK;
        ctx.fill();
      } else if (st === 'expertise') {
        ctx.beginPath();
        ctx.arc(col1X + 18, sy - 4, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
      }
      ctx.fillStyle = INK;
      ctx.font = `bold 13px ${SANS}`;
      ctx.fillText(D.formatMod(D.calcSkillTotal(state, s.key)), col1X + 32, sy);
      ctx.font = `13px ${SANS}`;
      ctx.fillText(s.label, col1X + 66, sy);
      ctx.fillStyle = MUTED;
      ctx.font = `11px ${SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText(s.ability.toUpperCase(), col1X + col1W - 12, sy);
      ctx.textAlign = 'left';
    });

    // --- CENTER COLUMN: VITALS, HP, WEAPONS & MASTERY, SPELLS, TRAINING ---
    const acInfo = D.calcACDetails(state);
    const vitals = [
      ['ARMOR CLASS', String(acInfo.ac)],
      ['INITIATIVE', D.formatMod(state.combat.initiative)],
      ['SPEED', `${state.combat.speed ?? 30} ft`],
      ['HIT DICE', state.combat.hitDice || '1d8']
    ];
    const vW = (col2W - 18) / 4;
    vitals.forEach(([lbl, val], i) => {
      const vx = col2X + i * (vW + 6);
      drawBox(vx, bodyY, vW, 86, '');
      ctx.textAlign = 'center';
      ctx.fillStyle = MUTED;
      ctx.font = `bold 10px ${SERIF}`;
      ctx.fillText(lbl, vx + vW / 2, bodyY + 20);
      ctx.fillStyle = INK;
      ctx.font = `bold 24px ${SERIF}`;
      ctx.fillText(val, vx + vW / 2, bodyY + 58);
      ctx.textAlign = 'left';
    });

    // HP Box
    const hpY = bodyY + 98;
    drawBox(col2X, hpY, col2W, 92, 'Hit Points');
    const hpCells = [
      ['CURRENT HP', String(state.combat.hp.current ?? 0)],
      ['MAX HP', String(state.combat.hp.max ?? 0)],
      ['TEMP HP', String(state.combat.hp.temp ?? 0)]
    ];
    hpCells.forEach(([lbl, val], i) => {
      const hx = col2X + i * (col2W / 3);
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.font = `bold 24px ${SERIF}`;
      ctx.fillText(val, hx + col2W / 6, hpY + 62);
      ctx.fillStyle = MUTED;
      ctx.font = `bold 10px ${SANS}`;
      ctx.fillText(lbl, hx + col2W / 6, hpY + 80);
      ctx.textAlign = 'left';
    });

    // Weapons & Weapon Mastery
    const atkY = hpY + 104;
    const atkH = 330;
    drawBox(col2X, atkY, col2W, atkH, 'Weapons & Weapon Mastery');
    ctx.fillStyle = MUTED;
    ctx.font = `bold 11px ${SANS}`;
    ctx.fillText('NAME', col2X + 10, atkY + 46);
    ctx.fillText('ATK', col2X + 175, atkY + 46);
    ctx.fillText('DAMAGE', col2X + 225, atkY + 46);
    ctx.fillText('MASTERY', col2X + 345, atkY + 46);
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(col2X + 8, atkY + 52);
    ctx.lineTo(col2X + col2W - 8, atkY + 52);
    ctx.stroke();

    (state.attacks || []).slice(0, 10).forEach((atk, i) => {
      const ry = atkY + 74 + i * 26;
      ctx.fillStyle = INK;
      ctx.font = `bold 13px ${SANS}`;
      ctx.fillText(String(atk.name || '—').slice(0, 22), col2X + 10, ry);
      ctx.fillText(D.calcAttackHitBonus(state, atk), col2X + 175, ry);
      ctx.font = `12px ${SANS}`;
      const dmgDisp = D.calcAttackDamageDisplay ? D.calcAttackDamageDisplay(state, atk) : `${atk.damage || ''} ${atk.damageType || ''}`.trim();
      ctx.fillText(String(dmgDisp || '—').slice(0, 17), col2X + 225, ry);
      ctx.fillText(String(atk.mastery || '—').slice(0, 10), col2X + 345, ry);
    });

    // Spellcasting Summary
    const spY = atkY + atkH + 12;
    const spH = 260;
    drawBox(col2X, spY, col2W, spH, 'Spellcasting & Prepared Spells');
    const spAbil = (state.spells.spellcastingAbility || '').toUpperCase() || '—';
    const spDC = state.spells.saveDC != null ? String(state.spells.saveDC) : '—';
    const spAtk = state.spells.attackBonus != null ? D.formatMod(state.spells.attackBonus) : '—';
    ctx.fillStyle = INK;
    ctx.font = `bold 13px ${SANS}`;
    ctx.fillText(`Ability: ${spAbil}   |   Save DC: ${spDC}   |   Spell Atk: ${spAtk}`, col2X + 12, spY + 48);

    const slotParts = [];
    for (let l = 1; l <= 9; l++) {
      const sl = state.spells.slots[String(l)];
      if (sl && sl.max > 0) slotParts.push(`L${l}: ${sl.max - (sl.used || 0)}/${sl.max}`);
    }
    ctx.fillStyle = MUTED;
    ctx.font = `12px ${SANS}`;
    ctx.fillText(slotParts.length ? `Slots: ${slotParts.join(' · ')}` : 'Slots: None', col2X + 12, spY + 68);

    const spellLines = (state.spells.list || []).filter(s => s.name).slice(0, 8)
      .map(s => `${s.prepared ? '●' : '○'} [${s.level === 0 ? 'C' : 'L' + s.level}] ${s.name}`);
    ctx.fillStyle = INK;
    ctx.font = `13px ${SANS}`;
    spellLines.forEach((line, i) => {
      ctx.fillText(line.slice(0, 52), col2X + 12, spY + 94 + i * 20);
    });

    // Equipment Training & Coins
    const trY = spY + spH + 12;
    const trH = bodyY + bodyH - trY;
    drawBox(col2X, trY, col2W, trH, 'Training, Languages & Coins');
    const c = state.inventory.coins || {};
    ctx.fillStyle = INK;
    ctx.font = `bold 13px ${SANS}`;
    ctx.fillText(`CP: ${c.cp || 0}   SP: ${c.sp || 0}   EP: ${c.ep || 0}   GP: ${c.gp || 0}   PP: ${c.pp || 0}`, col2X + 12, trY + 50);
    ctx.font = `12.5px ${SANS}`;
    const trainingText = [
      `Armor: ${state.proficiencies.armor || 'None'}`,
      `Weapons: ${state.proficiencies.weapons || 'Simple'}`,
      `Tools: ${state.proficiencies.tools || '—'}`,
      `Languages: ${state.proficiencies.languages || 'Common'}`
    ].join('\n');
    drawWrappedLines(ctx, trainingText, col2X + 12, trY + 76, col2W - 24, 19, 8);

    // --- RIGHT COLUMN: PORTRAIT FRAME (STAMPED FROM 512x512 CANVAS) + FEATURES ---
    const portH = 384;
    drawBox(col3X, bodyY, col3W, portH, '');
    // Inner hairline frame
    ctx.strokeStyle = '#d4cbb9';
    ctx.lineWidth = 1;
    ctx.strokeRect(col3X + 8, bodyY + 8, col3W - 16, portH - 42);
    // Stamp the offscreen 512x512 flattened Species + Hair portrait canvas into the frame!
    const innerX = col3X + 10;
    const innerY = bodyY + 10;
    const innerW = col3W - 20;
    const innerH = portH - 46;
    drawImageContain(ctx, portraitCanvas, innerX, innerY, innerW, innerH);
    // Portrait footer bar
    ctx.fillStyle = BAND;
    ctx.fillRect(col3X + 1, bodyY + portH - 29, col3W - 2, 28);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(col3X, bodyY + portH - 29);
    ctx.lineTo(col3X + col3W, bodyY + portH - 29);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${SERIF}`;
    ctx.fillText('PORTRAIT', col3X + 12, bodyY + portH - 11);

    // Features, Traits & Origin Feats
    const featY = bodyY + portH + 12;
    const featH = bodyY + bodyH - featY;
    drawBox(col3X, featY, col3W, featH, 'Features, Traits & Origin Feats');
    const combinedFeats = [
      state.features.classFeatures ? `[Class Features]\n${state.features.classFeatures}` : '',
      state.features.speciesTraits ? `[Species Traits]\n${state.features.speciesTraits}` : '',
      state.features.originFeats ? `[Origin Feats]\n${state.features.originFeats}` : '',
      state.features.generalFeats ? `[General Feats]\n${state.features.generalFeats}` : ''
    ].filter(Boolean).join('\n\n');
    ctx.fillStyle = INK;
    ctx.font = `12px ${SANS}`;
    drawWrappedLines(ctx, combinedFeats, col3X + 12, featY + 48, col3W - 24, 17, Math.floor((featH - 60) / 17));

    // Footer
    ctx.fillStyle = MUTED;
    ctx.font = `600 11px ${SANS}`;
    ctx.fillText('D&D 5.5e (2024 Ruleset) — Whiteboard Character Sheet Export', pad, H - 14);

    const stem = getSafeCharFileStem();
    if (downloadCanvasPNG(canvas, `${stem}-whiteboard.png`)) {
      showToast(`Exported ${stem}-whiteboard.png`);
    }
  }

  // --- JSON Export / Import ---

  function exportJSON() {
    D.recomputeDerived(state);
    // Produce clean JSON with exact top-level fields + portrait layer filenames
    const pState = ensurePortraitState();
    const exportObj = {
      meta: state.meta,
      identity: state.identity,
      abilities: state.abilities,
      combat: state.combat,
      proficiencies: state.proficiencies,
      attacks: state.attacks,
      features: state.features,
      spells: state.spells,
      inventory: state.inventory,
      portrait: {
        species: pState.species || '',
        armor: pState.armor || '',
        facialHair: pState.facialHair || '',
        hair: pState.hair || '',
        headgear: pState.headgear || ''
      }
    };
    const jsonStr = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const safeName = getSafeCharFileStem();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${safeName}.json`);
  }

  function importJSONFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (evt) {
      try {
        const parsed = JSON.parse(evt.target.result);
        state = D.normalizeImportedCharacter(parsed);
        persistState();
        renderAll();
        showToast(`Loaded "${state.identity.name || file.name}"`);
      } catch (err) {
        console.error(err);
        showToast('Invalid JSON character file.');
      }
    };
    reader.readAsText(file);
  }

  // --- Drawer & Modal Open/Close ---

  function openDrawer(tabName) {
    const drawer = document.getElementById('builder-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.hidden = false;
    if (tabName) switchDrawerTab(tabName);
    renderAbilityDrawer();
    syncDrawerPresetSelectors();
  }

  function closeDrawer() {
    const drawer = document.getElementById('builder-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
  }

  function switchDrawerTab(tabName) {
    document.querySelectorAll('[data-drawer-tab]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-drawer-tab') === tabName);
    });
    document.querySelectorAll('[data-drawer-panel]').forEach(panel => {
      panel.classList.toggle('is-active', panel.getAttribute('data-drawer-panel') === tabName);
    });
  }

  function switchMobileTab(tabName) {
    document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-mobile-tab') === tabName);
    });
    document.querySelectorAll('[data-mobile-panel]').forEach(panel => {
      panel.classList.toggle('is-active', panel.getAttribute('data-mobile-panel') === tabName);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function setLevel(newLevel, skipEl) {
    const clamped = Math.max(1, Math.min(20, parseInt(newLevel, 10) || 1));
    state.identity.level = clamped;
    // Update hitDice count if formatted like "1d10"
    const hdMatch = String(state.combat.hitDice || '').match(/^\d+(d\d+)$/i);
    if (hdMatch) {
      state.combat.hitDice = `${clamped}${hdMatch[1].toLowerCase()}`;
    }
    // Keep Origin Tough (+2 HP/lvl) and Alert (+PB Init) bonuses synced on level change
    const bgDef = D.BACKGROUNDS[state.meta.appliedBackground];
    if (bgDef && bgDef.feat === 'Tough' && Number(state.meta.appliedBgHpBonus) > 0) {
      const nextBonus = 2 * clamped;
      const diff = nextBonus - Number(state.meta.appliedBgHpBonus);
      if (diff !== 0) {
        const wasFull = state.combat.hp.current === state.combat.hp.max;
        state.combat.hp.max = Math.max(1, (Number(state.combat.hp.max) || 1) + diff);
        if (wasFull) state.combat.hp.current = state.combat.hp.max;
        state.meta.appliedBgHpBonus = nextBonus;
      }
    }
    if (bgDef && bgDef.feat === 'Alert' && Number(state.meta.appliedBgInitBonus) > 0) {
      const nextPb = D.calcProficiencyBonus(clamped);
      const diff = nextPb - Number(state.meta.appliedBgInitBonus);
      if (diff !== 0) {
        state.combat.initiativeBonus = (Number(state.combat.initiativeBonus) || 0) + diff;
        state.meta.appliedBgInitBonus = nextPb;
      }
    }
    // Keep Subclass features, always-prepared spells, 1/3-caster slots & Draconic HP synced on level change
    if (state.identity.subclass && D.SUBCLASS_DATA[state.identity.subclass]) {
      syncSubclassToSheet(state.identity.subclass);
    }
    persistState();
    syncBoundInputs(skipEl);
    renderSpells();
    renderSpellSlots();
    updateDerivedUI();
  }

  // --- Event Listeners ---

  function bindEvents() {
    // 1. Generic [data-bind] input & change listener
    document.addEventListener('input', function (e) {
      const target = e.target;
      const path = target.getAttribute && target.getAttribute('data-bind');
      if (path) {
        if (target.type === 'checkbox') return;
        let val = target.value;
        if (target.type === 'number') {
          if (path === 'identity.level') {
            if (val === '') return;
            setLevel(val, target);
            return;
          }
          val = val === '' ? 0 : Number(val);
          if (path.startsWith('abilities.')) {
            const abilKey = path.split('.')[1];
            val = Math.max(1, Math.min(30, Math.round(val) || 10));
            const curBonus = Number(state.meta.abilityBonus && state.meta.abilityBonus[abilKey]) || 0;
            state.meta.abilityBase[abilKey] = Math.max(1, val - curBonus);
          }
        }
        setByPath(state, path, val);
        // If user types a new Class inline, clear an obsolete subclass
        if (path === 'identity.class') {
          const newCls = D.CLASSES[val];
          const validSubs = (newCls && newCls.subclasses) ? newCls.subclasses : [];
          if (state.identity.subclass && validSubs.length > 0 && !validSubs.includes(state.identity.subclass)) {
            state.identity.subclass = '';
          }
        }
        // If user types a custom Species inline, sync matching paper-doll Species base layer
        if (path === 'identity.species') {
          ensurePortraitState().species = D.resolveSpeciesPortraitFile(val);
        }
        persistState();
        syncBoundInputs(target);
        updateDerivedUI();
        if (path.startsWith('abilities.')) renderAbilityDrawer();
        return;
      }

      // Dynamic Attacks Table / Mobile edits
      const atkRow = target.closest && target.closest('[data-atk-idx]');
      if (atkRow && target.hasAttribute('data-atk-field')) {
        const idx = Number(atkRow.getAttribute('data-atk-idx'));
        const field = target.getAttribute('data-atk-field');
        const atk = state.attacks[idx];
        if (!atk) return;

        if (field === 'damageCombined') {
          const raw = target.value.trim();
          if (atk.kind === 'weapon' || atk.kind === 'spell') {
            atk.damageOverride = raw;
          } else {
            atk.damageOverride = '';
            const firstSpace = raw.indexOf(' ');
            if (firstSpace > 0) {
              atk.damage = raw.slice(0, firstSpace);
              atk.damageType = raw.slice(firstSpace + 1).trim();
            } else {
              atk.damage = raw;
              atk.damageType = '';
            }
          }
        } else if (field === 'hitOverride') {
          atk.hitOverride = target.value.trim();
        } else {
          atk[field] = target.value;
        }
        D.syncEquippedWeaponsToInventory(state);
        persistState();
        updateDerivedUI();
        return;
      }

      // Dynamic Spells edits
      const spRow = target.closest && target.closest('[data-spell-idx]');
      if (spRow && target.hasAttribute('data-spell-field')) {
        const idx = Number(spRow.getAttribute('data-spell-idx'));
        const field = target.getAttribute('data-spell-field');
        const sp = state.spells.list[idx];
        if (!sp) return;
        sp[field] = field === 'level' ? Number(target.value) : target.value;
        persistState();
        return;
      }

      // Dynamic Inventory edits
      const invRow = target.closest && target.closest('[data-item-idx]');
      if (invRow && target.hasAttribute('data-item-field')) {
        const idx = Number(invRow.getAttribute('data-item-idx'));
        const field = target.getAttribute('data-item-field');
        const item = state.inventory.items[idx];
        if (!item) return;
        item[field] = (field === 'qty' || field === 'weight') ? (Number(target.value) || 0) : target.value;
        persistState();
        updateDerivedUI();
        return;
      }

      // Manual ability input inside drawer
      if (target.hasAttribute && target.hasAttribute('data-manual-abil')) {
        const key = target.getAttribute('data-manual-abil');
        const val = Math.max(1, Math.min(30, parseInt(target.value, 10) || 10));
        state.abilities[key] = val;
        state.meta.abilityBase[key] = val;
        persistState();
        syncBoundInputs();
        updateDerivedUI();
        // Update mod badge in this row
        const modEl = target.closest('.d-abil-row').querySelector('.d-abil-mod');
        if (modEl) modEl.textContent = D.formatMod(D.calcModifier(val));
        return;
      }

      // Spell Slot Max count input
      if (target.hasAttribute && target.hasAttribute('data-slot-max')) {
        const lvl = target.getAttribute('data-slot-max');
        const max = Math.max(0, Math.min(9, parseInt(target.value, 10) || 0));
        state.spells.slots[lvl].max = max;
        if (state.spells.slots[lvl].used > max) state.spells.slots[lvl].used = max;
        persistState();
        renderSpellSlots();
      }
    });

    // 2. Change events for checkboxes & selects
    document.addEventListener('change', function (e) {
      const target = e.target;
      const path = target.getAttribute && target.getAttribute('data-bind');
      if (path) {
        if (target.type === 'checkbox') {
          setByPath(state, path, target.checked);
        } else if (target.type === 'number') {
          if (path === 'identity.level') {
            setLevel(target.value, target);
            return;
          }
          let numVal = target.value === '' ? 0 : Number(target.value);
          if (Number.isNaN(numVal)) numVal = 0;
          if (path.startsWith('abilities.')) {
            numVal = Math.max(1, Math.min(30, Math.round(numVal) || 10));
          }
          setByPath(state, path, numVal);
        } else {
          setByPath(state, path, target.value);
        }
        if (path === 'combat.equippedArmor' || path === 'combat.shieldEquipped') {
          D.syncEquippedArmorToInventory(state);
          ensurePortraitState().armor = D.resolveArmorPortraitFile(state.combat.equippedArmor, state.combat.shieldEquipped);
          renderInventory();
        }
        persistState();
        syncBoundInputs(target);
        updateDerivedUI();
        return;
      }

      // Portrait Layer dropdowns (Armor, Facial Hair, Hair, Headgear — Desktop & Mobile)
      if (target.hasAttribute('data-portrait-layer')) {
        const key = target.getAttribute('data-portrait-layer');
        const pState = ensurePortraitState();
        if (Object.prototype.hasOwnProperty.call(pState, key)) {
          pState[key] = target.value || '';
          persistState();
          updateDerivedUI();
        }
        return;
      }

      // Weapon / Spell catalog dropdown selection on Attack row
      if (target.hasAttribute('data-atk-select')) {
        const idx = Number(target.getAttribute('data-atk-select'));
        const oldAtk = state.attacks[idx];
        if (!oldAtk) return;
        const val = target.value;
        if (val === '__custom__') {
          oldAtk.kind = 'custom';
          oldAtk.weaponName = '';
          oldAtk.spellName = '';
          D.syncEquippedWeaponsToInventory(state);
          persistState();
          renderAttacks();
          renderInventory();
          updateDerivedUI();
          const inp = document.querySelector(`[data-atk-idx="${idx}"] input[data-atk-field="name"]`);
          if (inp) inp.focus();
          return;
        }
        if (val.startsWith('weapon:')) {
          const wName = val.slice('weapon:'.length);
          const wDef = D.WEAPONS.find(w => w.name === wName);
          if (wDef) {
            state.attacks[idx] = D.buildAttackFromWeapon(state, wDef, oldAtk.id);
          }
        } else if (val.startsWith('spell:')) {
          const sName = val.slice('spell:'.length);
          const sDef = D.COMBAT_SPELLS.find(s => s.name === sName);
          if (sDef) {
            state.attacks[idx] = D.buildAttackFromSpell(state, sDef, oldAtk.id);
          }
        } else {
          state.attacks[idx] = {
            id: oldAtk.id,
            kind: '',
            weaponName: '',
            spellName: '',
            name: '',
            ability: 'str',
            proficient: true,
            magicBonus: 0,
            attackType: 'weapon',
            saveAbility: '',
            spellLevel: null,
            hitOverride: '',
            hitBonus: '+0',
            damage: '',
            damageType: '',
            damageOverride: '',
            mastery: '',
            properties: '',
            notes: ''
          };
        }
        D.syncEquippedWeaponsToInventory(state);
        persistState();
        renderAttacks();
        renderInventory();
        updateDerivedUI();
        return;
      }

      // Attack select changes (mastery / ability)
      const atkRow = target.closest && target.closest('[data-atk-idx]');
      if (atkRow && target.hasAttribute('data-atk-field')) {
        const idx = Number(atkRow.getAttribute('data-atk-idx'));
        const field = target.getAttribute('data-atk-field');
        const atk = state.attacks[idx];
        if (!atk) return;
        atk[field] = target.value;
        if (field === 'ability') atk.hitOverride = '';
        D.syncEquippedWeaponsToInventory(state);
        persistState();
        renderAttacks();
        renderInventory();
        updateDerivedUI();
        return;
      }

      // Spell level select
      const spRow = target.closest && target.closest('[data-spell-idx]');
      if (spRow && target.getAttribute('data-spell-field') === 'level') {
        const idx = Number(spRow.getAttribute('data-spell-idx'));
        if (state.spells.list[idx]) {
          state.spells.list[idx].level = Number(target.value);
          persistState();
          renderSpells();
        }
        return;
      }

      // Standard Array select (with smart swap so reassigning is effortless)
      if (target.hasAttribute('data-sa-select')) {
        const key = target.getAttribute('data-sa-select');
        const nextVal = Number(target.value);
        const prevVal = Number(state.meta.abilityBase[key]);
        const other = D.ABILITIES.find(a => a.key !== key && Number(state.meta.abilityBase[a.key]) === nextVal);
        if (other && D.STANDARD_ARRAY.includes(prevVal)) {
          state.meta.abilityBase[other.key] = prevVal;
        }
        state.meta.abilityBase[key] = nextVal;
        applyBasePlusBonusToAbilities();
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        return;
      }

      // 2024 Background ASI select (enforces max 3 points total across all 6 abilities)
      if (target.hasAttribute('data-asi-select')) {
        const key = target.getAttribute('data-asi-select');
        const nextBonus = Number(target.value) || 0;
        const prevBonus = Number(state.meta.abilityBonus[key]) || 0;
        const otherSpent = getAbilityBonusSpent() - prevBonus;
        if (otherSpent + nextBonus > MAX_BONUS_TOTAL) {
          showToast('Maximum 3 bonus points total — lower another ability bonus first.');
          target.value = String(prevBonus);
          return;
        }
        const oldConMod = D.calcModifier(state.abilities.con);
        state.meta.abilityBonus[key] = nextBonus;
        applyBasePlusBonusToAbilities();
        syncLevel1HPForConChange(oldConMod, D.calcModifier(state.abilities.con));
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        return;
      }
    });

    // 3. Delegated Click Handlers
    document.addEventListener('click', function (e) {
      const target = e.target;

      // Inline + / − Ability Score Bonus Adjustment Buttons (max 3 points)
      const abilStepBtn = target.closest('[data-abil-step]');
      if (abilStepBtn) {
        const key = abilStepBtn.getAttribute('data-abil-step');
        const dir = Number(abilStepBtn.getAttribute('data-abil-dir'));
        adjustAbilityBonus(key, dir);
        return;
      }

      // Reset Ability Adjustments back to base stat line
      if (target.closest('[data-action="reset-ability-bonuses"]')) {
        const oldConMod = D.calcModifier(state.abilities.con);
        state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
        applyBasePlusBonusToAbilities();
        syncLevel1HPForConChange(oldConMod, D.calcModifier(state.abilities.con));
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        showToast('Ability adjustments reset to base stat line');
        return;
      }

      // Save toggle
      const saveRow = target.closest('[data-save-row]');
      if (saveRow) {
        const key = saveRow.getAttribute('data-save-row');
        state.proficiencies.savingThrows[key] = !state.proficiencies.savingThrows[key];
        persistState();
        updateDerivedUI();
        return;
      }

      // Skill cycle: none -> proficient -> expertise -> none
      const skillRow = target.closest('[data-skill-row]');
      if (skillRow) {
        const key = skillRow.getAttribute('data-skill-row');
        const cur = state.proficiencies.skills[key] || 'none';
        state.proficiencies.skills[key] = cur === 'none' ? 'proficient' : cur === 'proficient' ? 'expertise' : 'none';
        persistState();
        updateDerivedUI();
        return;
      }

      // Heroic Inspiration toggle
      if (target.closest('[data-action="toggle-inspiration"]')) {
        state.combat.heroicInspiration = !state.combat.heroicInspiration;
        persistState();
        updateDerivedUI();
        return;
      }

      // Death Saves pip click
      const dsPip = target.closest('.ds-pip');
      if (dsPip) {
        const group = dsPip.closest('[data-ds-type]');
        const type = group.getAttribute('data-ds-type');
        const idx = Number(dsPip.getAttribute('data-ds-index'));
        const cur = Number(state.combat.deathSaves[type]) || 0;
        state.combat.deathSaves[type] = cur === idx ? idx - 1 : idx;
        persistState();
        updateDerivedUI();
        return;
      }

      // Mobile HP Step Buttons
      const hpStep = target.closest('[data-hp-delta]');
      if (hpStep) {
        const delta = Number(hpStep.getAttribute('data-hp-delta'));
        const cur = Number(state.combat.hp.current) || 0;
        state.combat.hp.current = Math.max(0, cur + delta);
        persistState();
        syncBoundInputs();
        updateDerivedUI();
        return;
      }

      // Spell slot bubble click
      const slotBubble = target.closest('.slot-bubble');
      if (slotBubble) {
        const lvl = slotBubble.getAttribute('data-slot-lvl');
        const idx = Number(slotBubble.getAttribute('data-slot-idx'));
        const cur = Number(state.spells.slots[lvl].used) || 0;
        state.spells.slots[lvl].used = cur === idx ? idx - 1 : idx;
        persistState();
        renderSpellSlots();
        return;
      }

      // Add Attack (or click blank attack row) — opens dropdown of class weapons & spells
      if (target.closest('[data-action="add-attack"]') || target.closest('[data-blank-attack]')) {
        state.attacks.push({
          id: 'atk_' + Date.now().toString(36) + '_' + state.attacks.length,
          kind: '',
          weaponName: '',
          spellName: '',
          name: '',
          ability: 'str',
          proficient: true,
          magicBonus: 0,
          attackType: 'weapon',
          saveAbility: '',
          spellLevel: null,
          hitOverride: '',
          hitBonus: '+0',
          damage: '',
          damageType: '',
          damageOverride: '',
          mastery: '',
          properties: '',
          notes: ''
        });
        persistState();
        renderAttacks();
        updateDerivedUI();
        const newSelect = document.querySelector(`#p1-attacks-body tr[data-atk-idx="${state.attacks.length - 1}"] select[data-atk-select]`);
        if (newSelect && window.innerWidth >= 768) newSelect.focus();
        return;
      }

      // Switch custom attack input back to Weapons & Spells dropdown
      const atkBackBtn = target.closest('[data-atk-back-select]');
      if (atkBackBtn) {
        const idx = Number(atkBackBtn.getAttribute('data-atk-back-select'));
        if (state.attacks[idx]) {
          state.attacks[idx].kind = '';
          persistState();
          renderAttacks();
          const sel = document.querySelector(`#p1-attacks-body tr[data-atk-idx="${idx}"] select[data-atk-select]`);
          if (sel) sel.focus();
        }
        return;
      }

      // Open Weapon / Spell Notes Modal
      const openNotesBtn = target.closest('[data-open-atk-notes]');
      if (openNotesBtn) {
        const idx = Number(openNotesBtn.getAttribute('data-open-atk-notes'));
        const atk = state.attacks[idx];
        if (!atk) return;
        activeAttackNotesIdx = idx;
        const modal = document.getElementById('attack-notes-modal');
        document.getElementById('atk-notes-title').textContent = `${atk.name || 'Weapon / Spell'} — Notes`;
        const hitStr = D.calcAttackHitBonus(state, atk);
        const dmgStr = D.calcAttackDamageDisplay(state, atk);
        const summaryParts = [];
        if (hitStr) summaryParts.push(`Atk: ${hitStr}`);
        if (dmgStr) summaryParts.push(`Damage: ${dmgStr}`);
        document.getElementById('atk-notes-summary').textContent = summaryParts.join(' · ');

        // Populate Mastery & Weapon Property descriptions right below the summary
        const rulesEl = document.getElementById('atk-notes-rules');
        if (rulesEl) {
          const blocks = [];
          if (atk.mastery) {
            const mDesc = D.WEAPON_MASTERIES[atk.mastery] || '';
            blocks.push(`
              <div class="atk-notes-rule-group">
                <div class="atk-notes-rule-heading">Weapon Mastery</div>
                <div class="atk-notes-rule-item"><strong>${escapeAttr(atk.mastery)}:</strong> ${escapeAttr(mDesc)}</div>
              </div>
            `);
          }
          const propsRaw = String(atk.properties || '').trim();
          if (propsRaw && propsRaw !== '—') {
            const propDescs = D.getWeaponPropertyDescriptions(propsRaw);
            const propItemsHtml = propDescs.length
              ? propDescs.map(p =>
                  `<div class="atk-notes-rule-item"><strong>${escapeAttr(p.name)}:</strong> ${escapeAttr(p.description)}</div>`
                ).join('')
              : `<div class="atk-notes-rule-item">${escapeAttr(propsRaw)}</div>`;
            blocks.push(`
              <div class="atk-notes-rule-group">
                <div class="atk-notes-rule-heading">Properties — ${escapeAttr(propsRaw)}</div>
                ${propItemsHtml}
              </div>
            `);
          }
          if (blocks.length > 0) {
            rulesEl.innerHTML = blocks.join('');
            rulesEl.hidden = false;
          } else {
            rulesEl.innerHTML = '';
            rulesEl.hidden = true;
          }
        }
        const magicWrap = document.getElementById('atk-notes-magic-wrap');
        if (magicWrap) magicWrap.hidden = atk.kind === 'spell' && atk.attackType !== 'spell_attack';
        document.getElementById('atk-notes-magic').value = String(Number(atk.magicBonus) || 0);
        document.getElementById('atk-notes-textarea').value = atk.notes || '';
        modal.hidden = false;
        document.getElementById('atk-notes-textarea').focus();
        return;
      }

      // Delete Attack
      const delAtk = target.closest('[data-del-attack]');
      if (delAtk) {
        state.attacks.splice(Number(delAtk.getAttribute('data-del-attack')), 1);
        D.syncEquippedWeaponsToInventory(state);
        persistState();
        renderAttacks();
        renderInventory();
        updateDerivedUI();
        return;
      }

      // "+ Add Spell" button in Spellcasting box -> opens Available Spells picker modal
      if (target.closest('[data-action="add-spell"]')) {
        openAddSpellModal();
        return;
      }

      // Clicking a blank lined spell row directly inserts a custom blank row
      if (target.closest('[data-blank-spell]')) {
        state.spells.list.push({ name: '', level: 0, prepared: true, notes: '' });
        persistState();
        renderSpells();
        const newInput = document.querySelector(`[data-spell-idx="${state.spells.list.length - 1}"] input[data-spell-field="name"]`);
        if (newInput && window.innerWidth >= 768) newInput.focus();
        return;
      }

      // Open Spell Description modal from any row in the Spellcasting box
      const spellRowInfoBtn = target.closest('[data-open-spell-row-info]');
      if (spellRowInfoBtn) {
        const idx = Number(spellRowInfoBtn.getAttribute('data-open-spell-row-info'));
        const sp = state.spells.list[idx];
        if (sp) openSpellInfoModal(sp.name, sp);
        return;
      }

      // Add a spell from the Spellcasting "+ Add Spell" picker modal
      const addPickerSpBtn = target.closest('[data-add-picker-spell]');
      if (addPickerSpBtn) {
        const spName = addPickerSpBtn.getAttribute('data-add-picker-spell');
        const spLvl = Number(addPickerSpBtn.getAttribute('data-add-picker-spell-lvl')) || 0;
        const spNotes = addPickerSpBtn.getAttribute('data-add-picker-spell-notes') || '';
        const exists = state.spells.list.some(s => String(s.name || '').trim().toLowerCase() === spName.toLowerCase());
        if (!exists) {
          state.spells.list.push({ name: spName, level: spLvl, prepared: true, notes: spNotes });
          persistState();
          renderSpells();
          renderAddSpellModalContent();
          showToast(`Added ${spName} to Prepared Spells`);
        }
        return;
      }

      // Toggle Spell Prepared
      const prepBtn = target.closest('[data-toggle-spell-prep]');
      if (prepBtn) {
        const idx = Number(prepBtn.getAttribute('data-toggle-spell-prep'));
        if (state.spells.list[idx]) {
          state.spells.list[idx].prepared = !state.spells.list[idx].prepared;
          persistState();
          renderSpells();
        }
        return;
      }

      // Delete Spell
      const delSp = target.closest('[data-del-spell]');
      if (delSp) {
        state.spells.list.splice(Number(delSp.getAttribute('data-del-spell')), 1);
        persistState();
        renderSpells();
        return;
      }

      // Add Inventory Item (or click blank item row)
      if (target.closest('[data-action="add-item"]') || target.closest('[data-blank-item]')) {
        state.inventory.items.push({ name: '', qty: 1, weight: 0, notes: '' });
        persistState();
        renderInventory();
        updateDerivedUI();
        const newInput = document.querySelector(`#p2-inventory-body tr[data-item-idx="${state.inventory.items.length - 1}"] input`);
        if (newInput && window.innerWidth >= 768) newInput.focus();
        return;
      }

      // Delete Inventory Item
      const delIt = target.closest('[data-del-item]');
      if (delIt) {
        const idx = Number(delIt.getAttribute('data-del-item'));
        const removed = state.inventory.items[idx];
        state.inventory.items.splice(idx, 1);
        if (removed && removed.autoSource === 'equippedArmor') {
          state.combat.equippedArmor = 'none';
        } else if (removed && removed.autoSource === 'equippedShield') {
          state.combat.shieldEquipped = false;
        } else if (removed && removed.autoSource === 'equippedWeapon' && removed.autoAttackId) {
          const atkIdx = state.attacks.findIndex(a => a.id === removed.autoAttackId);
          if (atkIdx >= 0) state.attacks.splice(atkIdx, 1);
        }
        persistState();
        syncBoundInputs();
        renderAttacks();
        renderInventory();
        updateDerivedUI();
        return;
      }

      // Portrait / Sketch Upload & Remove
      if (target.closest('[data-action="upload-portrait"]')) {
        document.getElementById('portrait-file-input').click();
        return;
      }
      if (target.closest('[data-action="remove-portrait"]')) {
        state.identity.portraitBase64 = '';
        persistState();
        updateMediaDisplays();
        showToast('Portrait cleared (blank for drawing)');
        return;
      }
      if (target.closest('[data-action="upload-sketch"]')) {
        document.getElementById('sketch-file-input').click();
        return;
      }
      if (target.closest('[data-action="remove-sketch"]')) {
        state.identity.sketchBase64 = '';
        persistState();
        updateMediaDisplays();
        showToast('Sketch cleared');
        return;
      }

      // Portrait / Whiteboard PNG Exports
      if (target.closest('[data-action="export-portrait-png"]')) {
        exportPortraitOnlyPNG();
        return;
      }
      if (target.closest('[data-action="export-png"]')) {
        exportWhiteboardPNG();
        return;
      }

      // Mobile Tab Bar
      const mTab = target.closest('[data-mobile-tab]');
      if (mTab) {
        switchMobileTab(mTab.getAttribute('data-mobile-tab'));
        return;
      }

      // Desktop Page 1: switch back from Custom text input to Preset <select>
      const backSelBtn = target.closest('[data-back-select]');
      if (backSelBtn) {
        const prefix = backSelBtn.getAttribute('data-back-select');
        const sel = document.getElementById(`${prefix}-select`);
        const wrap = document.getElementById(`${prefix}-custom-wrap`);
        if (sel && wrap) {
          wrap.hidden = true;
          sel.hidden = false;
          sel.value = '__custom__';
          sel.focus();
        }
        return;
      }

      // Open Drawer directly to a specific tab
      const openDrawerTab = target.closest('[data-open-drawer-tab]');
      if (openDrawerTab) {
        openDrawer(openDrawerTab.getAttribute('data-open-drawer-tab'));
        return;
      }

      // Drawer Tabs
      const dTab = target.closest('[data-drawer-tab]');
      if (dTab) {
        switchDrawerTab(dTab.getAttribute('data-drawer-tab'));
        return;
      }

      // Ability Generation Method Switch
      const abilMethodBtn = target.closest('[data-ability-method]');
      if (abilMethodBtn) {
        const method = abilMethodBtn.getAttribute('data-ability-method');
        state.meta.abilityMethod = method;
        if (method === 'standard') {
          D.ABILITIES.forEach((a, idx) => {
            state.meta.abilityBase[a.key] = D.STANDARD_ARRAY[idx];
          });
          applyBasePlusBonusToAbilities();
        } else if (method === 'pointbuy') {
          D.ABILITIES.forEach(a => {
            const cur = Number(state.meta.abilityBase[a.key]) || 8;
            state.meta.abilityBase[a.key] = Math.max(8, Math.min(15, cur));
          });
          applyBasePlusBonusToAbilities();
        }
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        return;
      }

      // Point Buy +/- Stepper
      const pbStep = target.closest('[data-pb-step]');
      if (pbStep) {
        const key = pbStep.getAttribute('data-pb-step');
        const delta = Number(pbStep.getAttribute('data-pb-delta'));
        const cur = Math.max(8, Math.min(15, Number(state.meta.abilityBase[key]) || 8));
        const next = Math.max(8, Math.min(15, cur + delta));
        const costDiff = (D.POINT_BUY_COSTS[next] ?? 0) - (D.POINT_BUY_COSTS[cur] ?? 0);
        if (delta > 0 && calcPointBuySpent() + costDiff > D.POINT_BUY_BUDGET) {
          showToast('Not enough Point Buy points remaining.');
          return;
        }
        state.meta.abilityBase[key] = next;
        applyBasePlusBonusToAbilities();
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        return;
      }

      // Reset Point Buy to all 8s (27 pts)
      if (target.id === 'btn-reset-pointbuy') {
        D.ABILITIES.forEach(a => { state.meta.abilityBase[a.key] = 8; });
        applyBasePlusBonusToAbilities();
        persistState();
        syncBoundInputs();
        renderAbilityDrawer();
        updateDerivedUI();
        return;
      }

      // Auto-fill 2024 Spell Slots
      const fillSlotsBtn = target.closest('[data-fill-slots]');
      if (fillSlotsBtn) {
        const mode = fillSlotsBtn.getAttribute('data-fill-slots');
        const lvl = state.identity.level;
        for (let i = 1; i <= 9; i++) {
          state.spells.slots[String(i)] = { max: 0, used: 0 };
        }
        if (mode === 'full') {
          const arr = D.FULL_CASTER_SLOTS[lvl] || [];
          arr.forEach((cnt, idx) => { state.spells.slots[String(idx + 1)].max = cnt; });
          showToast(`Applied Level ${lvl} Full Caster slots`);
        } else if (mode === 'half') {
          const arr = D.HALF_CASTER_SLOTS[lvl] || [];
          arr.forEach((cnt, idx) => { state.spells.slots[String(idx + 1)].max = cnt; });
          showToast(`Applied Level ${lvl} 2024 Half Caster slots`);
        } else if (mode === 'pact') {
          const pact = D.PACT_MAGIC_SLOTS[lvl];
          if (pact) state.spells.slots[String(pact.level)].max = pact.count;
          showToast(`Applied Level ${lvl} Warlock Pact Magic slots`);
        } else {
          showToast('Spell slots cleared');
        }
        persistState();
        renderSpellSlots();
        return;
      }

      // Open Individual Spell Description Modal (from Class, Subclass, Species, or Origin Notes modals)
      const spellInfoBtn = target.closest('[data-open-spell-info]');
      if (spellInfoBtn) {
        openSpellInfoModal(spellInfoBtn.getAttribute('data-open-spell-info'));
        return;
      }

      // Add a spell from Species or Origin Notes Modal to Prepared Spells
      const addModalSpBtn = target.closest('[data-add-modal-spell]');
      if (addModalSpBtn) {
        const spName = addModalSpBtn.getAttribute('data-add-modal-spell');
        const spLvl = Number(addModalSpBtn.getAttribute('data-add-modal-spell-lvl')) || 0;
        const spNotes = addModalSpBtn.getAttribute('data-add-modal-spell-notes') || '';
        const src = addModalSpBtn.getAttribute('data-add-modal-source');
        const exists = state.spells.list.some(s => String(s.name || '').trim().toLowerCase() === spName.toLowerCase());
        if (!exists) {
          state.spells.list.push({ name: spName, level: spLvl, prepared: true, notes: spNotes });
          persistState();
          renderSpells();
          if (src === 'species') renderSpeciesModalContent();
          if (src === 'origin') renderOriginModalContent();
          showToast(`Added ${spName} to Prepared Spells`);
        }
        return;
      }

      // Open Species Notes Modal
      if (target.closest('[data-action="open-species-modal"]')) {
        openSpeciesModal();
        return;
      }

      // Open Subclass Notes Modal
      if (target.closest('[data-action="open-subclass-modal"]')) {
        openSubclassModal();
        return;
      }

      // Add a subclass spell from Subclass Notes Modal to Prepared Spells
      const addSubSpBtn = target.closest('[data-add-subclass-spell]');
      if (addSubSpBtn) {
        const spName = addSubSpBtn.getAttribute('data-add-subclass-spell');
        const spLvl = Number(addSubSpBtn.getAttribute('data-add-subclass-spell-lvl')) || 0;
        const spNotes = addSubSpBtn.getAttribute('data-add-subclass-spell-notes') || '';
        const exists = state.spells.list.some(s => String(s.name || '').trim().toLowerCase() === spName.toLowerCase());
        if (!exists) {
          state.spells.list.push({ name: spName, level: spLvl, prepared: true, notes: spNotes, autoSource: 'subclassSpell' });
          persistState();
          renderSpells();
          renderSubclassModalContent();
          showToast(`Added ${spName} to Prepared Spells`);
        }
        return;
      }

      // Open Class Notes Modal (Features by level, Spell Slots, PB, Available Spells)
      if (target.closest('[data-action="open-class-modal"]')) {
        openClassModal();
        return;
      }

      // Apply exact class spell slots for current level from Class Notes Modal
      if (target.closest('[data-action="apply-class-slots"]')) {
        const slotInfo = D.getClassSlotsForLevel(state);
        for (let i = 1; i <= 9; i++) {
          state.spells.slots[String(i)] = { max: slotInfo.slots[i - 1] || 0, used: 0 };
        }
        persistState();
        renderSpellSlots();
        showToast(`Applied Level ${state.identity.level} ${state.identity.class} spell slots`);
        return;
      }

      // Add spell directly from Class Notes Modal to Prepared Spells list
      const addClsSpBtn = target.closest('[data-add-class-spell]');
      if (addClsSpBtn) {
        const spName = addClsSpBtn.getAttribute('data-add-class-spell');
        const spLvl = Number(addClsSpBtn.getAttribute('data-add-class-spell-lvl')) || 0;
        const spNotes = addClsSpBtn.getAttribute('data-add-class-spell-notes') || '';
        const exists = state.spells.list.some(s => String(s.name || '').trim().toLowerCase() === spName.toLowerCase());
        if (!exists) {
          state.spells.list.push({ name: spName, level: spLvl, prepared: true, notes: spNotes });
          persistState();
          renderSpells();
          renderClassModalContent();
          showToast(`Added ${spName} to Prepared Spells`);
        }
        return;
      }

      // Open Background (Origin) Description & Bonuses Modal
      if (target.closest('[data-action="open-origin-modal"]')) {
        openOriginModal();
        return;
      }

      // Origin Modal: Switch 2024 Ability Score distribution (+1/+1/+1 or +2/+1)
      const originAsiBtn = target.closest('[data-origin-asi]');
      if (originAsiBtn) {
        try {
          const splitMap = JSON.parse(originAsiBtn.getAttribute('data-origin-asi'));
          applyOriginAbilitySplit(splitMap);
          persistState();
          renderAll();
          renderOriginModalContent();
          showToast('Updated Origin ability score bonuses');
        } catch (err) {
          console.warn(err);
        }
        return;
      }

      // Origin Modal: Switch Starting Equipment Option A vs Option B (50 GP)
      const originEquipBtn = target.closest('[data-origin-equip]');
      if (originEquipBtn) {
        const mode = originEquipBtn.getAttribute('data-origin-equip');
        const bgDef = D.BACKGROUNDS[state.identity.background];
        if (bgDef) {
          applyOriginEquipment(bgDef, mode);
          persistState();
          renderAll();
          renderOriginModalContent();
          showToast(mode === 'B' ? 'Applied Option B: 50 GP' : `Applied Option A: Gear + ${bgDef.gold} GP`);
        }
        return;
      }

      // Click AC box on Desktop Page 1 to expand/collapse formula breakdown
      if (target.closest('#p1-ac-box')) {
        const formulaEl = document.getElementById('p1-ac-formula');
        if (formulaEl) formulaEl.classList.toggle('is-expanded');
        return;
      }

      // Click AC tile on Mobile Stats tab to jump to Combat tab armor controls
      if (target.closest('#m-ac-tile')) {
        switchMobileTab('combat');
        return;
      }

      // Drawer Footer Save/Load actions
      if (target.closest('[data-action="save-json"]')) {
        exportJSON();
        return;
      }
      if (target.closest('[data-action="load-json"]')) {
        document.getElementById('json-file-input').click();
        return;
      }
    });

    // Re-sync derived display on blur (e.g. clearing hitOverride or damageOverride restores auto)
    document.addEventListener('blur', function (e) {
      const f = e.target && e.target.getAttribute && e.target.getAttribute('data-atk-field');
      if (f === 'hitOverride' || f === 'damageCombined') {
        updateDerivedUI();
      }
    }, true);

    // Keyboard support for saves/skills rows
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const el = e.target;
        if (el.hasAttribute('data-save-row') || el.hasAttribute('data-skill-row')) {
          e.preventDefault();
          el.click();
        }
      } else if (e.key === 'Escape') {
        const spellInfoModal = document.getElementById('spell-info-modal');
        if (spellInfoModal && !spellInfoModal.hidden) {
          spellInfoModal.hidden = true;
          return;
        }
        closeDrawer();
        document.getElementById('confirm-modal').hidden = true;
        document.getElementById('attack-notes-modal').hidden = true;
        document.getElementById('origin-notes-modal').hidden = true;
        document.getElementById('class-notes-modal').hidden = true;
        document.getElementById('subclass-notes-modal').hidden = true;
        document.getElementById('species-notes-modal').hidden = true;
        document.getElementById('add-spell-modal').hidden = true;
      }
    });

    // Add Spell Picker Modal Controls
    const addSpellModal = document.getElementById('add-spell-modal');
    document.getElementById('btn-close-add-spell-modal').addEventListener('click', () => {
      addSpellModal.hidden = true;
    });
    document.getElementById('btn-x-add-spell-modal').addEventListener('click', () => {
      addSpellModal.hidden = true;
    });
    addSpellModal.addEventListener('click', (e) => {
      if (e.target === addSpellModal) addSpellModal.hidden = true;
    });
    document.getElementById('add-spell-search').addEventListener('input', renderAddSpellModalContent);
    document.getElementById('add-spell-show-all').addEventListener('change', renderAddSpellModalContent);
    document.getElementById('btn-add-custom-blank-spell').addEventListener('click', () => {
      state.spells.list.push({ name: '', level: 0, prepared: true, notes: '' });
      persistState();
      renderSpells();
      addSpellModal.hidden = true;
      const newInput = document.querySelector(`[data-spell-idx="${state.spells.list.length - 1}"] input[data-spell-field="name"]`);
      if (newInput && window.innerWidth >= 768) newInput.focus();
    });

    // Individual Spell Description Modal Close
    const spellInfoModal = document.getElementById('spell-info-modal');
    document.getElementById('btn-close-spell-info').addEventListener('click', () => {
      spellInfoModal.hidden = true;
    });
    document.getElementById('btn-x-spell-info').addEventListener('click', () => {
      spellInfoModal.hidden = true;
    });
    spellInfoModal.addEventListener('click', (e) => {
      if (e.target === spellInfoModal) spellInfoModal.hidden = true;
    });

    // Species Notes Modal Close & Sync
    const speciesModal = document.getElementById('species-notes-modal');
    document.getElementById('btn-close-species-modal').addEventListener('click', () => {
      speciesModal.hidden = true;
    });
    document.getElementById('btn-x-species-modal').addEventListener('click', () => {
      speciesModal.hidden = true;
    });
    speciesModal.addEventListener('click', (e) => {
      if (e.target === speciesModal) speciesModal.hidden = true;
    });
    document.getElementById('btn-sync-species').addEventListener('click', () => {
      const spName = state.identity.species;
      if (!D.SPECIES[spName]) return;
      applySpeciesSelection(spName, true);
      renderSpeciesModalContent();
      showToast(`Synced ${spName} speed (${state.combat.speed} ft) & traits`);
    });

    // Subclass Notes Modal Close & Sync
    const subclassModal = document.getElementById('subclass-notes-modal');
    document.getElementById('btn-close-subclass-modal').addEventListener('click', () => {
      subclassModal.hidden = true;
    });
    document.getElementById('btn-x-subclass-modal').addEventListener('click', () => {
      subclassModal.hidden = true;
    });
    subclassModal.addEventListener('click', (e) => {
      if (e.target === subclassModal) subclassModal.hidden = true;
    });
    document.getElementById('btn-sync-subclass').addEventListener('click', () => {
      const subName = state.identity.subclass;
      if (!D.SUBCLASS_DATA[subName]) return;
      syncSubclassToSheet(subName);
      persistState();
      renderAll();
      renderSubclassModalContent();
      showToast(`Synced ${subName} features & spells for Level ${state.identity.level}`);
    });

    // Class Notes Modal Close & Sync Features to Sheet
    const classModal = document.getElementById('class-notes-modal');
    document.getElementById('btn-close-class-modal').addEventListener('click', () => {
      classModal.hidden = true;
    });
    document.getElementById('btn-x-class-modal').addEventListener('click', () => {
      classModal.hidden = true;
    });
    classModal.addEventListener('click', (e) => {
      if (e.target === classModal) classModal.hidden = true;
    });
    document.getElementById('btn-sync-class-features').addEventListener('click', () => {
      const clsName = state.identity.class;
      const lvl = Math.max(1, Math.min(20, parseInt(state.identity.level, 10) || 1));
      const feats = D.getClassFeaturesForLevel(clsName, lvl);
      if (feats.length === 0) return;
      state.features.classFeatures = feats.map(f => `Lv ${f.level} · ${f.name}: ${f.summary}`).join('\n');
      persistState();
      syncBoundInputs();
      showToast(`Synced ${feats.length} ${clsName} features (Lv 1–${lvl}) to sheet`);
    });

    // Origin Notes Modal Close
    const originModal = document.getElementById('origin-notes-modal');
    document.getElementById('btn-close-origin-modal').addEventListener('click', () => {
      originModal.hidden = true;
    });
    originModal.addEventListener('click', (e) => {
      if (e.target === originModal) originModal.hidden = true;
    });

    // Attack Notes Modal Save / Cancel
    const atkNotesModal = document.getElementById('attack-notes-modal');
    document.getElementById('btn-cancel-atk-notes').addEventListener('click', () => {
      atkNotesModal.hidden = true;
      activeAttackNotesIdx = -1;
    });
    document.getElementById('btn-save-atk-notes').addEventListener('click', () => {
      const atk = state.attacks[activeAttackNotesIdx];
      if (atk) {
        atk.notes = document.getElementById('atk-notes-textarea').value.trim();
        const mVal = parseInt(document.getElementById('atk-notes-magic').value, 10);
        atk.magicBonus = Number.isFinite(mVal) ? mVal : 0;
        D.syncEquippedWeaponsToInventory(state);
        persistState();
        renderAttacks();
        renderInventory();
        updateDerivedUI();
        showToast(`Saved notes for ${atk.name || 'attack'}`);
      }
      atkNotesModal.hidden = true;
      activeAttackNotesIdx = -1;
    });

    // Top Utility Bar Buttons
    document.getElementById('btn-open-drawer').addEventListener('click', () => openDrawer());
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('btn-drawer-done').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);

    document.getElementById('btn-save-json').addEventListener('click', exportJSON);
    document.getElementById('btn-load-json').addEventListener('click', () => {
      document.getElementById('json-file-input').click();
    });
    const exportPngBtn = document.getElementById('btn-export-png');
    if (exportPngBtn) exportPngBtn.addEventListener('click', exportWhiteboardPNG);
    document.getElementById('btn-print').addEventListener('click', () => {
      closeDrawer();
      window.print();
    });

    // Reset Modal
    const modal = document.getElementById('confirm-modal');
    document.getElementById('btn-reset').addEventListener('click', () => { modal.hidden = false; });
    document.getElementById('btn-cancel-reset').addEventListener('click', () => { modal.hidden = true; });
    document.getElementById('btn-confirm-reset').addEventListener('click', () => {
      state = D.recomputeDerived(D.createDefaultCharacter());
      persistState();
      renderAll();
      modal.hidden = true;
      showToast('Sheet reset to blank Level 1 template');
    });

    // File Inputs
    document.getElementById('json-file-input').addEventListener('change', function () {
      if (this.files && this.files[0]) importJSONFile(this.files[0]);
      this.value = '';
    });
    document.getElementById('portrait-file-input').addEventListener('change', function () {
      if (this.files && this.files[0]) handleImageUpload(this.files[0], 'portraitBase64');
      this.value = '';
    });
    document.getElementById('sketch-file-input').addEventListener('change', function () {
      if (this.files && this.files[0]) handleImageUpload(this.files[0], 'sketchBase64');
      this.value = '';
    });

    // Drawer Level Stepper
    document.getElementById('btn-level-down').addEventListener('click', () => setLevel(state.identity.level - 1));
    document.getElementById('btn-level-up').addEventListener('click', () => {
      setLevel(state.identity.level + 1);
      showToast(`Leveled up to Level ${state.identity.level} (PB ${D.formatMod(state.combat.proficiencyBonus)})`);
    });

    // Drawer & Mobile Identity Preset Pickers (cleanly reset/swap dependent choices!)
    function bindSelectWithCustom(selectId, customInputId, onPresetValue) {
      const sel = document.getElementById(selectId);
      const inp = document.getElementById(customInputId);
      if (!sel || !inp) return;
      sel.addEventListener('change', function () {
        if (this.value === '__custom__') {
          inp.hidden = false;
          inp.focus();
          return;
        }
        inp.hidden = true;
        onPresetValue(this.value);
      });
    }

    function bindDesktopSelectWithCustom(prefix, onPresetValue) {
      const sel = document.getElementById(`${prefix}-select`);
      const wrap = document.getElementById(`${prefix}-custom-wrap`);
      const inp = document.getElementById(`${prefix}-custom`);
      if (!sel || !wrap || !inp) return;
      sel.addEventListener('change', function () {
        if (this.value === '__custom__') {
          sel.hidden = true;
          wrap.hidden = false;
          inp.focus();
          return;
        }
        sel.hidden = false;
        wrap.hidden = true;
        onPresetValue(this.value);
      });
    }

    bindDesktopSelectWithCustom('p1-class', (val) => {
      const filled = applyClassSelection(val, true);
      showToast(filled
        ? `${val} 2024 stat line filled! Use + / − to adjust any score.`
        : (val ? `Class set to ${val} (defaults applied)` : 'Class & subclass cleared'));
    });
    bindDesktopSelectWithCustom('p1-subclass', (val) => {
      applySubclassSelection(val);
      showToast(val ? `Subclass set to ${val} (features & spells updated for Lv ${state.identity.level})` : 'Subclass cleared');
    });
    bindDesktopSelectWithCustom('p1-species', (val) => {
      const filled = applySpeciesSelection(val, true);
      showToast(filled
        ? `${state.identity.class} 2024 stat line filled! Use + / − to adjust any score.`
        : (val ? `Species set to ${val} (${state.combat.speed} ft)` : 'Species cleared'));
    });
    bindDesktopSelectWithCustom('p1-background', (val) => {
      applyBackgroundSelection(val, true);
      showToast(val ? `Origin set to ${val} (abilities, feat, skills, tool & gear updated)` : 'Background / Origin cleared');
    });
    bindDesktopSelectWithCustom('p1-alignment', (val) => {
      state.identity.alignment = val;
      persistState();
      syncBoundInputs();
      updateDerivedUI();
    });

    bindSelectWithCustom('m-class-select', 'm-class-custom', (val) => {
      const filled = applyClassSelection(val, true);
      showToast(filled
        ? `${val} 2024 stat line filled! Use + / − to adjust any score.`
        : (val ? `Class set to ${val} (defaults applied)` : 'Class & subclass cleared'));
    });
    bindSelectWithCustom('m-subclass-select', 'm-subclass-custom', (val) => {
      applySubclassSelection(val);
      showToast(val ? `Subclass set to ${val} (features & spells updated for Lv ${state.identity.level})` : 'Subclass cleared');
    });
    bindSelectWithCustom('m-species-select', 'm-species-custom', (val) => {
      const filled = applySpeciesSelection(val, true);
      showToast(filled
        ? `${state.identity.class} 2024 stat line filled! Use + / − to adjust any score.`
        : (val ? `Species set to ${val} (${state.combat.speed} ft)` : 'Species cleared'));
    });
    bindSelectWithCustom('m-background-select', 'm-background-custom', (val) => {
      applyBackgroundSelection(val, true);
      showToast(val ? `Origin set to ${val} (abilities, feat, skills, tool & gear updated)` : 'Background / Origin cleared');
    });
    bindSelectWithCustom('m-alignment-select', 'm-alignment-custom', (val) => {
      state.identity.alignment = val;
      persistState();
      syncBoundInputs();
      updateDerivedUI();
    });

    document.getElementById('d-class-preset').addEventListener('change', function () {
      const filled = applyClassSelection(this.value, true);
      showToast(filled
        ? `${this.value} 2024 stat line filled! Use + / − to adjust.`
        : (this.value ? `Class switched to ${this.value}` : 'Class & subclass cleared'));
    });

    document.getElementById('btn-apply-class').addEventListener('click', () => {
      if (!D.CLASSES[state.identity.class]) {
        showToast('Select a 2024 Class first.');
        return;
      }
      applyClassSelection(state.identity.class, true);
      showToast(`Applied ${state.identity.class} 2024 defaults`);
    });

    document.getElementById('d-subclass-preset').addEventListener('change', function () {
      applySubclassSelection(this.value);
      showToast(this.value ? `Subclass set to ${this.value} (Lv ${state.identity.level} features & spells synced)` : 'Subclass cleared');
    });

    document.getElementById('d-species-preset').addEventListener('change', function () {
      const filled = applySpeciesSelection(this.value, true);
      showToast(filled
        ? `${state.identity.class} 2024 stat line filled! Use + / − to adjust.`
        : (this.value ? `Species switched to ${this.value}` : 'Species cleared'));
    });

    document.getElementById('btn-apply-species').addEventListener('click', () => {
      if (!D.SPECIES[state.identity.species]) {
        showToast('Select a 2024 Species first.');
        return;
      }
      applySpeciesSelection(state.identity.species, true);
      showToast(`Applied ${state.identity.species} speed (${state.combat.speed} ft) & traits`);
    });

    document.getElementById('d-background-preset').addEventListener('change', function () {
      applyBackgroundSelection(this.value, true);
      showToast(this.value ? `Background switched to ${this.value}` : 'Background cleared');
    });

    document.getElementById('btn-apply-background').addEventListener('click', () => {
      if (!D.BACKGROUNDS[state.identity.background]) {
        showToast('Select a 2024 Background first.');
        return;
      }
      applyBackgroundSelection(state.identity.background, true);
      const bg = D.BACKGROUNDS[state.identity.background];
      showToast(`Applied ${state.identity.background} (abilities, ${bg.feat}, skills, tool & gear)`);
    });

    document.getElementById('d-alignment-preset').addEventListener('change', function () {
      state.identity.alignment = this.value;
      persistState();
      syncBoundInputs();
      updateDerivedUI();
    });

    // Fill Class Book Stat Line & Reset ASI buttons in Drawer
    const applyStatLineBtn = document.getElementById('btn-apply-class-statline');
    if (applyStatLineBtn) {
      applyStatLineBtn.addEventListener('click', () => {
        if (!D.CLASSES[state.identity.class]) {
          showToast('Select a 2024 Class first.');
          return;
        }
        maybeApplyClassStatLine(true);
        persistState();
        renderAll();
        showToast(`Applied ${state.identity.class} 2024 book stat line`);
      });
    }

    document.getElementById('btn-reset-asi').addEventListener('click', () => {
      const oldConMod = D.calcModifier(state.abilities.con);
      state.meta.abilityBonus = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
      applyBasePlusBonusToAbilities();
      syncLevel1HPForConChange(oldConMod, D.calcModifier(state.abilities.con));
      persistState();
      syncBoundInputs();
      renderAbilityDrawer();
      updateDerivedUI();
      showToast('Ability adjustments reset to base stat line');
    });

    // Weapon preset preview & Add
    document.getElementById('d-weapon-preset').addEventListener('change', updateWeaponPreview);
    document.getElementById('btn-add-preset-weapon').addEventListener('click', () => {
      const idx = Number(document.getElementById('d-weapon-preset').value);
      const w = D.WEAPONS[idx];
      if (!w) return;
      state.attacks.push(D.buildAttackFromWeapon(state, w));
      D.syncEquippedWeaponsToInventory(state);
      persistState();
      renderAttacks();
      renderInventory();
      updateDerivedUI();
      showToast(`Added ${w.name}${w.mastery ? ' (' + w.mastery + ')' : ''} (${w.weight} lb to Carried Gear)`);
    });

    // Origin Feat preset preview & Append
    document.getElementById('d-origin-feat-preset').addEventListener('change', updateFeatPreview);
    document.getElementById('btn-add-origin-feat').addEventListener('click', () => {
      const idx = Number(document.getElementById('d-origin-feat-preset').value);
      const f = D.ORIGIN_FEATS[idx];
      if (!f) return;
      const line = `${f.name}: ${f.summary}`;
      state.features.originFeats = state.features.originFeats
        ? `${state.features.originFeats}\n${line}`
        : line;
      persistState();
      syncBoundInputs();
      showToast(`Added Origin Feat: ${f.name}`);
    });

    // Drawer Quick-Add Spell
    document.getElementById('btn-drawer-add-spell').addEventListener('click', () => {
      const nameEl = document.getElementById('d-new-spell-name');
      const lvlEl = document.getElementById('d-new-spell-level');
      const notesEl = document.getElementById('d-new-spell-notes');
      const name = nameEl.value.trim();
      if (!name) {
        showToast('Enter a spell name.');
        nameEl.focus();
        return;
      }
      state.spells.list.push({
        name,
        level: Number(lvlEl.value) || 0,
        prepared: true,
        notes: notesEl.value.trim()
      });
      nameEl.value = '';
      notesEl.value = '';
      persistState();
      renderSpells();
      showToast(`Added spell: ${name}`);
    });
  }

  // --- Boot ---
  buildAbilitySaveSkillContainers();
  populateDrawerPresets();
  bindEvents();
  renderAll();
})();
