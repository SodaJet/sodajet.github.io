// 《奶蛙特攻队》纯逻辑战斗核心：不碰画布、不读全局，Feed / 详情 / 离线数值测试共用。
// 坐标单位为 720×1560 设计像素，世界 2000×2000，摄像机在场景层跟随。
//
// 奶蛙技能体系（增量重构版）：
//   奶泡连射（自动 / 按住攻击键手动加速）· 笑到打滚（范围多段）· 奶蛙摆烂（减伤+弹起）
//   蛙蛙暴走（移速攻速强化）· 奶蛙大笑震波（蓄力终极大范围）· 奶泡弹射（冲刺）
// 被动：笑声感染 / 厚脸皮 / 肚皮弹弹 / 越打越乐 / 躺平回血 / 奶泡护体 / 笑声共振 / 摆烂大师 / 暴走开关

export const WORLD = { w: 2000, h: 2000, margin: 56 };
export const BOSS_TIME = 90;
export const MAX_ENEMIES = 58;
export const MAX_ENEMY_BULLETS = 150;
export const MAX_PLAYER_BULLETS = 120;
export const MAX_PICKUPS = 110;

export const SKILL_INFO = {
  attack: { name: '奶泡连射', short: '奶泡' },
  dash: { name: '奶泡弹射', short: '冲刺' },
  roll: { name: '笑到打滚', short: '打滚' },
  slank: { name: '奶蛙摆烂', short: '摆烂' },
  rage: { name: '蛙蛙暴走', short: '暴走' },
  ult: { name: '大笑震波', short: '大笑' },
};

const BASE = {
  rollCd: 7.5,
  slankCd: 16,
  slankDur: 3.0,
  rageCd: 18,
  rageDur: 4.5,
  ultCd: 30,
  ultCharge: 0.78,
  ultRecover: 0.5,
  dashCd: 3.2,
  dashTime: 0.22,
  dashSpeed: 1180,
  rollRadius: 190,
  rollDamage: 46,
  ultRadius: 340,
  ultDamage: 260,
  slankBounceRadius: 150,
  slankBounceDamage: 26,
  bubbleRegen: 6,
};

export const UPGRADES = [
  {
    id: 'rate', name: '手速抽筋', color: '#FFD43B', accent: '#FF9F43', icon: 'rate', max: 5,
    desc: '奶泡连射速度 +18%',
    apply(p) { p.fireInterval = Math.max(0.14, p.fireInterval * 0.82); },
  },
  {
    id: 'power', name: '超大奶嗝', color: '#FF9B4A', accent: '#FFD43B', icon: 'power', max: 5,
    desc: '奶泡伤害 +25%，奶泡更大',
    apply(p) { p.damage *= 1.25; p.bulletR = Math.min(18, p.bulletR + 1.2); },
  },
  {
    id: 'multi', name: '奶泡开会', color: '#7EDBFF', accent: '#4FB6FF', icon: 'multi', max: 3,
    desc: '每次多发射 1 颗奶泡',
    apply(p) { p.shots += 1; },
  },
  {
    id: 'pierce', name: '弹性十足', color: '#B08CFF', accent: '#8663F5', icon: 'pierce', max: 3,
    desc: '奶泡可多穿透 1 个敌人',
    apply(p) { p.pierce += 1; },
  },
  {
    id: 'infect', name: '笑声感染', color: '#FFE27A', accent: '#FF8A5C', icon: 'infect', max: 3,
    desc: (lv) => '击杀时 ' + [18, 28, 38][Math.min(3, lv) - 1] + '% 概率笑爆周围敌人',
    apply(p) { p.infectLevel += 1; },
  },
  {
    id: 'thick', name: '厚脸皮', color: '#FFA0B4', accent: '#FF5C7A', icon: 'thick', max: 4,
    desc: (lv) => '生命上限 +25 并回血；受到的伤害 -' + (lv * 8) + '%',
    apply(p) {
      p.maxHp += 25; p.hp = Math.min(p.maxHp, p.hp + 25);
      p.dmgReduce = Math.min(0.42, p.dmgReduce + 0.08);
    },
  },
  {
    id: 'belly', name: '肚皮弹弹', color: '#7FE3C4', accent: '#2FB894', icon: 'belly', max: 3,
    desc: (lv) => '移速 +10%；冲刺结束弹开周围（' + (20 + lv * 14) + ' 伤害）',
    apply(p) { p.speed *= 1.10; p.bellyLevel += 1; },
  },
  {
    id: 'joy', name: '越打越乐', color: '#FFB347', accent: '#FF7A3D', icon: 'joy', max: 3,
    desc: (lv) => '连杀每层 +3% 攻速，最多 ' + (4 + lv) + ' 层，连杀保持更久',
    apply(p) { p.joyLevel += 1; },
  },
  {
    id: 'lazy', name: '躺平回血', color: '#B8F2A8', accent: '#58C97A', icon: 'lazy', max: 3,
    desc: (lv) => '3 秒没挨打后，每秒回复 ' + (0.7 + lv * 0.7).toFixed(1) + ' 生命',
    apply(p) { p.lazyLevel += 1; p.regenFxT = 0; },
  },
  {
    id: 'guard', name: '奶泡护体', color: '#BFF3FF', accent: '#58B7FF', icon: 'guard', max: 3,
    desc: (lv) => '环绕 ' + lv + ' 颗护体奶泡，每颗挡 1 次伤害，6 秒再生',
    apply(p) {
      p.bubbleMax += 1;
      p.bubbleCount = p.bubbleMax;
      if (p.bubbleCount >= p.bubbleMax) p.bubbleRegenT = 0;
    },
  },
  {
    id: 'resonance', name: '笑声共振', color: '#FFD43B', accent: '#FF8A5C', icon: 'resonance', max: 4,
    desc: (lv) => '打滚/大笑震波伤害 +20%、范围 +10%' + (lv >= 2 ? '，打滚多 ' + Math.floor(lv / 2) + ' 圈波纹' : '；2级起多波纹'),
    apply(p) { p.resonanceLevel += 1; },
  },
  {
    id: 'slankMaster', name: '摆烂大师', color: '#C7A6FF', accent: '#7C4FE0', icon: 'zen', max: 3,
    desc: (lv) => '摆烂持续 +0.5 秒、冷却 -12%，弹起冲击更强',
    apply(p) { p.slankMasterLevel += 1; },
  },
  {
    id: 'rageCore', name: '暴走开关', color: '#FF8A7A', accent: '#FF4F5E', icon: 'rage', max: 3,
    desc: (lv) => '暴走持续 +0.7 秒、冷却 -8%，加速效果更强',
    apply(p) { p.rageCoreLevel += 1; },
  },
  {
    id: 'magnet', name: '幸运奶糖', color: '#FFB347', accent: '#FF8A2A', icon: 'magnet', max: 3,
    desc: '拾取范围 +35%，经验获取 +15%',
    apply(p) { p.magnet *= 1.35; p.xpMult *= 1.15; },
  },
];

const FALLBACKS = [
  {
    id: 'milk', name: '热牛奶', color: '#FFF1D0', accent: '#FFD43B', icon: 'tank', max: 999, repeatable: true,
    desc: '回复 30 点生命，得分 +300',
    apply(p, s) { p.hp = Math.min(p.maxHp, p.hp + 30); s.score += 300; },
  },
  {
    id: 'snack', name: '奶奶糖', color: '#FFE3B8', accent: '#FFB347', icon: 'magnet', max: 999, repeatable: true,
    desc: '回复 15 点生命，得分 +150',
    apply(p, s) { p.hp = Math.min(p.maxHp, p.hp + 15); s.score += 150; },
  },
];

