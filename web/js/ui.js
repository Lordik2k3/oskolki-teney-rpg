/* =====================================================================
 * «Осколки Теней» — интерфейс в стиле лайт-версии «Мир Теней»
 * Встроенные векторные иконки (100% оффлайн), быстрые экраны,
 * поддержка кнопки «Назад» в Android.
 * ===================================================================== */
(function () {
  'use strict';

  const D = window.GameData;
  const E = window.GameEngine;

  const ICONS = {
    city:   '<path d="M3 20V10l4-2v4l5-3 5 3V8l4 2v10H3zm7 0v-5h4v5h-4z"/>',
    hero:   '<path d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm-7 17c0-3.8 3.2-6.5 7-6.5s7 2.7 7 6.5H5z"/>',
    bag:    '<path d="M7 7V5a5 5 0 0 1 10 0v2h3v13H4V7h3zm2 0h6V5a3 3 0 0 0-6 0v2z"/>',
    sword:  '<path d="M20.7 3.3l-1.4-1.4-9.5 9.5-2.1-2.1-1.4 1.4 2.1 2.1-4.8 4.8L5 19l4.8-4.8 2.1 2.1 1.4-1.4-2.1-2.1 9.5-9.5z"/>',
    shield: '<path d="M12 2L4 5v6c0 5.3 3.4 10 8 11 4.6-1 8-5.7 8-11V5l-8-3z"/>',
    scroll: '<path d="M6 3h11a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 5v2h8V8H8zm0 4v2h6v-2H8z"/>',
    dungeon:'<path d="M4 21V9a8 8 0 0 1 16 0v12h-5v-7a3 3 0 0 0-6 0v7H4z"/>',
    arena:  '<path d="M5 4l6 6-2 2-6-6 2-2zm14 0l-6 6 2 2 6-6-2-2zM7 15l2 2-4 4-2-2 4-4zm10 0l4 4-2 2-4-4 2-2z"/>',
    anvil:  '<path d="M3 10h12l4-2-1 4-3 1v3l2 2H6l2-2v-3H5l-2-3zm4 9h10v2H7v-2z"/>',
    shop:   '<path d="M4 7l2-4h12l2 4v2a3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3-3V7zm1 6h14v7H5v-7z"/>',
    train:  '<path d="M3 9h3v6H3V9zm15 0h3v6h-3V9zM7 11h10v2H7v-2zm1-4h2v10H8V7zm6 0h2v10h-2V7z"/>',
    more:   '<circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>',
    flame:  '<path d="M12 2c2 3.5 6 5.5 6 10a6 6 0 1 1-12 0c0-2.8 1.5-4.8 3-6-.2 2 .8 3 2 3-1-2.5 0-5 1-7z"/>',
    ice:    '<path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17" stroke="currentColor" stroke-width="2" fill="none"/>',
    spark:  '<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/>',
    heart:  '<path d="M12 21s-7.5-4.7-9.5-9.2C1.2 8.2 3.7 5 7 5c2 0 3.7 1.1 5 3 1.3-1.9 3-3 5-3 3.3 0 5.8 3.2 4.5 6.8C19.5 16.3 12 21 12 21z"/>',
    dagger: '<path d="M19 3l2 2-9 9 2 2-1.5 1.5-2-2-4.5 4.5-2-2L8.5 13.5l-2-2L8 10l2 2 9-9z"/>',
    skull:  '<path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4.7 3.3 6L8 20h3v-2h2v2h3l-.3-4c2-1.3 3.3-3.5 3.3-6a7 7 0 0 0-7-7zm-3 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>',
    boss:   '<path d="M4 6l4 4 4-6 4 6 4-4-2 13H6L4 6zm4 15h8v1H8v-1z"/>',
    beast:  '<path d="M5 10l2-5 4 3h2l4-3 2 5-2 6-5 4-5-4-2-6zm4 1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
    rat:    '<path d="M6 12c0-3 3-6 7-6s6 3 6 6-2 5-6 5H5l2-3c-.6-.6-1-1.3-1-2zm9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
    hood:   '<path d="M12 3c-4 0-7 4-7 10l2 7h10l2-7c0-6-3-10-7-10zm0 4c2 0 3 2 3 5H9c0-3 1-5 3-5z"/>',
    mage:   '<path d="M12 2l4 8h4l-3 3 2 8-7-4-7 4 2-8-3-3h4l4-8z"/>',
    ghost:  '<path d="M12 3a7 7 0 0 0-7 7v11l3-2 2 2 2-2 2 2 2-2 3 2V10a7 7 0 0 0-7-7zm-2.5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>',
    chest:  '<path d="M3 8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3H3V8zm0 5h18v7H3v-7zm7-1v3h4v-3h-4z"/>',
    fire:   '<path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-.5-3 0-6 1-8z"/>',
    back:   '<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  function icon(name, size) {
    const s = size || 20;
    const p = ICONS[name] || ICONS.spark;
    return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${p}</svg>`;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');
  const modalRoot = document.getElementById('modal-root');

  let view = 'city';
  let navStack = [];
  let selectedLocId = null;
  let createDraft = { name: '', classId: 'warrior', factionId: 'light' };
  let toastTimer = null;

  function toast(msg, isErr) {
    if (!msg) return;
    toastEl.textContent = msg;
    toastEl.className = 'toast' + (isErr ? ' err' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  }

  function showModal(title, bodyHtml, buttons) {
    const btnsHtml = (buttons || [{ label: 'Закрыть', cls: 'btn', onClick: closeModal }])
      .map((b, i) => `<button class="${b.cls || 'btn'}" data-mbtn="${i}">${esc(b.label)}</button>`)
      .join('');
    modalRoot.innerHTML = `
      <div class="modal-box">
        <div class="page-title">${esc(title)}</div>
        <div>${bodyHtml}</div>
        <div class="btn-row">${btnsHtml}</div>
      </div>`;
    modalRoot.classList.remove('hidden');
    (buttons || []).forEach((b, i) => {
      const el = modalRoot.querySelector(`[data-mbtn="${i}"]`);
      if (el) el.onclick = () => b.onClick && b.onClick();
    });
  }

  function go(nextView, pushHistory) {
    if (pushHistory !== false && view !== nextView) navStack.push(view);
    view = nextView;
    render();
    window.scrollTo(0, 0);
  }

  function applyTheme() {
    const st = E.getState();
    const midnight = st && st.settings && st.settings.theme === 'midnight';
    document.body.classList.toggle('theme-midnight', !!midnight);
  }

  function fmtStats(stats) {
    const labels = { dmg: 'Урон', armor: 'Броня', hp: 'HP', mp: 'MP', str: 'Сила', agi: 'Ловк.', vit: 'Живуч.', int: 'Инт.', crit: 'Крит%' };
    return Object.keys(stats).map(k => `${labels[k] || k} +${stats[k]}`).join(', ');
  }

  function itemNameHtml(item) {
    if (!item) return '<span class="muted">— пусто —</span>';
    const rar = D.RARITIES[item.rarity] || D.RARITIES.common;
    const plus = item.plus ? ` +${item.plus}` : '';
    return `<span style="color:${rar.color}">${esc(item.name)}${plus}</span>`;
  }

  function compareBadge(item) {
    const h = E.getState().hero;
    const eq = h.equipped[item.slot];
    if (!eq) return '<span class="diff-up">▲ пустой слот</span>';
    const diff = Math.round(E.itemScore(item) - E.itemScore(eq));
    if (diff > 0) return `<span class="diff-up">▲ +${diff}</span>`;
    if (diff < 0) return `<span class="diff-dn">▼ ${diff}</span>`;
    return '<span class="muted">= равно</span>';
  }

  /* ---------- Верхняя панель ---------- */
  function renderTopbar() {
    const st = E.getState();
    const h = st.hero;
    const hs = E.getHeroStats();
    const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / hs.maxHp) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / hs.maxMp) * 100)));
    const xpNeed = E.xpNeeded(h.lvl);
    const xpPct = Math.max(0, Math.min(100, Math.round((h.xp / xpNeed) * 100)));
    const cls = D.CLASSES[h.classId];

    return `
      <header class="topbar">
        <div class="topbar-row">
          <div class="hero-tag">${esc(h.name)}<small>${cls.name} · Ур.${h.lvl}</small></div>
          <div class="currencies">
            <span class="cur-s" title="Серебро">С: ${h.silver}</span>
            <span class="cur-g" title="Золото">З: ${h.gold}</span>
            <span class="cur-sh" title="Осколки теней">О: ${h.shards}</span>
          </div>
        </div>
        <div class="vitals">
          <div class="bar bar-hp">
            <div class="bar-fill" style="width:${hpPct}%"></div>
            <div class="bar-text">HP ${h.hp}/${hs.maxHp}</div>
          </div>
          <div class="bar bar-mp">
            <div class="bar-fill" style="width:${mpPct}%"></div>
            <div class="bar-text">MP ${h.mp}/${hs.maxMp}</div>
          </div>
        </div>
        <div class="bar bar-xp" title="Опыт ${h.xp}/${xpNeed}">
          <div class="bar-fill" style="width:${xpPct}%"></div>
        </div>
      </header>`;
  }

  /* ---------- Нижняя навигация ---------- */
  function renderBottomNav() {
    const st = E.getState();
    const h = st.hero;
    const q = E.getActiveQuest();
    const questReady = q && st.quest.progress >= q.need;
    const hasHeroDot = h.freePts > 0;
    const hasBagDot = h.consumables.chests > 0;

    const tabs = [
      { id: 'city', label: 'Город',  ico: 'city',  dot: questReady },
      { id: 'hero', label: 'Герой',  ico: 'hero',  dot: hasHeroDot },
      { id: 'bag',  label: 'Рюкзак', ico: 'bag',   dot: hasBagDot },
      { id: 'hunt', label: 'Охота',  ico: 'sword', dot: false },
      { id: 'more', label: 'Ещё',    ico: 'more',  dot: false }
    ];

    return `
      <nav class="bottom-nav">
        ${tabs.map(t => `
          <button class="nav-btn ${view === t.id ? 'active' : ''}" data-nav="${t.id}">
            ${icon(t.ico, 19)}
            <span>${t.label}</span>
            ${t.dot ? '<span class="nav-dot"></span>' : ''}
          </button>`).join('')}
      </nav>`;
  }

  /* ---------- Экран создания героя ---------- */
  function renderCreate() {
    const fac = D.FACTIONS[createDraft.factionId];
    const cls = D.CLASSES[createDraft.classId];

    app.className = 'app-shell no-nav';
    app.innerHTML = `
      <div class="create-wrap">
        <div class="brand">
          <h1 class="brand-title">ОСКОЛКИ ТЕНЕЙ</h1>
          <div class="brand-sub">Оффлайн мобильная RPG · Лайт-версия</div>
        </div>

        <div class="panel">
          <div class="small muted">Имя героя</div>
          <div class="btn-row mt-1">
            <input id="c-name" class="input-text" maxlength="18" placeholder="Введите имя" value="${esc(createDraft.name)}" />
            <button id="c-rand" class="btn btn-sm" style="flex:0 0 auto">Случайное</button>
          </div>
        </div>

        <div class="panel">
          <div class="small muted">Сторона мира</div>
          <div class="choice-grid mt-1">
            ${Object.values(D.FACTIONS).map(f => `
              <button class="choice-card ${createDraft.factionId === f.id ? 'active' : ''}" data-fac="${f.id}">
                <span class="choice-name" style="color:${f.color}">${f.name}</span>
                <span class="choice-sub">${f.order}</span>
              </button>`).join('')}
          </div>
          <div class="muted mt-1 small">${fac.desc}</div>
        </div>

        <div class="panel">
          <div class="small muted">Класс героя</div>
          <div class="choice-grid cols-3 mt-1">
            ${Object.values(D.CLASSES).map(c => `
              <button class="choice-card ${createDraft.classId === c.id ? 'active' : ''}" data-cls="${c.id}">
                <span class="choice-name">${c.name}</span>
                <span class="choice-sub">${c.weaponType}</span>
              </button>`).join('')}
          </div>
          <div class="muted mt-1 small">${cls.desc}</div>
          <div class="small mt-1 muted">Навыки: ${cls.skills.map(s => `<span class="gold">${s.name}</span>`).join(', ')}</div>
        </div>

        <button id="c-start" class="btn btn-primary btn-block">Войти в Мир Теней</button>
        <button id="c-import" class="btn btn-block">Загрузить сохранение по коду</button>
      </div>`;

    document.getElementById('c-name').oninput = e => createDraft.name = e.target.value;
    document.getElementById('c-rand').onclick = () => {
      createDraft.name = E.pickRandomName();
      renderCreate();
    };
    app.querySelectorAll('[data-fac]').forEach(el => el.onclick = () => {
      createDraft.factionId = el.dataset.fac;
      renderCreate();
    });
    app.querySelectorAll('[data-cls]').forEach(el => el.onclick = () => {
      createDraft.classId = el.dataset.cls;
      renderCreate();
    });
    document.getElementById('c-start').onclick = () => {
      E.createHero(createDraft.name, createDraft.classId, createDraft.factionId);
      navStack = [];
      view = 'city';
      toast('Добро пожаловать в Осколки Теней!');
      render();
    };
    document.getElementById('c-import').onclick = openImportModal;
  }

  /* ---------- Город (главная страница, как в лайт-версии Мира Теней) ---------- */
  function renderCity() {
    const st = E.getState();
    const h = st.hero;
    const hs = E.getHeroStats();
    const q = E.getActiveQuest();
    const qReady = q && st.quest.progress >= q.need;
    const restCost = Math.max(8, h.lvl * 6);

    let questHtml = '';
    if (q) {
      questHtml = `
        <div class="quest-banner ${qReady ? 'ready' : ''}">
          <div>
            <div class="quest-title">${qReady ? '✓ ' : ''}${esc(q.title)} (${st.quest.progress}/${q.need})</div>
            <div class="quest-sub">${esc(q.desc)}</div>
          </div>
          <button class="btn btn-sm ${qReady ? 'btn-good' : ''}" id="btn-quest-jump">
            ${qReady ? 'Забрать' : 'К делу'}
          </button>
        </div>`;
    } else {
      questHtml = `
        <div class="quest-banner ready">
          <div>
            <div class="quest-title">✓ Все сюжетные задания выполнены!</div>
            <div class="quest-sub">Покоряй Арену, Подземелья и Цитадель Теней.</div>
          </div>
        </div>`;
    }

    return `
      <div class="screen">
        ${questHtml}

        <div class="menu-list">
          <button class="menu-item" data-go="hunt">
            <span class="menu-icon">${icon('sword', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Охота и локации</span>
              <span class="menu-desc">5 зон · монстры и боссы</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" data-go="dungeons">
            <span class="menu-icon">${icon('dungeon', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Подземелья</span>
              <span class="menu-desc">Походы с комнатами, сундуками и боссом</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" data-go="arena">
            <span class="menu-icon">${icon('arena', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Арена</span>
              <span class="menu-desc">Дуэли с ИИ-героями · Место #${E.getHeroRank()}</span>
            </span>
            <span class="menu-badge">${h.rating}</span>
          </button>
          <button class="menu-item" data-go="train">
            <span class="menu-icon">${icon('train', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Тренировка</span>
              <span class="menu-desc">Прокачка Силы, Ловкости, Живучести, Интеллекта</span>
            </span>
            ${h.freePts > 0 ? `<span class="menu-badge good">+${h.freePts}</span>` : '<span class="menu-arrow">›</span>'}
          </button>
          <button class="menu-item" data-go="shop">
            <span class="menu-icon">${icon('shop', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Лавка</span>
              <span class="menu-desc">Снаряжение, зелья, сундуки и осколки</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" data-go="forge">
            <span class="menu-icon">${icon('anvil', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Кузница</span>
              <span class="menu-desc">Заточка экипировки до +10</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" data-go="quests">
            <span class="menu-icon">${icon('scroll', 20)}</span>
            <span class="menu-body">
              <span class="menu-label">Журнал заданий</span>
              <span class="menu-desc">Награды, золото и редкий лут</span>
            </span>
            ${qReady ? '<span class="menu-badge good">!</span>' : '<span class="menu-arrow">›</span>'}
          </button>
        </div>

        <div class="panel">
          <div class="btn-row">
            <button class="btn btn-sm" id="btn-rest">Отдых (${restCost} сер.)</button>
            <button class="btn btn-sm" id="btn-city-hp">Зелье HP (${h.consumables.hpPot})</button>
          </div>
          <div class="muted small center mt-1">Мощь героя: <b class="gold">${hs.powerScore}</b> · Убито врагов: <b>${h.kills}</b></div>
        </div>
      </div>`;
  }

  /* ---------- Герой / Профиль и Экипировка ---------- */
  function renderHero() {
    const st = E.getState();
    const h = st.hero;
    const hs = E.getHeroStats();
    const cls = D.CLASSES[h.classId];
    const fac = D.FACTIONS[h.factionId];

    const equipHtml = Object.keys(D.SLOTS).map(slot => {
      const it = h.equipped[slot];
      const statsStr = it ? fmtStats(E.effectiveItemStats(it)) : '';
      return `
        <div class="stat-row" style="align-items:flex-start;gap:8px;padding:5px 0">
          <span style="min-width:96px">${D.SLOTS[slot]}</span>
          <span style="text-align:right">
            ${itemNameHtml(it)}
            ${statsStr ? `<div class="muted small" style="font-weight:400">${statsStr}</div>` : ''}
          </span>
        </div>`;
    }).join('');

    const skillsHtml = cls.skills.map(s => `
      <div class="item-card">
        <div class="item-head">
          <span class="item-name gold">${esc(s.name)}</span>
          <span class="item-meta">${s.mp} MP · откат ${s.cd}</span>
        </div>
        <div class="muted small">${esc(s.desc)}</div>
      </div>`).join('');

    return `
      <div class="screen">
        <div class="page-title">
          <span>${esc(h.name)} — ${cls.name}</span>
          <span style="color:${fac.color};font-size:12.5px">${fac.name}</span>
        </div>

        <div class="panel">
          <div class="stat-grid">
            <div class="stat-row"><span>Уровень</span><span>${h.lvl}</span></div>
            <div class="stat-row"><span>Мощь</span><span class="gold">${hs.powerScore}</span></div>
            <div class="stat-row"><span>Опыт</span><span>${h.xp}/${E.xpNeeded(h.lvl)}</span></div>
            <div class="stat-row"><span>Рейтинг</span><span>${h.rating} (#${E.getHeroRank()})</span></div>
            <div class="stat-row"><span>Урон</span><span>${hs.dmg}</span></div>
            <div class="stat-row"><span>Броня</span><span>${hs.armor}</span></div>
            <div class="stat-row"><span>Макс. HP</span><span>${hs.maxHp}</span></div>
            <div class="stat-row"><span>Макс. MP</span><span>${hs.maxMp}</span></div>
            <div class="stat-row"><span>Крит</span><span>${hs.crit}%</span></div>
            <div class="stat-row"><span>Уклонение</span><span>${hs.dodge}%</span></div>
            <div class="stat-row"><span>Сила</span><span>${hs.str}</span></div>
            <div class="stat-row"><span>Ловкость</span><span>${hs.agi}</span></div>
            <div class="stat-row"><span>Живучесть</span><span>${hs.vit}</span></div>
            <div class="stat-row"><span>Интеллект</span><span>${hs.int}</span></div>
          </div>
          <div class="btn-row mt-1">
            <button class="btn btn-sm ${h.freePts > 0 ? 'btn-good' : ''}" data-go="train">
              Тренировка ${h.freePts > 0 ? `(+${h.freePts} очк.)` : ''}
            </button>
          </div>
        </div>

        <div class="page-title"><span>Снаряжение</span></div>
        <div class="panel">${equipHtml}</div>

        <div class="page-title"><span>Боевые навыки</span></div>
        ${skillsHtml}
      </div>`;
  }

  /* ---------- Тренировка ---------- */
  function renderTrain() {
    const h = E.getState().hero;
    const statsList = [
      { key: 'str', name: 'Сила',      desc: 'Урон Воина/Монаха' },
      { key: 'agi', name: 'Ловкость',  desc: 'Крит, уклонение, урон Монаха' },
      { key: 'vit', name: 'Живучесть', desc: 'Макс. здоровье и броня' },
      { key: 'int', name: 'Интеллект', desc: 'Мана, лечение и урон Мага' }
    ];

    return `
      <div class="screen">
        <div class="page-title">
          <span>Тренировка</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        ${h.freePts > 0 ? `<div class="quest-banner ready"><div class="quest-title">Свободных очков уровня: ${h.freePts}</div></div>` : ''}
        ${statsList.map(s => {
          const cost = E.trainCost(s.key);
          return `
            <div class="item-card">
              <div class="item-head">
                <span class="item-name">${s.name}: <b class="gold">${h.stats[s.key]}</b></span>
                <span class="item-meta">${s.desc}</span>
              </div>
              <div class="btn-row">
                ${h.freePts > 0 ? `<button class="btn btn-good btn-sm" data-free="${s.key}">+1 бесплатно</button>` : ''}
                <button class="btn btn-primary btn-sm" data-train="${s.key}" ${h.silver < cost ? 'disabled' : ''}>
                  +1 за ${cost} сер.
                </button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- Рюкзак ---------- */
  function renderBag() {
    const h = E.getState().hero;
    return `
      <div class="screen">
        <div class="page-title">
          <span>Рюкзак</span>
          <span class="muted small">${h.bag.length} предм.</span>
        </div>

        <div class="panel">
          <div class="btn-row">
            <button class="btn btn-sm" id="bag-hp">HP зелье (${h.consumables.hpPot})</button>
            <button class="btn btn-sm" id="bag-mp">MP зелье (${h.consumables.mpPot})</button>
          </div>
          ${h.consumables.chests > 0 ? `
            <button class="btn btn-primary btn-block btn-sm mt-1" id="bag-chest">
              ${icon('chest', 15)} Открыть сундук (${h.consumables.chests})
            </button>` : ''}
        </div>

        ${h.bag.length === 0
          ? `<div class="panel muted center">В рюкзаке пока пусто. Загляни на охоту, в подземелье или в лавку.</div>`
          : h.bag.map(item => `
            <div class="item-card">
              <div class="item-head">
                <span class="item-name">${itemNameHtml(item)}</span>
                <span class="item-meta">${D.SLOTS[item.slot]} · Ур.${item.lvl}</span>
              </div>
              <div class="item-stats">${fmtStats(E.effectiveItemStats(item))}</div>
              <div class="item-head">
                <span class="small">${compareBadge(item)}</span>
                <div class="btn-row" style="flex:0 0 auto">
                  <button class="btn btn-primary btn-sm" data-equip="${item.id}">Надеть</button>
                  <button class="btn btn-sm" data-sell="${item.id}">Продать (${Math.round(item.price * 0.55 * (1 + (item.plus || 0) * 0.25))})</button>
                </div>
              </div>
            </div>`).join('')}
      </div>`;
  }

  /* ---------- Охота / Локации ---------- */
  function renderHunt() {
    const h = E.getState().hero;
    if (selectedLocId) {
      const loc = D.LOCATIONS.find(l => l.id === selectedLocId);
      if (loc) {
        return `
          <div class="screen">
            <div class="page-title">
              <span>${esc(loc.name)}</span>
              <button class="btn btn-sm" id="loc-back">Локации</button>
            </div>
            <div class="muted small">${esc(loc.desc)}</div>
            ${loc.monsters.map(m => `
              <div class="item-card" ${m.boss ? 'style="border-color:var(--gold)"' : ''}>
                <div class="fighter-top" style="margin-bottom:0">
                  <div class="portrait">${icon(m.icon, 24)}</div>
                  <div class="fighter-info">
                    <div class="fighter-name">${m.boss ? '★ ' : ''}${esc(m.name)} <small class="muted">Ур.${m.lvl}</small></div>
                    <div class="fighter-sub">HP ${m.hp} · Урон ${m.dmg} · Броня ${m.armor}</div>
                    <div class="muted small">Награда: +${m.xp} опыта, ~${m.silver} сер.${m.boss ? ', шанс золота' : ''}</div>
                  </div>
                  <button class="btn btn-primary btn-sm" data-fight="${loc.id}|${m.id}">В бой</button>
                </div>
              </div>`).join('')}
          </div>`;
      }
    }

    return `
      <div class="screen">
        <div class="page-title"><span>Охота и локации</span></div>
        <div class="menu-list">
          ${D.LOCATIONS.map(loc => {
            const locked = h.lvl < loc.minLvl;
            return `
              <button class="menu-item" data-loc="${loc.id}" ${locked ? 'style="opacity:.6"' : ''}>
                <span class="menu-icon">${icon(locked ? 'shield' : 'sword', 20)}</span>
                <span class="menu-body">
                  <span class="menu-label">${esc(loc.name)}</span>
                  <span class="menu-desc">${esc(loc.desc)}</span>
                </span>
                <span class="menu-badge">${locked ? 'с ' + loc.minLvl + ' ур.' : 'Открыто'}</span>
              </button>`;
          }).join('')}
        </div>
        <div class="btn-row">
          <button class="btn btn-sm" data-go="dungeons">Подземелья</button>
          <button class="btn btn-sm" data-go="arena">Арена</button>
        </div>
      </div>`;
  }

  /* ---------- Подземелья ---------- */
  function renderDungeons() {
    const st = E.getState();
    const h = st.hero;

    if (st.dungeon && st.dungeon.event === 'between') {
      return `
        <div class="screen">
          <div class="page-title"><span>${esc(st.dungeon.name)}</span><span>Зал ${st.dungeon.room}/${st.dungeon.totalRooms}</span></div>
          <div class="panel center">
            <div class="gold" style="font-weight:700">Зал зачищен!</div>
            <div class="muted mt-1">Впереди следующий зал. Выбери действие перед спуском глубже:</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-good" data-dg-choice="heal">Передохнуть (+HP/MP)</button>
            <button class="btn btn-primary" data-dg-choice="chest">Обыскать тайник</button>
          </div>
        </div>`;
    }

    return `
      <div class="screen">
        <div class="page-title">
          <span>Подземелья</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        <div class="muted small">Пройдено походов: <b>${h.dungeonsCleared}</b>. В конце каждого подземелья — босс и гарантированный редкий предмет.</div>
        ${D.DUNGEONS.map(dg => {
          const locked = h.lvl < dg.minLvl;
          return `
            <div class="item-card">
              <div class="item-head">
                <span class="item-name gold">${esc(dg.name)}</span>
                <span class="item-meta">с ${dg.minLvl} ур. · ${dg.rooms} залов</span>
              </div>
              <div class="muted small">${esc(dg.desc)}</div>
              <div class="item-head">
                <span class="small muted">Награда: +${dg.rewardSilver} сер., +${dg.rewardGold} зол., ${D.RARITIES[dg.minRarity].name}+</span>
                <button class="btn btn-primary btn-sm" data-dg="${dg.id}" ${locked ? 'disabled' : ''}>Войти</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- Арена (оффлайн с ИИ) ---------- */
  function renderArena() {
    const h = E.getState().hero;
    const opps = E.getArenaOpponents();
    const top = E.getState().arena.ladder.slice().sort((a, b) => b.rating - a.rating).slice(0, 6);

    return `
      <div class="screen">
        <div class="page-title">
          <span>Арена (оффлайн)</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        <div class="panel">
          <div class="stat-grid">
            <div class="stat-row"><span>Рейтинг</span><span class="gold">${h.rating}</span></div>
            <div class="stat-row"><span>Место</span><span>#${E.getHeroRank()}</span></div>
            <div class="stat-row"><span>Побед</span><span class="good">${h.arenaWins}</span></div>
            <div class="stat-row"><span>Поражений</span><span class="danger">${h.arenaLosses}</span></div>
          </div>
          <div class="muted small mt-1">На Арене ты сражаешься со свежими HP/MP против ИИ-бойцов.</div>
        </div>

        <div class="page-title">
          <span>Соперники</span>
          <button class="btn btn-sm" id="arena-reroll">Обновить</button>
        </div>
        ${opps.map(ai => `
          <div class="item-card">
            <div class="fighter-top" style="margin-bottom:0">
              <div class="portrait">${icon(ai.classId === 'mage' ? 'mage' : (ai.classId === 'monk' ? 'hood' : 'sword'), 22)}</div>
              <div class="fighter-info">
                <div class="fighter-name">${esc(ai.name)} <small class="muted">Ур.${ai.lvl}</small></div>
                <div class="fighter-sub">${D.CLASSES[ai.classId].name} · <span style="color:${D.FACTIONS[ai.factionId].color}">${D.FACTIONS[ai.factionId].name}</span> · Рейт: ${ai.rating}</div>
                <div class="muted small">HP ${ai.maxHp} · Урон ${ai.dmg} · Броня ${ai.armor}</div>
              </div>
              <button class="btn btn-primary btn-sm" data-arena="${ai.id}">Дуэль</button>
            </div>
          </div>`).join('')}

        <div class="page-title"><span>Вершина рейтинга</span></div>
        <div class="panel">
          ${top.map((a, i) => `
            <div class="stat-row">
              <span>${i + 1}. ${esc(a.name)} (${D.CLASSES[a.classId].name} ${a.lvl})</span>
              <span class="gold">${a.rating}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  /* ---------- Лавка ---------- */
  function renderShop() {
    const st = E.getState();
    return `
      <div class="screen">
        <div class="page-title">
          <span>Лавка</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        <div class="page-title"><span class="small">Расходники и сундуки</span></div>
        ${D.SHOP_ITEMS.map(it => {
          const priceLabel = it.priceGold ? `${it.priceGold} зол.` : `${it.priceSilver} сер.`;
          return `
            <div class="item-card">
              <div class="item-head">
                <span class="item-name">${esc(it.name)}</span>
                <span class="item-meta">${priceLabel}</span>
              </div>
              <div class="item-head">
                <span class="muted small">${esc(it.desc)}</span>
                <button class="btn btn-primary btn-sm" data-buy="${it.id}">Купить</button>
              </div>
            </div>`;
        }).join('')}

        <div class="page-title">
          <span class="small">Снаряжение</span>
          <button class="btn btn-sm" id="shop-reroll">Обновить (15 сер.)</button>
        </div>
        ${st.shopGear.map(item => `
          <div class="item-card">
            <div class="item-head">
              <span class="item-name">${itemNameHtml(item)}</span>
              <span class="item-meta">${D.SLOTS[item.slot]} · ${item.price} сер.</span>
            </div>
            <div class="item-stats">${fmtStats(E.effectiveItemStats(item))}</div>
            <div class="item-head">
              <span class="small">${compareBadge(item)}</span>
              <button class="btn btn-primary btn-sm" data-buy-gear="${item.id}" ${st.hero.silver < item.price ? 'disabled' : ''}>Купить</button>
            </div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- Кузница (заточка) ---------- */
  function renderForge() {
    const h = E.getState().hero;
    const eqList = Object.values(h.equipped).filter(Boolean).map(it => ({ it, eq: true }));
    const bagList = h.bag.map(it => ({ it, eq: false }));
    const all = eqList.concat(bagList);

    return `
      <div class="screen">
        <div class="page-title">
          <span>Кузница</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        <div class="panel muted small">
          Заточка усиливает характеристики предмета на <b>+14% за уровень</b> (до +10). После +3 нужны <span style="color:var(--shard)">Осколки теней</span> (у вас: <b>${h.shards}</b>). При неудаче предмет не ломается!
        </div>
        ${all.map(({ it, eq }) => {
          const c = E.enhanceCost(it);
          const maxed = (it.plus || 0) >= 10;
          return `
            <div class="item-card">
              <div class="item-head">
                <span class="item-name">${itemNameHtml(it)} ${eq ? '<span class="pill def">Надето</span>' : ''}</span>
                <span class="item-meta">${D.SLOTS[it.slot]}</span>
              </div>
              <div class="item-stats">${fmtStats(E.effectiveItemStats(it))}</div>
              <div class="item-head">
                <span class="muted small">${maxed ? 'Максимум' : `Цена: ${c.silver} сер.${c.shards ? ` + ${c.shards} оск.` : ''} · Шанс ${c.chance}%`}</span>
                <button class="btn btn-primary btn-sm" data-enh="${it.id}|${eq ? 1 : 0}" ${maxed ? 'disabled' : ''}>Точить</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- Задания ---------- */
  function renderQuests() {
    const st = E.getState();
    const cur = st.quest.index;

    return `
      <div class="screen">
        <div class="page-title">
          <span>Журнал заданий</span>
          <button class="btn btn-sm" data-back="1">Назад</button>
        </div>
        ${D.QUESTS.map((q, i) => {
          const done = i < cur;
          const active = i === cur;
          const ready = active && st.quest.progress >= q.need;
          const rew = [];
          if (q.reward.xp) rew.push(`+${q.reward.xp} опыта`);
          if (q.reward.silver) rew.push(`+${q.reward.silver} сер.`);
          if (q.reward.gold) rew.push(`+${q.reward.gold} зол.`);
          if (q.reward.shards) rew.push(`+${q.reward.shards} оск.`);
          if (q.reward.chest) rew.push('сундук');
          if (q.reward.itemRarity) rew.push(D.RARITIES[q.reward.itemRarity].name + ' вещь');
          return `
            <div class="item-card" style="${active ? 'border-color:var(--gold)' : (done ? 'opacity:.55' : 'opacity:.78')}">
              <div class="item-head">
                <span class="item-name ${active ? 'gold' : ''}">${done ? '✓ ' : ''}${esc(q.title)}</span>
                <span class="item-meta">${done ? 'Выполнено' : (active ? `${st.quest.progress}/${q.need}` : 'Далее')}</span>
              </div>
              <div class="muted small">${esc(q.desc)}</div>
              <div class="item-head">
                <span class="small muted">Награда: ${rew.join(', ')}</span>
                ${ready ? `<button class="btn btn-good btn-sm" id="q-claim">Забрать</button>` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- Ещё / Настройки / Сохранения ---------- */
  function renderMore() {
    const st = E.getState();
    return `
      <div class="screen">
        <div class="page-title"><span>Ещё и настройки</span></div>
        <div class="menu-list">
          <button class="menu-item" id="set-sound">
            <span class="menu-icon">${icon('spark', 18)}</span>
            <span class="menu-body">
              <span class="menu-label">Звуковые эффекты</span>
              <span class="menu-desc">Лёгкие ретро-звуки удара, награды и уровня</span>
            </span>
            <span class="menu-badge">${st.settings.sound ? 'Вкл' : 'Выкл'}</span>
          </button>
          <button class="menu-item" id="set-theme">
            <span class="menu-icon">${icon('flame', 18)}</span>
            <span class="menu-body">
              <span class="menu-label">Оформление</span>
              <span class="menu-desc">${st.settings.theme === 'classic' ? 'Классика (тёплая тёмная Java-лайт)' : 'Ночь (холодный сланец)'}</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" id="set-export">
            <span class="menu-icon">${icon('scroll', 18)}</span>
            <span class="menu-body">
              <span class="menu-label">Экспорт сохранения</span>
              <span class="menu-desc">Сохранить код героя на всякий случай</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" id="set-import">
            <span class="menu-icon">${icon('bag', 18)}</span>
            <span class="menu-body">
              <span class="menu-label">Импорт сохранения</span>
              <span class="menu-desc">Восстановить прогресс по коду</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
          <button class="menu-item" id="set-reset">
            <span class="menu-icon" style="color:var(--danger)">${icon('skull', 18)}</span>
            <span class="menu-body">
              <span class="menu-label" style="color:var(--danger)">Начать заново</span>
              <span class="menu-desc">Удалить текущего героя и создать нового</span>
            </span>
            <span class="menu-arrow">›</span>
          </button>
        </div>
        <div class="panel muted small center">
          <b>Осколки Теней</b> · Тестовая сборка v0.1<br/>
          Полностью оффлайн · Автосохранение на устройстве
        </div>
      </div>`;
  }

  /* ---------- Экран боя ---------- */
  function renderBattle() {
    const st = E.getState();
    const h = st.hero;
    const hs = E.getHeroStats();
    const b = st.battle;
    const e = b.enemy;
    const cls = D.CLASSES[h.classId];

    const ePct = Math.max(0, Math.min(100, Math.round((e.hp / e.maxHp) * 100)));
    const hPct = Math.max(0, Math.min(100, Math.round((h.hp / hs.maxHp) * 100)));
    const mPct = Math.max(0, Math.min(100, Math.round((h.mp / hs.maxMp) * 100)));

    app.className = 'app-shell no-nav';
    app.innerHTML = `
      <div class="screen">
        <div class="page-title">
          <span>${b.mode === 'arena' ? 'Дуэль на Арене' : (b.mode === 'dungeon' ? `Подземелье · Зал ${b.room}` : 'Бой')}</span>
          <span class="muted small">Ход ${b.turn}</span>
        </div>

        <div class="fighter-card ${e.boss ? 'boss' : ''}">
          <div class="fighter-top">
            <div class="portrait">${icon(e.icon || 'skull', 26)}</div>
            <div class="fighter-info">
              <div class="fighter-name">${e.boss ? '★ ' : ''}${esc(e.name)} <small class="muted">Ур.${e.lvl}</small></div>
              <div class="fighter-sub">Урон ${e.dmg} · Броня ${e.armor}</div>
              <div class="status-pills">
                ${e.burn > 0 ? `<span class="pill burn">Поджог ${e.burn} х. (${e.burnDmg})</span>` : ''}
                ${e.stun > 0 ? `<span class="pill stun">Оглушён</span>` : ''}
              </div>
            </div>
          </div>
          <div class="bar bar-hp">
            <div class="bar-fill" style="width:${ePct}%"></div>
            <div class="bar-text">HP ${e.hp}/${e.maxHp}</div>
          </div>
        </div>

        <div class="combat-log">
          ${b.log.map(l => `<div class="log-line ${l.cls}">${esc(l.text)}</div>`).join('')}
        </div>

        <div class="fighter-card">
          <div class="fighter-top" style="margin-bottom:5px">
            <div class="fighter-info">
              <div class="fighter-name gold">${esc(h.name)} <small class="muted">${cls.name} Ур.${h.lvl}</small></div>
              <div class="status-pills">
                <span class="pill">Урон ${hs.dmg}</span>
                <span class="pill">Броня ${hs.armor}</span>
                ${b.defBuffTurns > 0 ? `<span class="pill def">Бастион ${b.defBuffTurns} х.</span>` : ''}
              </div>
            </div>
          </div>
          <div class="vitals" style="margin-bottom:0">
            <div class="bar bar-hp"><div class="bar-fill" style="width:${hPct}%"></div><div class="bar-text">HP ${h.hp}/${hs.maxHp}</div></div>
            <div class="bar bar-mp"><div class="bar-fill" style="width:${mPct}%"></div><div class="bar-text">MP ${h.mp}/${hs.maxMp}</div></div>
          </div>
        </div>

        <div class="skill-grid">
          <button class="skill-btn attack" data-act="attack">
            <span class="skill-name">${icon('sword', 13)} Удар</span>
            <span class="skill-meta">Базовая атака · ~${hs.dmg}</span>
          </button>
          ${cls.skills.map(sk => {
            const cd = b.cds[sk.id] || 0;
            const disabled = cd > 0 || h.mp < sk.mp;
            return `
              <button class="skill-btn" data-act="skill" data-sk="${sk.id}" ${disabled ? 'disabled' : ''}>
                <span class="skill-name">${esc(sk.name)}</span>
                <span class="skill-meta">${cd > 0 ? `Откат: ${cd} х.` : `${sk.mp} MP`}</span>
              </button>`;
          }).join('')}
        </div>

        <div class="btn-row">
          <button class="btn btn-sm" data-act="pot_hp" ${h.consumables.hpPot <= 0 ? 'disabled' : ''}>Зелье HP (${h.consumables.hpPot})</button>
          <button class="btn btn-sm" data-act="pot_mp" ${h.consumables.mpPot <= 0 ? 'disabled' : ''}>Зелье MP (${h.consumables.mpPot})</button>
          <button class="btn btn-danger btn-sm" data-act="flee">Сбежать</button>
        </div>
      </div>`;

    app.querySelectorAll('[data-act]').forEach(el => {
      el.onclick = () => {
        const res = E.playerAction(el.dataset.act, el.dataset.sk);
        if (res) view = 'result';
        render();
      };
    });
  }

  /* ---------- Итог боя ---------- */
  function renderResult() {
    const r = E.getState().lastResult;
    if (!r) { view = 'city'; render(); return; }

    app.className = 'app-shell no-nav';
    app.innerHTML = `
      <div class="screen">
        <div class="panel center" style="border-color:${r.won ? 'var(--good)' : 'var(--danger)'}">
          <div style="font-size:20px;font-weight:800;color:${r.won ? 'var(--good)' : 'var(--danger)'}">
            ${r.won ? (r.dungeonDone ? 'ПОДЗЕМЕЛЬЕ ПРОЙДЕНО!' : 'ПОБЕДА!') : (r.fled ? 'ОТСТУПЛЕНИЕ' : 'ПОРАЖЕНИЕ')}
          </div>
          <div class="muted mt-1">${esc(r.enemyName)}</div>
        </div>

        ${r.won ? `
          <div class="panel">
            <div class="stat-row"><span>Опыт</span><span class="good">+${r.xp}</span></div>
            <div class="stat-row"><span>Серебро</span><span class="cur-s">+${r.silver}</span></div>
            ${r.gold ? `<div class="stat-row"><span>Золото</span><span class="gold">+${r.gold}</span></div>` : ''}
            ${r.shards ? `<div class="stat-row"><span>Осколки теней</span><span style="color:var(--shard)">+${r.shards}</span></div>` : ''}
            ${r.ratingDelta ? `<div class="stat-row"><span>Рейтинг Арены</span><span class="good">+${r.ratingDelta}</span></div>` : ''}
            ${r.leveled ? `<div class="stat-row"><span>Новый уровень!</span><span class="gold">Ур. ${E.getState().hero.lvl} (+3 очка)</span></div>` : ''}
            ${r.chest ? `<div class="stat-row"><span>Добыча</span><span class="gold">Сундук странника!</span></div>` : ''}
          </div>
          ${r.loot ? `
            <div class="item-card" style="border-color:var(--gold)">
              <div class="small muted">Выпал предмет (в рюкзаке):</div>
              <div class="item-name">${itemNameHtml(r.loot)}</div>
              <div class="item-stats">${fmtStats(E.effectiveItemStats(r.loot))}</div>
            </div>` : ''}` : `
          <div class="panel muted center">
            ${r.mode === 'arena' && r.ratingDelta ? `Рейтинг Арены: <b class="danger">${r.ratingDelta}</b><br/>` : ''}
            Подлечись у костра, улучши экипировку или потренируй характеристики и возвращайся в бой!
          </div>`}

        <div class="btn-row">
          ${r.dungeonNext ? `<button class="btn btn-primary" id="res-dg-next">Следующий зал</button>` : ''}
          ${r.mode === 'hunt' ? `<button class="btn btn-primary" id="res-again">Ещё раз</button>` : ''}
          ${r.mode === 'arena' ? `<button class="btn btn-primary" id="res-arena">К Арене</button>` : ''}
          <button class="btn" id="res-city">В город</button>
        </div>
      </div>`;

    const nextDg = document.getElementById('res-dg-next');
    if (nextDg) nextDg.onclick = () => { view = 'dungeons'; render(); };
    const again = document.getElementById('res-again');
    if (again) again.onclick = () => { E.startHuntBattle(r.locId, r.mobId); view = 'battle'; render(); };
    const ar = document.getElementById('res-arena');
    if (ar) ar.onclick = () => { view = 'arena'; render(); };
    document.getElementById('res-city').onclick = () => { view = 'city'; render(); };
  }

  /* ---------- Модалки сохранения ---------- */
  function openExportModal() {
    const code = E.exportSave();
    showModal(
      'Код сохранения',
      `<div class="muted small">Скопируй и сохрани этот код. Его можно загрузить в браузере или другой сборке APK:</div>
       <textarea id="exp-code" class="textarea mt-1" readonly>${esc(code)}</textarea>`,
      [
        {
          label: 'Копировать',
          cls: 'btn btn-primary',
          onClick: () => {
            const ta = document.getElementById('exp-code');
            ta.select();
            try { navigator.clipboard.writeText(ta.value); } catch (e) { document.execCommand('copy'); }
            toast('Код скопирован!');
          }
        },
        { label: 'Закрыть', cls: 'btn', onClick: closeModal }
      ]
    );
  }

  function openImportModal() {
    showModal(
      'Загрузить сохранение',
      `<div class="muted small">Вставь ранее сохранённый код:</div>
       <textarea id="imp-code" class="textarea mt-1" placeholder="Вставь код сохранения..."></textarea>`,
      [
        {
          label: 'Загрузить',
          cls: 'btn btn-primary',
          onClick: () => {
            const val = document.getElementById('imp-code').value;
            const res = E.importSave(val);
            toast(res.msg, !res.ok);
            if (res.ok) { closeModal(); view = 'city'; navStack = []; render(); }
          }
        },
        { label: 'Отмена', cls: 'btn', onClick: closeModal }
      ]
    );
  }

  /* ---------- Главный рендер ---------- */
  function render() {
    applyTheme();
    const st = E.getState();
    if (!st) { renderCreate(); return; }
    if (st.battle) { renderBattle(); return; }
    if (view === 'result') { renderResult(); return; }

    let content = '';
    if (view === 'city') content = renderCity();
    else if (view === 'hero') content = renderHero();
    else if (view === 'train') content = renderTrain();
    else if (view === 'bag') content = renderBag();
    else if (view === 'hunt') content = renderHunt();
    else if (view === 'dungeons') content = renderDungeons();
    else if (view === 'arena') content = renderArena();
    else if (view === 'shop') content = renderShop();
    else if (view === 'forge') content = renderForge();
    else if (view === 'quests') content = renderQuests();
    else if (view === 'more') content = renderMore();
    else content = renderCity();

    app.className = 'app-shell';
    app.innerHTML = renderTopbar() + content + renderBottomNav();
    bindEvents();
  }

  function bindEvents() {
    app.querySelectorAll('[data-nav]').forEach(el => {
      el.onclick = () => {
        if (el.dataset.nav === 'hunt') selectedLocId = null;
        navStack = [];
        go(el.dataset.nav, false);
      };
    });
    app.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => go(el.dataset.go);
    });
    app.querySelectorAll('[data-back]').forEach(el => {
      el.onclick = () => {
        view = navStack.pop() || 'city';
        render();
      };
    });

    const qJump = document.getElementById('btn-quest-jump');
    if (qJump) {
      qJump.onclick = () => {
        const q = E.getActiveQuest();
        if (!q) return;
        if (E.getState().quest.progress >= q.need) {
          const r = E.claimQuestReward();
          toast(r.msg, !r.ok);
          render();
        } else if (q.type === 'kill_loc' || q.type === 'kill_mob') {
          if (q.type === 'kill_loc') selectedLocId = q.target;
          else {
            const found = D.LOCATIONS.find(l => l.monsters.some(m => m.id === q.target));
            selectedLocId = found ? found.id : null;
          }
          go('hunt');
        } else if (q.type === 'train') go('train');
        else if (q.type === 'clear_dungeon') go('dungeons');
        else if (q.type === 'arena_win') go('arena');
        else if (q.type === 'enhance') go('forge');
        else go('quests');
      };
    }

    const restBtn = document.getElementById('btn-rest');
    if (restBtn) restBtn.onclick = () => { const r = E.restAtTavern(); toast(r.msg, !r.ok); render(); };
    const cityHp = document.getElementById('btn-city-hp');
    if (cityHp) cityHp.onclick = () => { const r = E.usePotionCity('hp'); toast(r.msg, !r.ok); render(); };

    app.querySelectorAll('[data-free]').forEach(el => el.onclick = () => {
      const r = E.spendFreePoint(el.dataset.free); toast(r.msg, !r.ok); render();
    });
    app.querySelectorAll('[data-train]').forEach(el => el.onclick = () => {
      const r = E.trainStat(el.dataset.train); toast(r.msg, !r.ok); render();
    });

    const bagHp = document.getElementById('bag-hp');
    if (bagHp) bagHp.onclick = () => { const r = E.usePotionCity('hp'); toast(r.msg, !r.ok); render(); };
    const bagMp = document.getElementById('bag-mp');
    if (bagMp) bagMp.onclick = () => { const r = E.usePotionCity('mp'); toast(r.msg, !r.ok); render(); };
    const bagChest = document.getElementById('bag-chest');
    if (bagChest) bagChest.onclick = () => { const r = E.openChest(); toast(r.msg, !r.ok); render(); };

    app.querySelectorAll('[data-equip]').forEach(el => el.onclick = () => {
      const r = E.equipItem(el.dataset.equip); toast(r.msg, !r.ok); render();
    });
    app.querySelectorAll('[data-sell]').forEach(el => el.onclick = () => {
      const r = E.sellItem(el.dataset.sell); toast(r.msg, !r.ok); render();
    });

    app.querySelectorAll('[data-loc]').forEach(el => el.onclick = () => {
      selectedLocId = el.dataset.loc; render();
    });
    const locBack = document.getElementById('loc-back');
    if (locBack) locBack.onclick = () => { selectedLocId = null; render(); };
    app.querySelectorAll('[data-fight]').forEach(el => el.onclick = () => {
      const [locId, mobId] = el.dataset.fight.split('|');
      E.startHuntBattle(locId, mobId);
      view = 'battle';
      render();
    });

    app.querySelectorAll('[data-dg]').forEach(el => el.onclick = () => {
      E.startDungeon(el.dataset.dg);
      view = 'battle';
      render();
    });
    app.querySelectorAll('[data-dg-choice]').forEach(el => el.onclick = () => {
      E.chooseDungeonRest(el.dataset.dgChoice);
      view = 'battle';
      render();
    });

    const aReroll = document.getElementById('arena-reroll');
    if (aReroll) aReroll.onclick = () => { E.rollArenaOpponents(); E.save(); render(); };
    app.querySelectorAll('[data-arena]').forEach(el => el.onclick = () => {
      E.startArenaBattle(el.dataset.arena);
      view = 'battle';
      render();
    });

    app.querySelectorAll('[data-buy]').forEach(el => el.onclick = () => {
      const r = E.buyShopBasic(el.dataset.buy); toast(r.msg, !r.ok); render();
    });
    app.querySelectorAll('[data-buy-gear]').forEach(el => el.onclick = () => {
      const r = E.buyShopGear(el.dataset.buyGear); toast(r.msg, !r.ok); render();
    });
    const sReroll = document.getElementById('shop-reroll');
    if (sReroll) sReroll.onclick = () => { const r = E.rerollShopGear(); toast(r.msg, !r.ok); render(); };

    app.querySelectorAll('[data-enh]').forEach(el => el.onclick = () => {
      const [id, eq] = el.dataset.enh.split('|');
      const r = E.enhanceItem(id, eq === '1'); toast(r.msg, !r.ok); render();
    });

    const qClaim = document.getElementById('q-claim');
    if (qClaim) qClaim.onclick = () => { const r = E.claimQuestReward(); toast(r.msg, !r.ok); render(); };

    const sSound = document.getElementById('set-sound');
    if (sSound) sSound.onclick = () => { E.toggleSetting('sound'); render(); };
    const sTheme = document.getElementById('set-theme');
    if (sTheme) sTheme.onclick = () => { E.toggleSetting('theme'); render(); };
    const sExp = document.getElementById('set-export');
    if (sExp) sExp.onclick = openExportModal;
    const sImp = document.getElementById('set-import');
    if (sImp) sImp.onclick = openImportModal;
    const sReset = document.getElementById('set-reset');
    if (sReset) sReset.onclick = () => {
      showModal(
        'Начать заново?',
        '<div class="muted">Весь прогресс текущего героя будет удалён.</div>',
        [
          { label: 'Удалить', cls: 'btn btn-danger', onClick: () => { E.resetAll(); closeModal(); navStack = []; selectedLocId = null; view = 'city'; render(); } },
          { label: 'Отмена', cls: 'btn', onClick: closeModal }
        ]
      );
    };
  }

  /* ---------- Хук кнопки «Назад» для Android APK ---------- */
  window.onAndroidBack = function () {
    if (!modalRoot.classList.contains('hidden')) {
      closeModal();
      return 'handled';
    }
    const st = E.getState();
    if (!st) return 'exit';
    if (st.battle) {
      showModal(
        'Сбежать из боя?',
        '<div class="muted">Ты вернёшься в город, не получив награды.</div>',
        [
          { label: 'Сбежать', cls: 'btn btn-danger', onClick: () => { closeModal(); E.playerAction('flee'); view = 'result'; render(); } },
          { label: 'Остаться', cls: 'btn', onClick: closeModal }
        ]
      );
      return 'handled';
    }
    if (view === 'hunt' && selectedLocId) {
      selectedLocId = null;
      render();
      return 'handled';
    }
    if (navStack.length > 0) {
      view = navStack.pop();
      render();
      return 'handled';
    }
    if (view !== 'city') {
      view = 'city';
      render();
      return 'handled';
    }
    return 'exit';
  };

  /* ---------- Старт ---------- */
  E.load();
  render();
})();
