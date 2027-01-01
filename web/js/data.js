/* =====================================================================
 * «Осколки Теней» — база данных игры (классы, навыки, локации,
 * монстры, подземелья, квесты, шаблоны экипировки, соперники Арены)
 * Всё вынесено сюда, чтобы игру было легко расширять и балансировать.
 * ===================================================================== */
window.GameData = (function () {
  'use strict';

  const FACTIONS = {
    light: {
      id: 'light',
      name: 'Свет',
      order: 'Орден Рассвета',
      desc: 'Защитники порядка. +10% к броне и эффективности лечения.',
      color: '#e6c56f',
      bonus: { armorPct: 0.10, healPct: 0.10 }
    },
    dark: {
      id: 'dark',
      name: 'Тьма',
      order: 'Клан Ночи',
      desc: 'Слуги сумрака. +10% к урону и +5% к шансу крита.',
      color: '#b885d9',
      bonus: { dmgPct: 0.10, critAdd: 5 }
    }
  };

  const CLASSES = {
    warrior: {
      id: 'warrior',
      name: 'Воин',
      desc: 'Крепкая броня и сокрушительные удары. Хорошо держит удар в подземельях.',
      weaponType: 'Меч / Топор',
      baseStats: { str: 10, agi: 6, vit: 11, int: 4 },
      growth: { str: 2, agi: 1, vit: 2, int: 0 },
      baseHp: 90,
      baseMp: 30,
      baseArmor: 10,
      skills: [
        {
          id: 'w_smash',
          name: 'Мощный удар',
          icon: 'sword',
          mp: 10,
          cd: 2,
          type: 'dmg',
          mult: 1.85,
          desc: 'Тяжёлый удар: 185% урона, игнорирует часть брони.'
        },
        {
          id: 'w_shield',
          name: 'Бастион',
          icon: 'shield',
          mp: 12,
          cd: 4,
          type: 'buff_def',
          turns: 3,
          armorBonus: 0.55,
          healPct: 0.12,
          desc: 'На 3 хода +55% к броне и лёгкое восстановление (12% HP).'
        },
        {
          id: 'w_fury',
          name: 'Ярость клинка',
          icon: 'flame',
          mp: 18,
          cd: 4,
          type: 'stun_dmg',
          mult: 1.45,
          stunChance: 0.65,
          desc: '145% урона и 65% шанс оглушить врага на 1 ход.'
        }
      ]
    },
    mage: {
      id: 'mage',
      name: 'Маг',
      desc: 'Смертоносная магия стихий и контроль. Слабее в броне, но сжигает врагов быстро.',
      weaponType: 'Посох / Жезл',
      baseStats: { str: 4, agi: 6, vit: 7, int: 13 },
      growth: { str: 0, agi: 1, vit: 1, int: 3 },
      baseHp: 64,
      baseMp: 65,
      baseArmor: 4,
      skills: [
        {
          id: 'm_fireball',
          name: 'Огненный шар',
          icon: 'flame',
          mp: 14,
          cd: 2,
          type: 'burn_dmg',
          mult: 1.75,
          burnTurns: 3,
          burnRatio: 0.25,
          desc: '175% маг. урона и поджог на 3 хода.'
        },
        {
          id: 'm_frost',
          name: 'Ледяные оковы',
          icon: 'ice',
          mp: 16,
          cd: 4,
          type: 'stun_dmg',
          mult: 1.25,
          stunChance: 0.85,
          desc: '125% маг. урона и 85% шанс заморозить врага.'
        },
        {
          id: 'm_drain',
          name: 'Искра сущности',
          icon: 'spark',
          mp: 22,
          cd: 4,
          type: 'lifesteal',
          mult: 2.0,
          lifesteal: 0.45,
          desc: '200% маг. урона, 45% возвращается в HP.'
        }
      ]
    },
    monk: {
      id: 'monk',
      name: 'Монах',
      desc: 'Ловкий и живучий боец. Сочетает серию ударов, уклонение и лечение.',
      weaponType: 'Посох / Кастет',
      baseStats: { str: 7, agi: 11, vit: 8, int: 7 },
      growth: { str: 1, agi: 2, vit: 1, int: 1 },
      baseHp: 76,
      baseMp: 45,
      baseArmor: 6,
      skills: [
        {
          id: 'k_double',
          name: 'Двойной удар',
          icon: 'dagger',
          mp: 10,
          cd: 2,
          type: 'multi',
          hits: 2,
          mult: 0.92,
          desc: 'Два стремительных удара по 92% урона.'
        },
        {
          id: 'k_heal',
          name: 'Длань покоя',
          icon: 'heart',
          mp: 15,
          cd: 3,
          type: 'heal',
          healPct: 0.34,
          desc: 'Восстанавливает 34% макс. HP (с бонусом от Интеллекта).'
        },
        {
          id: 'k_spirit',
          name: 'Удар духа',
          icon: 'spark',
          mp: 18,
          cd: 4,
          type: 'crit_dmg',
          mult: 1.65,
          critBonus: 45,
          desc: '165% урона с +45% шансом критического удара.'
        }
      ]
    }
  };

  const SLOTS = {
    weapon: 'Оружие',
    armor: 'Броня',
    helm: 'Шлем',
    offhand: 'Щит / Реликвия',
    amulet: 'Амулет',
    ring: 'Кольцо'
  };

  const RARITIES = {
    common:    { id: 'common',    name: 'Обычный',     color: '#c9bfb0', mult: 1.00, sellMult: 1.0 },
    uncommon:  { id: 'uncommon',  name: 'Необычный',   color: '#6ec071', mult: 1.25, sellMult: 1.7 },
    rare:      { id: 'rare',      name: 'Редкий',      color: '#5fa4e6', mult: 1.55, sellMult: 2.8 },
    epic:      { id: 'epic',      name: 'Эпический',   color: '#b77ae8', mult: 1.95, sellMult: 4.5 },
    legendary: { id: 'legendary', name: 'Легендарный', color: '#e6b84d', mult: 2.50, sellMult: 7.5 }
  };

  const ITEM_PREFIXES = {
    common:    ['Потёртый', 'Простой', 'Железный', 'Дорожный'],
    uncommon:  ['Закалённый', 'Крепкий', 'Искусный', 'Надёжный'],
    rare:      ['Рунный', 'Теневой', 'Рассветный', 'Зачарованный'],
    epic:      ['Кровавый', 'Пепельный', 'Смотрительский', 'Вечный'],
    legendary: ['Древний', 'Апокалиптический', 'Божественный', 'Безымянный']
  };

  const ITEM_BASES = {
    weapon: {
      warrior: ['меч', 'топор', 'клинок', 'молот', 'палаш'],
      mage:    ['посох', 'жезл', 'скипетр', 'гримуар'],
      monk:    ['шест', 'кастет', 'тонфа', 'цепь духа']
    },
    armor:  ['нагрудник', 'кираса', 'доспех', 'плащ', 'мантия'],
    helm:   ['шлем', 'капюшон', 'венец', 'маска', 'бацинет'],
    offhand:['щит', 'оберег', 'реликвия', 'фолиант', 'печать'],
    amulet: ['амулет', 'талисман', 'медальон', 'ожерелье'],
    ring:   ['кольцо', 'перстень', 'печатка']
  };

  const ITEM_SUFFIXES = [
    { name: 'силы',    stats: { str: 1 } },
    { name: 'ловкости', stats: { agi: 1 } },
    { name: 'стойкости', stats: { vit: 1 } },
    { name: 'мудрости', stats: { int: 1 } },
    { name: 'стража',  stats: { armor: 2, vit: 0.5 } },
    { name: 'тени',    stats: { dmg: 1.5, agi: 0.5 } },
    { name: 'рассвета', stats: { hp: 10, int: 0.5 } }
  ];

  // Локации для охоты (выбирай монстра и сразу в бой, как в лайт-версии Мира Теней)
  const LOCATIONS = [
    {
      id: 'outskirts',
      name: 'Окрестности города',
      minLvl: 1,
      desc: 'Старые дороги и окраины, куда пробрались мелкие твари.',
      monsters: [
        { id: 'rat',      name: 'Чумная крыса',   lvl: 1, hp: 72,  dmg: 14, armor: 3,  xp: 22, silver: 14, icon: 'rat' },
        { id: 'wolf',     name: 'Серый волк',     lvl: 1, hp: 96,  dmg: 18, armor: 5,  xp: 28, silver: 18, icon: 'beast' },
        { id: 'bandit',   name: 'Разбойник',      lvl: 2, hp: 125, dmg: 23, armor: 8,  xp: 38, silver: 26, icon: 'hood' },
        { id: 'boar',     name: 'Дикий вепрь',    lvl: 3, hp: 175, dmg: 29, armor: 11, xp: 55, silver: 38, icon: 'beast', boss: true }
      ]
    },
    {
      id: 'dark_forest',
      name: 'Тёмный лес',
      minLvl: 3,
      desc: 'Густая чаща без солнца. Пахнет мхом, железом и старой магией.',
      monsters: [
        { id: 'forest_wolf', name: 'Лесной хищник', lvl: 3, hp: 155, dmg: 26, armor: 9,  xp: 48, silver: 34, icon: 'beast' },
        { id: 'goblin',      name: 'Гоблин-вор',    lvl: 4, hp: 180, dmg: 31, armor: 11, xp: 60, silver: 42, icon: 'skull' },
        { id: 'witch',       name: 'Лесная ведьма', lvl: 5, hp: 205, dmg: 37, armor: 9,  xp: 76, silver: 54, icon: 'mage' },
        { id: 'treant',      name: 'Старый энт',    lvl: 6, hp: 310, dmg: 44, armor: 18, xp: 120, silver: 86, icon: 'boss', boss: true }
      ]
    },
    {
      id: 'graveyard',
      name: 'Старый погост',
      minLvl: 5,
      desc: 'Забытые могилы и шепчущие надгробия. Мертвецы снова встают.',
      monsters: [
        { id: 'skel',       name: 'Скелет-воин',   lvl: 5, hp: 220, dmg: 35, armor: 15, xp: 76, silver: 58, icon: 'skull' },
        { id: 'ghoul',      name: 'Упырь',         lvl: 6, hp: 255, dmg: 41, armor: 13, xp: 94, silver: 70, icon: 'skull' },
        { id: 'wraith',     name: 'Призрак тени',  lvl: 7, hp: 280, dmg: 48, armor: 12, xp: 115, silver: 86, icon: 'ghost' },
        { id: 'necro',      name: 'Некромант',     lvl: 8, hp: 410, dmg: 58, armor: 20, xp: 175, silver: 135, icon: 'boss', boss: true }
      ]
    },
    {
      id: 'ruins',
      name: 'Руины Кольвинии',
      minLvl: 8,
      desc: 'Расколотый бастион древних магов. Здесь шепчут сами камни.',
      monsters: [
        { id: 'golem',      name: 'Каменный голем', lvl: 8, hp: 370, dmg: 50, armor: 28, xp: 140, silver: 105, icon: 'shield' },
        { id: 'cultist',    name: 'Адепт сумрака',  lvl: 9, hp: 345, dmg: 60, armor: 18, xp: 160, silver: 125, icon: 'mage' },
        { id: 'demon',      name: 'Бес пепла',      lvl: 10, hp: 400, dmg: 66, armor: 22, xp: 190, silver: 150, icon: 'flame' },
        { id: 'warden_fire',name: 'Смотритель Огня',lvl: 12, hp: 620, dmg: 78, armor: 30, xp: 290, silver: 235, icon: 'boss', boss: true }
      ]
    },
    {
      id: 'citadel',
      name: 'Цитадель Теней',
      minLvl: 12,
      desc: 'Сердце нарушенного Баланса. Сюда входят лишь закалённые герои.',
      monsters: [
        { id: 'dknight',    name: 'Рыцарь Тьмы',    lvl: 12, hp: 540, dmg: 74, armor: 36, xp: 245, silver: 195, icon: 'sword' },
        { id: 'shadow_mag', name: 'Архимаг Бездны', lvl: 13, hp: 495, dmg: 88, armor: 24, xp: 280, silver: 225, icon: 'mage' },
        { id: 'reaper',     name: 'Жнец Баланса',   lvl: 15, hp: 850, dmg: 104, armor: 42, xp: 430, silver: 380, icon: 'boss', boss: true }
      ]
    }
  ];

  // Многокомнатные оффлайн-подземелья
  const DUNGEONS = [
    {
      id: 'crypt',
      name: 'Склеп забытых',
      minLvl: 2,
      rooms: 4,
      desc: 'Сырой склеп под погостом. В глубине ждёт страж усыпальницы.',
      rewardSilver: 110,
      rewardGold: 2,
      rewardXp: 130,
      minRarity: 'uncommon',
      monsters: [
        { name: 'Костяной страж', lvl: 2, hp: 130, dmg: 22, armor: 8, xp: 38, silver: 26, icon: 'skull' },
        { name: 'Могильный паук', lvl: 3, hp: 155, dmg: 25, armor: 6, xp: 45, silver: 30, icon: 'beast' }
      ],
      boss: { name: 'Хранитель Склепа', lvl: 4, hp: 260, dmg: 34, armor: 13, xp: 105, silver: 80, icon: 'boss', boss: true }
    },
    {
      id: 'mine',
      name: 'Шахта бездны',
      minLvl: 6,
      rooms: 5,
      desc: 'Заброшенные штольни, где копают проклятую руду и осколки.',
      rewardSilver: 240,
      rewardGold: 4,
      rewardXp: 280,
      minRarity: 'rare',
      monsters: [
        { name: 'Рудный голем',   lvl: 6, hp: 270, dmg: 39, armor: 20, xp: 88, silver: 64, icon: 'shield' },
        { name: 'Теневой рудокоп',lvl: 7, hp: 285, dmg: 46, armor: 16, xp: 105, silver: 78, icon: 'hood' }
      ],
      boss: { name: 'Хозяин Глубин', lvl: 8, hp: 490, dmg: 60, armor: 26, xp: 200, silver: 160, icon: 'boss', boss: true }
    },
    {
      id: 'ash_halls',
      name: 'Чертоги пепла',
      minLvl: 10,
      rooms: 5,
      desc: 'Дворец пробуждённых Смотрителей. Высшая добыча и испытание.',
      rewardSilver: 480,
      rewardGold: 8,
      rewardXp: 540,
      minRarity: 'epic',
      monsters: [
        { name: 'Пепельный рыцарь', lvl: 10, hp: 440, dmg: 64, armor: 28, xp: 170, silver: 130, icon: 'sword' },
        { name: 'Вестник бури',     lvl: 11, hp: 420, dmg: 72, armor: 22, xp: 195, silver: 145, icon: 'spark' }
      ],
      boss: { name: 'Владыка Пепла', lvl: 13, hp: 820, dmg: 92, armor: 38, xp: 390, silver: 330, icon: 'boss', boss: true }
    }
  ];

  // Сюжетные задания (счётчик всегда виден на главной)
  const QUESTS = [
    {
      id: 'q1',
      title: 'Первая охота',
      desc: 'Победи 3 врагов в Окрестностях города.',
      type: 'kill_loc',
      target: 'outskirts',
      need: 3,
      reward: { xp: 55, silver: 45, gold: 1, chest: true }
    },
    {
      id: 'q2',
      title: 'Закалка духа',
      desc: 'Тренируй любую характеристику 2 раза.',
      type: 'train',
      target: 'any',
      need: 2,
      reward: { xp: 60, silver: 55, gold: 1, hpPot: 2 }
    },
    {
      id: 'q3',
      title: 'Вожак на тракте',
      desc: 'Одолей Дикого вепря в Окрестностях.',
      type: 'kill_mob',
      target: 'boar',
      need: 1,
      reward: { xp: 95, silver: 90, gold: 2, itemRarity: 'uncommon' }
    },
    {
      id: 'q4',
      title: 'Тайна усыпальницы',
      desc: 'Пройди подземелье «Склеп забытых».',
      type: 'clear_dungeon',
      target: 'crypt',
      need: 1,
      reward: { xp: 140, silver: 130, gold: 3, chest: true }
    },
    {
      id: 'q5',
      title: 'Испытание клинком',
      desc: 'Одержи 2 победы на Арене.',
      type: 'arena_win',
      target: 'any',
      need: 2,
      reward: { xp: 130, silver: 140, gold: 3, hpPot: 3, mpPot: 2 }
    },
    {
      id: 'q6',
      title: 'Очистка чащи',
      desc: 'Уничтожь 4 врагов в Тёмном лесу.',
      type: 'kill_loc',
      target: 'dark_forest',
      need: 4,
      reward: { xp: 190, silver: 175, gold: 3, itemRarity: 'rare' }
    },
    {
      id: 'q7',
      title: 'Покой мёртвым',
      desc: 'Одолей Некроманта на Старом погосте.',
      type: 'kill_mob',
      target: 'necro',
      need: 1,
      reward: { xp: 280, silver: 260, gold: 5, chest: true }
    },
    {
      id: 'q8',
      title: 'Кузнечный жар',
      desc: 'Заточи любое снаряжение до +2 или выше.',
      type: 'enhance',
      target: 'any',
      need: 2,
      reward: { xp: 240, silver: 240, gold: 5, shards: 4 }
    },
    {
      id: 'q9',
      title: 'Глубже в бездну',
      desc: 'Зачисти подземелье «Шахта бездны».',
      type: 'clear_dungeon',
      target: 'mine',
      need: 1,
      reward: { xp: 360, silver: 340, gold: 6, itemRarity: 'epic' }
    },
    {
      id: 'q10',
      title: 'Равновесие мира',
      desc: 'Победи Жнеца Баланса в Цитадели Теней.',
      type: 'kill_mob',
      target: 'reaper',
      need: 1,
      reward: { xp: 700, silver: 650, gold: 15, itemRarity: 'legendary' }
    }
  ];

  const HERO_NAMES = [
    'Артас', 'Морган', 'Велес', 'Кассандра', 'Рагнар', 'Лира',
    'Драгон', 'Теневой', 'Сильва', 'Корвин', 'Элиас', 'Валькирия',
    'Бальтазар', 'Астрид', 'Люциан', 'Ноктюрн', 'Серафим', 'Фенрир'
  ];

  const ARENA_NAMES = [
    'КровавыйКлык', 'ТихийШёпот', 'ВоронНочи', 'СтражРассвета', 'ЖелезныйВолк',
    'ПепельныйМаг', 'СеребрянаяТень', 'ГрозаСклепа', 'СтранникБездны', 'ОсколокЛуны',
    'ВитязьСвета', 'КлинокМрака', 'МонахПепла', 'СоколВеков', 'СумрачныйЛев',
    'БелыйВоробей', 'ЧёрныйШрам', 'РунныйКузнец', 'ПламяЗари', 'ХранительВрат',
    'СвирепыйБрат', 'НочнойОхотник', 'ДревнийДух', 'ЛедяноеСердце', 'ЗвёздныйПутник'
  ];

  const SHOP_ITEMS = [
    { id: 'hp_pot', name: 'Зелье здоровья', desc: 'Восстанавливает 55% HP в бою или в городе.', priceSilver: 25, type: 'consumable', key: 'hpPot' },
    { id: 'mp_pot', name: 'Зелье маны',     desc: 'Восстанавливает 60% MP в бою.',            priceSilver: 28, type: 'consumable', key: 'mpPot' },
    { id: 'chest_small', name: 'Сундук странника', desc: 'Случайная вещь, серебро и шанс на золото.', priceSilver: 110, type: 'chest' },
    { id: 'shard_pack',  name: 'Осколок теней',    desc: 'Нужен для высокой заточки снаряжения.',     priceGold: 2, type: 'shard', qty: 2 }
  ];

  return {
    FACTIONS,
    CLASSES,
    SLOTS,
    RARITIES,
    ITEM_PREFIXES,
    ITEM_BASES,
    ITEM_SUFFIXES,
    LOCATIONS,
    DUNGEONS,
    QUESTS,
    HERO_NAMES,
    ARENA_NAMES,
    SHOP_ITEMS
  };
})();