const ENEMY_DEFS = {
  sour: { r: 27, hp: 26, speed: 88, dmg: 9, xp: 1, score: 12 },
  shroom: { r: 22, hp: 15, speed: 148, dmg: 7, xp: 1, score: 14 },
  pig: { r: 41, hp: 105, speed: 58, dmg: 14, xp: 4, score: 45 },
  bee: { r: 24, hp: 34, speed: 86, dmg: 7, xp: 2, score: 28 },
  puffer: { r: 44, hp: 300, speed: 60, dmg: 14, xp: 14, score: 260, elite: true },
  king: { r: 92, hp: 2300, speed: 64, dmg: 22, xp: 0, score: 4000, boss: true },
};

export function xpNeedFor(level) {
  return Math.round(4 + level * 3 + level * level * 0.35);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

// ---------------- 技能派生数值（升级后立刻生效） ----------------

function resonanceDmgMult(p) { return 1 + 0.2 * p.resonanceLevel; }
function resonanceRadiusMult(p) { return 1 + 0.1 * p.resonanceLevel; }
function rollWaves(p) { return 2 + Math.floor(p.resonanceLevel / 2); }
function slankCdMax(p) { return BASE.slankCd * (1 - 0.12 * p.slankMasterLevel); }
function slankDurOf(p) { return BASE.slankDur + 0.5 * p.slankMasterLevel; }
function rageCdMax(p) { return BASE.rageCd * (1 - 0.08 * p.rageCoreLevel); }
function rageDurOf(p) { return BASE.rageDur + 0.7 * p.rageCoreLevel; }
function comboWindow(p) { return 2.3 + 0.35 * p.joyLevel; }
function ultRadiusOf(p) { return BASE.ultRadius * resonanceRadiusMult(p); }
function ultDamageOf(p) { return BASE.ultDamage * resonanceDmgMult(p); }
function rollRadiusOf(p) { return BASE.rollRadius * resonanceRadiusMult(p); }
function rollDamageOf(p) { return BASE.rollDamage * resonanceDmgMult(p); }

export function getSkillCds(p) {
  return {
    dash: { cd: p.dashCd, max: BASE.dashCd, active: p.dashT > 0 },
    roll: { cd: p.rollCd, max: BASE.rollCd, active: p.rollT > 0 },
    slank: { cd: p.slankCd, max: slankCdMax(p), active: p.slankT > 0 },
    rage: { cd: p.rageCd, max: rageCdMax(p), active: p.rageT > 0 },
    ult: { cd: p.ultCd, max: BASE.ultCd, active: p.ultChargeT > 0 || p.ultRecoverT > 0 },
  };
}

function makePlayer() {
  return {
    x: WORLD.w / 2, y: WORLD.h / 2, r: 30,
    hp: 100, maxHp: 100, speed: 245,
    fireTimer: 0.3, fireInterval: 0.42, manualCd: 0, damage: 12, bulletSpeed: 650, bulletR: 11,
    shots: 1, pierce: 0, explode: 0, crit: 0.08,
    magnet: 280, xpMult: 1,
    dmgReduce: 0, bellyLevel: 0, joyLevel: 0, lazyLevel: 0, guardLevel: 0,
    resonanceLevel: 0, slankMasterLevel: 0, rageCoreLevel: 0, infectLevel: 0,
    // 冷却 / 持续时间
    dashCd: 0, dashT: 0, dashSpeed: BASE.dashSpeed, dashDirX: 0, dashDirY: 1, dashHitIds: [],
    rollCd: 0, rollT: 0, rollWaveTimer: 0, rollWavesLeft: 0,
    slankCd: 0, slankT: 0,
    rageCd: 0, rageT: 0, tiredT: 0,
    ultCd: 0, ultChargeT: 0, ultChargeDur: BASE.ultCharge, ultRecoverT: 0,
    // 被动：奶泡护体
    bubbleCount: 0, bubbleMax: 0, bubbleRegenT: 0, orbits: [],
    // 连杀 / 手感
    combo: 0, comboTimer: 0, comboMax: 0, comboTier: 0, joyBonus: 0,
    invuln: 1.0, hitFlash: 0, hurtT: 0, hurtStarsT: 0, laughT: 0, muzzle: 0,
    attackPulse: 0, excite: 0, aimX: 0, aimY: 1, moveX: 0, moveY: 0, moving: false,
    lowHp: false, hitTakenT: 99, regenFxT: 0, dead: false,
  };
}

export function createRun(opts = {}) {
  const seed = Number.isFinite(opts.seed)
    ? opts.seed
    : ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
  const state = {
    rng: mulberry32(seed),
    seed,
    mapIndex: Math.max(0, Math.min(2, Number.isFinite(opts.mapIndex) ? Math.floor(opts.mapIndex) : 0)),
    time: 0, wave: 1, phase: 'running',
    score: 0, kills: 0, bossDefeated: false, bossSpawned: false, boss: null, eliteSpawned: false,
    level: 1, xp: 0, xpNeed: xpNeedFor(1), pendingLevelUps: 0, upgrades: {},
    player: makePlayer(),
    enemies: [], bullets: [], enemyBullets: [], pickups: [], events: [],
    nextId: 1, spawnTimer: 0.8, addTimer: 1.5, bossTime: 0,
    shake: 0, hurtFlash: 0,
  };
  const bonusLevels = Math.max(0, Math.floor(opts.bonusLevels || 0));
  if (bonusLevels > 0) {
    state.level += bonusLevels;
    state.pendingLevelUps += bonusLevels;
    state.xpNeed = xpNeedFor(state.level);
  }
  // 开局就在视野内放几只小怪，进场立刻有奶泡和目标
  const starters = [
    [-265, -160, 'sour'], [268, -158, 'sour'], [-248, 196, 'shroom'], [258, 206, 'shroom'],
  ];
  for (const s of starters) spawnEnemy(state, s[2], state.player.x + s[0], state.player.y + s[1]);
  return state;
}

export function drainEvents(state) {
  if (state.events.length === 0) return [];
  const out = state.events;
  state.events = [];
  return out;
}

// ---------------- 升级 ----------------

export function rollUpgradeChoices(state, count = 3) {
  const pool = [];
  for (const def of UPGRADES) {
    const lv = state.upgrades[def.id] || 0;
    if (lv < def.max) pool.push(def);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const chosen = pool.slice(0, count);
  let fi = 0;
  while (chosen.length < count && fi < FALLBACKS.length) chosen.push(FALLBACKS[fi++]);
  while (chosen.length < count) chosen.push(FALLBACKS[FALLBACKS.length - 1]);
  return chosen.map(function (def) {
    const lv = state.upgrades[def.id] || 0;
    const nextLevel = lv + 1;
    const desc = typeof def.desc === 'function' ? def.desc(nextLevel) : def.desc;
    return {
      id: def.id, name: def.name, desc: desc, color: def.color, accent: def.accent, icon: def.icon,
      level: lv, nextLevel: nextLevel, max: def.max, repeatable: !!def.repeatable,
    };
  });
}

export function applyUpgrade(state, id) {
  const def = UPGRADES.find(function (d) { return d.id === id; }) || FALLBACKS.find(function (d) { return d.id === id; });
  if (!def) return false;
  const lv = state.upgrades[def.id] || 0;
  if (!def.repeatable && lv >= def.max) return false;
  const wasFull = state.player.hp >= state.player.maxHp;
  def.apply(state.player, state);
  if (def.id !== 'thick') {
    // 每次强化顺带回一点血；厚脸皮已经在自身效果里回了 25，不重复叠加
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 6);
  } else if (wasFull || state.player.hp > state.player.maxHp) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp);
  }
  state.upgrades[def.id] = lv + 1;
  state.pendingLevelUps = Math.max(0, state.pendingLevelUps - 1);
  state.events.push({ type: 'upgrade', id: def.id, name: def.name, level: lv + 1 });
  return true;
}

