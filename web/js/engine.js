/* =====================================================================
 * «Осколки Теней» — игровой движок (состояние, статы, бой, лут,
 * подземелья, Арена с ИИ, квесты, кузница, сохранения, звук)
 * ===================================================================== */
window.GameEngine = (function () {
  'use strict';

  const D = window.GameData;
  const SAVE_KEY = 'shadow_shards_rpg_v1';
  let state = null;
  let audioCtx = null;

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function uid() {
    return Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /* ---------- Простой оффлайн-звук (Web Audio API) ---------- */
  function sfx(type) {
    if (!state || !state.settings || !state.settings.sound) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'hit') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now); osc.stop(now + 0.09);
      } else if (type === 'crit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now); osc.stop(now + 0.15);
      } else if (type === 'heal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
      } else if (type === 'win' || type === 'lvl') {
        const notes = type === 'lvl' ? [392, 523, 659, 784] : [330, 440, 554];
        osc.disconnect();
        notes.forEach((f, i) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'triangle';
          o.frequency.value = f;
          g.gain.setValueAtTime(0.06, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.16);
          o.connect(g); g.connect(audioCtx.destination);
          o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.17);
        });
      } else if (type === 'coin') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(720, now);
        osc.frequency.setValueAtTime(980, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now); osc.stop(now + 0.16);
      }
    } catch (e) { /* ignore audio errors */ }
  }

  /* ---------- Опыт до следующего уровня ---------- */
  function xpNeeded(lvl) {
    return Math.round(60 + (lvl - 1) * 45 + Math.pow(lvl - 1, 1.55) * 18);
  }

  /* ---------- Генерация предмета ---------- */
  function rollRarity(minRarity) {
    const order = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    const minIdx = minRarity ? order.indexOf(minRarity) : 0;
    const r = Math.random() * 100;
    let idx = 0;
    if (r > 97) idx = 4;
    else if (r > 88) idx = 3;
    else if (r > 68) idx = 2;
    else if (r > 38) idx = 1;
    else idx = 0;
    if (idx < minIdx) idx = minIdx;
    return order[idx];
  }

  function generateItem(lvl, opts) {
    opts = opts || {};
    const slot = opts.slot || pick(Object.keys(D.SLOTS));
    const rarityId = opts.rarity || rollRarity(opts.minRarity);
    const rar = D.RARITIES[rarityId];
    const clsId = opts.classId || (state && state.hero ? state.hero.classId : 'warrior');

    const baseList = slot === 'weapon' ? D.ITEM_BASES.weapon[clsId] : D.ITEM_BASES[slot];
    const baseName = pick(baseList);
    const prefix = pick(D.ITEM_PREFIXES[rarityId]);
    const suffix = pick(D.ITEM_SUFFIXES);
    const name = `${prefix} ${baseName}` + (rarityId !== 'common' ? ` ${suffix.name}` : '');

    const power = (lvl + 1.5) * rar.mult;
    const stats = {};

    if (slot === 'weapon') {
      stats.dmg = Math.max(2, Math.round(power * (clsId === 'mage' ? 2.6 : 2.3)));
      if (clsId === 'mage') stats.int = Math.max(1, Math.round(power * 0.45));
      else if (clsId === 'monk') stats.agi = Math.max(1, Math.round(power * 0.45));
      else stats.str = Math.max(1, Math.round(power * 0.45));
    } else if (slot === 'armor') {
      stats.armor = Math.max(1, Math.round(power * 1.55));
      stats.hp = Math.max(8, Math.round(power * 6.5));
    } else if (slot === 'helm') {
      stats.armor = Math.max(1, Math.round(power * 1.0));
      stats.vit = Math.max(1, Math.round(power * 0.35));
    } else if (slot === 'offhand') {
      if (clsId === 'mage') {
        stats.int = Math.max(1, Math.round(power * 0.55));
        stats.mp = Math.max(5, Math.round(power * 4.5));
      } else {
        stats.armor = Math.max(1, Math.round(power * 1.15));
        stats.dmg = Math.max(1, Math.round(power * 0.7));
      }
    } else if (slot === 'amulet') {
      stats.hp = Math.max(6, Math.round(power * 5.0));
      stats.mp = Math.max(4, Math.round(power * 3.0));
      stats.dmg = Math.max(1, Math.round(power * 0.8));
    } else if (slot === 'ring') {
      stats.str = Math.max(1, Math.round(power * 0.3));
      stats.agi = Math.max(1, Math.round(power * 0.3));
      stats.crit = Math.max(1, Math.round(rar.mult * 2));
    }

    if (rarityId !== 'common') {
      Object.keys(suffix.stats).forEach(k => {
        const add = Math.max(1, Math.round(suffix.stats[k] * power * 0.25));
        stats[k] = (stats[k] || 0) + add;
      });
    }

    const price = Math.max(15, Math.round((lvl * 14 + 18) * rar.sellMult));

    return {
      id: uid(),
      name,
      slot,
      rarity: rarityId,
      lvl,
      plus: 0,
      stats,
      price
    };
  }

  function effectiveItemStats(item) {
    if (!item) return {};
    const mult = 1 + (item.plus || 0) * 0.14;
    const out = {};
    Object.keys(item.stats).forEach(k => {
      out[k] = Math.round(item.stats[k] * mult);
    });
    return out;
  }

  function itemScore(item) {
    const s = effectiveItemStats(item);
    return (s.dmg || 0) * 3.2 + (s.armor || 0) * 2.1 + (s.hp || 0) * 0.28 +
           (s.mp || 0) * 0.18 + ((s.str || 0) + (s.agi || 0) + (s.vit || 0) + (s.int || 0)) * 4 +
           (s.crit || 0) * 3;
  }

  /* ---------- Расчёт полных характеристик героя ---------- */
  function getHeroStats() {
    const h = state.hero;
    const cls = D.CLASSES[h.classId];
    const fac = D.FACTIONS[h.factionId];
    const total = {
      str: h.stats.str,
      agi: h.stats.agi,
      vit: h.stats.vit,
      int: h.stats.int,
      dmgBonus: 0,
      armorBonus: 0,
      hpBonus: 0,
      mpBonus: 0,
      critBonus: 0
    };

    Object.values(h.equipped).forEach(item => {
      if (!item) return;
      const s = effectiveItemStats(item);
      if (s.str) total.str += s.str;
      if (s.agi) total.agi += s.agi;
      if (s.vit) total.vit += s.vit;
      if (s.int) total.int += s.int;
      if (s.dmg) total.dmgBonus += s.dmg;
      if (s.armor) total.armorBonus += s.armor;
      if (s.hp) total.hpBonus += s.hp;
      if (s.mp) total.mpBonus += s.mp;
      if (s.crit) total.critBonus += s.crit;
    });

    const maxHp = Math.round(cls.baseHp + (h.lvl - 1) * 14 + total.vit * 5.5 + total.hpBonus);
    const maxMp = Math.round(cls.baseMp + (h.lvl - 1) * 5 + total.int * 3.5 + total.mpBonus);

    let dmg = 0;
    if (h.classId === 'mage') dmg = 4 + h.lvl * 1.6 + total.int * 1.2 + total.str * 0.25 + total.dmgBonus * 0.85;
    else if (h.classId === 'monk') dmg = 4 + h.lvl * 1.6 + total.agi * 1.0 + total.str * 0.65 + total.dmgBonus * 0.85;
    else dmg = 5 + h.lvl * 1.6 + total.str * 1.15 + total.agi * 0.3 + total.dmgBonus * 0.85;

    let armor = cls.baseArmor + Math.floor((h.lvl - 1) * 1.3) + Math.floor(total.vit * 0.35) + total.armorBonus;
    let crit = 6 + total.agi * 0.55 + total.critBonus;
    let dodge = 4 + total.agi * 0.45;

    if (fac.bonus.dmgPct) dmg *= (1 + fac.bonus.dmgPct);
    if (fac.bonus.armorPct) armor *= (1 + fac.bonus.armorPct);
    if (fac.bonus.critAdd) crit += fac.bonus.critAdd;

    return {
      str: total.str,
      agi: total.agi,
      vit: total.vit,
      int: total.int,
      maxHp,
      maxMp,
      dmg: Math.max(4, Math.round(dmg)),
      armor: Math.max(0, Math.round(armor)),
      crit: clamp(Math.round(crit), 3, 55),
      dodge: clamp(Math.round(dodge), 2, 38),
      healMult: fac.bonus.healPct ? (1 + fac.bonus.healPct) : 1,
      powerScore: Math.round(dmg * 4 + armor * 3 + maxHp * 0.35 + crit * 2)
    };
  }

  function syncHeroVitals(fullHeal) {
    const st = getHeroStats();
    if (fullHeal) {
      state.hero.hp = st.maxHp;
      state.hero.mp = st.maxMp;
    } else {
      state.hero.hp = clamp(state.hero.hp, 1, st.maxHp);
      state.hero.mp = clamp(state.hero.mp, 0, st.maxMp);
    }
  }

  /* ---------- Создание нового героя ---------- */
  function generateArenaLadder(heroLvl) {
    const clsIds = Object.keys(D.CLASSES);
    const facIds = Object.keys(D.FACTIONS);
    return D.ARENA_NAMES.map((name, i) => {
      const lvl = clamp(Math.round(1 + (D.ARENA_NAMES.length - 1 - i) * 0.62 + rand(-0, 1)), 1, 16);
      const classId = pick(clsIds);
      const factionId = pick(facIds);
      const cls = D.CLASSES[classId];
      const maxHp = Math.round(cls.baseHp + lvl * 22 + rand(-10, 14));
      const dmg = Math.round(14 + lvl * (classId === 'mage' ? 5.2 : 4.6) + rand(-2, 4));
      const armor = Math.round(cls.baseArmor + lvl * (classId === 'warrior' ? 2.6 : 1.5) + rand(0, 3));
      const rating = Math.max(920, Math.round(980 + (lvl - 1) * 38 + rand(-12, 12)));
      return {
        id: 'ai_' + i,
        name,
        classId,
        factionId,
        lvl,
        maxHp,
        dmg,
        armor,
        crit: clamp(6 + Math.round(lvl * 1.1), 5, 32),
        dodge: clamp(4 + Math.round(lvl * 0.8), 3, 22),
        rating
      };
    });
  }

  function refreshShopGear() {
    const lvl = state.hero.lvl;
    state.shopGear = [
      generateItem(Math.max(1, lvl), { slot: 'weapon', classId: state.hero.classId }),
      generateItem(Math.max(1, lvl), { slot: 'armor' }),
      generateItem(Math.max(1, lvl), { slot: pick(['helm', 'offhand']) }),
      generateItem(Math.max(1, lvl + (Math.random() < 0.35 ? 1 : 0)), { slot: pick(['amulet', 'ring']), minRarity: 'uncommon' })
    ];
  }

  function createHero(name, classId, factionId) {
    const cls = D.CLASSES[classId] || D.CLASSES.warrior;
    const fac = D.FACTIONS[factionId] ? factionId : 'light';
    const cleanName = (name || '').trim().slice(0, 18) || pick(D.HERO_NAMES);

    state = {
      version: 1,
      hero: {
        name: cleanName,
        classId: cls.id,
        factionId: fac,
        lvl: 1,
        xp: 0,
        freePts: 0,
        stats: { ...cls.baseStats },
        trainCounts: { str: 0, agi: 0, vit: 0, int: 0 },
        hp: 100,
        mp: 40,
        silver: 80,
        gold: 5,
        shards: 2,
        rating: 1000,
        arenaWins: 0,
        arenaLosses: 0,
        kills: 0,
        dungeonsCleared: 0,
        equipped: {
          weapon: generateItem(1, { slot: 'weapon', rarity: 'common', classId: cls.id }),
          armor:  generateItem(1, { slot: 'armor', rarity: 'common', classId: cls.id }),
          helm:   null,
          offhand:null,
          amulet: null,
          ring:   null
        },
        bag: [],
        consumables: { hpPot: 3, mpPot: 2, chests: 1 }
      },
      quest: {
        index: 0,
        progress: 0,
        claimed: false
      },
      battle: null,
      dungeon: null,
      arena: {
        ladder: [],
        opponents: []
      },
      shopGear: [],
      lastResult: null,
      settings: {
        sound: true,
        theme: 'classic' // classic | midnight
      }
    };

    syncHeroVitals(true);
    state.arena.ladder = generateArenaLadder(1);
    rollArenaOpponents();
    refreshShopGear();
    save();
    return state;
  }

  /* ---------- Сохранение / Загрузка ---------- */
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) { /* storage full */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.hero && parsed.hero.classId && D.CLASSES[parsed.hero.classId]) {
        state = parsed;
        if (!state.settings) state.settings = { sound: true, theme: 'classic' };
        if (!state.shopGear || !state.shopGear.length) refreshShopGear();
        if (!state.arena || !state.arena.ladder || !state.arena.ladder.length) {
          state.arena = { ladder: generateArenaLadder(state.hero.lvl), opponents: [] };
          rollArenaOpponents();
        }
        syncHeroVitals(false);
        return state;
      }
    } catch (e) { /* broken save */ }
    return null;
  }

  function resetAll() {
    state = null;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  function exportSave() {
    if (!state) return '';
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    } catch (e) {
      return JSON.stringify(state);
    }
  }

  function importSave(str) {
    try {
      const raw = str.trim();
      const json = raw.startsWith('{') ? raw : decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(json);
      if (!parsed || !parsed.hero || !D.CLASSES[parsed.hero.classId]) {
        return { ok: false, msg: 'Неверный код сохранения.' };
      }
      state = parsed;
      syncHeroVitals(false);
      save();
      return { ok: true, msg: 'Сохранение успешно загружено!' };
    } catch (e) {
      return { ok: false, msg: 'Не удалось прочитать код сохранения.' };
    }
  }

  /* ---------- Прогрессия и Квесты ---------- */
  function grantXp(amount) {
    const h = state.hero;
    h.xp += amount;
    let leveled = 0;
    while (h.xp >= xpNeeded(h.lvl)) {
      h.xp -= xpNeeded(h.lvl);
      h.lvl += 1;
      leveled += 1;
      const g = D.CLASSES[h.classId].growth;
      h.stats.str += g.str;
      h.stats.agi += g.agi;
      h.stats.vit += g.vit;
      h.stats.int += g.int;
      h.freePts += 3;
      h.gold += 1;
    }
    if (leveled > 0) {
      syncHeroVitals(true);
      refreshShopGear();
      sfx('lvl');
    }
    return leveled;
  }

  function getActiveQuest() {
    if (state.quest.index >= D.QUESTS.length) return null;
    return D.QUESTS[state.quest.index];
  }

  function progressQuest(type, target, value) {
    const q = getActiveQuest();
    if (!q || q.type !== type) return;
    if (q.target !== 'any' && q.target !== target) return;
    if (type === 'enhance') {
      state.quest.progress = Math.max(state.quest.progress, value || 0);
    } else {
      state.quest.progress = Math.min(q.need, state.quest.progress + (value || 1));
    }
  }

  function claimQuestReward() {
    const q = getActiveQuest();
    if (!q || state.quest.progress < q.need) return { ok: false, msg: 'Задание ещё не выполнено.' };
    const r = q.reward;
    const msgs = [];
    if (r.xp) { const lv = grantXp(r.xp); msgs.push(`+${r.xp} опыта` + (lv ? ` (Ур. ${state.hero.lvl}!)` : '')); }
    if (r.silver) { state.hero.silver += r.silver; msgs.push(`+${r.silver} сер.`); }
    if (r.gold) { state.hero.gold += r.gold; msgs.push(`+${r.gold} зол.`); }
    if (r.shards) { state.hero.shards += r.shards; msgs.push(`+${r.shards} оскол.`); }
    if (r.hpPot) { state.hero.consumables.hpPot += r.hpPot; msgs.push(`+${r.hpPot} зелье HP`); }
    if (r.mpPot) { state.hero.consumables.mpPot += r.mpPot; msgs.push(`+${r.mpPot} зелье MP`); }
    if (r.chest) { state.hero.consumables.chests += 1; msgs.push('+1 сундук'); }
    if (r.itemRarity) {
      const it = generateItem(state.hero.lvl, { rarity: r.itemRarity, classId: state.hero.classId });
      state.hero.bag.unshift(it);
      msgs.push(`Предмет: ${it.name}`);
    }
    state.quest.index += 1;
    state.quest.progress = 0;
    sfx('coin');
    save();
    return { ok: true, msg: 'Награда получена: ' + msgs.join(', ') };
  }

  /* ---------- Тренировка и характеристики ---------- */
  function trainCost(statKey) {
    const count = state.hero.trainCounts[statKey] || 0;
    return Math.round(35 + count * 28 + Math.pow(count, 1.35) * 10);
  }

  function spendFreePoint(statKey) {
    if (state.hero.freePts <= 0) return { ok: false, msg: 'Нет свободных очков.' };
    state.hero.stats[statKey] += 1;
    state.hero.freePts -= 1;
    syncHeroVitals(false);
    sfx('coin');
    save();
    return { ok: true, msg: 'Характеристика повышена!' };
  }

  function trainStat(statKey) {
    const cost = trainCost(statKey);
    if (state.hero.silver < cost) return { ok: false, msg: `Недостаточно серебра (нужно ${cost}).` };
    state.hero.silver -= cost;
    state.hero.stats[statKey] += 1;
    state.hero.trainCounts[statKey] = (state.hero.trainCounts[statKey] || 0) + 1;
    syncHeroVitals(false);
    progressQuest('train', 'any', 1);
    sfx('coin');
    save();
    return { ok: true, msg: `Тренировка завершена (+1 к характеристике).` };
  }

  /* ---------- Предметы, рюкзак, сундуки, кузница ---------- */
  function equipItem(itemId) {
    const idx = state.hero.bag.findIndex(i => i.id === itemId);
    if (idx < 0) return { ok: false, msg: 'Предмет не найден.' };
    const item = state.hero.bag[idx];
    const old = state.hero.equipped[item.slot];
    state.hero.equipped[item.slot] = item;
    state.hero.bag.splice(idx, 1);
    if (old) state.hero.bag.unshift(old);
    syncHeroVitals(false);
    sfx('coin');
    save();
    return { ok: true, msg: `Надето: ${item.name}` };
  }

  function sellItem(itemId) {
    const idx = state.hero.bag.findIndex(i => i.id === itemId);
    if (idx < 0) return { ok: false, msg: 'Предмет не найден.' };
    const item = state.hero.bag[idx];
    const val = Math.round(item.price * 0.55 * (1 + (item.plus || 0) * 0.25));
    state.hero.bag.splice(idx, 1);
    state.hero.silver += val;
    sfx('coin');
    save();
    return { ok: true, msg: `Продано за ${val} серебра.` };
  }

  function enhanceCost(item) {
    const plus = item.plus || 0;
    const silver = Math.round((45 + item.lvl * 15) * Math.pow(1.48, plus));
    const shards = plus >= 3 ? (plus - 1) : 0;
    const chance = plus < 2 ? 100 : clamp(95 - (plus - 1) * 9, 35, 95);
    return { silver, shards, chance };
  }

  function enhanceItem(itemId, isEquipped) {
    let item = null;
    if (isEquipped) {
      item = Object.values(state.hero.equipped).find(i => i && i.id === itemId);
    } else {
      item = state.hero.bag.find(i => i.id === itemId);
    }
    if (!item) return { ok: false, msg: 'Предмет не найден.' };
    if ((item.plus || 0) >= 10) return { ok: false, msg: 'Достигнут максимум (+10).' };
    const c = enhanceCost(item);
    if (state.hero.silver < c.silver) return { ok: false, msg: `Нужно ${c.silver} серебра.` };
    if (state.hero.shards < c.shards) return { ok: false, msg: `Нужно ${c.shards} осколков теней.` };
    state.hero.silver -= c.silver;
    state.hero.shards -= c.shards;
    if (Math.random() * 100 < c.chance) {
      item.plus = (item.plus || 0) + 1;
      progressQuest('enhance', 'any', item.plus);
      syncHeroVitals(false);
      sfx('win');
      save();
      return { ok: true, msg: `Успех! ${item.name} теперь +${item.plus}!` };
    } else {
      sfx('hit');
      save();
      return { ok: false, msg: `Неудача! Заточка не удалась, но предмет цел.` };
    }
  }

  function openChest() {
    if (state.hero.consumables.chests <= 0) return { ok: false, msg: 'Нет сундуков.' };
    state.hero.consumables.chests -= 1;
    const silver = rand(25, 55) + state.hero.lvl * 12;
    const gold = Math.random() < 0.4 ? rand(1, 2) : 0;
    const shard = Math.random() < 0.55 ? 1 : 0;
    const item = generateItem(state.hero.lvl, { minRarity: Math.random() < 0.35 ? 'rare' : 'uncommon', classId: state.hero.classId });
    state.hero.silver += silver;
    state.hero.gold += gold;
    state.hero.shards += shard;
    state.hero.bag.unshift(item);
    sfx('win');
    save();
    let msg = `Из сундука выпало: ${item.name}, +${silver} сер.`;
    if (gold) msg += `, +${gold} зол.`;
    if (shard) msg += `, +${shard} оскол.`;
    return { ok: true, msg, item };
  }

  function usePotionCity(kind) {
    const st = getHeroStats();
    if (kind === 'hp') {
      if (state.hero.consumables.hpPot <= 0) return { ok: false, msg: 'Нет зелий здоровья.' };
      if (state.hero.hp >= st.maxHp) return { ok: false, msg: 'Здоровье уже полное.' };
      state.hero.consumables.hpPot -= 1;
      const heal = Math.round(st.maxHp * 0.55 * st.healMult);
      state.hero.hp = Math.min(st.maxHp, state.hero.hp + heal);
      sfx('heal'); save();
      return { ok: true, msg: `Восстановлено +${heal} HP.` };
    } else {
      if (state.hero.consumables.mpPot <= 0) return { ok: false, msg: 'Нет зелий маны.' };
      if (state.hero.mp >= st.maxMp) return { ok: false, msg: 'Мана уже полная.' };
      state.hero.consumables.mpPot -= 1;
      const restore = Math.round(st.maxMp * 0.60);
      state.hero.mp = Math.min(st.maxMp, state.hero.mp + restore);
      sfx('heal'); save();
      return { ok: true, msg: `Восстановлено +${restore} MP.` };
    }
  }

  function restAtTavern() {
    const st = getHeroStats();
    if (state.hero.hp >= st.maxHp && state.hero.mp >= st.maxMp) {
      return { ok: false, msg: 'Вы уже полностью отдохнули.' };
    }
    const cost = Math.max(8, state.hero.lvl * 6);
    if (state.hero.silver < cost) return { ok: false, msg: `Нужно ${cost} серебра для отдыха.` };
    state.hero.silver -= cost;
    syncHeroVitals(true);
    sfx('heal'); save();
    return { ok: true, msg: `Вы отдохнули у костра (-${cost} сер.). HP и MP восстановлены.` };
  }

  function buyShopBasic(id) {
    const it = D.SHOP_ITEMS.find(x => x.id === id);
    if (!it) return { ok: false, msg: 'Товар не найден.' };
    if (it.priceSilver && state.hero.silver < it.priceSilver) return { ok: false, msg: 'Недостаточно серебра.' };
    if (it.priceGold && state.hero.gold < it.priceGold) return { ok: false, msg: 'Недостаточно золота.' };
    if (it.priceSilver) state.hero.silver -= it.priceSilver;
    if (it.priceGold) state.hero.gold -= it.priceGold;
    if (it.type === 'consumable') state.hero.consumables[it.key] += 1;
    else if (it.type === 'chest') state.hero.consumables.chests += 1;
    else if (it.type === 'shard') state.hero.shards += it.qty;
    sfx('coin'); save();
    return { ok: true, msg: `Куплено: ${it.name}` };
  }

  function buyShopGear(itemId) {
    const idx = state.shopGear.findIndex(i => i.id === itemId);
    if (idx < 0) return { ok: false, msg: 'Товар уже продан.' };
    const item = state.shopGear[idx];
    if (state.hero.silver < item.price) return { ok: false, msg: `Нужно ${item.price} серебра.` };
    state.hero.silver -= item.price;
    state.shopGear.splice(idx, 1);
    state.hero.bag.unshift(item);
    sfx('coin'); save();
    return { ok: true, msg: `Куплено: ${item.name} (в рюкзаке)` };
  }

  function rerollShopGear() {
    const cost = 15;
    if (state.hero.silver < cost) return { ok: false, msg: `Нужно ${cost} серебра.` };
    state.hero.silver -= cost;
    refreshShopGear();
    sfx('coin'); save();
    return { ok: true, msg: 'Ассортимент обновлён.' };
  }

  /* ---------- Арена (оффлайн с ИИ-героями) ---------- */
  function rollArenaOpponents() {
    const ladder = state.arena.ladder.slice().sort((a, b) => Math.abs(a.rating - state.hero.rating) - Math.abs(b.rating - state.hero.rating));
    const pool = ladder.slice(0, Math.min(8, ladder.length));
    const picked = [];
    while (picked.length < 3 && pool.length > 0) {
      const i = rand(0, pool.length - 1);
      picked.push(pool.splice(i, 1)[0].id);
    }
    state.arena.opponents = picked;
  }

  function getArenaOpponents() {
    return state.arena.opponents
      .map(id => state.arena.ladder.find(a => a.id === id))
      .filter(Boolean);
  }

  function getHeroRank() {
    const higher = state.arena.ladder.filter(a => a.rating > state.hero.rating).length;
    return higher + 1;
  }

  /* ---------- Боевая система ---------- */
  function startHuntBattle(locId, mobId) {
    const loc = D.LOCATIONS.find(l => l.id === locId);
    if (!loc) return null;
    const mob = loc.monsters.find(m => m.id === mobId);
    if (!mob) return null;
    const st = getHeroStats();
    // Автоматически слегка подлечим при входе, если HP упало до 1
    if (state.hero.hp <= 1) state.hero.hp = Math.max(1, Math.round(st.maxHp * 0.25));
    state.battle = {
      mode: 'hunt',
      locId,
      mobId: mob.id,
      turn: 1,
      enemy: {
        name: mob.name,
        lvl: mob.lvl,
        hp: mob.hp,
        maxHp: mob.hp,
        dmg: mob.dmg,
        armor: mob.armor,
        crit: mob.boss ? 12 : 6,
        dodge: mob.boss ? 6 : 3,
        xp: mob.xp,
        silver: mob.silver,
        boss: !!mob.boss,
        icon: mob.icon,
        stun: 0,
        burn: 0,
        burnDmg: 0
      },
      cds: {},
      defBuffTurns: 0,
      defBuffPct: 0,
      log: [{ cls: 'sys', text: `Бой начался: ${mob.name} (Ур. ${mob.lvl}).` }]
    };
    save();
    return state.battle;
  }

  function startArenaBattle(aiId) {
    const ai = state.arena.ladder.find(a => a.id === aiId);
    if (!ai) return null;
    const st = getHeroStats();
    // На Арене герои выходят свежими (как в дуэли!)
    state.hero.hp = st.maxHp;
    state.hero.mp = st.maxMp;
    state.battle = {
      mode: 'arena',
      aiId: ai.id,
      turn: 1,
      enemy: {
        name: ai.name,
        lvl: ai.lvl,
        classId: ai.classId,
        factionId: ai.factionId,
        hp: ai.maxHp,
        maxHp: ai.maxHp,
        dmg: ai.dmg,
        armor: ai.armor,
        crit: ai.crit,
        dodge: ai.dodge,
        xp: Math.round(35 + ai.lvl * 14),
        silver: Math.round(30 + ai.lvl * 12),
        icon: ai.classId === 'mage' ? 'mage' : (ai.classId === 'monk' ? 'hood' : 'sword'),
        stun: 0,
        burn: 0,
        burnDmg: 0
      },
      cds: {},
      defBuffTurns: 0,
      defBuffPct: 0,
      log: [{ cls: 'sys', text: `Арена: против вас ${ai.name} (${D.CLASSES[ai.classId].name}, Ур. ${ai.lvl}).` }]
    };
    save();
    return state.battle;
  }

  function startDungeon(dungeonId) {
    const dg = D.DUNGEONS.find(d => d.id === dungeonId);
    if (!dg) return null;
    const st = getHeroStats();
    if (state.hero.hp < Math.round(st.maxHp * 0.25)) state.hero.hp = Math.round(st.maxHp * 0.25);
    state.dungeon = {
      id: dg.id,
      name: dg.name,
      room: 1,
      totalRooms: dg.rooms,
      event: null,
      log: `Вы вошли в «${dg.name}». Впереди ${dg.rooms} залов.`
    };
    startDungeonRoomBattle();
    return state.dungeon;
  }

  function startDungeonRoomBattle() {
    const dg = D.DUNGEONS.find(d => d.id === state.dungeon.id);
    const isBoss = state.dungeon.room >= state.dungeon.totalRooms;
    const tpl = isBoss ? dg.boss : pick(dg.monsters);
    state.battle = {
      mode: 'dungeon',
      dungeonId: dg.id,
      room: state.dungeon.room,
      turn: 1,
      enemy: {
        name: tpl.name,
        lvl: tpl.lvl,
        hp: tpl.hp,
        maxHp: tpl.hp,
        dmg: tpl.dmg,
        armor: tpl.armor,
        crit: isBoss ? 14 : 7,
        dodge: isBoss ? 6 : 4,
        xp: tpl.xp,
        silver: tpl.silver,
        boss: isBoss,
        icon: tpl.icon,
        stun: 0,
        burn: 0,
        burnDmg: 0
      },
      cds: {},
      defBuffTurns: 0,
      defBuffPct: 0,
      log: [{ cls: 'sys', text: `Зал ${state.dungeon.room}/${state.dungeon.totalRooms}: ${tpl.name}!` }]
    };
    save();
  }

  function chooseDungeonRest(choice) {
    const st = getHeroStats();
    if (!state.dungeon) return null;
    if (choice === 'heal') {
      const h = Math.round(st.maxHp * 0.42);
      const m = Math.round(st.maxMp * 0.50);
      state.hero.hp = Math.min(st.maxHp, state.hero.hp + h);
      state.hero.mp = Math.min(st.maxMp, state.hero.mp + m);
      state.dungeon.log = `Вы передохнули у факела (+${h} HP, +${m} MP).`;
      sfx('heal');
    } else if (choice === 'chest') {
      const s = rand(20, 45) + state.hero.lvl * 10;
      state.hero.silver += s;
      if (Math.random() < 0.6) state.hero.consumables.hpPot += 1;
      state.dungeon.log = `Вы вскрыли тайник и нашли +${s} сер.!`;
      sfx('coin');
    }
    state.dungeon.event = null;
    state.dungeon.room += 1;
    startDungeonRoomBattle();
    return state.battle;
  }

  function addLog(text, cls) {
    if (!state.battle) return;
    state.battle.log.unshift({ text, cls: cls || '' });
    if (state.battle.log.length > 12) state.battle.log.pop();
  }

  function mitigate(raw, armor, ignorePct) {
    const effArmor = Math.max(0, armor * (1 - (ignorePct || 0)));
    const pct = effArmor / (effArmor + 28);
    return Math.max(1, Math.round(raw * (1 - pct)));
  }

  function tickCooldowns() {
    const b = state.battle;
    Object.keys(b.cds).forEach(k => {
      if (b.cds[k] > 0) b.cds[k] -= 1;
    });
    if (b.defBuffTurns > 0) {
      b.defBuffTurns -= 1;
      if (b.defBuffTurns === 0) b.defBuffPct = 0;
    }
  }

  function finishBattle(won, fled) {
    const b = state.battle;
    const e = b.enemy;
    const result = {
      won,
      fled: !!fled,
      mode: b.mode,
      enemyName: e.name,
      locId: b.locId,
      mobId: b.mobId,
      aiId: b.aiId,
      xp: 0,
      silver: 0,
      gold: 0,
      shards: 0,
      leveled: 0,
      loot: null,
      chest: false,
      ratingDelta: 0,
      dungeonDone: false,
      dungeonNext: false
    };

    if (won) {
      sfx('win');
      result.xp = e.xp;
      result.silver = e.silver + rand(-2, Math.max(3, Math.round(e.silver * 0.2)));
      state.hero.silver += result.silver;
      result.leveled = grantXp(result.xp);

      if (b.mode === 'hunt') {
        state.hero.kills += 1;
        progressQuest('kill_loc', b.locId, 1);
        progressQuest('kill_mob', b.mobId, 1);
        if (e.boss) {
          result.gold = rand(1, 2);
          state.hero.gold += result.gold;
          if (Math.random() < 0.75) {
            result.loot = generateItem(e.lvl, { minRarity: 'uncommon', classId: state.hero.classId });
            state.hero.bag.unshift(result.loot);
          }
          if (Math.random() < 0.45) {
            result.shards = 1;
            state.hero.shards += 1;
          }
        } else if (Math.random() < 0.28) {
          result.loot = generateItem(Math.max(1, e.lvl), { classId: state.hero.classId });
          state.hero.bag.unshift(result.loot);
        } else if (Math.random() < 0.14) {
          result.chest = true;
          state.hero.consumables.chests += 1;
        }
      } else if (b.mode === 'arena') {
        state.hero.arenaWins += 1;
        result.ratingDelta = rand(18, 28);
        state.hero.rating += result.ratingDelta;
        result.gold = Math.random() < 0.4 ? 1 : 0;
        state.hero.gold += result.gold;
        const ai = state.arena.ladder.find(a => a.id === b.aiId);
        if (ai) ai.rating = Math.max(100, ai.rating - rand(10, 18));
        progressQuest('arena_win', 'any', 1);
        rollArenaOpponents();
      } else if (b.mode === 'dungeon') {
        state.hero.kills += 1;
        const dg = D.DUNGEONS.find(d => d.id === b.dungeonId);
        if (state.dungeon.room >= state.dungeon.totalRooms) {
          result.dungeonDone = true;
          state.hero.dungeonsCleared += 1;
          result.silver += dg.rewardSilver;
          state.hero.silver += dg.rewardSilver;
          result.gold += dg.rewardGold;
          state.hero.gold += dg.rewardGold;
          result.shards += 2;
          state.hero.shards += 2;
          result.xp += dg.rewardXp;
          result.leveled += grantXp(dg.rewardXp);
          result.loot = generateItem(Math.max(state.hero.lvl, dg.boss.lvl), { minRarity: dg.minRarity, classId: state.hero.classId });
          state.hero.bag.unshift(result.loot);
          progressQuest('clear_dungeon', dg.id, 1);
          state.dungeon = null;
        } else {
          result.dungeonNext = true;
          state.dungeon.event = 'between';
        }
      }
    } else {
      if (b.mode === 'arena') {
        state.hero.arenaLosses += 1;
        result.ratingDelta = -rand(10, 16);
        state.hero.rating = Math.max(100, state.hero.rating + result.ratingDelta);
        rollArenaOpponents();
      }
      if (b.mode === 'dungeon') state.dungeon = null;
      const st = getHeroStats();
      state.hero.hp = Math.max(1, Math.round(st.maxHp * 0.25));
      state.hero.mp = Math.max(0, Math.round(st.maxMp * 0.4));
    }

    state.lastResult = result;
    state.battle = null;
    save();
    return result;
  }

  function enemyTurn() {
    const b = state.battle;
    const e = b.enemy;
    const st = getHeroStats();

    // Поджог на враге
    if (e.burn > 0) {
      e.hp = Math.max(0, e.hp - e.burnDmg);
      e.burn -= 1;
      addLog(`Пламя обжигает ${e.name} на ${e.burnDmg} урона.`, 'burn');
      if (e.hp <= 0) return finishBattle(true, false);
    }

    // Оглушение / заморозка
    if (e.stun > 0) {
      e.stun -= 1;
      addLog(`${e.name} оглушён и пропускает ход!`, 'info');
      b.turn += 1;
      save();
      return null;
    }

    // Уклонение героя
    if (Math.random() * 100 < st.dodge) {
      addLog(`Вы уклонились от атаки ${e.name}!`, 'info');
      b.turn += 1;
      save();
      return null;
    }

    const raw = e.dmg * (0.86 + Math.random() * 0.28);
    const isCrit = Math.random() * 100 < e.crit;
    const heroArmor = st.armor * (1 + (b.defBuffPct || 0));
    let dealt = mitigate(isCrit ? raw * 1.55 : raw, heroArmor, 0);
    state.hero.hp = Math.max(0, state.hero.hp - dealt);
    addLog(
      `${e.name} наносит ${dealt} урона${isCrit ? ' [КРИТ!]' : ''}.`,
      isCrit ? 'enemy-crit' : 'enemy'
    );
    sfx(isCrit ? 'crit' : 'hit');

    if (state.hero.hp <= 0) return finishBattle(false, false);
    b.turn += 1;
    save();
    return null;
  }

  function playerAction(action, param) {
    if (!state.battle) return null;
    const b = state.battle;
    const e = b.enemy;
    const st = getHeroStats();
    const cls = D.CLASSES[state.hero.classId];

    if (action === 'flee') {
      return finishBattle(false, true);
    }

    if (action === 'pot_hp') {
      if (state.hero.consumables.hpPot <= 0) return null;
      state.hero.consumables.hpPot -= 1;
      const heal = Math.round(st.maxHp * 0.55 * st.healMult);
      state.hero.hp = Math.min(st.maxHp, state.hero.hp + heal);
      addLog(`Вы выпили зелье здоровья (+${heal} HP).`, 'heal');
      sfx('heal');
      tickCooldowns();
      return enemyTurn();
    }

    if (action === 'pot_mp') {
      if (state.hero.consumables.mpPot <= 0) return null;
      state.hero.consumables.mpPot -= 1;
      const restore = Math.round(st.maxMp * 0.6);
      state.hero.mp = Math.min(st.maxMp, state.hero.mp + restore);
      addLog(`Вы выпили зелье маны (+${restore} MP).`, 'heal');
      sfx('heal');
      tickCooldowns();
      return enemyTurn();
    }

    if (action === 'attack') {
      if (Math.random() * 100 < e.dodge) {
        addLog(`${e.name} уклонился от вашего удара.`, 'info');
      } else {
        const raw = st.dmg * (0.88 + Math.random() * 0.26);
        const isCrit = Math.random() * 100 < st.crit;
        const dealt = mitigate(isCrit ? raw * 1.7 : raw, e.armor, 0);
        e.hp = Math.max(0, e.hp - dealt);
        addLog(
          `Вы нанесли ${dealt} урона${isCrit ? ' [КРИТ!]' : ''}.`,
          isCrit ? 'crit' : 'player'
        );
        sfx(isCrit ? 'crit' : 'hit');
      }
    } else if (action === 'skill') {
      const sk = cls.skills.find(s => s.id === param);
      if (!sk) return null;
      if ((b.cds[sk.id] || 0) > 0 || state.hero.mp < sk.mp) return null;
      state.hero.mp -= sk.mp;
      b.cds[sk.id] = sk.cd + 1; // будет уменьшен на 1 в tickCooldowns()

      if (sk.type === 'dmg') {
        const raw = st.dmg * sk.mult * (0.9 + Math.random() * 0.2);
        const isCrit = Math.random() * 100 < st.crit;
        const dealt = mitigate(isCrit ? raw * 1.65 : raw, e.armor, 0.35);
        e.hp = Math.max(0, e.hp - dealt);
        addLog(`«${sk.name}»: ${dealt} урона${isCrit ? ' [КРИТ!]' : ''}!`, 'skill');
        sfx('crit');
      } else if (sk.type === 'buff_def') {
        b.defBuffPct = sk.armorBonus;
        b.defBuffTurns = sk.turns + 1;
        const heal = Math.round(st.maxHp * sk.healPct * st.healMult);
        state.hero.hp = Math.min(st.maxHp, state.hero.hp + heal);
        addLog(`«${sk.name}»: защита усилена на ${sk.turns} хода (+${heal} HP).`, 'heal');
        sfx('heal');
      } else if (sk.type === 'stun_dmg') {
        const dealt = mitigate(st.dmg * sk.mult, e.armor, 0.2);
        e.hp = Math.max(0, e.hp - dealt);
        if (Math.random() < sk.stunChance) {
          e.stun = 1;
          addLog(`«${sk.name}»: ${dealt} урона — враг оглушён!`, 'skill');
        } else {
          addLog(`«${sk.name}»: ${dealt} урона.`, 'skill');
        }
        sfx('crit');
      } else if (sk.type === 'burn_dmg') {
        const dealt = mitigate(st.dmg * sk.mult, e.armor, 0.25);
        e.hp = Math.max(0, e.hp - dealt);
        e.burn = sk.burnTurns;
        e.burnDmg = Math.max(4, Math.round(st.dmg * sk.burnRatio));
        addLog(`«${sk.name}»: ${dealt} урона и поджог (${e.burnDmg}/ход)!`, 'burn');
        sfx('crit');
      } else if (sk.type === 'lifesteal') {
        const dealt = mitigate(st.dmg * sk.mult, e.armor, 0.3);
        e.hp = Math.max(0, e.hp - dealt);
        const heal = Math.round(dealt * sk.lifesteal * st.healMult);
        state.hero.hp = Math.min(st.maxHp, state.hero.hp + heal);
        addLog(`«${sk.name}»: ${dealt} урона, поглощено +${heal} HP!`, 'skill');
        sfx('heal');
      } else if (sk.type === 'multi') {
        let sum = 0;
        for (let i = 0; i < sk.hits; i++) {
          const isCrit = Math.random() * 100 < st.crit;
          const d = mitigate(st.dmg * sk.mult * (isCrit ? 1.6 : 1), e.armor, 0.1);
          sum += d;
        }
        e.hp = Math.max(0, e.hp - sum);
        addLog(`«${sk.name}»: ${sk.hits} удара на сумму ${sum} урона!`, 'skill');
        sfx('crit');
      } else if (sk.type === 'heal') {
        const heal = Math.round((st.maxHp * sk.healPct + st.int * 2.5) * st.healMult);
        state.hero.hp = Math.min(st.maxHp, state.hero.hp + heal);
        addLog(`«${sk.name}»: восстановлено +${heal} HP.`, 'heal');
        sfx('heal');
      } else if (sk.type === 'crit_dmg') {
        const isCrit = Math.random() * 100 < (st.crit + sk.critBonus);
        const dealt = mitigate(st.dmg * sk.mult * (isCrit ? 1.75 : 1), e.armor, 0.2);
        e.hp = Math.max(0, e.hp - dealt);
        addLog(`«${sk.name}»: ${dealt} урона${isCrit ? ' [КРИТ!]' : ''}!`, isCrit ? 'crit' : 'skill');
        sfx('crit');
      }
    }

    if (e.hp <= 0) {
      return finishBattle(true, false);
    }

    // Небольшая пассивная регенерация маны каждый ход
    state.hero.mp = Math.min(st.maxMp, state.hero.mp + Math.max(1, Math.round(st.int * 0.15)));
    tickCooldowns();
    return enemyTurn();
  }

  function toggleSetting(key) {
    if (!state) return;
    if (key === 'sound') state.settings.sound = !state.settings.sound;
    else if (key === 'theme') state.settings.theme = state.settings.theme === 'classic' ? 'midnight' : 'classic';
    save();
  }

  return {
    getState: () => state,
    load,
    save,
    resetAll,
    exportSave,
    importSave,
    createHero,
    xpNeeded,
    getHeroStats,
    effectiveItemStats,
    itemScore,
    getActiveQuest,
    claimQuestReward,
    trainCost,
    trainStat,
    spendFreePoint,
    equipItem,
    sellItem,
    enhanceCost,
    enhanceItem,
    openChest,
    usePotionCity,
    restAtTavern,
    buyShopBasic,
    buyShopGear,
    rerollShopGear,
    getArenaOpponents,
    getHeroRank,
    rollArenaOpponents,
    startHuntBattle,
    startArenaBattle,
    startDungeon,
    chooseDungeonRest,
    playerAction,
    toggleSetting,
    pickRandomName: () => pick(D.HERO_NAMES)
  };
})();