// ---------------- 敌人生成 ----------------

function scaleHp(state) {
  return 1 + Math.min(1.05, state.time / 110) * 0.62;
}

function scaleDmg(state) {
  return 1 + Math.min(0.25, state.time / 300);
}

function pickSpawnPoint(state) {
  const p = state.player;
  const rx = 520;
  const ry = 900;
  let best = null;
  let bestScore = -1;
  for (let attempt = 0; attempt < 8; attempt++) {
    const ang = state.rng() * Math.PI * 2;
    const k = 1 + state.rng() * 0.16;
    const x = clamp(p.x + Math.cos(ang) * rx * k, 70, WORLD.w - 70);
    const y = clamp(p.y + Math.sin(ang) * ry * k, 70, WORLD.h - 70);
    const off = Math.max(Math.abs(x - p.x) / 430, Math.abs(y - p.y) / 830);
    if (off >= 1) return { x, y };
    if (off > bestScore) { bestScore = off; best = { x, y }; }
  }
  return best || { x: clamp(p.x + 460, 70, WORLD.w - 70), y: clamp(p.y, 70, WORLD.h - 70) };
}

function spawnEnemy(state, type, x, y) {
  const def = ENEMY_DEFS[type];
  if (!def) return null;
  if (state.enemies.length >= MAX_ENEMIES + 4) return null;
  const hpMul = type === 'king' ? 1 : scaleHp(state);
  const dmgMul = type === 'king' ? 1 : scaleDmg(state);
  const e = {
    id: state.nextId++, type, x, y, r: def.r,
    hp: Math.round(def.hp * hpMul), maxHp: Math.round(def.hp * hpMul),
    speed: def.speed, dmg: def.dmg * dmgMul, xp: def.xp, score: def.score,
    boss: !!def.boss, elite: !!def.elite,
    phase: state.rng() * Math.PI * 2, anim: state.rng() * 3,
    hitFlash: 0, squashT: 0, orbitHitCd: 0, kx: 0, ky: 0, castT: 0,
    shootTimer: 1.3 + state.rng() * 1.4, ringTimer: 2.6, action: null, dead: false,
    enraged: false, enrageTimer: 0, faceX: 0, faceY: 1, spawnPop: 0.25,
  };
  state.enemies.push(e);
  return e;
}

function spawnBoss(state) {
  const p = state.player;
  let x = clamp(p.x + (state.rng() - 0.5) * 300, 180, WORLD.w - 180);
  let y = clamp(p.y - 820, 180, WORLD.h - 180);
  if (Math.abs(y - p.y) < 520) y = clamp(p.y + 820, 180, WORLD.h - 180);
  const boss = spawnEnemy(state, 'king', x, y);
  if (!boss) return;
  boss.shootTimer = 2.2;
  boss.ringTimer = 4.6;
  boss.slamTimer = 6.2;
  boss.summonTimer = 8.2;
  boss.action = null;
  boss.ringOffset = 0;
  state.boss = boss;
  state.bossSpawned = true;
  state.bossTime = 0;
  state.shake = 16;
  state.events.push({ type: 'bossSpawn', x: boss.x, y: boss.y });
}

function spawnAdd(state, type, x, y) {
  return spawnEnemy(state, type, clamp(x, 70, WORLD.w - 70), clamp(y, 70, WORLD.h - 70));
}

function randomWaveEnemy(state) {
  const r = state.rng();
  const w = state.wave;
  if (w <= 1) return 'sour';
  if (w === 2) return r < 0.6 ? 'sour' : 'shroom';
  if (w === 3) return r < 0.42 ? 'sour' : r < 0.72 ? 'shroom' : r < 0.88 ? 'pig' : 'bee';
  return r < 0.35 ? 'sour' : r < 0.63 ? 'shroom' : r < 0.79 ? 'pig' : 'bee';
}

function updateSpawning(state, dt) {
  const t = state.time;
  const nextWave = t < 20 ? 1 : t < 40 ? 2 : t < 60 ? 3 : t < BOSS_TIME ? 4 : 5;
  if (nextWave !== state.wave) {
    state.wave = nextWave;
    state.events.push({ type: 'wave', wave: nextWave });
  }
  if (!state.eliteSpawned && t >= 56) {
    state.eliteSpawned = true;
    const pt = pickSpawnPoint(state);
    const puffer = spawnEnemy(state, 'puffer', pt.x, pt.y);
    if (puffer) {
      puffer.ringTimer = 2.2;
      state.events.push({ type: 'elite', x: pt.x, y: pt.y });
    }
  }
  if (!state.bossSpawned && t >= BOSS_TIME) spawnBoss(state);

  if (state.bossSpawned) {
    if (state.boss) {
      state.addTimer -= dt;
      const cap = state.boss.enraged ? 26 : 20;
      if (state.addTimer <= 0 && state.enemies.length < cap) {
        state.addTimer = state.boss.enraged ? 2.1 : 2.9;
        const count = state.boss.enraged ? 2 : 1;
        const kinds = ['shroom', 'sour', 'bee'];
        for (let i = 0; i < count; i++) {
          const pt = pickSpawnPoint(state);
          spawnAdd(state, kinds[Math.floor(state.rng() * kinds.length)], pt.x, pt.y);
        }
      }
    }
    return;
  }

  const interval = state.wave === 1 ? 1.08 : state.wave === 2 ? 0.9 : state.wave === 3 ? 0.72 : 0.56;
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.enemies.length < MAX_ENEMIES) {
    state.spawnTimer = interval * (0.84 + state.rng() * 0.32);
    const pt = pickSpawnPoint(state);
    spawnAdd(state, randomWaveEnemy(state), pt.x, pt.y);
  }
}

// ---------------- 伤害、连杀、掉落 ----------------

function dropPickup(state, x, y, type, value) {
  if (type === 'xp' && state.pickups.length >= MAX_PICKUPS) {
    let best = null;
    let bestD = Infinity;
    for (const pk of state.pickups) {
      if (pk.type !== 'xp') continue;
      const d = dist2(pk.x, pk.y, x, y);
      if (d < bestD) { bestD = d; best = pk; }
    }
    if (best) best.value = Math.min(12, best.value + value);
    return;
  }
  state.pickups.push({
    id: state.nextId++, type: type, x: x, y: y, value: value, vx: 0, vy: 0,
    bob: state.rng() * Math.PI * 2, pull: false, dead: false, age: 0,
  });
}

function dropLoot(state, e) {
  if (e.boss) {
    for (let i = 0; i < 8; i++) dropPickup(state, e.x + (state.rng() - 0.5) * 160, e.y + (state.rng() - 0.5) * 160, 'xp', 3);
    dropPickup(state, e.x, e.y + 40, 'heart', 25);
    return;
  }
  if (e.elite) {
    for (let i = 0; i < 5; i++) dropPickup(state, e.x + (state.rng() - 0.5) * 90, e.y + (state.rng() - 0.5) * 90, 'xp', 3);
    dropPickup(state, e.x + 34, e.y, 'heart', 22);
    return;
  }
  let xp = e.xp;
  const chunks = Math.max(1, Math.ceil(xp / 3));
  for (let i = 0; i < chunks; i++) {
    const v = Math.min(3, xp);
    xp -= v;
    if (v <= 0) break;
    dropPickup(state, e.x + (state.rng() - 0.5) * 46, e.y + (state.rng() - 0.5) * 46, 'xp', v);
  }
  const heartChance = e.type === 'pig' ? 0.2 : 0.055;
  if (state.rng() < heartChance) dropPickup(state, e.x + 26, e.y, 'heart', 16);
}

function triggerInfect(state, x, y, chain) {
  const p = state.player;
  const lv = p.infectLevel;
  const radius = 118 + lv * 16;
  const dmg = (24 + lv * 14) * (1 + 0.1 * p.resonanceLevel);
  state.events.push({ type: 'infect', x: x, y: y, radius: radius, chain: chain });
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - x;
    const dy = e.y - y;
    const rr = radius + e.r * 0.7;
    const d2 = dx * dx + dy * dy;
    if (d2 > rr * rr) continue;
    const d = Math.sqrt(d2) || 1;
    damageEnemy(state, e, dmg, { source: 'infect', kx: dx / d, ky: dy / d, knock: 250, chain: chain + 1 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, x, y) <= radius * radius) b.dead = true;
  }
  state.shake = Math.min(16, Math.max(state.shake, 5 + lv));
}

function killEnemy(state, e, meta = {}) {
  if (e.dead) return;
  e.dead = true;
  state.kills += 1;
  state.score += e.score;
  dropLoot(state, e);

  const p = state.player;
  if (!e.boss) {
    p.combo += 1;
    p.comboTimer = comboWindow(p);
    p.comboMax = Math.max(p.comboMax, p.combo);
    p.excite = Math.min(1, p.excite + 0.16);
    p.laughT = Math.max(p.laughT, 0.34);
    const tier = p.combo >= 12 ? 3 : p.combo >= 7 ? 2 : p.combo >= 3 ? 1 : 0;
    if (tier > p.comboTier) {
      p.comboTier = tier;
      p.laughT = Math.max(p.laughT, 0.55 + tier * 0.18);
      state.shake = Math.min(16, Math.max(state.shake, 3 + tier * 2));
      state.events.push({ type: 'comboLaugh', tier: tier, combo: p.combo, x: e.x, y: e.y });
    }
  }

  state.events.push({
    type: 'kill', x: e.x, y: e.y, enemyType: e.type, boss: !!e.boss, elite: !!e.elite,
    score: e.score, radius: e.r, combo: p.combo, tier: p.comboTier,
    color: e.boss ? '#FFC83D' : e.elite ? '#45C8D8' : e.type === 'pig' ? '#FF7EA8' : '#9B7BFF',
  });

  if (e.boss) {
    state.boss = null;
    state.bossDefeated = true;
    state.score += 2500 + Math.max(0, Math.round(150 - state.time)) * 10 + Math.max(0, Math.round(p.hp)) * 8 + p.comboMax * 15;
    state.phase = 'victory';
    p.laughT = 2;
    state.events.push({ type: 'victory', score: state.score });
  } else if (p.infectLevel > 0 && (meta.chain || 0) < 2) {
    const chance = 0.18 + 0.10 * (p.infectLevel - 1);
    if (state.rng() < chance) triggerInfect(state, e.x, e.y, meta.chain || 0);
  }
}

function damageEnemy(state, e, rawDmg, opts = {}) {
  if (e.dead) return;
  const dmg = Math.max(1, Math.round(rawDmg));
  e.hp -= dmg;
  e.hitFlash = 0.12;
  e.squashT = Math.max(e.squashT || 0, e.boss ? 0.09 : 0.17);
  state.events.push({
    type: 'damage', x: e.x + (state.rng() - 0.5) * e.r * 0.6, y: e.y - e.r * 0.75,
    value: dmg, crit: !!opts.crit, boss: !!e.boss, source: opts.source || 'bullet',
    dx: opts.kx || 0, dy: opts.ky || 0,
  });
  if (opts.kx || opts.ky) {
    const resist = e.boss ? 0.035 : e.elite ? 0.18 : e.type === 'pig' ? 0.45 : 1;
    const k = (opts.knock || 140) * resist;
    e.kx += opts.kx * k;
    e.ky += opts.ky * k;
  }
  if (e.hp <= 0) killEnemy(state, e, { chain: opts.chain || 0 });
}

function explodeAt(state, x, y, radius, dmg, excludeId) {
  state.events.push({ type: 'explode', x: x, y: y, radius: radius });
  for (const e of state.enemies) {
    if (e.dead || e.id === excludeId) continue;
    const dx = e.x - x;
    const dy = e.y - y;
    const rr = radius + e.r * 0.75;
    const d2 = dx * dx + dy * dy;
    if (d2 > rr * rr) continue;
    const d = Math.sqrt(d2) || 1;
    damageEnemy(state, e, dmg, { source: 'explode', kx: dx / d, ky: dy / d, knock: 180 });
  }
}

function damagePlayer(state, dmg, srcX, srcY) {
  const p = state.player;
  if (p.invuln > 0 || p.dashT > 0 || state.phase !== 'running') return;
  // 奶泡护体：优先破泡，完全挡下这一次伤害
  if (p.bubbleCount > 0) {
    p.bubbleCount -= 1;
    p.invuln = Math.max(p.invuln, 0.8);
    p.hurtT = 0.15;
    p.hitFlash = 0;
    if (p.bubbleRegenT <= 0) p.bubbleRegenT = BASE.bubbleRegen;
    state.shake = Math.min(14, Math.max(state.shake, 8));
    state.events.push({ type: 'bubbleBlock', x: p.x, y: p.y, count: p.bubbleCount });
    return;
  }
  let finalDmg = dmg * (1 - p.dmgReduce);
  if (p.slankT > 0) finalDmg *= 0.2;
  if (p.ultChargeT > 0) finalDmg *= 0.2;
  finalDmg = Math.max(1, Math.round(finalDmg));
  p.hp -= finalDmg;
  p.invuln = 0.85;
  p.hitFlash = 0.28;
  p.hurtT = 0.5;
  p.hurtStarsT = 0.85;
  p.hitTakenT = 0;
  p.regenFxT = 0;
  p.combo = 0;
  p.comboTier = 0;
  p.comboTimer = 0;
  state.shake = Math.min(18, Math.max(state.shake, 10));
  state.hurtFlash = 0.3;
  state.events.push({ type: 'hurt', value: finalDmg, x: p.x, y: p.y - 30, reduced: finalDmg < Math.round(dmg), slank: p.slankT > 0 });
  if (Number.isFinite(srcX) && Number.isFinite(srcY)) {
    const dx = p.x - srcX;
    const dy = p.y - srcY;
    const d = Math.hypot(dx, dy) || 1;
    const kb = p.slankT > 0 ? 8 : 28;
    p.x = clamp(p.x + (dx / d) * kb, WORLD.margin, WORLD.w - WORLD.margin);
    p.y = clamp(p.y + (dy / d) * kb, WORLD.margin, WORLD.h - WORLD.margin);
  }
  if (p.hp <= 0) {
    p.hp = 0;
    p.dead = true;
    state.phase = 'defeat';
    state.events.push({ type: 'defeat', x: p.x, y: p.y });
  }
}

// ---------------- 技能效果 ----------------

function triggerRollWave(state) {
  const p = state.player;
  const radius = rollRadiusOf(p);
  const dmg = rollDamageOf(p);
  const idx = rollWaves(p) - p.rollWavesLeft;
  state.events.push({ type: 'rollWave', x: p.x, y: p.y, radius: radius, index: idx });
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.75) continue;
    damageEnemy(state, e, dmg, { source: 'roll', kx: dx / d, ky: dy / d, knock: 380 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= (radius + 26) * (radius + 26)) b.dead = true;
  }
  state.shake = Math.min(16, Math.max(state.shake, 9));
}

function finishDash(state) {
  const p = state.player;
  p.dashT = 0;
  const hasWave = p.bellyLevel > 0;
  const radius = hasWave ? 120 + 22 * p.bellyLevel : 0;
  state.events.push({ type: 'dashEnd', x: p.x, y: p.y, radius: radius, wave: hasWave });
  if (hasWave) {
    const dmg = 20 + 14 * p.bellyLevel;
    for (const e of state.enemies) {
      if (e.dead) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > radius + e.r * 0.75) continue;
      damageEnemy(state, e, dmg, { source: 'belly', kx: dx / d, ky: dy / d, knock: 340 });
    }
    for (const b of state.enemyBullets) {
      if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= radius * radius) b.dead = true;
    }
    state.shake = Math.min(14, Math.max(state.shake, 6));
  }
}

function finishSlank(state) {
  const p = state.player;
  p.slankT = 0;
  const lv = p.slankMasterLevel;
  const radius = BASE.slankBounceRadius + 20 * lv;
  const dmg = BASE.slankBounceDamage * (1 + 0.3 * lv);
  state.events.push({ type: 'slankEnd', x: p.x, y: p.y, radius: radius });
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.75) continue;
    damageEnemy(state, e, dmg, { source: 'slank', kx: dx / d, ky: dy / d, knock: 360 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= radius * radius) b.dead = true;
  }
  p.invuln = Math.max(p.invuln, 0.28);
  p.laughT = Math.max(p.laughT, 0.3);
  state.shake = Math.min(16, Math.max(state.shake, 7));
}

function executeUlt(state) {
  const p = state.player;
  const radius = ultRadiusOf(p);
  const dmg = ultDamageOf(p);
  state.events.push({ type: 'ultBlast', x: p.x, y: p.y, radius: radius, damage: Math.round(dmg) });
  state.shake = 24;
  const snapshot = state.enemies.slice();
  for (const e of snapshot) {
    if (e.dead) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.55) continue;
    if (e.boss) {
      // Boss 受到高额伤害，但不会被大招直接秒杀（至少保留 10% 最大生命）
      const reserve = Math.max(1, Math.floor(e.maxHp * 0.10));
      let real = dmg;
      if (e.hp - real < reserve) real = Math.max(1, e.hp - reserve);
      damageEnemy(state, e, real, { source: 'ult', crit: true, kx: dx / d, ky: dy / d, knock: 160 });
    } else if (e.elite) {
      damageEnemy(state, e, dmg * 1.5, { source: 'ult', kx: dx / d, ky: dy / d, knock: 540 });
    } else {
      // 普通小怪直接被笑浪掀翻
      killEnemy(state, e, { chain: 0 });
    }
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= (radius + 70) * (radius + 70)) b.dead = true;
  }
  p.ultRecoverT = BASE.ultRecover;
  p.laughT = 1.25;
  p.excite = 1;
  p.invuln = Math.max(p.invuln, 0.45);
}

export function activateSkill(state, id) {
  const p = state.player;
  if (state.phase !== 'running' || state.pendingLevelUps > 0) return false;
  if (id !== 'ult' && p.ultChargeT > 0) return false;
  if (id === 'dash') {
    if (p.dashCd > 0 || p.dashT > 0) return false;
    let dx = p.moveX;
    let dy = p.moveY;
    if (Math.hypot(dx, dy) < 0.2) { dx = p.aimX; dy = p.aimY; }
    const len = Math.hypot(dx, dy) || 1;
    p.dashDirX = dx / len;
    p.dashDirY = dy / len;
    p.dashT = BASE.dashTime;
    p.dashSpeed = BASE.dashSpeed;
    p.dashHitIds = [];
    p.dashCd = BASE.dashCd;
    p.invuln = Math.max(p.invuln, 0.34);
    state.shake = Math.min(14, Math.max(state.shake, 4));
    state.events.push({ type: 'dash', x: p.x, y: p.y, dx: p.dashDirX, dy: p.dashDirY });
    return true;
  }
  if (id === 'roll') {
    if (p.rollCd > 0 || p.rollT > 0 || p.slankT > 0 || p.dashT > 0) return false;
    const waves = rollWaves(p);
    p.rollCd = BASE.rollCd;
    p.rollT = 0.34 + waves * 0.27;
    p.rollWavesLeft = waves;
    p.rollWaveTimer = 0.16;
    p.laughT = Math.max(p.laughT, 0.95);
    p.excite = Math.min(1, p.excite + 0.2);
    state.shake = Math.min(14, Math.max(state.shake, 5));
    state.events.push({ type: 'rollStart', x: p.x, y: p.y, waves: waves });
    return true;
  }
  if (id === 'slank') {
    if (p.slankCd > 0 || p.slankT > 0) return false;
    if (p.rollT > 0) { p.rollT = 0; p.rollWavesLeft = 0; }
    p.slankCd = slankCdMax(p);
    p.slankT = slankDurOf(p);
    p.laughT = 0;
    p.invuln = Math.max(p.invuln, 0.2);
    state.events.push({ type: 'slankStart', x: p.x, y: p.y, dur: p.slankT });
    return true;
  }
  if (id === 'rage') {
    if (p.rageCd > 0 || p.rageT > 0) return false;
    p.rageCd = rageCdMax(p);
    p.rageT = rageDurOf(p);
    p.tiredT = 0;
    p.laughT = 0;
    p.excite = 1;
    state.shake = Math.min(14, Math.max(state.shake, 8));
    state.events.push({ type: 'rageStart', x: p.x, y: p.y, dur: p.rageT });
    return true;
  }
  if (id === 'ult') {
    if (p.ultCd > 0 || p.ultChargeT > 0) return false;
    p.slankT = 0;
    p.rollT = 0;
    p.rollWavesLeft = 0;
    p.dashT = 0;
    p.ultCd = BASE.ultCd;
    p.ultChargeDur = BASE.ultCharge;
    p.ultChargeT = BASE.ultCharge;
    p.ultRecoverT = 0;
    p.invuln = Math.max(p.invuln, 1.3);
    p.laughT = 1.0;
    p.excite = 1;
    state.shake = Math.min(16, Math.max(state.shake, 6));
    state.events.push({ type: 'ultCharge', x: p.x, y: p.y, dur: BASE.ultCharge, radius: ultRadiusOf(p) });
    return true;
  }
  return false;
}

// ---------------- 玩家更新 ----------------

function updatePlayer(state, dt, input) {
  const p = state.player;
  let mx = Number(input.mx) || 0;
  let my = Number(input.my) || 0;
  const len = Math.hypot(mx, my);
  if (len > 1) { mx /= len; my /= len; }
  p.moveX = mx;
  p.moveY = my;
  p.moving = len > 0.12;

  // 计时器
  p.invuln = Math.max(0, p.invuln - dt);
  p.hitFlash = Math.max(0, p.hitFlash - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.hurtStarsT = Math.max(0, p.hurtStarsT - dt);
  p.laughT = Math.max(0, p.laughT - dt);
  p.muzzle = Math.max(0, p.muzzle - dt);
  p.attackPulse = Math.max(0, p.attackPulse - dt);
  p.tiredT = Math.max(0, p.tiredT - dt);
  p.rollCd = Math.max(0, p.rollCd - dt);
  p.slankCd = Math.max(0, p.slankCd - dt);
  p.rageCd = Math.max(0, p.rageCd - dt);
  p.ultCd = Math.max(0, p.ultCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.excite = Math.max(0, p.excite - dt * (p.moving ? 0.38 : 0.6));
  p.hitTakenT += dt;

  // 连杀计时与“越打越乐”
  if (p.comboTimer > 0) {
    p.comboTimer -= dt;
    if (p.comboTimer <= 0) {
      if (p.combo > 0) state.events.push({ type: 'comboEnd', combo: p.combo });
      p.combo = 0;
      p.comboTier = 0;
    }
  }
  const targetJoy = p.joyLevel > 0 ? Math.min(p.combo, 4 + p.joyLevel) * 0.03 : 0;
  p.joyBonus += (targetJoy - p.joyBonus) * (1 - Math.exp(-5 * dt));

  // 躺平回血
  if (p.lazyLevel > 0 && p.hitTakenT >= 3 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + (0.7 + 0.7 * p.lazyLevel) * dt);
    p.regenFxT -= dt;
    if (p.regenFxT <= 0) {
      p.regenFxT = 1.25;
      state.events.push({ type: 'regen', x: p.x, y: p.y });
    }
  } else {
    p.regenFxT = 0;
  }

  // 奶泡护体：破碎后按 6 秒逐颗再生
  if (p.bubbleMax > 0 && p.bubbleCount < p.bubbleMax) {
    if (p.bubbleRegenT <= 0) p.bubbleRegenT = BASE.bubbleRegen;
    p.bubbleRegenT -= dt;
    if (p.bubbleRegenT <= 0) {
      p.bubbleCount += 1;
      p.bubbleRegenT = p.bubbleCount < p.bubbleMax ? BASE.bubbleRegen : 0;
      state.events.push({ type: 'bubbleRegen', count: p.bubbleCount });
    }
  }

  // 低血量状态提示事件
  const low = p.hp / p.maxHp < 0.3;
  if (low && !p.lowHp) state.events.push({ type: 'lowHp', x: p.x, y: p.y });
  p.lowHp = low;

  // 移动速度系数
  let speedMul = 1;
  if (p.slankT > 0) speedMul *= 0.45;
  if (p.rageT > 0) speedMul *= 1 + 0.32 + 0.04 * p.rageCoreLevel;
  if (p.rollT > 0) speedMul *= 0.82;
  if (p.ultChargeT > 0) speedMul *= 0.16;
  if (p.ultRecoverT > 0) speedMul *= 0.7;

  // 冲刺：拉长弹射，撞到敌人软弹击退
  if (p.dashT > 0) {
    p.dashT -= dt;
    const step = p.dashSpeed * dt;
    p.x = clamp(p.x + p.dashDirX * step, WORLD.margin, WORLD.w - WORLD.margin);
    p.y = clamp(p.y + p.dashDirY * step, WORLD.margin, WORLD.h - WORLD.margin);
    for (const e of state.enemies) {
      if (e.dead) continue;
      const rr = e.r * 0.84 + 36;
      if (dist2(e.x, e.y, p.x, p.y) > rr * rr) continue;
      if (p.dashHitIds.indexOf(e.id) !== -1) continue;
      p.dashHitIds.push(e.id);
      damageEnemy(state, e, 22, { source: 'dash', kx: p.dashDirX, ky: p.dashDirY, knock: 430 });
      state.events.push({ type: 'dashHit', x: e.x, y: e.y });
    }
    for (const b of state.enemyBullets) {
      if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= 46 * 46) b.dead = true;
    }
    if (p.dashT <= 0) finishDash(state);
  } else if (p.moving) {
    const sp = p.speed * speedMul;
    p.x = clamp(p.x + mx * sp * dt, WORLD.margin, WORLD.w - WORLD.margin);
    p.y = clamp(p.y + my * sp * dt, WORLD.margin, WORLD.h - WORLD.margin);
  }

  // 笑到打滚：连续释放多圈波纹
  if (p.rollT > 0) {
    p.rollT -= dt;
    p.rollWaveTimer -= dt;
    if (p.rollWaveTimer <= 0 && p.rollWavesLeft > 0) {
      p.rollWavesLeft -= 1;
      p.rollWaveTimer = 0.27;
      triggerRollWave(state);
    }
    if (p.rollT <= 0) p.rollWavesLeft = 0;
  } else if (p.rollWavesLeft > 0) {
    p.rollWavesLeft = 0;
  }

  // 奶蛙摆烂：结束弹起
  if (p.slankT > 0) {
    p.slankT -= dt;
    if (p.slankT <= 0) finishSlank(state);
  }

  // 蛙蛙暴走：结束进入疲惫
  if (p.rageT > 0) {
    p.rageT -= dt;
    if (p.rageT <= 0) {
      p.rageT = 0;
      p.tiredT = 1.1;
      state.events.push({ type: 'rageEnd', x: p.x, y: p.y });
    }
  }

  // 终极技能：蓄力 → 爆发 → 收力
  if (p.ultChargeT > 0) {
    p.ultChargeT -= dt;
    const prog = 1 - Math.max(0, p.ultChargeT) / p.ultChargeDur;
    state.shake = Math.max(state.shake, 2.5 + prog * 6);
    if (p.ultChargeT <= 0) {
      p.ultChargeT = 0;
      executeUlt(state);
    }
  }
  if (p.ultRecoverT > 0) {
    p.ultRecoverT -= dt;
    if (p.ultRecoverT <= 0) {
      p.ultRecoverT = 0;
      state.events.push({ type: 'ultEnd', x: p.x, y: p.y });
    }
  }
}

function findTarget(state) {
  const p = state.player;
  let best = null;
  let bestD = Infinity;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const d = dist2(p.x, p.y, e.x, e.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}

function fireVolley(state, target, manual) {
  const p = state.player;
  if (state.bullets.length >= MAX_PLAYER_BULLETS) return;
  const base = Math.atan2(target.y - p.y, target.x - p.x);
  p.aimX = Math.cos(base);
  p.aimY = Math.sin(base);
  const raging = p.rageT > 0;
  const n = p.shots;
  const spread = 0.15;
  const br = p.bulletR + (raging ? 3 : 0);
  const sp = p.bulletSpeed * (raging ? 1.15 : 1);
  const life = 1.65 * (raging ? 1.3 : 1);
  for (let i = 0; i < n; i++) {
    if (state.bullets.length >= MAX_PLAYER_BULLETS) break;
    const off = n === 1 ? 0 : (i - (n - 1) / 2) * spread;
    const ang = base + off + (state.rng() - 0.5) * 0.03;
    state.bullets.push({
      x: p.x + Math.cos(ang) * 40, y: p.y + Math.sin(ang) * 40,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      r: br, life: life, damage: p.damage, pierce: p.pierce, explode: p.explode,
      hitIds: [], dead: false, spin: state.rng() * 6, wobble: state.rng() * 6.28, manual: !!manual,
    });
  }
  p.laughT = Math.max(p.laughT, 0.24 + p.excite * 0.12);
  p.muzzle = 0.14;
  p.attackPulse = 0.16;
  p.excite = Math.min(1, p.excite + (manual ? 0.13 : 0.09));
  state.events.push({
    type: 'shoot', x: p.x + Math.cos(base) * 40, y: p.y + Math.sin(base) * 40,
    angle: base, manual: !!manual, excited: p.excite > 0.55,
  });
}

function updatePlayerFire(state, dt, input) {
  const p = state.player;
  p.manualCd = Math.max(0, p.manualCd - dt);
  const target = findTarget(state);
  if (target) {
    const dx = target.x - p.x;
    const dy = target.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const k = 1 - Math.exp(-14 * dt);
    p.aimX += (dx / d - p.aimX) * k;
    p.aimY += (dy / d - p.aimY) * k;
  }
  if (!target) return;
  let interval = p.fireInterval;
  if (p.rageT > 0) interval *= Math.max(0.5, 0.68 - 0.03 * p.rageCoreLevel);
  interval = Math.max(0.085, interval / (1 + p.joyBonus));

  if (input && input.fire) {
    // 按住攻击键：手动连射，频率比自动快约 45%，但不与自动射击叠加
    if (p.manualCd <= 0) {
      fireVolley(state, target, true);
      p.manualCd = Math.max(0.095, interval * 0.68);
      p.fireTimer = Math.max(p.fireTimer, interval * 0.5);
    }
    return;
  }
  p.fireTimer -= dt;
  if (p.fireTimer <= 0) {
    fireVolley(state, target, false);
    p.fireTimer = interval;
  }
}

function updateGuardBubbles(state, dt) {
  const p = state.player;
  const n = p.bubbleCount;
  p.orbits.length = n;
  if (n <= 0) return;
  const base = state.time * 2.1;
  const radius = 106;
  for (let i = 0; i < n; i++) {
    const ang = base + (i * Math.PI * 2) / n;
    p.orbits[i] = { x: p.x + Math.cos(ang) * radius, y: p.y + Math.sin(ang) * radius, r: 21, a: ang };
  }
}

function updateBullets(state, dt) {
  const p = state.player;
  const enemies = state.enemies;
  for (const b of state.bullets) {
    if (b.dead) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    b.spin += dt * 12;
    if (b.life <= 0 || b.x < -40 || b.y < -40 || b.x > WORLD.w + 40 || b.y > WORLD.h + 40) {
      b.dead = true;
      continue;
    }
    for (const e of enemies) {
      if (e.dead) continue;
      const rr = b.r + e.r * 0.86;
      if (dist2(b.x, b.y, e.x, e.y) > rr * rr) continue;
      if (b.hitIds.indexOf(e.id) !== -1) continue;
      b.hitIds.push(e.id);
      const crit = state.rng() < p.crit;
      const dmg = b.damage * (crit ? 1.75 : 1);
      const sp = Math.hypot(b.vx, b.vy) || 1;
      damageEnemy(state, e, dmg, { crit, source: 'bullet', kx: b.vx / sp, ky: b.vy / sp, knock: 170 });
      if (b.explode > 0) {
        explodeAt(state, b.x, b.y, 68 + b.explode * 20, b.damage * (0.34 + 0.12 * b.explode) * (crit ? 1.35 : 1), e.id);
      }
      b.pierce -= 1;
      if (b.pierce < 0) {
        b.dead = true;
        break;
      }
    }
  }
}

// ---------------- 敌人 AI ----------------

function enemyShoot(state, e, angle, speed, dmg, r, color) {
  if (state.enemyBullets.length >= MAX_ENEMY_BULLETS) return;
  state.enemyBullets.push({
    x: e.x + Math.cos(angle) * (e.r * 0.7), y: e.y + Math.sin(angle) * (e.r * 0.7),
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    r: r, dmg: dmg, life: 4.2, dead: false, color: color || 'purple', spin: state.rng() * 6,
  });
}

function fireRing(state, e, count, speed, dmg, r, offset, color) {
  for (let i = 0; i < count; i++) {
    const ang = offset + (i * Math.PI * 2) / count;
    enemyShoot(state, { x: e.x, y: e.y, r: e.r * 0.4 }, ang, speed, dmg, r, color);
  }
  state.events.push({ type: 'ringFire', x: e.x, y: e.y, count, color: color || 'purple' });
}

function startBossAction(state, boss, kind, dur) {
  boss.action = { kind: kind, t: dur, dur: dur };
  state.events.push({ type: 'bossCast', kind: kind, x: boss.x, y: boss.y, dur: dur });
}

function updateBoss(state, e, dt, nx, ny, dist) {
  const p = state.player;
  e.faceX = nx;
  e.faceY = ny;
  e.enrageTimer += dt;

  if (!e.enraged && (e.hp <= e.maxHp * 0.52 || e.enrageTimer > 52)) {
    e.enraged = true;
    e.speed = 88;
    e.shootTimer = Math.min(e.shootTimer, 0.8);
    state.shake = 18;
    state.events.push({ type: 'bossEnrage', x: e.x, y: e.y });
  }

  if (e.action) {
    e.action.t -= dt;
    if (e.action.t <= 0) {
      const kind = e.action.kind;
      e.action = null;
      if (kind === 'ring') {
        e.ringOffset += 0.37;
        fireRing(state, e, e.enraged ? 16 : 12, e.enraged ? 235 : 205, 12 * scaleDmg(state), 12, e.ringOffset, 'green');
        e.ringTimer = e.enraged ? 4.2 : 5.4;
      } else if (kind === 'slam') {
        const hitR = 270;
        if (dist < hitR + p.r * 0.4) damagePlayer(state, 24 * scaleDmg(state), e.x, e.y);
        state.shake = 20;
        state.events.push({ type: 'bossSlam', x: e.x, y: e.y, radius: hitR });
        fireRing(state, e, 8, 170, 11 * scaleDmg(state), 11, state.rng() * 2, 'green');
        e.slamTimer = e.enraged ? 6.4 : 8.2;
      } else if (kind === 'summon') {
        const kinds = ['shroom', 'sour', 'bee', 'shroom'];
        const n = e.enraged ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const ang = state.rng() * Math.PI * 2;
          const add = spawnAdd(state, kinds[i % kinds.length], e.x + Math.cos(ang) * 170, e.y + Math.sin(ang) * 170);
          if (add) {
            add.kx = Math.cos(ang) * 180;
            add.ky = Math.sin(ang) * 180;
          }
        }
        state.events.push({ type: 'bossSummon', x: e.x, y: e.y });
        e.summonTimer = e.enraged ? 8.6 : 10.5;
      } else if (kind === 'volley') {
        const base = Math.atan2(p.y - e.y, p.x - e.x);
        const n = e.enraged ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const off = (i - (n - 1) / 2) * 0.2;
          enemyShoot(state, e, base + off, e.enraged ? 305 : 275, 12 * scaleDmg(state), 11, 'green');
        }
        e.shootTimer = e.enraged ? 1.55 : 2.2;
        state.events.push({ type: 'bossVolley', x: e.x, y: e.y });
      }
    }
    e.anim += dt * 2;
    return;
  }

  const moveSpeed = dist > 190 ? e.speed : 0;
  e.x += nx * moveSpeed * dt;
  e.y += ny * moveSpeed * dt;
  e.anim += dt;

  e.shootTimer -= dt;
  e.ringTimer -= dt;
  e.slamTimer -= dt;
  e.summonTimer -= dt;

  if (e.slamTimer <= 0) { startBossAction(state, e, 'slam', 1.12); return; }
  if (e.ringTimer <= 0) { startBossAction(state, e, 'ring', 0.92); return; }
  if (e.summonTimer <= 0) { startBossAction(state, e, 'summon', 0.7); return; }
  if (e.shootTimer <= 0) { startBossAction(state, e, 'volley', 0.36); return; }
}

function updateEnemies(state, dt) {
  const p = state.player;
  const enemies = state.enemies;
  const t = state.time;

  for (const e of enemies) {
    if (e.dead) continue;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.squashT = Math.max(0, (e.squashT || 0) - dt);
    e.orbitHitCd = Math.max(0, e.orbitHitCd - dt);
    e.castT = Math.max(0, e.castT - dt);
    e.spawnPop = Math.max(0, e.spawnPop - dt);

    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = dy / d;
    e.faceX = nx;
    e.faceY = ny;

    let stepX = 0;
    let stepY = 0;

    if (e.type === 'sour') {
      const sway = Math.sin(t * 4.6 + e.phase) * 22;
      stepX = nx * e.speed - ny * sway;
      stepY = ny * e.speed + nx * sway;
      e.anim += dt * 5.5;
    } else if (e.type === 'shroom') {
      const zig = Math.sin(e.anim * 8.4 + e.phase) * 0.82;
      stepX = (nx - ny * zig) * e.speed;
      stepY = (ny + nx * zig) * e.speed;
      e.anim += dt * (0.9 + Math.abs(Math.cos(e.anim * 4.2 + e.phase)) * 2);
    } else if (e.type === 'pig') {
      stepX = nx * e.speed;
      stepY = ny * e.speed;
      e.anim += dt;
    } else if (e.type === 'bee') {
      let dirX = 0;
      let dirY = 0;
      if (d > 340) { dirX = nx; dirY = ny; }
      else if (d < 230) { dirX = -nx; dirY = -ny; }
      else { dirX = -ny * Math.sin(t * 0.7 + e.phase); dirY = nx * Math.sin(t * 0.7 + e.phase); }
      stepX = dirX * e.speed;
      stepY = dirY * e.speed;
      e.anim += dt * 3;
      e.shootTimer -= dt;
      if (e.shootTimer <= 0 && d < 580) {
        const base = Math.atan2(dy, dx);
        enemyShoot(state, e, base, 255, 8 * scaleDmg(state), 9, 'purple');
        if (state.time > 62) {
          enemyShoot(state, e, base - 0.17, 255, 8 * scaleDmg(state), 9, 'purple');
          enemyShoot(state, e, base + 0.17, 255, 8 * scaleDmg(state), 9, 'purple');
        }
        e.shootTimer = 2.0 + state.rng() * 0.8;
        e.castT = 0.3;
        state.events.push({ type: 'enemyShoot', x: e.x, y: e.y });
      }
    } else if (e.type === 'puffer') {
      const moveSpeed = d > 250 ? e.speed : 0;
      stepX = nx * moveSpeed;
      stepY = ny * moveSpeed;
      e.anim += dt;
      if (e.action) {
        e.action.t -= dt;
        if (e.action.t <= 0) {
          e.action = null;
          fireRing(state, e, 8, 205, 10 * scaleDmg(state), 10, state.rng() * 2, 'teal');
          e.ringTimer = 3.6;
        }
      } else {
        e.ringTimer -= dt;
        if (e.ringTimer <= 0) {
          e.action = { kind: 'inflate', t: 0.66, dur: 0.66 };
          state.events.push({ type: 'pufferInflate', x: e.x, y: e.y });
        }
      }
    } else if (e.type === 'king') {
      updateBoss(state, e, dt, nx, ny, d);
      e.x = clamp(e.x + e.kx * dt, 110, WORLD.w - 110);
      e.y = clamp(e.y + e.ky * dt, 110, WORLD.h - 110);
      e.kx *= Math.max(0, 1 - 8 * dt);
      e.ky *= Math.max(0, 1 - 8 * dt);
    }

    if (e.type !== 'king') {
      const nx2 = e.x + (stepX + e.kx) * dt;
      const ny2 = e.y + (stepY + e.ky) * dt;
      e.x = clamp(nx2, 54, WORLD.w - 54);
      e.y = clamp(ny2, 54, WORLD.h - 54);
      const damp = Math.max(0, 1 - 8 * dt);
      e.kx *= damp;
      e.ky *= damp;
    }
  }

  // 软分离
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (a.dead || a.boss) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (b.dead) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const min = (a.r + b.r) * 0.8;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const dd = Math.sqrt(d2) || 0.01;
      const push = (min - dd) * 0.5;
      const ux = dx / dd;
      const uy = dy / dd;
      const aMul = b.boss ? 1.2 : 0.5;
      a.x -= ux * push * aMul;
      a.y -= uy * push * aMul;
      b.x += ux * push * (b.boss ? 1.0 : 0.5);
      b.y += uy * push * (b.boss ? 1.0 : 0.5);
    }
  }

  // 接触伤害
  if (state.phase === 'running' && p.invuln <= 0 && p.dashT <= 0) {
    for (const e of enemies) {
      if (e.dead) continue;
      const rr = e.r * 0.8 + p.r * 0.7;
      if (dist2(e.x, e.y, p.x, p.y) <= rr * rr) {
        damagePlayer(state, e.dmg, e.x, e.y);
        e.kx -= e.faceX * 120;
        e.ky -= e.faceY * 120;
        break;
      }
    }
  }
}

function updateEnemyBullets(state, dt) {
  const p = state.player;
  for (const b of state.enemyBullets) {
    if (b.dead) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    b.spin += dt * 5;
    if (b.life <= 0 || b.x < WORLD.margin - 30 || b.y < WORLD.margin - 30 || b.x > WORLD.w - WORLD.margin + 30 || b.y > WORLD.h - WORLD.margin + 30) {
      b.dead = true;
      continue;
    }
    const rr = b.r * 0.9 + p.r * 0.62;
    if (dist2(b.x, b.y, p.x, p.y) <= rr * rr) {
      b.dead = true;
      if (p.invuln <= 0 && p.dashT <= 0) {
        damagePlayer(state, b.dmg, b.x, b.y);
        state.events.push({ type: 'bulletHit', x: b.x, y: b.y });
      }
    }
  }
}

function updatePickups(state, dt) {
  const p = state.player;
  for (const pk of state.pickups) {
    if (pk.dead) continue;
    pk.bob += dt * 4;
    pk.age += dt;
    const dx = p.x - pk.x;
    const dy = p.y - pk.y;
    const d = Math.hypot(dx, dy) || 0.01;
    const magnet = p.magnet * (p.rageT > 0 ? 1.3 : 1);
    const range = pk.type === 'heart' ? magnet * 1.25 : magnet;
    if (!pk.pull && d <= range) pk.pull = true;
    if (pk.pull) {
      const step = Math.min(d, (320 + (magnet - d) * 1.8 + state.time * 1.2) * dt);
      pk.x += (dx / d) * step;
      pk.y += (dy / d) * step;
    } else if (pk.type === 'xp' && pk.age > 0.9) {
      const step = Math.min(d, (95 + (pk.age - 0.9) * 40) * dt);
      pk.x += (dx / d) * step;
      pk.y += (dy / d) * step;
    }
    if (d <= p.r * 0.85 + 14) {
      pk.dead = true;
      if (pk.type === 'heart') {
        const before = p.hp;
        p.hp = Math.min(p.maxHp, p.hp + pk.value);
        state.events.push({ type: 'heal', x: p.x, y: p.y - 40, value: Math.round(p.hp - before) });
      } else {
        const gain = Math.max(1, Math.round(pk.value * p.xpMult));
        state.xp += gain;
        state.score += pk.value * 2;
        state.events.push({ type: 'pickup', x: p.x, y: p.y - 20, value: gain });
        let safety = 0;
        while (state.xp >= state.xpNeed && safety < 8) {
          state.xp -= state.xpNeed;
          state.level += 1;
          state.xpNeed = xpNeedFor(state.level);
          state.pendingLevelUps += 1;
          state.events.push({ type: 'levelup', level: state.level });
          safety += 1;
        }
      }
    }
  }
}

function compact(array) {
  let w = 0;
  for (let i = 0; i < array.length; i++) {
    if (!array[i].dead) array[w++] = array[i];
  }
  array.length = w;
}

// 主步进：input = { mx, my, fire }，fire 为按住奶泡连射按钮。
export function stepGame(state, dt, input = {}) {
  if (state.phase !== 'running' || state.pendingLevelUps > 0) return state;
  dt = Math.min(0.05, Math.max(0, Number(dt) || 0));
  if (dt <= 0) return state;

  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  state.hurtFlash = Math.max(0, state.hurtFlash - dt);

  updateSpawning(state, dt);
  updatePlayer(state, dt, input || {});
  updatePlayerFire(state, dt, input || {});
  updateGuardBubbles(state, dt);
  updateBullets(state, dt);
  updateEnemies(state, dt);
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    if (state.enemies[i].dead) state.enemies.splice(i, 1);
  }
  updateEnemyBullets(state, dt);
  updatePickups(state, dt);
  compact(state.bullets);
  compact(state.enemyBullets);
  compact(state.pickups);
  return state;
}

export function getRunSummary(state) {
  return {
    score: Math.round(state.score),
    kills: state.kills,
    time: state.time,
    level: state.level,
    wave: state.wave,
    victory: state.bossDefeated,
    hp: Math.max(0, Math.round(state.player.hp)),
    bossHp: state.boss ? Math.max(0, state.boss.hp) : 0,
    bossMaxHp: state.boss ? state.boss.maxHp : 0,
    maxCombo: state.player.comboMax,
    mapIndex: state.mapIndex,
  };
}
