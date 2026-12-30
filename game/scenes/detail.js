// 详情页场景：完整俯视角生存射击。拖动摇杆移动、自动瞄准发射笑弹、点按「狂笑冲击」清屏，
// 收集奶滴升级选强化，撑到 1:30 击败咕噜蛙王。所有状态保存在 shared.session.detail，切回 Feed 再回来可续玩。

import {
  createRun, stepGame, activateSkill, activateHeal, rollUpgradeChoices, applyUpgrade, drainEvents, getRunSummary,
  canRerollUpgrade, rerollUpgradeChoices, getSynergyReview,
  getSkillCds, SKILL_INFO, ACTS, MAP_MECHS, UPGRADES, BIOMES, CHUNK,
  WEAPONS, WEAPON_ORDER, RULES, AFFIXES, BOSS_NAMES, hasPendingChoices, describeUpgrade,
  VERSION, STORM_WARN, STORM_DUR,
} from '../game/core.js';
import {
  C, clamp, ARENA_THEMES, drawNaiwa, drawEnemy, drawTelegraph, drawPlayerBullet, drawEnemyBullet, drawPickup,
  drawParticle, drawProp, drawMechanism, drawBreakable, drawText, drawBossMarker,
  drawChunkGround, drawChunkPatches, drawChunkDecor,
  rr, paint, circlePath, ellipsePath, starPath, heartPath, dropletPath, drawGroundShadow, mixHex,
} from '../game/art.js';
import { button, panel, pill, roundButton, drawIconBadge, progressBar, drawIcon, drawSkillGlyph } from '../game/ui.js';
import { SKINS, ACHIEVEMENTS, CODEX_ENEMIES, CODEX_MECHS, CODEX_AFFIXES, skinById, achievementById } from '../game/meta.js';
import { session, feedEnergy, hasFullEnergy, FEED_MAX_ENERGY } from '../game/shared.js';
import * as audio from '../game/audio.js';

// 无限世界：摄像机无边界自由跟随，小地图以玩家为中心的局部雷达
const MAX_PARTICLES = 230;
const MAX_TEXTS = 50;
const RADAR_SIZE = 130;
const RADAR_PAD = 9;
const RADAR_INNER = RADAR_SIZE - RADAR_PAD * 2;
const RADAR_RANGE = 1000;
const HZ_META = {
  cream: { name: '奶油风暴', col: '#FFE9A8', fill: 'rgba(255,243,196,0.34)', stroke: 'rgba(255,122,92,0.9)', dot: 'rgba(255,250,236,0.55)', dotStroke: 'rgba(255,155,74,0.65)' },
  thorn: { name: '荆棘藤蔓', col: '#B9F2A8', fill: 'rgba(126,220,140,0.26)', stroke: 'rgba(56,168,90,0.9)', dot: 'rgba(190,242,168,0.55)', dotStroke: 'rgba(56,168,90,0.7)' },
  quicksand: { name: '流沙陷阱', col: '#FFE0A8', fill: 'rgba(206,170,100,0.34)', stroke: 'rgba(150,110,54,0.9)', dot: 'rgba(255,236,190,0.5)', dotStroke: 'rgba(150,110,54,0.65)' },
  blizzard: { name: '暴雪冰圈', col: '#D8F6FF', fill: 'rgba(200,242,255,0.36)', stroke: 'rgba(90,170,220,0.9)', dot: 'rgba(255,255,255,0.7)', dotStroke: 'rgba(126,219,255,0.7)' },
  lava: { name: '岩浆喷发', col: '#FFC078', fill: 'rgba(255,110,40,0.32)', stroke: 'rgba(255,138,61,0.95)', dot: 'rgba(255,226,122,0.7)', dotStroke: 'rgba(255,110,40,0.75)' },
  debris: { name: '落石废墟', col: '#E6E0F2', fill: 'rgba(160,152,186,0.32)', stroke: 'rgba(90,82,120,0.9)', dot: 'rgba(220,214,238,0.6)', dotStroke: 'rgba(90,82,120,0.7)' },
  light: { name: '圣光轰炸', col: '#FFE27A', fill: 'rgba(255,243,168,0.36)', stroke: 'rgba(255,212,59,0.95)', dot: 'rgba(255,250,236,0.75)', dotStroke: 'rgba(255,155,74,0.8)' },
  slam: { name: '猛男重击', col: '#FFB347', fill: 'rgba(255,155,74,0.32)', stroke: 'rgba(255,92,92,0.95)', dot: 'rgba(255,226,122,0.7)', dotStroke: 'rgba(255,110,40,0.8)' },
  shock: { name: '冲击波', col: '#FFD43B', fill: 'rgba(255,212,59,0.26)', stroke: 'rgba(255,155,74,0.95)', dot: 'rgba(255,247,227,0.7)', dotStroke: 'rgba(255,155,74,0.8)' },
  slime: { name: '粘液潭', col: '#8FE36B', fill: 'rgba(143,227,107,0.34)', stroke: 'rgba(56,168,90,0.9)', dot: 'rgba(220,255,190,0.6)', dotStroke: 'rgba(56,168,90,0.7)' },
  wing: { name: '翅膀冲击', col: '#FFF0B8', fill: 'rgba(255,243,168,0.28)', stroke: 'rgba(255,212,59,0.95)', dot: 'rgba(255,250,236,0.7)', dotStroke: 'rgba(255,155,74,0.8)' },
  ripple: { name: '鲸尾波纹', col: '#8FD0FF', fill: 'rgba(127,183,255,0.3)', stroke: 'rgba(74,127,224,0.9)', dot: 'rgba(226,242,255,0.7)', dotStroke: 'rgba(74,127,224,0.7)' },
  puddle: { name: '泪水水渍', col: '#7EDBFF', fill: 'rgba(126,219,255,0.32)', stroke: 'rgba(74,150,220,0.85)', dot: 'rgba(226,246,255,0.65)', dotStroke: 'rgba(74,150,220,0.7)' },
  sound: { name: '木鼓声波', col: '#FFD43B', fill: 'rgba(255,212,59,0.26)', stroke: 'rgba(192,138,88,0.9)', dot: 'rgba(255,243,196,0.7)', dotStroke: 'rgba(192,138,88,0.75)' },
};
const WAVE_SUB = {
  2: '新面孔与热梗怪加入，注意红线预警',
  3: '怪物变密，连击和热度都要稳住',
  4: '精英怪与 Boss 轮番登场',
  5: '全部怪物混编，撑住就是纪录！',
};
const SKILL_COLORS = {
  attack: { fill: '#FFE480', accent: C.outline, label: '开火' },
  dash: { fill: '#8ADFFF', accent: C.outline, label: '弹射' },
  roll: { fill: '#FFD43B', accent: C.outline, label: '打滚' },
  ult: { fill: '#FF9B4A', accent: C.outline, label: '震波' },
};
const ENEMY_RADAR_COL = {
  bigfish: '#7FB7FF', bananacat: '#FFE066', kangaroo: '#FFD43B', alien: '#9B8CFF', stickman: '#C08A58',
  shielddog: '#7FCB7A', sharkshoe: '#3B7BE8', hunter: '#FF7A8A', mini: '#FFB86B',
  naidan: '#FFD43B', naitianshi: '#FFF0B8', naigema: '#FFC83D', naidan_clone: '#FFE27A',
};
const REF_DEATH_LINES = ['我是谁？', '发生甚么事了？', '刚才笑太猛了…'];

let sceneHost = null;
function currentSkin() {
  const store = sceneHost && sceneHost.store;
  const id = store && store.skin;
  for (const s of SKINS) if (s.id === id) return id;
  return 'classic';
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
}

function fmtNum(n) {
  return String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function hitRect(p, r) {
  return !!r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function hitCircle(p, cx, cy, r) {
  return Math.hypot(p.x - cx, p.y - cy) <= r;
}

function rectFromHit(h) {
  return { x: h.x, y: h.y, w: h.width, h: h.height };
}

function ensureDetail() {
  if (!session.detail) {
    session.detail = {
      phase: 'menu', run: null, choices: [], cardIndex: 0,
      recorded: false, recordInfo: null, resultT: 0, startedAt: 0,
    };
  }
  if (!Number.isFinite(session.detail.codexTab)) session.detail.codexTab = 0;
  return session.detail;
}

function makeFx() {
  return {
    particles: [], texts: [], banner: null, afterimages: [], lines: [],
    hurtT: 0, tutT: 0, cardT: 0, resultT: 0, startedBanner: false,
    menuT: 0, skillPressT: 0, deniedT: 0,
    // 手感与状态
    hitStop: 0, zoomPunch: 0, flash: 0, stopBounce: 0, levelJumpT: 0, pendingLevelT: 0,
    deathAnim: 0, deathDirX: 0, deathDirY: -1, deathShown: false,
    buttonPulse: {}, denied: {}, comboWordT: 0, comboTxtT: 0, rageBubbleT: 0, ghostT: 0,
    mapT: 0, mapPulse: 0, comboTierShown: 0, hurtStarT: 0, regenT: 0, dazeT: 0,
    actFlash: 0, arenaMorph: 0, arenaCx: 0, arenaCy: 0,
    mapAccum: 0, mapSnapshot: { enemies: [], pickups: [] },
    screenShakeT: 0,
  };
}

export function createScene() {
  let app = null;
  let detail = null;
  let camX = 0, camY = 0;
  let camZoom = 1;
  let joy = null;
  let fireHeld = false;
  let fireId = null;
  let wasMoving = false;
  let fx = makeFx();
  // 电脑端：WASD/方向键移动，鼠标瞄准 + 按住左键连续攻击，空格/J 也可开火，1/2/3 释放技能
  const keys = {};
  const mouse = { sx: 0, sy: 0, active: false, down: false };
  let clock = 0;
  let cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null, codex: null, rank: null };
  let lastResultPhase = '';

  // ---------------- 布局计算 ----------------

  function safeKey(extra) {
    const box = app.box;
    const safe = app.safe || box;
    return [box ? box.left + ',' + box.top + ',' + box.right + ',' + box.bottom : '-', safe.left + ',' + safe.top + ',' + safe.right + ',' + safe.bottom, extra || ''].join('|');
  }

  function controlLayout() {
    const safe = app.safe || app.box;
    const vp = app.viewport || safe;
    const key = safeKey('ctrl') + '|' + [vp.left, vp.top, vp.right, vp.bottom].map(Math.round).join(',');
    if (cache.ctrl && cache.ctrl.key === key) return cache.ctrl;
    const left = vp.left, right = vp.right, bottom = vp.bottom;
    const top = safe.top;
    // 暂停键：直接贴画布右上边缘（不再遵守抖音小站安全区）
    const pauseCx = vp.right - 44;
    const pauseCy = vp.top + 44;
    const pauseHit = { x: pauseCx - 46, y: pauseCy - 46, w: 92, h: 92 };
    // 右侧操控区：攻击键更大并往中间收，技能键围绕其排布（攻击键开局即显示可用）
    const defs = [
      { id: 'attack', x: right - 130, y: bottom - 132, visR: 72, hitR: 84 },
      { id: 'dash', x: right - 265, y: bottom - 92, visR: 42, hitR: 52 },
      { id: 'roll', x: right - 56, y: bottom - 252, visR: 44, hitR: 54 },
      { id: 'ult', x: right - 190, y: bottom - 292, visR: 52, hitR: 60 },
    ];
    const buttons = {};
    for (const b of defs) buttons[b.id] = { id: b.id, x: b.x, y: b.y, visR: b.visR, hitR: b.hitR };
    // 固定摇杆展示位（左下角，向内收一点更顺手指，底部留出「拖动摇杆」文字空间）
    let joyHomeX = left + 170;
    let joyHomeY = bottom - 150;
    if (!app.isPointInteractive({ x: joyHomeX, y: joyHomeY })) {
      for (let dy = 0; dy <= 240; dy += 20) {
        if (app.isPointInteractive({ x: joyHomeX, y: joyHomeY - dy })) { joyHomeY -= dy; break; }
      }
    }
    // 回血按钮：左侧摇杆上方，每 20 秒刷新一次
    const heal = { id: 'heal', x: left + 80, y: bottom - 340, visR: 46, hitR: 58 };
    cache.ctrl = {
      key, pauseCx, pauseCy, pauseHit, buttons, heal,
      joyHomeX, joyHomeY,
      clusterTop: buttons.ult.y - 58,
      clusterLeft: buttons.dash.x - 52,
    };
    return cache.ctrl;
  }

  function bannerBand(yTop, yBottom) {
    return app.centeredBand(yTop, yBottom);
  }

  function menuLayout() {
    const box = app.box;
    const safe = app.safe || box;
    const key = safeKey('menu');
    if (cache.menu && cache.menu.key === key) return cache.menu;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const bandW = Math.max(220, Math.min(box ? box.right - box.left : band.width, band.width));
    const k = clamp(Math.min(bandW / 430, safeH / 900), 0.7, 1.05);
    const titleY = top + 58;
    const subY = top + 102;
    const tagY = top + 142;
    const heroY = top + safeH * 0.272;
    const hs = 1.26 * k;
    const mapCy = top + safeH * 0.468;
    const mapH = 76;
    const mapGap = 8;
    const mapRowGap = 8;
    const statsCy = top + safeH * 0.618;
    const statsH = 78;
    const hintY = mapCy + mapH + mapRowGap + 20;
    const energyCy = top + safeH * 0.706;
    const startHit = app.placeCenteredHitbox({
      width: Math.min(440, bandW),
      height: 112,
      preferredY: top + safeH * 0.852,
      hardMinWidth: 196,
      minHeight: 100,
      bottomGap: 24,
    });
    const start = rectFromHit(startHit);
    const muteCx = Math.min(safe.right - 44, cx + bandW / 2 - 40);
    const muteCy = Math.min(bottom - 60, top + 52);
    // 左上角：奶氏图鉴入口
    const codexCx = safe.left + 50;
    const codexCy = top + 46;
    const mapW = (bandW - mapGap * 2) / 3;
    const biomes = [];
    const mapTop = mapCy - (mapH * 2 + mapRowGap) / 2;
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      biomes.push({ x: cx - bandW / 2 + col * (mapW + mapGap), y: mapTop + row * (mapH + mapRowGap), w: mapW, h: mapH, index: i });
    }
    cache.menu = {
      key, cx, top, bottom, safeH, band, bandW, k, titleY, subY, tagY, heroY, hs,
      mapCy, mapH, biomes, statsCy, statsH, hintY, energyCy, start, muteCx, muteCy,
      muteHit: { x: muteCx - 44, y: muteCy - 44, w: 88, h: 88 },
      codexCx, codexCy, codexHit: { x: codexCx - 48, y: codexCy - 46, w: 96, h: 112 },
      statsHit: { x: cx - bandW / 2, y: statsCy - statsH / 2, w: bandW, h: statsH },
      footerY: Math.min(bottom - 16, start.y + start.h + 38),
    };
    return cache.menu;
  }

  function levelLayout() {
    const safe = app.safe || app.box;
    const chKey = detail.choices.map(function (c) { return c.id; }).join(',');
    const rerollLeft = detail.run ? (detail.run.rerollsLeft || 0) : 0;
    const showReroll = !!(detail.run && canRerollUpgrade(detail.run));
    const key = safeKey('level' + (detail.run ? detail.run.level : 0) + ':' + chKey + ':' + rerollLeft + ':' + (showReroll ? 1 : 0));
    if (cache.level && cache.level.key === key) return cache.level;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const cardH = 150, gap = 18, headH = 100, footH = 54;
    // 固定预留换牌按钮与底部说明区，换牌后卡牌位置不跳动，避免点击穿透
    const blockH = headH + 40 + 3 * cardH + 2 * gap + footH + 76;
    const blockTop = top + Math.max(14, (safeH - blockH) / 2);
    const titleY = blockTop + 44;
    const subY = blockTop + 98;
    const cardsTop = blockTop + 140;
    const cards = [];
    for (let i = 0; i < 3; i++) {
      const hit = app.placeCenteredHitbox({
        width: Math.min(544, band.width),
        height: cardH,
        preferredY: cardsTop + i * (cardH + gap) + cardH / 2,
        hardMinWidth: 200,
        minHeight: cardH,
        avoidGap: 10,
      });
      cards.push(rectFromHit(hit));
    }
    const cardsBottom = cards[2].y + cardH;
    const rerollHit = app.placeCenteredHitbox({
      width: Math.min(330, Math.max(190, band.width - 36)),
      height: 62,
      preferredY: cardsBottom + 16 + 31,
      hardMinWidth: 170,
      minHeight: 58,
      avoidGap: 8,
    });
    const reroll = rectFromHit(rerollHit);
    const noteY = reroll.y + reroll.h + 28;
    cache.level = { key, cx, top, bottom, titleY, subY, cards, reroll, showReroll, noteY };
    return cache.level;
  }

  function pauseLayout() {
    const safe = app.safe || app.box;
    const key = safeKey('pause' + audio.isMuted() + ':' + audio.getVolume());
    if (cache.pause && cache.pause.key === key) return cache.pause;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const panelW = Math.min(470, Math.max(260, band.width));
    const panelH = Math.min(760, Math.max(560, safeH - 24));
    const panelX = cx - panelW / 2;
    const panelY = top + (safeH - panelH) / 2;
    const s = panelH / 760;
    const resumeHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 92, preferredY: panelY + 258 * s, hardMinWidth: 190, minHeight: 88 });
    const restartHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 84, preferredY: panelY + 350 * s, hardMinWidth: 190, minHeight: 80 });
    const muteHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 78, preferredY: panelY + 556 * s, hardMinWidth: 190, minHeight: 74 });
    const campHit = app.placeCenteredHitbox({ width: Math.min(320, panelW - 80), height: 76, preferredY: panelY + 660 * s, hardMinWidth: 180, minHeight: 72 });
    let volY = panelY + 462 * s;
    let volDx = Math.min(126, panelW / 2 - 76);
    // 音量行：- [70%] +，确保三个触控点都在可交互安全区内
    for (let i = 0; i < 12; i++) {
      if (app.isPointInteractive({ x: cx - volDx, y: volY }) && app.isPointInteractive({ x: cx + volDx, y: volY }) && app.isPointInteractive({ x: cx, y: volY })) break;
      volY -= 10;
    }
    cache.pause = {
      key, cx, panelX, panelY, panelW, panelH, heroY: panelY + 136 * s, titleY: panelY + 48 * s, heroS: 0.7 * Math.min(1, s + 0.12),
      resume: rectFromHit(resumeHit), restart: rectFromHit(restartHit), mute: rectFromHit(muteHit), camp: rectFromHit(campHit),
      volY: volY, volDx: volDx,
      volMinus: { x: cx - volDx - 44, y: volY - 44, w: 88, h: 88 },
      volPlus: { x: cx + volDx - 44, y: volY - 44, w: 88, h: 88 },
    };
    return cache.pause;
  }

  function resultLayout() {
    const d = detail;
    const key = safeKey('result' + d.phase + (d.recordInfo ? d.recordInfo.newBest + ':' + d.recordInfo.newBestTime : ''));
    if (cache.result && cache.result.key === key) return cache.result;
    const safe = app.safe || app.box;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const panelW = Math.min(540, Math.max(280, band.width));
    const panelH = Math.min(960, safeH - 20);
    const panelTop = top + Math.max(8, (safeH - panelH) / 2);
    const panelX = cx - panelW / 2;
    const primaryHit = app.placeCenteredHitbox({ width: Math.min(400, panelW - 56), height: 88, preferredY: panelTop + 836, hardMinWidth: 200, minHeight: 84, bottomGap: 16 });
    const secondaryHit = app.placeCenteredHitbox({ width: Math.min(290, panelW - 90), height: 62, preferredY: panelTop + 914, hardMinWidth: 170, minHeight: 60, bottomGap: 14 });
    cache.result = {
      key, cx, panelX, panelTop, panelW, panelH, band,
      heroY: panelTop + 126, ribbonY: panelTop + 8, titleY: panelTop + 218, scoreLabelY: panelTop + 252,
      scoreY: panelTop + 292, recordY: panelTop + 336, statsY: panelTop + 396, statsY2: panelTop + 458, statsY3: panelTop + 520,
      infoY: panelTop + 586, buildY: panelTop + 622, synergyY: panelTop + 670, hintY: panelTop + 692,
      unlockY: panelTop + 718, rankY: panelTop + 746,
      primary: rectFromHit(primaryHit), secondary: rectFromHit(secondaryHit),
      rankHit: { x: cx - 140, y: panelTop + 746, w: 280, h: 42 },
    };
    return cache.result;
  }

  function rankLayout() {
    const safe = app.safe || app.box;
    const tab = detail && detail.rankTab === 1 ? 1 : 0;
    const store = app.store || {};
    const recCount = store.records ? store.records.length : 0;
    const key = safeKey('rank' + tab + ':' + recCount);
    if (cache.rank && cache.rank.key === key) return cache.rank;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const panelW = Math.min(640, Math.max(280, band.width));
    const panelH = Math.min(1280, Math.max(560, safeH - 14));
    const px = cx - panelW / 2;
    const py = top + (safeH - panelH) / 2;
    const tabsY = py + 124;
    const tabW = Math.min(190, (panelW - 60) / 2);
    const tabs = [
      { x: cx - tabW - 8, y: tabsY - 25, w: tabW, h: 50, label: '最高分榜', index: 0 },
      { x: cx + 8, y: tabsY - 25, w: tabW, h: 50, label: '最近战绩', index: 1 },
    ];
    const contentX = px + 18;
    const contentW = panelW - 36;
    const contentTop = py + 162;
    const contentBottom = py + panelH - 92;
    const contentH = Math.max(160, contentBottom - contentTop);
    const list = tab === 0 ? store.getLeaderboard() : store.getRecentRecords(16);
    const gap = 7;
    const maxRows = 14;
    const shown = list.slice(0, maxRows);
    const rowH = Math.min(96, (contentH - gap * Math.max(0, shown.length - 1)) / Math.max(1, shown.length));
    const rows = [];
    for (let i = 0; i < shown.length; i++) {
      rows.push({ x: contentX, y: contentTop + i * (rowH + gap), w: contentW, h: rowH, index: i, rec: shown[i] });
    }
    const closeW = Math.min(260, panelW * 0.54);
    const close = { x: cx - closeW / 2, y: py + panelH - 72, w: closeW, h: 60 };
    cache.rank = {
      key, tab, cx, panelW, panelH, px, py, titleY: py + 44, noteY: py + 88, tabs,
      contentX, contentTop, contentW, contentBottom, contentH, rows, close, list,
    };
    return cache.rank;
  }

  function codexLayout() {
    const safe = app.safe || app.box;
    const tab = detail ? clamp(detail.codexTab || 0, 0, 4) : 0;
    const key = safeKey('codex' + tab);
    if (cache.codex && cache.codex.key === key) return cache.codex;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const panelW = Math.min(620, Math.max(280, band.width));
    const panelH = Math.min(1320, Math.max(520, safeH - 12));
    const px = cx - panelW / 2;
    const py = top + (safeH - panelH) / 2;
    const titleY = py + 44;
    const tabsY = py + 102;
    const tabH = 60;
    const tabGap = 6;
    const tabCount = 5;
    const tabW = (panelW - 36 - tabGap * (tabCount - 1)) / tabCount;
    const tabs = [];
    const tabLabels = ['家族', '怪物', '词缀', '机关', '成就'];
    for (let i = 0; i < tabCount; i++) {
      tabs.push({ x: px + 18 + i * (tabW + tabGap), y: tabsY - tabH / 2, w: tabW, h: tabH, label: tabLabels[i], index: i });
    }
    const contentX = px + 18;
    const contentW = panelW - 36;
    const contentTop = py + 142;
    const contentBottom = py + panelH - 94;
    const contentH = Math.max(180, contentBottom - contentTop);
    const closeW = Math.min(250, panelW * 0.52);
    const close = { x: cx - closeW / 2, y: py + panelH - 74, w: closeW, h: 64 };
    const cards = [];
    const rows = [];
    if (tab === 0) {
      const gap = 10;
      const cols = 2;
      const cardW = (contentW - gap) / cols;
      const rowsN = Math.ceil(SKINS.length / cols);
      const cardH = Math.min(250, (contentH - gap * (rowsN - 1)) / rowsN);
      const totalH = cardH * rowsN + gap * (rowsN - 1);
      const y0 = contentTop + Math.max(0, (contentH - totalH) / 2);
      for (let i = 0; i < SKINS.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        cards.push({ x: contentX + col * (cardW + gap), y: y0 + row * (cardH + gap), w: cardW, h: cardH, index: i, id: SKINS[i].id });
      }
    } else if (tab === 1) {
      const gap = 8;
      const cols = 2;
      const cardW = (contentW - gap) / cols;
      const rowsN = Math.max(1, Math.ceil(CODEX_ENEMIES.length / cols));
      const cardH = Math.min(220, (contentH - gap * (rowsN - 1)) / rowsN);
      const totalH = cardH * rowsN + gap * (rowsN - 1);
      const y0 = contentTop + Math.max(0, (contentH - totalH) / 2);
      for (let i = 0; i < CODEX_ENEMIES.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        cards.push({ x: contentX + col * (cardW + gap), y: y0 + row * (cardH + gap), w: cardW, h: cardH, index: i, id: CODEX_ENEMIES[i].type });
      }
    } else if (tab === 2) {
      const gap = 10;
      const cols = 2;
      const cardW = (contentW - gap) / cols;
      const rowsN = Math.ceil(CODEX_AFFIXES.length / cols);
      const cardH = Math.min(190, (contentH - gap * (rowsN - 1)) / rowsN);
      const totalH = cardH * rowsN + gap * (rowsN - 1);
      const y0 = contentTop + Math.max(0, (contentH - totalH) / 2);
      for (let i = 0; i < CODEX_AFFIXES.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        cards.push({ x: contentX + col * (cardW + gap), y: y0 + row * (cardH + gap), w: cardW, h: cardH, index: i, id: CODEX_AFFIXES[i].id });
      }
    } else if (tab === 3) {
      const gap = 10;
      const cols = 2;
      const cardW = (contentW - gap) / cols;
      const cardH = Math.min(168, (contentH - gap * 3) / 4);
      const totalH = cardH * 4 + gap * 3;
      const y0 = contentTop + Math.max(0, (contentH - totalH) / 2);
      for (let i = 0; i < CODEX_MECHS.length; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        cards.push({ x: contentX + col * (cardW + gap), y: y0 + row * (cardH + gap), w: cardW, h: cardH, index: i, id: CODEX_MECHS[i].id });
      }
    } else {
      const gap = 6;
      const rowH = Math.min(84, (contentH - gap * (ACHIEVEMENTS.length - 1)) / ACHIEVEMENTS.length);
      const totalH = rowH * ACHIEVEMENTS.length + gap * (ACHIEVEMENTS.length - 1);
      const y0 = contentTop + Math.max(0, (contentH - totalH) / 2);
      for (let i = 0; i < ACHIEVEMENTS.length; i++) {
        rows.push({ x: contentX, y: y0 + i * (rowH + gap), w: contentW, h: rowH, index: i, id: ACHIEVEMENTS[i].id });
      }
    }
    cache.codex = { key, tab, cx, panelW, panelH, px, py, titleY, tabsY, tabs, contentX, contentTop, contentW, contentH, close, cards, rows };
    return cache.codex;
  }

  // ---------------- 状态流转 ----------------

  function resetViewForRun() {
    const run = detail.run;
    camZoom = 1;
    camX = run.player.x;
    camY = run.player.y;
    fx.mapAccum = 0;
    fx.mapSnapshot = { enemies: [], pickups: [] };
    joy = null;
    fireHeld = false;
    fireId = null;
    wasMoving = false;
    for (const k of Object.keys(keys)) keys[k] = false;
    mouse.down = false; mouse.active = false;
  }

  function beginRun() {
    if (!app) return;
    const store = app.store;
    const bonus = hasFullEnergy(store) ? 1 : 0;
    if (bonus) store.consumeEnergy();
    detail.run = createRun({ nickname: store.nickname || '奶蛙特工', autoFireEnabled: true });
    if (bonus) detail.run.pendingLevelUps += 1;
    detail.phase = 'playing';
    detail.choices = [];
    detail.cardIndex = 0;
    detail.rareChoice = false;
    detail.recorded = false;
    detail.recordInfo = null;
    detail.resultT = 0;
    detail.bonusGranted = !!bonus;
    resetViewForRun();
    fx = makeFx();
    cache.level = null;
    cache.result = null;
    cache.ctrl = null;
    cache.codex = null;
    cache.pause = null;
    audio.setVolume(store.volume);
    audio.playSfx('choose');
    const run = detail.run;
    if (run.pendingLevelUps > 0) {
      openLevelUp();
    } else {
      audio.bgm('battle');
      const ruleTxt = run.rules && run.rules.length ? '本局规则：' + run.rules.map(function (r) { return r.name; }).join(' + ') : '活越久怪越猛 · 撑住就是新纪录';
      pushBanner('特攻开始！', ruleTxt, 2.8, 'cream');
      fx.startedBanner = true;
    }
  }

  function openLevelUp() {
    if (!detail.run) return;
    detail.phase = 'levelup';
    detail.rareChoice = (detail.run.pendingRare || 0) > 0;
    detail.choices = rollUpgradeChoices(detail.run, 3);
    detail.cardIndex = 0;
    fx.cardT = 0;
    fx.pendingLevelT = 0;
    joy = null;
    fireHeld = false;
    fireId = null;
    mouse.down = false;
    audio.playSfx('levelup');
  }

  function pickUpgrade(i) {
    const run = detail.run;
    const c = detail.choices[i];
    if (!c || detail.phase !== 'levelup') return;
    if (!applyUpgrade(run, c.id)) return;
    audio.playSfx('choose');
    const p = run.player;
    addBurst(p.x, p.y, 14, [C.yellow, C.cream, C.mint, C.coral, C.sky], 1.05, 'front', 'star');
    addBubbleBurst(p.x, p.y, 7, 0.9);
    addGroundRing(p.x, p.y, 26, 210, 14, C.yellow, 0.5, true);
    const pickLabel = c.kind === 'weapon' ? '获得 ' + c.name : c.kind === 'evolve' ? '进化 ' + c.name : c.kind === 'skill' ? '解锁 ' + c.name : c.name + ' Lv.' + (c.level + 1);
    addText(p.x, p.y - 118, pickLabel, C.yellow, 28, 0.9, 0, -64);
    fx.levelJumpT = 0.42;
    fx.zoomPunch = Math.max(fx.zoomPunch, 0.25);
    if (app.vibrate) app.vibrate();
    processEvents();
    if (hasPendingChoices(run)) {
      detail.rareChoice = (run.pendingRare || 0) > 0;
      detail.choices = rollUpgradeChoices(run, 3);
      detail.cardIndex = 0;
      fx.cardT = 0;
      audio.playSfx('levelup');
    } else {
      detail.choices = [];
      detail.phase = 'playing';
      fx.hitStop = 0.04;
      if (!fx.startedBanner) {
        fx.startedBanner = true;
        pushBanner('特攻开始！', '按住攻击按钮开火 · 松开停火 · 连续命中提升 Combo', 2.8, 'cream');
      }
    }
    app.invalidate();
  }

  function enterResult(won) {
    if (detail.phase === 'defeat') return;
    const run = detail.run;
    if (!run) return;
    detail.phase = 'defeat';
    if (!detail.recorded) {
      detail.recorded = true;
      const summary = getRunSummary(run);
      const record = app.store.recordRun(summary);
      detail.recordInfo = record;
      session.lastSummary = Object.assign({}, summary, { newBest: record.newBest, newBestTime: record.newBestTime });
    }
    detail.resultT = 0;
    fx.resultT = 0;
    fx.deathAnim = 0;
    fx.deathShown = false;
    fx.banner = null;
    joy = null;
    fireHeld = false;
    fireId = null;
    audio.stopBgm();
    audio.playSfx(won ? 'victory' : 'defeat');
    const p = run.player;
    let dx = -p.aimX, dy = -p.aimY;
    if (run.boss) { dx = p.x - run.boss.x; dy = p.y - run.boss.y; }
    const d = Math.hypot(dx, dy) || 1;
    fx.deathDirX = dx / d;
    fx.deathDirY = dy / d;
    fx.hitStop = 0.05;
    cache.result = null;
  }

  function goCamp() {
    detail.phase = 'menu';
    detail.run = null;
    detail.choices = [];
    detail.recordInfo = null;
    detail.recorded = false;
    joy = null;
    fireHeld = false;
    fireId = null;
    fx = makeFx();
    cache.menu = null;
    cache.result = null;
    cache.codex = null;
    cache.rank = null;
    audio.bgm('feed');
  }

  function pushBanner(text, sub, dur, tone) {
    fx.banner = { text, sub: sub || '', dur: dur || 2.2, tone: tone || 'cream', t: 0 };
  }

  // ---------------- 特效 ----------------

  function pushParticle(p) {
    if (fx.particles.length >= MAX_PARTICLES) fx.particles.shift();
    fx.particles.push(p);
  }

  function addGroundRing(x, y, size, grow, width, color, life, fill) {
    pushParticle({ type: 'ring', layer: 'ground', x, y, size, grow, width, color, t: 0, life: life || 0.45, fill: !!fill, alphaMax: 1 });
  }

  function addBurst(x, y, n, colors, power, layer, kind) {
    const palette = colors || [C.yellow, C.coral, C.mint, C.sky, '#FF9B4A', C.cream];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (70 + Math.random() * 190) * (power || 1);
      let type = kind;
      if (!type) {
        const r = Math.random();
        type = r < 0.32 ? 'star' : r < 0.58 ? 'confetti' : r < 0.76 ? 'circle' : r < 0.9 ? 'puff' : 'heart';
      }
      if (type === 'star' || type === 'confetti' || type === 'heart') {
        pushParticle({
          type, layer: 'front', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 11,
          size: (type === 'star' ? 9 : type === 'confetti' ? 7 : 8) * (0.8 + Math.random() * 0.5) * Math.min(1.4, power || 1),
          color: palette[(Math.random() * palette.length) | 0], t: 0, life: 0.45 + Math.random() * 0.4,
          gravity: 260, alphaMax: 1,
        });
      } else if (type === 'puff') {
        pushParticle({
          type: 'puff', layer: 'front', x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20,
          vx: Math.cos(a) * sp * 0.35, vy: Math.sin(a) * sp * 0.35 - 20, size: 15 + Math.random() * 14,
          color: C.cream, t: 0, life: 0.32 + Math.random() * 0.22, alphaMax: 0.92,
        });
      } else {
        pushParticle({
          type: 'circle', layer: 'front', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
          size: 4 + Math.random() * 5, color: palette[(Math.random() * palette.length) | 0],
          t: 0, life: 0.3 + Math.random() * 0.3, gravity: 160, alphaMax: 1,
        });
      }
    }
  }

  function addText(x, y, text, color, size, life, vx, vy) {
    if (fx.texts.length >= MAX_TEXTS) fx.texts.shift();
    fx.texts.push({
      x, y, text: String(text), color: color || C.cream, size: size || 26, t: 0, life: life || 0.65,
      vx: vx === undefined ? (Math.random() - 0.5) * 48 : vx, vy: vy === undefined ? -78 - Math.random() * 36 : vy,
    });
  }

  function addDamageText(ev) {
    if (fx.texts.length >= MAX_TEXTS) fx.texts.shift();
    fx.texts.push({
      x: ev.x, y: ev.y, text: String(ev.value), color: ev.crit ? '#FFE66B' : '#FFFDF2',
      size: ev.crit ? (ev.boss ? 28 : 34) : (ev.boss ? 20 : 25), t: 0, life: ev.crit ? 0.82 : 0.62,
      vx: (Math.random() - 0.5) * 54, vy: -74 - Math.random() * 40, crit: !!ev.crit,
    });
  }

  function addBubbleBurst(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (45 + Math.random() * 130) * (power || 1);
      pushParticle({
        type: 'bubble', layer: 'front', x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 26,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 55,
        size: 5 + Math.random() * 7, color: i % 3 === 0 ? 'rgba(255,241,196,0.94)' : 'rgba(255,253,244,0.94)',
        t: 0, life: 0.42 + Math.random() * 0.36, gravity: -26, alphaMax: 0.95,
      });
    }
  }

  function addComicWord(text, x, y, size, tilt, color, life) {
    pushParticle({
      type: 'laugh', layer: 'front', text: text, x: x, y: y,
      vx: (Math.random() - 0.5) * 16, vy: -34, size: size || 30, tilt: tilt || 0,
      color: color || C.yellowHi, t: 0, life: life || 0.9, gravity: -12, alphaMax: 1,
    });
  }

  function addImpact(x, y, size, color) {
    pushParticle({
      type: 'impact', layer: 'front', x: x, y: y, vx: 0, vy: -8, size: size || 16,
      color: color || '#FFF3A8', rot: Math.random() * 3, t: 0, life: 0.22, alphaMax: 1,
    });
  }

  function addAfterimage(run) {
    const p = run.player;
    if (fx.afterimages.length >= 7) fx.afterimages.shift();
    fx.afterimages.push({ x: p.x, y: p.y, t: 0, life: 0.26, stretch: p.dashT > 0 });
  }

  function onKillFx(ev) {
    const et = ev.enemyType;
    addGroundRing(ev.x, ev.y, ev.radius * 0.4, ev.radius * (ev.boss ? 5 : 1.6), ev.boss ? 26 : 8, ev.boss ? C.yellow : C.cream, ev.boss ? 0.8 : 0.28, !!ev.boss);
    addBurst(ev.x, ev.y, ev.boss ? 40 : ev.elite ? 20 : 9, ev.boss ? [C.yellow, C.cream, C.coral, C.mint, C.sky] : null, ev.boss ? 1.7 : ev.elite ? 1.25 : 0.85, 'front');
    addBubbleBurst(ev.x, ev.y, ev.boss ? 14 : ev.elite ? 5 : 2, ev.boss ? 1.5 : 0.8);
    addImpact(ev.x, ev.y - 6, ev.boss ? 46 : ev.elite ? 30 : 18, ev.boss ? '#FFE66B' : '#FFF7E3');
    // 七种热梗怪各自的专属死亡反馈（不统一消失）
    if (!ev.boss) {
      const R = ev.radius;
      const push = (o) => pushParticle(o);
      if (et === 'bigfish') {
        // 鲸鱼娘：飞散的蓝色水花 + 白米饭粒
        addGroundRing(ev.x, ev.y, R * 0.5, R * 2.6, 14, '#7FB7FF', 0.5, true);
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 190;
          push({ type: 'circle', layer: 'front', x: ev.x, y: ev.y - 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, size: 4 + Math.random() * 4, color: i % 3 === 0 ? '#E8F4FF' : '#7EDBFF', t: 0, life: 0.55 + Math.random() * 0.25, gravity: 320, alphaMax: 1 });
        }
        for (let i = 0; i < 7; i++) {
          const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 130;
          push({ type: 'confetti', layer: 'front', x: ev.x, y: ev.y - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130, rot: Math.random() * 6, vr: 8, size: 3.4, color: '#FFFDF4', t: 0, life: 0.8, gravity: 380, alphaMax: 1 });
        }
      } else if (et === 'bananacat') {
        // 香蕉猫：夸张的蓝色泪水喷溅
        addGroundRing(ev.x, ev.y, R * 0.5, R * 2.2, 12, '#7EDBFF', 0.45, true);
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * Math.PI * 2, sp = 110 + Math.random() * 230;
          push({ type: 'circle', layer: 'front', x: ev.x, y: ev.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140, size: 4 + Math.random() * 5, color: i % 3 === 0 ? '#DFF6FF' : '#7EDBFF', t: 0, life: 0.6 + Math.random() * 0.3, gravity: 360, alphaMax: 1 });
        }
        addComicWord('哭哭…', ev.x, ev.y - 46, 22, -0.06, '#7EDBFF', 0.75);
      } else if (et === 'kangaroo') {
        // 肥嘟嘟袋鼠：夸张的弹性压缩
        addGroundRing(ev.x, ev.y, R * 0.4, R * 2.4, 16, '#FFD43B', 0.5, true);
        addGroundRing(ev.x, ev.y, R * 0.3, R * 1.7, 10, '#FFB0A8', 0.45, false);
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 160;
          push({ type: 'puff', layer: 'front', x: ev.x + Math.cos(a) * R * 0.4, y: ev.y + Math.sin(a) * R * 0.3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, size: 7, color: '#FFE27A', t: 0, life: 0.45, gravity: -40, alphaMax: 0.9 });
        }
      } else if (et === 'alien') {
        // 外星人：星系坍缩
        addGroundRing(ev.x, ev.y, R * 2.2, R * 0.3, 16, '#9B8CFF', 0.5, true);
        addGroundRing(ev.x, ev.y, R * 1.6, R * 0.2, 10, '#7EDBFF', 0.42, false);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2, rr0 = R * (0.8 + Math.random() * 0.8);
          push({ type: 'star', layer: 'front', x: ev.x + Math.cos(a) * rr0, y: ev.y + Math.sin(a) * rr0, vx: -Math.cos(a) * 180, vy: -Math.sin(a) * 180, rot: a, vr: 6, size: 6, color: i % 2 ? '#C7A6FF' : '#FFF3A8', t: 0, life: 0.5, alphaMax: 1 });
        }
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * Math.PI * 2;
          push({ type: 'circle', layer: 'front', x: ev.x + Math.cos(a) * R * 0.6, y: ev.y + Math.sin(a) * R * 0.6, vx: -Math.cos(a) * 120, vy: -Math.sin(a) * 120, size: 5, color: '#4A3A8C', t: 0, life: 0.42, alphaMax: 0.9 });
        }
      } else if (et === 'stickman') {
        // 木棍人：碎成木屑
        addGroundRing(ev.x, ev.y, R * 0.5, R * 2.0, 10, '#C08A58', 0.42, true);
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 210;
          push({ type: 'confetti', layer: 'front', x: ev.x, y: ev.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130, rot: Math.random() * 6, vr: 12, size: 4 + Math.random() * 2.5, color: i % 3 === 0 ? '#D9A26B' : i % 3 === 1 ? '#B5773C' : '#8A5A2B', t: 0, life: 0.7 + Math.random() * 0.3, gravity: 460, alphaMax: 1 });
        }
        addText(ev.x, ev.y - 40, '碎了!', '#D9A26B', 22, 0.6, 0, -34);
      } else if (et === 'shielddog') {
        // 刀盾狗：刀和盾分别弹飞
        for (const sx of [-1, 1]) {
          push({ type: sx < 0 ? 'knife' : 'shield', layer: 'front', x: ev.x, y: ev.y - 10, vx: sx * (150 + Math.random() * 80), vy: -230 - Math.random() * 60, rot: Math.random() * 6, vr: sx * 12, size: sx < 0 ? 13 : 15, t: 0, life: 1.0, gravity: 620, alphaMax: 1 });
        }
        addGroundRing(ev.x, ev.y, R * 0.4, R * 2.0, 10, '#7FCB7A', 0.42, true);
        for (let i = 0; i < 6; i++) {
          const a = Math.random() * Math.PI * 2;
          push({ type: 'puff', layer: 'front', x: ev.x, y: ev.y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110 - 60, size: 7, color: '#B8E8B0', t: 0, life: 0.45, alphaMax: 0.9 });
        }
      } else if (et === 'sharkshoe') {
        // 耐克鲨鱼：运动鞋残影 + 蓝色冲击
        addGroundRing(ev.x, ev.y, R * 0.5, R * 2.6, 16, '#3B7BE8', 0.55, true);
        addGroundRing(ev.x, ev.y, R * 0.4, R * 1.8, 10, '#FFFFFF', 0.42, false);
        for (let i = 0; i < 4; i++) {
          push({ type: 'footprint', layer: 'ground', x: ev.x + (i - 1.5) * 22, y: ev.y + 12, vx: (i - 1.5) * 40, vy: 20, rot: (i - 1.5) * 0.25, size: 11, color: 'rgba(59,123,232,0.75)', t: 0, life: 1.3, alphaMax: 1 });
        }
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2, sp = 130 + Math.random() * 190;
          push({ type: 'circle', layer: 'front', x: ev.x, y: ev.y - 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, size: 5, color: i % 2 ? '#3B7BE8' : '#7EDBFF', t: 0, life: 0.5, gravity: 220, alphaMax: 1 });
        }
        addComicWord('溜了溜了!', ev.x, ev.y - 48, 22, 0.05, '#7EDBFF', 0.75);
      }
    }
    if (ev.elite) {
      addText(ev.x, ev.y - 56, '+' + ev.score, C.yellow, 32, 0.95, 0, -64);
      audio.playSfx('levelup');
    } else if (ev.boss) {
      audio.playSfx('explode');
      audio.playSfx('boss_roar');
      fx.hitStop = Math.max(fx.hitStop, 0.16);
      fx.zoomPunch = Math.max(fx.zoomPunch, 0.8);
      fx.flash = Math.max(fx.flash, 0.38);
    } else {
      audio.playSfx('hit');
      fx.hitStop = Math.max(fx.hitStop, 0.018);
    }
  }

  function onRollWaveFx(ev) {
    audio.playSfx('roll_wave');
    const R = ev.radius;
    addGroundRing(ev.x, ev.y, R * 0.56, R * 0.5, 22, C.yellow, 0.46, true);
    addGroundRing(ev.x, ev.y, R * 0.46, R * 0.58, 13, C.cream, 0.54, false);
    addGroundRing(ev.x, ev.y, R * 0.34, R * 0.46, 10, '#FF9B4A', 0.4, false);
    addBurst(ev.x, ev.y, 7, [C.yellow, C.yellowHi, C.cream, '#FF9B4A'], 1.0, 'front');
    addBubbleBurst(ev.x, ev.y, 3, 0.9);
    const words = ['哈哈哈', '笑到打滚!', '嘎嘎嘎', '笑不活了'];
    const a = ev.index * 1.3 + 0.5;
    addComicWord(words[ev.index % words.length], ev.x + Math.cos(a) * R * 0.55, ev.y + Math.sin(a) * R * 0.42 - 20, 28 + (ev.index % 2) * 4, (ev.index % 2 ? 0.12 : -0.12), ev.index % 2 ? C.cream : C.yellowHi, 0.78);
    fx.hitStop = Math.max(fx.hitStop, 0.03);
    fx.zoomPunch = Math.max(fx.zoomPunch, 0.32);
  }

  function onUltBlastFx(ev) {
    audio.playSfx('ult_blast');
    const R = ev.radius;
    addGroundRing(ev.x, ev.y, R * 0.28, R * 0.78, 28, C.yellow, 0.62, true);
    addGroundRing(ev.x, ev.y, R * 0.2, R * 0.88, 16, C.cream, 0.7, false);
    addGroundRing(ev.x, ev.y, R * 0.14, R * 0.66, 12, '#FF9B4A', 0.52, false);
    addGroundRing(ev.x, ev.y, R * 0.1, R * 0.96, 10, C.mint, 0.8, false);
    addBurst(ev.x, ev.y, 26, [C.yellow, C.yellowHi, C.cream, '#FF9B4A', C.mint, C.sky], 1.6, 'front');
    addBubbleBurst(ev.x, ev.y, 14, 1.5);
    addComicWord('笑翻了！！！', ev.x, ev.y - 126, 48, -0.06, C.yellowHi, 1.0);
    addComicWord('哈哈哈哈！', ev.x - 120, ev.y - 50, 34, 0.14, C.cream, 0.95);
    fx.hitStop = Math.max(fx.hitStop, 0.17);
    fx.zoomPunch = Math.max(fx.zoomPunch, 0.95);
    fx.flash = Math.max(fx.flash, 0.5);
  }

  function processEvents() {
    const run = detail.run;
    if (!run) return;
    const events = drainEvents(run);
    for (const ev of events) {
      switch (ev.type) {
        case 'shoot':
          audio.playSfx(ev.manual ? 'attack' : 'shoot');
          if (ev.manual) {
            pushParticle({ type: 'bubble', layer: 'front', x: ev.x, y: ev.y, vx: Math.cos(ev.angle) * 90, vy: Math.sin(ev.angle) * 90 - 20, size: 5, t: 0, life: 0.22, alphaMax: 0.9 });
          }
          break;
        case 'damage': {
          addDamageText(ev);
          audio.playSfx('hit');
          if (ev.blocked) addText(ev.x, ev.y - 22, '格挡', '#D7DEE8', 21, 0.45, 0, -26);
          addImpact(ev.x, ev.y, ev.crit ? 24 : (ev.boss ? 12 : 15), ev.crit ? '#FFE66B' : (ev.blocked ? '#D7DEE8' : '#FFF7E3'));
          const kx = ev.dx || 0, ky = ev.dy || -1;
          pushParticle({ type: 'circle', layer: 'front', x: ev.x, y: ev.y, vx: kx * 110 + (Math.random() - 0.5) * 60, vy: ky * 110 - 40, size: ev.crit ? 6 : 4.5, color: ev.crit ? '#FFE66B' : '#FFF3C4', t: 0, life: 0.24, gravity: 160, alphaMax: 1 });
          if (ev.source === 'bullet' || ev.source === 'dash') fx.hitStop = Math.max(fx.hitStop, ev.crit ? 0.028 : 0.013);
          break;
        }
        case 'kill':
          onKillFx(ev);
          if (ev.combo >= 3) fx.comboWordT = Math.min(fx.comboWordT, 0.35);
          break;
        case 'hurt':
          fx.hurtT = 0.34;
          fx.hurtStarT = 0.9;
          fx.dazeT = 1.5;
          fx.hitStop = Math.max(fx.hitStop, 0.06);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.3);
          addText(ev.x, ev.y - 10, '-' + ev.value, C.coral, ev.reduced ? 26 : 31, 0.85);
          addImpact(run.player.x, run.player.y - 20, 30, '#FF9B8A');
          addBurst(run.player.x, run.player.y, 7, ['#FF6B7A', '#FFF7E3', '#FF9B4A'], 0.9, 'front');
          addComicWord(ev.slank ? '不疼~' : '哎哟!', run.player.x, run.player.y - 112, 28, 0.05, ev.slank ? '#D8F7FF' : C.coral, 0.7);
          audio.playSfx('hurt');
          break;
        case 'bubbleBlock':
          audio.playSfx('bubble_block');
          fx.hitStop = Math.max(fx.hitStop, 0.035);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.35);
          addGroundRing(ev.x, ev.y, 18, 112, 12, '#CFF5FF', 0.42, true);
          addGroundRing(ev.x, ev.y, 12, 70, 8, C.cream, 0.36, false);
          addBubbleBurst(ev.x, ev.y, 7, 1.1);
          addImpact(ev.x, ev.y, 26, '#DFF8FF');
          addComicWord(ev.count > 0 ? '奶泡挡刀！' : '奶泡碎了！', ev.x, ev.y - 106, 28, -0.05, '#D8F7FF', 0.85);
          break;
        case 'heal':
          if (ev.value > 0) {
            addText(run.player.x, run.player.y - 56, '+' + ev.value + ' 生命', '#B9F2A8', 28, 0.9);
            addBurst(run.player.x, run.player.y, ev.button ? 9 : 4, ['#FF6B7A', '#FF8FB1', '#FFF7E3', '#B9F2A8'], ev.button ? 1.0 : 0.65, 'front', 'heart');
            addGroundRing(run.player.x, run.player.y, 20, 96, 9, '#B9F2A8', 0.42, true);
            audio.playSfx('heal');
          }
          break;
        case 'thunder': {
          const pts = ev.points || [];
          for (let i = 0; i < pts.length - 1; i++) {
            fx.lines.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[i + 1].x, y2: pts[i + 1].y, t: 0, life: 0.22 });
          }
          if (pts.length > 1) {
            const last = pts[pts.length - 1];
            addImpact(last.x, last.y, 18, '#BFF3FF');
            addBurst(last.x, last.y, 5, ['#8ADFFF', '#FFFFFF', '#FFE27A'], 0.8, 'front', 'star');
          }
          audio.playSfx('hit');
          break;
        }
        case 'nova':
          addGroundRing(ev.x, ev.y, ev.radius, -ev.radius, 14, '#BFF3FF', 0.5, true);
          addGroundRing(ev.x, ev.y, ev.radius * 0.8, -ev.radius * 0.8, 8, '#FFFFFF', 0.38, false);
          addBurst(ev.x, ev.y, 10, ['#BFF3FF', '#FFFFFF', '#8ADFFF'], 1.1, 'front', 'star');
          audio.playSfx('bubble_block');
          break;
        case 'revive':
          pushBanner('免死复活！', '回复 60% 生命并震开周围敌人', 2.0, 'teal');
          addGroundRing(ev.x, ev.y, 260, -260, 16, '#FFE27A', 0.55, true);
          addGroundRing(ev.x, ev.y, 170, -170, 10, '#FFF7E3', 0.42, false);
          addBurst(ev.x, ev.y, 16, ['#FFE27A', '#FFF7E3', '#FF8FB1', '#B9F2A8'], 1.2, 'front', 'star');
          addImpact(ev.x, ev.y - 20, 34, '#FFE27A');
          fx.flash = Math.max(fx.flash, 0.2);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.4);
          audio.playSfx('heal');
          break;
        case 'pickup': audio.playSfx('pickup'); break;
        case 'buffPickup':
          audio.playSfx('heal');
          addComicWord('奶糖增益!', run.player.x, run.player.y - 108, 29, -0.04, '#FFE27A', 0.95);
          addGroundRing(run.player.x, run.player.y, 18, 120, 10, '#FF8FB1', 0.4, true);
          addBurst(run.player.x, run.player.y, 10, ['#FF8FB1', '#FFD43B', C.cream, C.sky], 1.0, 'front', 'star');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.3);
          break;
        case 'act':
          pushBanner(ev.name, ev.sub, 2.4, ev.act >= 2 ? 'coral' : ev.act === 1 ? 'teal' : 'cream');
          audio.playSfx('choose');
          fx.actFlash = 0.65;
          fx.flash = Math.max(fx.flash, 0.1);
          break;
        case 'biome': {
          const b = ev.biome || 0;
          const tone = b === 1 ? 'teal' : b === 4 ? 'coral' : b === 2 ? 'cream' : b === 3 ? 'teal' : b === 5 ? 'coral' : 'cream';
          pushBanner(ev.name, ev.sub, 2.2, tone);
          audio.playSfx('choose');
          fx.actFlash = Math.max(fx.actFlash, 0.35);
          fx.flash = Math.max(fx.flash, 0.08);
          break;
        }
        case 'eventStart': {
          const tone = ev.tone || (ev.kind === 'surge' || ev.kind === 'frenzy' ? 'coral' : ev.kind === 'storm' ? 'teal' : 'cream');
          pushBanner(ev.name, ev.sub, Math.min(2.8, ev.dur || 2.2), tone);
          audio.playSfx(ev.kind === 'airdrop' ? 'heal' : 'choose');
          fx.flash = Math.max(fx.flash, 0.12);
          fx.actFlash = Math.max(fx.actFlash, 0.4);
          if (ev.kind === 'airdrop' && ev.x !== undefined) {
            addGroundRing(ev.x, ev.y, 24, 190, 14, '#FFD43B', 0.5, true);
            addBurst(ev.x, ev.y, 10, [C.yellow, C.cream, C.sky], 1.0, 'front', 'star');
          }
          break;
        }
        case 'eventEnd':
          pushBanner(ev.name + ' 结束', '奖励已送达：+' + (ev.bonus || 0) + ' 分 + 补给箱', 1.9, 'cream');
          audio.playSfx('heal');
          addGroundRing(run.player.x, run.player.y, 24, 180, 12, C.yellow, 0.5, true);
          addBurst(run.player.x, run.player.y, 10, [C.yellow, C.cream, C.mint], 1.0, 'front', 'star');
          break;
        case 'eventWave': break;
        case 'hazardWarn': {
          audio.playSfx('enemy_shoot');
          const hm = HZ_META[ev.hzKind] || HZ_META.cream;
          addText(ev.x, ev.y - ev.radius * 0.5, hm.name + '!', hm.col, 24, 0.7);
          break;
        }
        case 'hazardStart': {
          const hm = HZ_META[ev.hzKind] || HZ_META.cream;
          if (ev.friendly) break;
          if (ev.hzKind === 'puddle') {
            addGroundRing(ev.x, ev.y, 14, ev.radius, 8, hm.col, 0.34, true);
            break;
          }
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, ev.radius * 0.3, ev.radius, 12, hm.col, 0.4, true);
          break;
        }
        case 'airdropPickup':
          audio.playSfx('heal');
          addComicWord('空投到手!', run.player.x, run.player.y - 112, 32, -0.04, C.yellowHi, 0.95);
          addGroundRing(run.player.x, run.player.y, 20, 160, 12, '#FFD43B', 0.45, true);
          addBurst(run.player.x, run.player.y, 14, [C.yellow, C.cream, C.mint, C.sky, C.coral], 1.1, 'front', 'star');
          if (ev.heal > 0) addText(run.player.x, run.player.y - 58, '+' + ev.heal + ' 生命', '#B9F2A8', 27, 0.85);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.35);
          break;
        case 'chain': {
          fx.lines.push({ x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, t: 0, life: 0.16 });
          addImpact(ev.x2, ev.y2, 13, '#BFF3FF');
          audio.playSfx('hit');
          break;
        }
        case 'bomberFuse':
          audio.playSfx('enemy_shoot');
          addText(ev.x, ev.y - 44, '嘶——', '#FFB347', 22, 0.6, 0, -26);
          break;
        case 'bomberExplode':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 20, ev.radius, 20, '#FF8A3D', 0.5, true);
          addBurst(ev.x, ev.y, 16, ['#FF8A3D', '#FFD43B', '#FFF3C4', C.cream], 1.3, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.04);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.38);
          fx.flash = Math.max(fx.flash, 0.1);
          break;
        case 'split':
          addBurst(ev.x, ev.y, 8, ['#7BE07B', '#B8F2A8', C.cream], 0.85, 'front');
          break;
        case 'sniperAim':
          audio.playSfx('boss_cast');
          addText(ev.x, ev.y - 56, '锁定!', '#FFD0D0', 23, 0.8, 0, -30);
          break;
        case 'supportPulse':
          addGroundRing(ev.x, ev.y, 24, ev.radius, 16, '#FFE27A', 0.42, true);
          addGroundRing(ev.x, ev.y, 16, ev.radius * 0.8, 9, '#C7A6FF', 0.4, false);
          audio.playSfx('heal');
          break;
        case 'mechanism':
          if (ev.effect === 'slow') {
            addComicWord('黏住啦…', ev.x, ev.y - 70, 24, -0.05, C.cream, 0.8);
            addBubbleBurst(ev.x, ev.y - 20, 2, 0.5);
          } else if (ev.effect === 'wind') {
            addComicWord('顺风起飞!', ev.x, ev.y - 70, 26, 0.04, '#D8FBFF', 0.85);
            addBubbleBurst(ev.x, ev.y, 4, 0.8);
            audio.playSfx('dash');
          }
          break;
        case 'dashPadLink':
          audio.playSfx('boing');
          addGroundRing(ev.x, ev.y, 30, 230, 20, '#8ADFFF', 0.52, true);
          addBurst(ev.x, ev.y, 12, [C.sky, C.mint, C.yellow, C.cream], 1.25, 'front');
          addComicWord('连携弹飞!', ev.x, ev.y - 112, 32, -0.05, C.sky, 0.9);
          fx.hitStop = Math.max(fx.hitStop, 0.045);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.42);
          break;
        case 'padBounce':
          audio.playSfx('boing');
          addGroundRing(ev.x, ev.y, 26, ev.kind === 'soda' ? 200 : 170, 18, ev.kind === 'soda' ? '#FF9FC4' : '#9BEA94', 0.48, true);
          addGroundRing(ev.x, ev.y, 18, (ev.kind === 'soda' ? 200 : 170) * 0.8, 10, C.cream, 0.42, false);
          addBubbleBurst(ev.x, ev.y, 6, 1.1);
          addBurst(ev.x, ev.y, 8, [C.mint, C.yellow, C.cream, '#FF9FC4'], 1.05, 'front');
          addComicWord(ev.kind === 'soda' ? '汽水弹射!' : '荷叶弹飞!', ev.x, ev.y - 104, 30, 0.05, C.yellowHi, 0.85);
          fx.hitStop = Math.max(fx.hitStop, 0.03);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.32);
          break;
        case 'firecracker':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 24, ev.radius, 24, '#FFB14A', 0.5, true);
          addGroundRing(ev.x, ev.y, 16, ev.radius * 0.8, 12, C.cream, 0.42, false);
          addBurst(ev.x, ev.y, 16, ['#FF7A5C', '#FFD43B', C.cream, '#FFE27A'], 1.4, 'front');
          addBubbleBurst(ev.x, ev.y, 4, 1.2);
          addComicWord('噼里啪啦!', ev.x, ev.y - 112, 34, -0.06, '#FFE27A', 0.9);
          fx.hitStop = Math.max(fx.hitStop, 0.05);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.45);
          fx.flash = Math.max(fx.flash, 0.14);
          break;
        case 'breakableHit':
          audio.playSfx('hit');
          addImpact(ev.x, ev.y - 12, 16, '#FFF3A8');
          pushParticle({
            type: 'confetti', layer: 'front', x: ev.x, y: ev.y - 10,
            vx: (Math.random() - 0.5) * 130, vy: -80 - Math.random() * 50,
            rot: Math.random() * 6, vr: 9, size: 4.5, color: ev.kind === 'jar' ? '#FF9FC4' : '#C08A58',
            t: 0, life: 0.36, gravity: 220, alphaMax: 1,
          });
          break;
        case 'breakableBreak':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 14, 96, 10, ev.kind === 'jar' ? '#FF9FC4' : '#FFD43B', 0.34, true);
          addBurst(ev.x, ev.y, 12, ev.kind === 'jar' ? ['#FF9FC4', '#FFD43B', '#7FE3C4', C.cream] : ['#C08A58', '#FFD43B', C.cream], 1.0, 'front');
          addComicWord(ev.kind === 'jar' ? '糖果罐碎啦!' : '奶箱打开!', ev.x, ev.y - 70, 25, 0.04, C.cream, 0.8);
          fx.hitStop = Math.max(fx.hitStop, 0.022);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.2);
          break;
        case 'levelup':
          if (fx.pendingLevelT <= 0) {
            fx.pendingLevelT = 0.42;
            fx.levelJumpT = 0.5;
            fx.zoomPunch = Math.max(fx.zoomPunch, 0.3);
            fx.stopBounce = 0;
            addGroundRing(run.player.x, run.player.y, 28, 220, 16, C.yellow, 0.55, true);
            addGroundRing(run.player.x, run.player.y, 18, 150, 10, C.cream, 0.6, false);
            addBurst(run.player.x, run.player.y, 16, [C.yellow, C.yellowHi, C.mint, C.sky, C.coral], 1.15, 'front', 'star');
            addBubbleBurst(run.player.x, run.player.y, 8, 1.0);
            addComicWord('升级啦！', run.player.x, run.player.y - 130, 36, -0.04, C.yellowHi, 0.72);
            addText(run.player.x, run.player.y - 76, '生命上限 +4', '#FF9FC4', 22, 0.85);
            audio.playSfx('levelup');
          }
          break;
        case 'upgrade': break;
        case 'skillUnlock':
          audio.playSfx('levelup');
          addComicWord('自动解锁：' + ev.name + '!', run.player.x, run.player.y - 118, 28, -0.03, '#FFE27A', 0.95);
          addGroundRing(run.player.x, run.player.y, 22, 170, 14, '#FFE27A', 0.5, true);
          addBurst(run.player.x, run.player.y, 10, ['#FFE27A', '#FFD43B', '#FFF7E3'], 0.95, 'front', 'star');
          break;
        case 'dash':
          audio.playSfx('dash');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.42);
          addGroundRing(ev.x, ev.y, 22, 120, 12, '#8ADFFF', 0.34, true);
          addBubbleBurst(ev.x, ev.y, 5, 1.0);
          addAfterimage(run);
          break;
        case 'dashHit':
          audio.playSfx('hit');
          fx.hitStop = Math.max(fx.hitStop, 0.035);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.3);
          addImpact(ev.x, ev.y, 28, '#FFF3A8');
          addBurst(ev.x, ev.y, 6, [C.yellow, C.cream, C.sky], 1.0, 'front');
          addAfterimage(run);
          break;
        case 'dashEnd':
          audio.playSfx('boing');
          if (ev.wave) {
            addGroundRing(ev.x, ev.y, ev.radius * 0.32, ev.radius * 0.72, 18, C.mint, 0.46, true);
            addGroundRing(ev.x, ev.y, ev.radius * 0.22, ev.radius * 0.8, 10, C.cream, 0.52, false);
            addBubbleBurst(ev.x, ev.y, 6, 1.2);
            addBurst(ev.x, ev.y, 8, [C.mint, C.yellow, C.cream], 1.0, 'front');
            addComicWord('肚皮弹弹！', ev.x, ev.y - 112, 30, 0.05, C.cream, 0.8);
            fx.hitStop = Math.max(fx.hitStop, 0.035);
            fx.zoomPunch = Math.max(fx.zoomPunch, 0.38);
          } else {
            addGroundRing(ev.x, ev.y, 20, 70, 8, 'rgba(255,247,227,0.8)', 0.3, false);
          }
          fx.stopBounce = 0.36;
          break;
        case 'rollStart':
          audio.playSfx('roll_start');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.32);
          fx.stopBounce = 0;
          addComicWord('哈哈哈哈！', ev.x, ev.y - 122, 34, -0.07, C.yellowHi, 0.85);
          addBubbleBurst(ev.x, ev.y, 5, 1.0);
          addGroundRing(ev.x, ev.y, 26, 130, 12, C.yellow, 0.42, true);
          addAfterimage(run);
          break;
        case 'rollWave':
          onRollWaveFx(ev);
          for (let i = 0; i < 3; i++) {
            const a = ev.index * 1.3 + i * 2.1 + 0.4;
            addBubbleBurst(ev.x + Math.cos(a) * ev.radius * 0.6, ev.y + Math.sin(a) * ev.radius * 0.6, 1, 0.8);
          }
          break;
        case 'slankStart':
          audio.playSfx('slank_start');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.22);
          addGroundRing(ev.x, ev.y, 24, 170, 12, '#C7A6FF', 0.5, true);
          addBubbleBurst(ev.x, ev.y, 4, 0.65);
          addComicWord('随便吧…', ev.x - 78, ev.y - 108, 30, -0.12, C.cream, 1.25);
          addComicWord('毁灭吧…', ev.x + 68, ev.y - 138, 30, 0.1, C.yellowHi, 1.35);
          break;
        case 'slankEnd':
          audio.playSfx('slank_end');
          addGroundRing(ev.x, ev.y, ev.radius * 0.32, ev.radius * 0.72, 18, '#C7A6FF', 0.46, true);
          addGroundRing(ev.x, ev.y, ev.radius * 0.22, ev.radius * 0.86, 10, C.cream, 0.52, false);
          addBurst(ev.x, ev.y, 12, [C.yellow, C.cream, C.mint, '#C7A6FF'], 1.15, 'front', 'star');
          addBubbleBurst(ev.x, ev.y, 6, 1.1);
          addComicWord('弹起来啦！', ev.x, ev.y - 112, 32, 0.05, C.yellowHi, 0.82);
          fx.hitStop = Math.max(fx.hitStop, 0.045);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.42);
          fx.stopBounce = 0;
          break;
        case 'rageStart':
          audio.playSfx('rage_start');
          fx.flash = Math.max(fx.flash, 0.16);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          fx.stopBounce = 0;
          addGroundRing(ev.x, ev.y, 28, 190, 16, '#FF8A7A', 0.5, true);
          addGroundRing(ev.x, ev.y, 18, 130, 10, C.yellow, 0.46, false);
          addBubbleBurst(ev.x, ev.y, 10, 1.3);
          addBurst(ev.x, ev.y, 12, ['#FF8A7A', C.yellow, C.cream], 1.2, 'front');
          addComicWord('蛙蛙暴走!!', ev.x, ev.y - 128, 40, -0.05, '#FFE27A', 1.0);
          fx.hitStop = Math.max(fx.hitStop, 0.05);
          break;
        case 'rageEnd':
          audio.playSfx('exhaust');
          addComicWord('累麻了…', ev.x, ev.y - 118, 28, 0.04, C.cream, 0.95);
          fx.stopBounce = 0.3;
          break;
        case 'ultCharge':
          audio.playSfx('ult_charge');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.28);
          addComicWord('哈哈哈哈哈哈！', ev.x, ev.y - 146, 40, -0.05, C.yellowHi, 0.86);
          addBubbleBurst(ev.x, ev.y, 6, 0.9);
          break;
        case 'ultBlast':
          onUltBlastFx(ev);
          break;
        case 'ultEnd':
          audio.playSfx('exhaust');
          addComicWord('笑没气了…', ev.x, ev.y - 112, 28, 0.04, C.cream, 0.9);
          fx.stopBounce = 0.32;
          break;
        case 'comboLaugh': {
          audio.playSfx('combo_laugh');
          addGroundRing(ev.x, ev.y, 18 + ev.tier * 8, 90 + ev.tier * 36, 9 + ev.tier * 2, C.yellow, 0.42, true);
          addBurst(ev.x, ev.y, 5 + ev.tier * 4, [C.yellow, C.yellowHi, C.cream, C.coral], 0.9 + ev.tier * 0.15, 'front', 'star');
          const phrases = ['哈哈哈哈！', '笑不活了！！', '救命笑岔气啦！！！', '连击破百！笑翻全场！！！'];
          const sizes = [34, 40, 46, 54];
          const tierIdx = Math.max(0, Math.min(3, (ev.tier || 1) - 1));
          addComicWord(phrases[tierIdx], run.player.x, run.player.y - 132 - ev.tier * 8, sizes[tierIdx], (ev.tier % 2 ? 0.07 : -0.07), ev.tier >= 2 ? '#FFE27A' : C.yellowHi, 1.0);
          fx.hitStop = Math.max(fx.hitStop, 0.022);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.25 + ev.tier * 0.1);
          fx.comboTierShown = ev.tier;
          break;
        }
        case 'comboMilestone': {
          audio.playSfx(ev.tier >= 3 ? 'victory' : 'combo_laugh');
          const big = ev.tier >= 3;
          addGroundRing(ev.x, ev.y, 30, big ? 320 : 200, big ? 24 : 14, big ? '#FF9B4A' : C.yellow, 0.6, true);
          addGroundRing(ev.x, ev.y, 20, big ? 240 : 140, 10, C.cream, 0.55, false);
          addBurst(ev.x, ev.y, big ? 26 : 12, [C.yellow, C.yellowHi, C.cream, C.coral, C.sky], big ? 1.5 : 1.0, 'front', 'star');
          addComicWord(ev.threshold + ' COMBO!', ev.x, ev.y - 42, big ? 42 : 32, -0.05, '#FFE27A', 1.15);
          addText(run.player.x, run.player.y - 150, '+' + ev.score + ' 分', C.yellowHi, 30, 0.95, 0, -58);
          if (ev.tier >= 4) { fx.flash = Math.max(fx.flash, 0.35); fx.hitStop = Math.max(fx.hitStop, 0.12); fx.zoomPunch = Math.max(fx.zoomPunch, 0.8); }
          else if (big) { fx.flash = Math.max(fx.flash, 0.16); fx.hitStop = Math.max(fx.hitStop, 0.06); fx.zoomPunch = Math.max(fx.zoomPunch, 0.5); }
          break;
        }
        case 'comboHalf':
          addComicWord('连击减半', run.player.x, run.player.y - 104, 24, 0.05, '#FFD0D0', 0.75);
          break;
        case 'comboEnd': break;
        case 'heatUp':
          audio.playSfx('choose');
          addComicWord('热度 ' + ['', '升温', '沸腾', '狂热', '爆表'][ev.tier] + ' x' + ev.mult.toFixed(2), run.player.x, run.player.y - 116, 28, -0.04, '#FF9B4A', 0.95);
          addGroundRing(run.player.x, run.player.y, 22, 150 + ev.tier * 26, 12, '#FF6B7A', 0.46, true);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.24 + ev.tier * 0.06);
          break;
        case 'heatDown':
          addText(run.player.x, run.player.y - 92, '热度回落 x' + ev.mult.toFixed(2), '#FFD0D0', 22, 0.8, 0, -34);
          break;
        case 'infect': {
          audio.playSfx('infect');
          addGroundRing(ev.x, ev.y, ev.radius * 0.3, ev.radius * 0.72, 14, '#FFE27A', 0.44, true);
          addGroundRing(ev.x, ev.y, ev.radius * 0.2, ev.radius * 0.82, 8, C.cream, 0.5, false);
          addBubbleBurst(ev.x, ev.y, 7, 1.0);
          addBurst(ev.x, ev.y, 6, [C.yellow, C.yellowHi, C.cream], 0.9, 'front');
          const words = ['笑死我了!', '这也能传染?', '噗哈哈哈哈'];
          addComicWord(words[(ev.chain || 0) % words.length], ev.x, ev.y - 72, 27, (Math.random() - 0.5) * 0.2, C.yellowHi, 0.78);
          fx.hitStop = Math.max(fx.hitStop, 0.016);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.16);
          break;
        }
        case 'regen':
          pushParticle({ type: 'plus', layer: 'front', x: run.player.x + (Math.random() - 0.5) * 40, y: run.player.y - 72, vx: 0, vy: -42, size: 6.5, color: '#9BEA94', t: 0, life: 0.55, gravity: -10, alphaMax: 1 });
          break;
        case 'lowHp':
          addComicWord('要没血了…', ev.x, ev.y - 122, 28, 0.05, C.coral, 1.15);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.12);
          break;
        case 'bubbleRegen':
          audio.playSfx('bubble_regen');
          addBubbleBurst(run.player.x, run.player.y, 3, 0.6);
          break;
        case 'enemyShoot': audio.playSfx('enemy_shoot'); break;
        case 'pufferInflate':
          audio.playSfx('boss_cast');
          addText(ev.x, ev.y - 80, '鼓气…', C.cream, 26, 0.72, 0, -40);
          break;
        case 'ringFire': audio.playSfx('boss_cast'); break;
        case 'bossCast':
          audio.playSfx(ev.kind === 'charge' || ev.kind === 'dash' || ev.kind === 'punch' ? 'boss_roar' : 'boss_cast');
          if (ev.kind === 'shock' || ev.kind === 'wing') {
            addText(ev.x, ev.y - (ev.radius || 200) - 24, ev.kind === 'shock' ? '奶蛋冲击波!' : '翅膀冲击!', '#FFF3A8', 26, 0.85, 0, -26);
          } else if (ev.kind === 'chaos') addText(ev.x, ev.y - 96, '混乱弹幕!', '#FFD43B', 25, 0.8, 0, -26);
          else if (ev.kind === 'clones') addText(ev.x, ev.y - 96, '奶蛋分身!', '#FFF3A8', 25, 0.8, 0, -26);
          else if (ev.kind === 'dash') addText(ev.x, ev.y - 96, '搞怪冲刺!', '#FF9B8A', 25, 0.8, 0, -26);
          else if (ev.kind === 'bless') addText(ev.x, ev.y - 110, '天使祝福!', '#FFF3A8', 25, 0.8, 0, -26);
          else if (ev.kind === 'summon') addText(ev.x, ev.y - 110, '天使召唤!', '#FFF3A8', 25, 0.8, 0, -26);
          else if (ev.kind === 'light') addText(ev.x, ev.y - 110, '圣光轰炸!', '#FFF3A8', 25, 0.8, 0, -26);
          else if (ev.kind === 'charge') addText(ev.x, ev.y - 110, '肌肉冲锋!', '#FFB347', 25, 0.8, 0, -26);
          else if (ev.kind === 'punch') addText(ev.x, ev.y - 110, '猛男重拳!', '#FFB347', 25, 0.8, 0, -26);
          else if (ev.kind === 'combo') addText(ev.x, ev.y - 110, '连续重击!', '#FFB347', 25, 0.8, 0, -26);
          else if (ev.kind === 'slam') { /* 落点由 hazard 反馈 */ }
          break;
        case 'bossWarn':
          pushBanner('警告！' + (ev.name || '奶氏 Boss') + ' 即将登场', '独立 Boss 战即将开始 · 保持移动和攻击', 1.9, 'boss');
          audio.playSfx('boss_cast');
          fx.flash = Math.max(fx.flash, 0.1);
          break;
        case 'bossSpawn': {
          const bn = ev.name || '奶氏 Boss';
          const subs = { naidan: '看准弹幕空隙，认准带标记的本体', naitianshi: '优先击杀，解除怪物祝福', naigema: '躲开重击与冲锋，抓住硬直反击' };
          if ((ev.tier || 1) > 1) pushBanner('奶氏家族 · ' + bn + ' 再度登场！', '第 ' + ev.tier + ' 位 Boss · ' + (subs[ev.boss] || '小心技能预警'), 2.9, 'boss');
          else pushBanner('奶氏家族 · ' + bn + ' 来袭！', subs[ev.boss] || '小心技能预警 · 击败获得稀有强化', 3.0, 'boss');
          audio.bgm('boss');
          audio.playSfx('boss_roar');
          addGroundRing(ev.x, ev.y, 40, 460, 22, '#FF6B7A', 0.72, true);
          addGroundRing(ev.x, ev.y, 28, 320, 14, C.yellow, 0.6, false);
          addBurst(ev.x, ev.y, 20, [C.yellow, C.cream, C.coral, '#FF9B4A'], 1.4, 'front', 'star');
          fx.hitStop = Math.max(fx.hitStop, 0.07);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.6);
          fx.flash = Math.max(fx.flash, 0.22);
          fx.arenaMorph = 1;
          fx.arenaCx = ev.x;
          fx.arenaCy = ev.y;
          break;
        }
        case 'bossDown': {
          pushBanner((ev.name || '奶氏 Boss') + ' 被击败！', (ev.rewardText ? ev.rewardText + ' · ' : '') + '+' + (ev.bonus || 0) + ' 分 · 稀有强化 +1', 3.0, 'cream');
          audio.bgm('battle');
          audio.playSfx('victory');
          addGroundRing(ev.x, ev.y, 40, 520, 28, C.yellow, 0.85, true);
          addGroundRing(ev.x, ev.y, 28, 360, 18, C.cream, 0.75, false);
          addGroundRing(ev.x, ev.y, 20, 240, 12, '#FF9B4A', 0.6, false);
          addBurst(ev.x, ev.y, 34, [C.yellow, C.cream, C.coral, C.mint, C.sky, '#FF9B4A'], 1.7, 'front', 'star');
          addBubbleBurst(ev.x, ev.y, 14, 1.4);
          addComicWord('奶氏家族 认输了!', ev.x, ev.y - 120, 36, -0.05, C.yellowHi, 1.2);
          fx.hitStop = Math.max(fx.hitStop, 0.08);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.7);
          fx.flash = Math.max(fx.flash, 0.28);
          break;
        }
        case 'bossEnrage':
          pushBanner('奶格玛 · 猛男爆发！', '攻击更快、冲击范围更大，注意走位找硬直', 2.4, 'coral');
          audio.playSfx('boss_roar');
          addBurst(ev.x, ev.y, 18, ['#FF6B7A', '#FFD43B', '#FF9B4A', C.cream], 1.3, 'front');
          addGroundRing(ev.x, ev.y, 40, 300, 18, C.coral, 0.55, true);
          fx.hitStop = Math.max(fx.hitStop, 0.05);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          fx.flash = Math.max(fx.flash, 0.18);
          break;
        case 'bossShock':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 40, ev.radius, 24, '#FFD43B', 0.5, true);
          addGroundRing(ev.x, ev.y, 28, ev.radius * 0.78, 12, C.cream, 0.44, false);
          addBurst(ev.x, ev.y, 16, ['#FFD43B', '#FFF3A8', C.cream], 1.3, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.05);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          break;
        case 'bossClones':
          audio.playSfx('boss_cast');
          addBurst(ev.x, ev.y, 14, ['#FFE27A', '#FFF3A8', '#B08CFF'], 1.1, 'front', 'puff');
          addComicWord('认准「本体」标记!', run.player.x, run.player.y - 128, 28, -0.04, '#FFF3A8', 1.0);
          break;
        case 'bossDash':
          audio.playSfx('dash');
          addAfterimage(run);
          break;
        case 'bossCharge':
          audio.playSfx('boss_roar');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.45);
          addAfterimage(run);
          break;
        case 'bossBless':
          audio.playSfx('heal');
          addBurst(ev.x, ev.y, 12, ['#FFF3A8', '#FFD43B', C.cream], 1.0, 'front', 'star');
          addGroundRing(ev.x, ev.y, 30, 480, 14, '#FFE27A', 0.55, false);
          if (ev.count > 0) addComicWord('怪物被祝福了!', run.player.x, run.player.y - 118, 25, 0.04, '#FFF3A8', 0.95);
          break;
        case 'bossBlessEnd':
          addBurst(ev.x, ev.y, 14, ['#FFF3A8', '#FFD43B', C.cream], 1.1, 'front', 'star');
          addGroundRing(ev.x, ev.y, 30, 360, 14, '#FFE27A', 0.55, false);
          break;
        case 'bossLight':
          audio.playSfx('boss_cast');
          addGroundRing(ev.x, ev.y, 30, 220, 12, '#FFE27A', 0.4, false);
          break;
        case 'bossWing':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 40, ev.radius, 22, '#FFF3A8', 0.5, true);
          addGroundRing(ev.x, ev.y, 26, ev.radius * 0.72, 12, C.cream, 0.44, false);
          addBurst(ev.x, ev.y, 14, ['#FFF3A8', '#FFD43B', C.cream], 1.2, 'front', 'star');
          fx.hitStop = Math.max(fx.hitStop, 0.04);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.45);
          break;
        case 'bossSlam':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 30, ev.radius, 26, '#FF6B7A', 0.55, true);
          addGroundRing(ev.x, ev.y, 20, ev.radius * 0.7, 12, C.cream, 0.45, false);
          addBurst(ev.x, ev.y, 14, ['#FFD43B', '#FFF7E3', '#FF9B4A'], 1.3, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.065);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          break;
        case 'bossSummon':
          addBurst(ev.x, ev.y, 8, ['#7FE3C4', '#FFF7E3', '#9B7BFF'], 0.9, 'front', 'puff');
          break;
        case 'bossVolley': audio.playSfx('enemy_shoot'); break;
        case 'elite':
          pushBanner('河豚鼓手 登场！', '看到鼓气就赶紧拉开距离', 2.6, 'teal');
          audio.playSfx('boss_cast');
          break;
        case 'wave':
          if (ev.wave >= 2) {
            const cn = ['', '一', '二', '三', '四', '五'];
            pushBanner('第 ' + (cn[ev.wave] || ev.wave) + ' 波', WAVE_SUB[ev.wave] || '', 2.0, 'cream');
            audio.playSfx('choose');
          }
          break;
        case 'explode':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 12, ev.radius, 10, '#FFB14A', 0.32, true);
          addBurst(ev.x, ev.y, 5, ['#FF9B4A', '#FFD43B', '#FFF3A8'], 0.8, 'front');
          break;
        case 'orbitHit':
          audio.playSfx('hit');
          break;
        case 'bulletPop':
          addBubbleBurst(ev.x, ev.y, 1, 0.5);
          break;
        case 'weaponGet':
          audio.playSfx('choose');
          addComicWord('新武器：' + ev.name + '!', run.player.x, run.player.y - 128, 32, -0.04, C.yellowHi, 1.1);
          addGroundRing(run.player.x, run.player.y, 26, 210, 14, C.yellow, 0.5, true);
          addBurst(run.player.x, run.player.y, 16, [C.yellow, C.cream, C.sky, C.coral], 1.15, 'front', 'star');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.45);
          break;
        case 'evolve':
          audio.playSfx('victory');
          addComicWord('武器进化！' + ev.name, ev.x, ev.y - 140, 34, -0.04, '#FFE27A', 1.35);
          addGroundRing(ev.x, ev.y, 30, 300, 20, C.yellow, 0.65, true);
          addGroundRing(ev.x, ev.y, 22, 220, 12, C.cream, 0.6, false);
          addBurst(ev.x, ev.y, 24, [C.yellow, C.yellowHi, C.cream, C.sky, C.coral], 1.45, 'front', 'star');
          fx.flash = Math.max(fx.flash, 0.2);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.6);
          break;
        case 'skillUnlock':
          audio.playSfx('choose');
          addComicWord('解锁技能：' + ev.name + '!', run.player.x, run.player.y - 124, 30, 0.04, '#FFF3A8', 1.1);
          addGroundRing(run.player.x, run.player.y, 24, 180, 12, C.yellow, 0.5, true);
          break;
        case 'stormWarn':
          pushBanner('风暴预警', '5 秒后世界风暴收缩！进入安全区，风暴中心有稀有奖励', 3.2, 'teal');
          audio.playSfx('boss_cast');
          fx.flash = Math.max(fx.flash, 0.1);
          break;
        case 'stormStart':
          pushBanner('风暴降临！', '安全区外持续污染 · 击败「你已急哭猎手」抢奖励', 2.8, 'coral');
          audio.playSfx('boss_roar');
          addGroundRing(ev.x, ev.y, 60, ev.r0, 26, '#FF6B7A', 0.9, false);
          fx.flash = Math.max(fx.flash, 0.2);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          break;
        case 'stormEnd':
          pushBanner('风暴过去', '区域恢复正常 · 继续探索或挑战下一个纪录', 2.0, 'teal');
          audio.playSfx('heal');
          break;
        case 'stormPollute':
          pushParticle({ type: 'circle', layer: 'front', x: run.player.x + (Math.random() - 0.5) * 30, y: run.player.y - 20, vx: 0, vy: -50, size: 5, color: '#FF6B7A', t: 0, life: 0.4, alphaMax: 0.9 });
          break;
        case 'enemyWindup': break;
        case 'kangarooLand':
          audio.playSfx('boing');
          addGroundRing(ev.x, ev.y, 24, ev.radius, 18, '#FF9FC4', 0.45, true);
          addGroundRing(ev.x, ev.y, 16, ev.radius * 0.72, 10, C.cream, 0.38, false);
          addBurst(ev.x, ev.y, 10, ['#FF9FC4', '#FFD6E6', C.cream], 1.05, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.03);
          break;
        case 'dogSwing':
          audio.playSfx('attack');
          addGroundRing(ev.x, ev.y, 24, ev.radius, 8, '#FFE27A', 0.26, false);
          break;
        case 'dogBash':
          audio.playSfx('hit');
          addGroundRing(ev.x, ev.y, 16, 120, 10, '#D7DEE8', 0.32, false);
          addBurst(ev.x, ev.y, 6, ['#E8EEF5', '#FFF7E3', '#B8C8DC'], 0.7, 'front', 'puff');
          addComicWord('盾撞!', ev.x, ev.y - 62, 24, 0.04, '#D7DEE8', 0.7);
          fx.hitStop = Math.max(fx.hitStop, 0.02);
          break;
        case 'bigfishEat':
          addText(ev.x, ev.y - 48, '干饭中…', '#FFF3C4', 20, 0.8, 0, -22);
          break;
        case 'tailSlam':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 20, ev.radius, 18, '#7FB7FF', 0.46, true);
          addGroundRing(ev.x, ev.y, 14, ev.radius * 0.72, 10, '#DFF4FF', 0.4, false);
          addBurst(ev.x, ev.y, 12, ['#7EDBFF', '#BDEBFF', '#FFFDF4', '#5A8FE8'], 1.15, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.03);
          break;
        case 'tearSplash':
          addGroundRing(ev.x, ev.y, 10, ev.radius, 8, '#7EDBFF', 0.32, true);
          for (let i = 0; i < 6; i++) {
            const a = Math.random() * Math.PI * 2;
            pushParticle({ type: 'circle', layer: 'front', x: ev.x, y: ev.y - 6, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 - 100, size: 4, color: '#7EDBFF', t: 0, life: 0.4, gravity: 320, alphaMax: 0.95 });
          }
          break;
        case 'stickKnock': {
          const idx = ev.index || 0;
          audio.playSfx('hit');
          addGroundRing(ev.x, ev.y, 16, ev.radius, 12 + idx * 4, idx === 2 ? '#FFD43B' : '#D9A26B', 0.4, idx === 2);
          addBurst(ev.x, ev.y, 6 + idx * 2, ['#D9A26B', '#C08A58', '#FFE27A'], 0.8 + idx * 0.15, 'front', 'puff');
          addText(ev.x, ev.y - 48 - idx * 8, idx === 0 ? '咚!' : idx === 1 ? '咚咚!' : '咚咚咚!', idx === 2 ? '#FFD43B' : '#FFE27A', 24 + idx * 4, 0.55, 0, -34);
          fx.hitStop = Math.max(fx.hitStop, 0.018 + idx * 0.008);
          break;
        }
        case 'sharkTrail': {
          const dash = ev.kind === 'dash';
          pushParticle({ type: 'footprint', layer: 'ground', x: ev.x + (Math.random() - 0.5) * 10, y: ev.y + 14, rot: ev.angle || 0, size: dash ? 12 : 9, color: 'rgba(59,123,232,0.72)', t: 0, life: dash ? 1.5 : 0.9, alphaMax: 1 });
          if (dash) {
            pushParticle({ type: 'circle', layer: 'front', x: ev.x, y: ev.y, vx: 0, vy: 0, size: 7, color: '#7EDBFF', t: 0, life: 0.2, alphaMax: 0.7 });
          }
          break;
        }
        case 'bounce':
          fx.lines.push({ x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, t: 0, life: 0.18 });
          audio.playSfx('hit');
          break;
        case 'blink':
          audio.playSfx('dash');
          addBurst(ev.x, ev.y, 6, ['#B08CFF', '#D6C8FF', C.cream], 0.7, 'front', 'puff');
          addBurst(ev.toX, ev.toY, 6, ['#B08CFF', '#D6C8FF', C.cream], 0.7, 'front', 'puff');
          break;
        case 'shieldBreak':
          audio.playSfx('hit');
          addComicWord('护盾碎了!', ev.x, ev.y - 56, 22, 0.04, '#BFF3FF', 0.75);
          addBurst(ev.x, ev.y, 8, ['#BFF3FF', '#7EDBFF', C.cream], 0.9, 'front', 'star');
          break;
        case 'eliteSpawn':
          addGroundRing(ev.x, ev.y, 18, 96, 8, '#45C8D8', 0.4, false);
          break;
        case 'eliteExplode':
          audio.playSfx('explode');
          addGroundRing(ev.x, ev.y, 24, ev.radius, 18, '#FF9B4A', 0.46, true);
          addBurst(ev.x, ev.y, 14, ['#FF9B4A', '#FFD43B', C.cream, '#FF6B7A'], 1.2, 'front');
          fx.hitStop = Math.max(fx.hitStop, 0.035);
          break;
        case 'vampHeal':
          addText(ev.x, ev.y - 34, '吸血', '#FF8FB1', 20, 0.6, 0, -30);
          break;
        case 'supplyPickup':
          audio.playSfx('heal');
          addComicWord('补给到手!', run.player.x, run.player.y - 112, 32, -0.04, C.yellowHi, 0.95);
          addGroundRing(run.player.x, run.player.y, 20, 160, 12, '#FFD43B', 0.45, true);
          addBurst(run.player.x, run.player.y, 14, [C.yellow, C.cream, C.mint, C.sky, C.coral], 1.1, 'front', 'star');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.35);
          break;
        case 'relicPickup':
          audio.playSfx('victory');
          addComicWord('隐藏强化!', run.player.x, run.player.y - 128, 38, -0.05, '#FFF3A8', 1.3);
          addGroundRing(run.player.x, run.player.y, 26, 280, 20, C.yellow, 0.65, true);
          addGroundRing(run.player.x, run.player.y, 18, 190, 12, C.cream, 0.58, false);
          addBurst(run.player.x, run.player.y, 24, [C.yellow, C.yellowHi, C.cream, C.sky, C.coral], 1.5, 'front', 'star');
          fx.flash = Math.max(fx.flash, 0.22);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.65);
          break;
        case 'cacheOpen':
          audio.playSfx('heal');
          addGroundRing(ev.x, ev.y, 18, 140, 10, C.yellow, 0.45, true);
          addBurst(ev.x, ev.y, 12, [C.yellow, C.cream, C.mint], 1.0, 'front', 'star');
          addText(ev.x, ev.y - 54, '发现隐藏补给点!', '#FFF3A8', 24, 0.95, 0, -36);
          break;
        case 'buff':
          audio.playSfx('heal');
          addComicWord('奶糖增益!', run.player.x, run.player.y - 108, 29, -0.04, '#FFE27A', 0.95);
          addGroundRing(run.player.x, run.player.y, 18, 120, 10, '#FF8FB1', 0.4, true);
          addBurst(run.player.x, run.player.y, 10, ['#FF8FB1', '#FFD43B', C.cream, C.sky], 1.0, 'front', 'star');
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.3);
          break;
        case 'clonePop':
          addBurst(ev.x, ev.y, 5, ['#FFE27A', C.cream], 0.6, 'front', 'puff');
          break;
        case 'hazardBurst': {
          const hm = HZ_META[ev.hzKind] || HZ_META.cream;
          if (ev.hzKind === 'light') {
            addGroundRing(ev.x, ev.y, 24, ev.radius, 20, '#FFE27A', 0.5, true);
            addGroundRing(ev.x, ev.y, 16, ev.radius * 0.66, 12, C.cream, 0.42, false);
            addBurst(ev.x, ev.y, 12, ['#FFF3A8', '#FFD43B', C.cream], 1.25, 'front', 'star');
            audio.playSfx('explode');
            fx.flash = Math.max(fx.flash, 0.1);
          } else if (ev.hzKind === 'slam') {
            addGroundRing(ev.x, ev.y, 24, ev.radius, 22, '#FF9B4A', 0.46, true);
            addGroundRing(ev.x, ev.y, 16, ev.radius * 0.66, 12, C.cream, 0.4, false);
            addBurst(ev.x, ev.y, 14, ['#FF9B4A', '#FFD43B', '#FFF3A8', C.cream], 1.3, 'front');
            audio.playSfx('explode');
            fx.hitStop = Math.max(fx.hitStop, 0.04);
          } else if (ev.hzKind === 'ripple') {
            addGroundRing(ev.x, ev.y, 24, ev.radius, 18, '#7FB7FF', 0.46, true);
            addGroundRing(ev.x, ev.y, 16, ev.radius * 0.72, 10, '#DFF4FF', 0.42, false);
            addBurst(ev.x, ev.y, 10, ['#7EDBFF', '#BDEBFF', '#FFFDF4'], 1.1, 'front');
          } else if (ev.hzKind === 'sound') {
            addGroundRing(ev.x, ev.y, 18, ev.radius, 14, '#FFD43B', 0.42, true);
            addGroundRing(ev.x, ev.y, 12, ev.radius * 0.7, 8, '#D9A26B', 0.38, false);
          } else if (ev.friendly) {
            addGroundRing(ev.x, ev.y, 16, ev.radius, 10, hm.col, 0.36, true);
          }
          break;
        }
        case 'victory': break;
        case 'defeat': enterResult(false); break;
        default: break;
      }
    }
    if (detail.phase === 'playing' && run.phase === 'running' && hasPendingChoices(run) && fx.pendingLevelT <= 0) openLevelUp();
    else if (detail.phase === 'playing' && run.phase === 'defeat') enterResult(false);
  }

  function updateFx(dt) {
    if (fx.banner) {
      fx.banner.t += dt;
      if (fx.banner.t >= fx.banner.dur) fx.banner = null;
    }
    fx.hurtT = Math.max(0, fx.hurtT - dt);
    fx.skillPressT = Math.max(0, fx.skillPressT - dt);
    fx.deniedT = Math.max(0, fx.deniedT - dt);
    fx.hurtStarT = Math.max(0, fx.hurtStarT - dt);
    fx.dazeT = Math.max(0, fx.dazeT - dt);
    fx.stopBounce = Math.max(0, fx.stopBounce - dt);
    fx.levelJumpT = Math.max(0, fx.levelJumpT - dt);
    fx.mapT += dt;
    fx.mapPulse = Math.max(0, fx.mapPulse - dt * 2.6);
    fx.comboWordT = Math.max(0, fx.comboWordT - dt);
    fx.comboTxtT = Math.max(0, fx.comboTxtT - dt);
    fx.zoomPunch = Math.max(0, fx.zoomPunch - dt * 3.6);
    fx.flash = Math.max(0, fx.flash - dt * 2.3);
    fx.actFlash = Math.max(0, fx.actFlash - dt * 1.4);
    fx.arenaMorph = Math.max(0, fx.arenaMorph - dt * 0.6);
    fx.mapAccum += dt;
    for (const k in fx.buttonPulse) {
      fx.buttonPulse[k] -= dt;
      if (fx.buttonPulse[k] <= 0) delete fx.buttonPulse[k];
    }
    for (const k in fx.denied) {
      fx.denied[k] -= dt;
      if (fx.denied[k] <= 0) delete fx.denied[k];
    }
    for (let i = fx.afterimages.length - 1; i >= 0; i--) {
      const g = fx.afterimages[i];
      g.t += dt;
      if (g.t >= g.life) fx.afterimages.splice(i, 1);
    }
    for (let i = fx.lines.length - 1; i >= 0; i--) {
      const ln = fx.lines[i];
      ln.t += dt;
      if (ln.t >= ln.life) fx.lines.splice(i, 1);
    }
    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.t += dt;
      if (p.t >= p.life) { fx.particles.splice(i, 1); continue; }
      if (p.vx !== undefined) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.gravity) p.vy += p.gravity * dt;
        p.rot = (p.rot || 0) + (p.vr || 0) * dt;
        if (p.type === 'confetti' || p.type === 'star' || p.type === 'heart') p.vx *= (1 - 1.5 * dt);
      }
    }
    for (let i = fx.texts.length - 1; i >= 0; i--) {
      const t = fx.texts[i];
      t.t += dt;
      if (t.t >= t.life) { fx.texts.splice(i, 1); continue; }
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy += 110 * dt;
    }
  }

  // ---------------- 指针逻辑 ----------------

  function updateJoy(p) {
    if (!joy) return;
    joy.px = p.x;
    joy.py = p.y;
    let dx = (p.x - joy.ox) / 52;
    let dy = (p.y - joy.oy) / 52;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    if (len < 0.16) { dx = 0; dy = 0; }
    joy.dx = dx;
    joy.dy = dy;
  }

  function useSkill(id) {
    const run = detail.run;
    if (!run) return false;
    const moveX = joy ? joy.dx : run.player.moveX;
    const moveY = joy ? joy.dy : run.player.moveY;
    if (activateSkill(run, id, moveX, moveY)) {
      fx.buttonPulse[id] = 0.22;
      if (app.vibrate) app.vibrate();
      processEvents();
      app.invalidate();
      return true;
    }
    fx.denied[id] = 0.38;
    app.invalidate();
    return false;
  }

  function onPlayDown(p, e) {
    const run = detail.run;
    if (!run) return;
    const ctl = controlLayout();
    if (hitCircle(p, ctl.pauseCx, ctl.pauseCy, 48)) {
      detail.phase = 'paused';
      joy = null;
      fireHeld = false;
      fireId = null;
      audio.playSfx('tap');
      app.invalidate();
      return;
    }
    const b = ctl.buttons;
    // 攻击按钮：开局即显示可用；按住持续攻击，松开立即停火
    if (hitCircle(p, b.attack.x, b.attack.y, b.attack.hitR)) {
      if (fireId === null) {
        fireId = e.pointerId;
        fireHeld = true;
        fx.buttonPulse.attack = 0.2;
        if (app.vibrate) app.vibrate();
        app.invalidate();
      }
      return;
    }
    if (hitCircle(p, b.dash.x, b.dash.y, b.dash.hitR)) { useSkill('dash'); return; }
    if (hitCircle(p, b.roll.x, b.roll.y, b.roll.hitR)) { useSkill('roll'); return; }
    if (hitCircle(p, b.ult.x, b.ult.y, b.ult.hitR)) { useSkill('ult'); return; }
    if (hitCircle(p, ctl.heal.x, ctl.heal.y, ctl.heal.hitR)) {
      if (activateHeal(run)) {
        fx.buttonPulse.heal = 0.22;
        if (app.vibrate) app.vibrate();
      } else {
        fx.denied.heal = 0.38;
        audio.playSfx('tap');
      }
      app.invalidate();
      return;
    }
    if (joy) return;
    const safe = app.safe || app.box;
    const vp = app.viewport || safe;
    if (p.y < safe.top + 140) return;
    if (!app.isPointInteractive(p)) return;
    const isMouse = e && e.pointerType === 'mouse';
    // 电脑端：左下摇杆区可拖动（兼容触控模拟），其余区域按住鼠标左键 = 瞄准并连续攻击
    const inJoyZone = p.x < vp.left + (vp.right - vp.left) * 0.52 && p.y > safe.top + (safe.bottom - safe.top) * 0.42;
    if (isMouse && !inJoyZone) {
      mouse.down = true;
      mouse.sx = p.x; mouse.sy = p.y; mouse.active = true;
      app.invalidate();
      return;
    }
    const ox = clamp(p.x, vp.left + 66, vp.right - 66);
    const oy = clamp(p.y, safe.top + 148, vp.bottom - 72);
    joy = { id: e.pointerId, ox, oy, px: p.x, py: p.y, dx: 0, dy: 0 };
    updateJoy(p);
    app.invalidate();
  }

  function onMenuDown(p) {
    const m = menuLayout();
    if (hitRect(p, m.codexHit)) {
      audio.playSfx('tap');
      detail.phase = 'codex';
      cache.codex = null;
      app.invalidate();
      return;
    }
    if (hitRect(p, m.muteHit)) {
      const muted = audio.toggleMuted();
      if (!muted) audio.playSfx('choose');
      app.invalidate();
      return;
    }
    if (hitRect(p, m.statsHit)) {
      audio.playSfx('tap');
      detail.rankFrom = 'menu';
      detail.phase = 'rank';
      cache.rank = null;
      app.invalidate();
      return;
    }
    if (hitRect(p, m.start)) {
      audio.playSfx('tap');
      beginRun();
      app.invalidate();
    }
  }

  function onCodexDown(p) {
    const L = codexLayout();
    if (hitRect(p, L.close)) {
      audio.playSfx('tap');
      detail.phase = 'menu';
      cache.menu = null;
      cache.codex = null;
      app.invalidate();
      return;
    }
    for (const tab of L.tabs) {
      if (!hitRect(p, tab)) continue;
      if (detail.codexTab !== tab.index) {
        detail.codexTab = tab.index;
        cache.codex = null;
        audio.playSfx('tap');
        app.invalidate();
      }
      return;
    }
    if (L.tab === 0) {
      for (const card of L.cards) {
        if (!hitRect(p, card)) continue;
        const store = app.store;
        const unlocked = store && Array.isArray(store.unlockedSkins) && store.unlockedSkins.indexOf(card.id) !== -1;
        if (unlocked && store.setSkin) {
          const changed = store.setSkin(card.id);
          audio.playSfx(changed ? 'choose' : 'tap');
          fx.mapPulse = 0.4;
        } else {
          audio.playSfx('tap');
        }
        cache.codex = null;
        app.invalidate();
        return;
      }
    }
    if (L.tab === 4) {
      for (const row of L.rows) {
        if (!hitRect(p, row)) continue;
        audio.playSfx('tap');
        return;
      }
    }
  }

  function onRankDown(p) {
    const L = rankLayout();
    if (detail.rankSel) {
      // 战绩详情页：点返回 / 点空白都回到列表
      audio.playSfx('tap');
      detail.rankSel = null;
      cache.rank = null;
      app.invalidate();
      return;
    }
    for (const tab of L.tabs) {
      if (!hitRect(p, tab)) continue;
      if (detail.rankTab !== tab.index) {
        detail.rankTab = tab.index;
        cache.rank = null;
        audio.playSfx('tap');
        app.invalidate();
      }
      return;
    }
    for (const row of L.rows) {
      if (!hitRect(p, row)) continue;
      detail.rankSel = row.rec.id;
      audio.playSfx('tap');
      app.invalidate();
      return;
    }
    if (hitRect(p, L.close)) {
      audio.playSfx('tap');
      detail.phase = detail.rankFrom || 'menu';
      cache.rank = null;
      cache.menu = null;
      cache.result = null;
      app.invalidate();
    }
  }

  function onLevelDown(p) {
    const L = levelLayout();
    // 换牌按钮优先命中并拦截本次点击：不穿透到卡牌或攻击键，连点也不会多扣次数
    if (hitRect(p, L.reroll)) {
      const run = detail.run;
      if (!run || !canRerollUpgrade(run)) return;
      const next = rerollUpgradeChoices(run, detail.choices, 3);
      if (!next) {
        audio.playSfx('tap');
        app.invalidate();
        return;
      }
      detail.choices = next;
      detail.cardIndex = 0;
      fx.cardT = 0;
      cache.level = null;
      audio.playSfx('choose');
      if (app.vibrate) app.vibrate();
      app.invalidate();
      return;
    }
    for (let i = 0; i < L.cards.length; i++) {
      if (hitRect(p, L.cards[i])) {
        pickUpgrade(i);
        return;
      }
    }
  }

  function onPauseDown(p) {
    const m = pauseLayout();
    if (hitRect(p, m.resume)) {
      detail.phase = 'playing';
      joy = null;
      fireHeld = false;
      fireId = null;
      audio.playSfx('tap');
      if (app.vibrate) app.vibrate();
      app.invalidate();
      return;
    }
    if (hitRect(p, m.restart)) {
      audio.playSfx('tap');
      beginRun();
      app.invalidate();
      return;
    }
    if (hitRect(p, m.volMinus) || hitRect(p, m.volPlus)) {
      const delta = hitRect(p, m.volMinus) ? -10 : 10;
      const pct = audio.stepVolume(delta);
      if (app.store && app.store.setVolume) app.store.setVolume(pct);
      cache.pause = null;
      audio.playSfx('tap');
      app.invalidate();
      return;
    }
    if (hitRect(p, m.mute)) {
      const muted = audio.toggleMuted();
      if (!muted) audio.playSfx('choose');
      cache.pause = null;
      app.invalidate();
      return;
    }
    if (hitRect(p, m.camp)) {
      audio.playSfx('tap');
      goCamp();
      app.invalidate();
    }
  }

  function onResultDown(p) {
    const m = resultLayout();
    if (hitRect(p, m.primary)) {
      audio.playSfx('tap');
      beginRun();
      app.invalidate();
      return;
    }
    if (hitRect(p, m.rankHit)) {
      audio.playSfx('tap');
      detail.rankFrom = 'defeat';
      detail.phase = 'rank';
      cache.rank = null;
      app.invalidate();
      return;
    }
    if (hitRect(p, m.secondary)) {
      audio.playSfx('tap');
      goCamp();
      app.invalidate();
    }
  }

  // ---------------- 绘制：世界 ----------------

  function drawPlayerGroundFx(ctx, run, t) {
    const p = run.player;
    // 摆烂：一圈软乎乎的禅意水洼
    if (p.slankT > 0 && detail.phase !== 'defeat') {
      const pulse = 1 + Math.sin(t * 3) * 0.03;
      ellipsePath(ctx, p.x, p.y + 14, 118 * pulse, 42 * pulse);
      ctx.fillStyle = 'rgba(199,166,255,0.22)'; ctx.fill();
      ellipsePath(ctx, p.x, p.y + 14, 118 * pulse, 42 * pulse);
      ctx.strokeStyle = 'rgba(255,247,227,0.7)'; ctx.lineWidth = 5; ctx.setLineDash([14, 12]); ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 4; i++) {
        const a = t * 0.6 + i * Math.PI / 2;
        starPath(ctx, p.x + Math.cos(a) * 96, p.y + 14 + Math.sin(a) * 30, 9, 4, 4, a);
        ctx.fillStyle = 'rgba(255,247,227,0.7)'; ctx.fill();
      }
    }
    // 暴走：红金气场
    if (p.rageT > 0) {
      circlePath(ctx, p.x, p.y, 92 + Math.sin(t * 18) * 4);
      ctx.fillStyle = 'rgba(255,120,110,0.12)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,120,110,0.72)'; ctx.lineWidth = 6; ctx.setLineDash([16, 14]); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(43,33,64,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = -t * 2.2 + (i * Math.PI) / 4;
        const r1 = 74 + Math.sin(t * 24 + i) * 5, r2 = r1 + 16;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1);
        ctx.lineTo(p.x + Math.cos(a) * r2, p.y + Math.sin(a) * r2);
        ctx.stroke();
      }
    }
    // 终极蓄力：向内收束的波纹
    if (p.ultChargeT > 0 && detail.phase !== 'defeat') {
      const R = 340 * (1 + 0.1 * p.resonanceLevel);
      const prog = 1 - p.ultChargeT / p.ultChargeDur;
      circlePath(ctx, p.x, p.y, R);
      ctx.fillStyle = 'rgba(255,212,59,' + (0.05 + prog * 0.08).toFixed(3) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,247,227,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([24, 20]); ctx.stroke();
      ctx.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        const frac = 1 - ((prog * 1.6 + k * 0.33) % 1);
        const rr0 = 50 + (R - 50) * frac;
        circlePath(ctx, p.x, p.y, rr0);
        ctx.strokeStyle = k === 0 ? 'rgba(255,212,59,0.9)' : k === 1 ? 'rgba(255,247,227,0.8)' : 'rgba(255,155,74,0.75)';
        ctx.lineWidth = 14 - k * 3 + prog * 6;
        ctx.stroke();
      }
    }
    // 低血量红色心跳圈
    if (p.hp / p.maxHp < 0.3 && p.hp > 0 && detail.phase !== 'defeat') {
      const pulse = 0.5 + Math.sin(t * 7) * 0.5;
      circlePath(ctx, p.x, p.y + 8, 66 + pulse * 8);
      ctx.strokeStyle = 'rgba(255,92,108,' + (0.25 + pulse * 0.3).toFixed(3) + ')'; ctx.lineWidth = 5; ctx.stroke();
    }
  }

  function drawGuardBubble(ctx, orb, t) {
    const bob = Math.sin(t * 3.2 + orb.a * 2) * 3;
    const x = orb.x, y = orb.y + bob;
    drawGroundShadow(ctx, orb.x, orb.y + orb.r * 0.95, orb.r * 0.78, orb.r * 0.28);
    circlePath(ctx, x, y, orb.r);
    paint(ctx, 'rgba(255,253,244,0.95)', C.outline, 5);
    circlePath(ctx, x, y, orb.r - 4.5);
    ctx.strokeStyle = 'rgba(138,223,255,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    ellipsePath(ctx, x - orb.r * 0.34, y - orb.r * 0.38, orb.r * 0.26, orb.r * 0.15, -0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    circlePath(ctx, x + orb.r * 0.38, y + orb.r * 0.34, orb.r * 0.11);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    starPath(ctx, x, y, orb.r * 0.36, orb.r * 0.16, 4, orb.a * 2 + t);
    ctx.fillStyle = '#6FD3C4'; ctx.fill();
  }

  function drawComboBadge(ctx, run, t) {
    const p = run.player;
    const combo = Math.floor(p.combo);
    if (combo < 2 || detail.phase === 'defeat') return;
    const tier = p.comboTier;
    // Combo 越高，数字越大、动画越夸张
    const size = 25 + Math.min(20, combo * 0.16) + tier * 2;
    const pop = 1 + Math.min(0.34, (fx.comboWordT || 0) * 0.6) + Math.sin(t * 18) * 0.03;
    const bx = p.x + 78, by = p.y - 84 - tier * 3;
    const label = tier >= 4 ? '破百连击!!' : tier === 3 ? '笑到失控!!' : tier === 2 ? '笑不活了!' : tier === 1 ? '越打越乐!' : '连击!';
    const col = tier >= 3 ? '#FFE27A' : tier === 2 ? '#FFD43B' : C.cream;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pop, pop);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = size + 'px ' + app.font;
    ctx.strokeStyle = C.outline; ctx.lineWidth = 7.5;
    ctx.strokeText('x' + combo, 0, 0);
    ctx.fillStyle = col;
    ctx.fillText('x' + combo, 0, 0);
    ctx.font = (15 + Math.min(4, tier)) + 'px ' + app.font;
    ctx.lineWidth = 4.5;
    ctx.strokeText(label, 2, size * 0.66);
    ctx.fillStyle = C.cream;
    ctx.fillText(label, 2, size * 0.66);
    // Combo 保持时间条（2.5 秒窗口）
    const win = 2.5 + 0.25 * p.joyLevel + (p.comboFrenzy ? 0.4 : 0);
    const ratio = clamp(p.comboTimer / win, 0, 1);
    rr(ctx, 2, size * 0.66 + 20, 96, 8, 4);
    ctx.fillStyle = 'rgba(43,33,64,0.55)'; ctx.fill();
    rr(ctx, 2, size * 0.66 + 20, 96 * ratio, 8, 4);
    ctx.fillStyle = ratio > 0.35 ? '#FFD43B' : '#FF6B7A'; ctx.fill();
    for (let i = 0; i < Math.min(4, tier + 1); i++) {
      starPath(ctx, 8 + i * 16, -size * 0.72, 7, 3.2, 5, t * 2 + i);
      paint(ctx, '#FFE27A', C.outline, 2.4);
    }
    ctx.restore();
  }

  function drawPlayerSprite(ctx, run, t) {
    const p = run.player;
    const defeat = detail.phase === 'defeat';
    if (defeat) {
      // 被击飞、软绵绵地倒在一边，眼神呆滞
      const k = clamp(fx.deathAnim / 0.85, 0, 1);
      const ease = 1 - Math.pow(1 - k, 2);
      const dx = p.x + fx.deathDirX * ease * 92;
      const dy = p.y + fx.deathDirY * ease * 92;
      const hop = Math.sin(Math.min(1, k * 1.25) * Math.PI) * 62;
      ctx.save();
      ctx.globalAlpha = 1 - k * 0.22;
      drawNaiwa(ctx, dx, dy - hop, 0.74, t, {
        mood: 'blank', pose: k > 0.5 ? 'droop' : 'flail', aimX: 0, aimY: 0,
        rotate: fx.deathDirX >= 0 ? 1.15 * ease : -1.15 * ease, squashX: 1 + 0.1 * (1 - ease), squashY: 1 - 0.12 * (1 - ease),
        shadow: k < 0.25, sparks: false, bob: 0, skin: currentSkin(),
      });
      ctx.restore();
      return;
    }
    const lowHp = p.hp / p.maxHp < 0.3;
    let mood = 'idle', pose = 'belly', sparks = false, laugh = 0.06;
    let squashX, squashY, rotate, shakeX = 0, flash = 0, dyPx = 0;
    if (p.ultChargeT > 0) {
      const prog = 1 - p.ultChargeT / p.ultChargeDur;
      mood = 'laugh'; laugh = 0.7 + prog * 0.3; pose = 'charge'; sparks = true;
      const sc = 1 + prog * 0.18;
      squashY = sc; squashX = 1 / Math.sqrt(sc);
      shakeX = Math.sin(t * 56) * (1 + prog * 2.2);
    } else if (p.ultRecoverT > 0) {
      mood = 'tired'; pose = 'droop';
      squashY = 0.9; dyPx = 4;
    } else if (p.hurtT > 0.22) {
      mood = 'shock'; pose = 'flail';
      squashX = 1.22; squashY = 0.7;
      shakeX = Math.sin(t * 70) * 1.4;
    } else if (p.slankT > 0) {
      mood = p.slankT > 0.45 ? 'zen' : 'blank'; pose = 'slank';
      squashY = 0.5 + Math.sin(t * 3.2) * 0.025;
      squashX = 1.24;
      dyPx = 22;
    } else if (p.rageT > 0) {
      mood = 'rage'; pose = 'droop';
      shakeX = Math.sin(t * 62) * 2.2;
      squashX = 1 + Math.sin(t * 50) * 0.018; squashY = 1 - Math.sin(t * 50) * 0.018;
    } else if (p.dashT > 0) {
      mood = p.laughT > 0.08 ? 'laugh' : 'idle'; laugh = 0.55; pose = 'flail';
      if (Math.abs(p.dashDirX) >= Math.abs(p.dashDirY)) {
        squashX = 1.3; squashY = 0.78; rotate = p.dashDirX >= 0 ? 0.42 : -0.42;
      } else {
        squashX = 0.82; squashY = 1.28; rotate = 0;
      }
    } else if (p.rollT > 0) {
      mood = 'laugh'; laugh = 1; pose = 'belly'; sparks = true;
      rotate = t * 16;
      squashX = 1.05; squashY = 0.95 + Math.sin(t * 20) * 0.04;
      shakeX = Math.sin(t * 46) * 2.0;
    } else if (p.combo >= 3 && p.laughT > 0.02) {
      const tier = p.comboTier;
      mood = 'laugh'; laugh = Math.min(1, 0.8 + tier * 0.08 + Math.sin(t * 22) * 0.06);
      pose = 'belly'; sparks = true;
      shakeX = Math.sin(t * (36 + tier * 8)) * (1.4 + tier * 0.8);
      squashY = 1 + Math.sin(t * 24) * (0.02 + tier * 0.008); squashX = 1 / Math.sqrt(squashY);
    } else if (fx.dazeT > 0.5) {
      // 受伤恢复后的呆滞脸
      mood = 'blank'; pose = 'droop';
    } else if (p.laughT > 0.03 || p.excite > 0.45 || p.attackPulse > 0.02) {
      mood = p.laughT > 0.05 ? 'laugh' : 'idle';
      laugh = clamp(0.35 + p.excite * 0.55 + (p.attackPulse > 0.02 ? 0.15 : 0), 0.3, 1);
      sparks = laugh > 0.74;
      const ap = p.attackPulse > 0 ? p.attackPulse / 0.16 : 0;
      squashY = 1 - 0.14 * ap + Math.sin(t * 9) * 0.018 * p.excite;
      squashX = 1 / Math.sqrt(Math.max(0.6, squashY)) + 0.07 * ap;
    } else if (p.tiredT > 0) {
      mood = 'tired'; pose = 'droop';
    } else if (lowHp) {
      const cyc = (t * 1.1) % 5.2;
      if (cyc < 1.8) { mood = 'panic'; pose = 'flail'; shakeX = Math.sin(t * 25) * 1.0; }
      else if (cyc < 3.3) { mood = 'blank'; pose = 'droop'; }
      else { mood = 'idle'; pose = 'belly'; }
    }
    if (fx.stopBounce > 0 && !p.moving && p.dashT <= 0 && p.slankT <= 0) {
      const k = fx.stopBounce / 0.36;
      const b = Math.sin(k * Math.PI) * 0.1;
      squashY = (squashY === undefined ? 1 : squashY) + b;
      squashX = 1 / Math.sqrt(Math.max(0.6, squashY));
    }
    if (fx.levelJumpT > 0) {
      const k = 1 - fx.levelJumpT / 0.5;
      dyPx -= Math.sin(k * Math.PI) * 66;
      flash = 0.1 + Math.sin(k * Math.PI) * 0.24;
    }
    if (p.hurtT > 0.22) dyPx += Math.sin(t * 62) * 4;
    const opts = {
      mood: mood, pose: pose, aimX: p.aimX, aimY: p.aimY,
      moving: p.moving && p.dashT <= 0 && p.slankT <= 0 && p.rollT <= 0 && p.rageT <= 0,
      laugh: laugh, sparks: sparks, shadow: true, flash: flash, dy: dyPx / 0.74,
      closeEyes: p.rollT > 0 || (p.ultChargeT > 0 && p.ultChargeT < 0.34) || (p.combo >= 10 && p.laughT > 0.05),
      skin: currentSkin(),
    };
    if (p.padT > 0) {
      // 弹射机关：拉长弹起
      squashY = 1.2 + Math.sin(t * 40) * 0.05;
      squashX = 0.84;
      dyPx -= 10;
    }
    if (squashX !== undefined) opts.squashX = squashX;
    if (squashY !== undefined) opts.squashY = squashY;
    if (rotate !== undefined) opts.rotate = rotate;
    if (shakeX) opts.shakeX = shakeX;
    const blink = p.invuln > 0.08 && p.invuln < 0.88 && p.hurtT > 0.02 && p.dashT <= 0 && Math.floor(p.invuln * 18) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = blink ? 0.56 : 1;
    drawNaiwa(ctx, p.x, p.y, 0.74, t, opts);
    ctx.restore();
    // 受伤旋转小星星
    if (fx.hurtStarT > 0) {
      const k = clamp(fx.hurtStarT / 0.9, 0, 1);
      for (let i = 0; i < 3; i++) {
        const a = t * 5.2 + i * 2.1;
        const sx = p.x + Math.cos(a) * 44, sy = p.y - 92 + Math.sin(a) * 12;
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.6);
        starPath(ctx, sx, sy, 9.5, 4.2, 5, a);
        paint(ctx, '#FFE66B', C.outline, 3.2);
        ctx.restore();
      }
    }
    drawComboBadge(ctx, run, t);
  }

  function refreshMapSnapshot(run) {
    fx.mapAccum = 0;
    const enemies = [];
    const stepE = Math.max(1, Math.ceil(run.enemies.length / 44));
    for (let i = 0; i < run.enemies.length; i += stepE) {
      const e = run.enemies[i];
      if (e.dead) continue;
      enemies.push({ x: e.x, y: e.y, t: e.type, boss: !!e.boss, elite: !!e.elite });
    }
    const pickups = [];
    const stepP = Math.max(1, Math.ceil(run.pickups.length / 28));
    for (let i = 0; i < run.pickups.length; i += stepP) {
      const pk = run.pickups[i];
      if (pk.dead) continue;
      pickups.push({ x: pk.x, y: pk.y, t: pk.type });
    }
    fx.mapSnapshot = { enemies: enemies, pickups: pickups };
  }

  // 四幕天色 + 氛围粒子 + Boss 战场地变形/光幕（Boss 被击败后恢复）
  function drawActGround(ctx, run, theme, t) {
    const act = run.act || 0;
    const boss = !!run.boss;
    const vw = 760 / camZoom, vh = 1640 / camZoom;
    const left = camX - vw, top = camY - vh;
    if (act === 1) {
      ctx.fillStyle = 'rgba(255,150,70,0.07)';
      ctx.fillRect(left, top, vw * 2, vh * 2);
    } else if (act >= 2 || boss) {
      ctx.fillStyle = 'rgba(54,40,128,' + (act >= 3 ? '0.16' : '0.12') + ')';
      ctx.fillRect(left, top, vw * 2, vh * 2);
    }
    if (boss) {
      ctx.fillStyle = 'rgba(96,24,76,0.12)';
      ctx.fillRect(left, top, vw * 2, vh * 2);
    }
    // 氛围粒子（屏幕视口附近循环）
    if (act >= 1) {
      const n = act === 1 ? 14 : 20;
      for (let i = 0; i < n; i++) {
        const px = left + ((i * 211.7 + t * (act === 1 ? 24 : 16)) % (vw * 2));
        const py = top + ((i * 377.3 + t * (act === 1 ? 46 : 26)) % (vh * 2));
        if (act === 1) {
          ctx.fillStyle = 'rgba(255,214,150,0.48)';
          ellipsePath(ctx, px, py, 5, 3, i * 0.7 + t);
          ctx.fill();
        } else {
          const pulse = 0.55 + Math.sin(t * 3.2 + i) * 0.45;
          ctx.fillStyle = 'rgba(255,224,138,' + (0.14 + pulse * 0.16).toFixed(3) + ')';
          circlePath(ctx, px, py, 12); ctx.fill();
          ctx.fillStyle = 'rgba(255,236,150,' + (0.55 + pulse * 0.4).toFixed(3) + ')';
          circlePath(ctx, px, py, 3.6); ctx.fill();
        }
      }
    }
    if (boss) {
      // 场地符文圈：围绕 Boss 登场点展开
      const bx = fx.arenaCx, by = fx.arenaCy;
      const morph = Math.max(fx.arenaMorph, 0.22);
      const R = 540 + Math.sin(t * 1.6) * 12;
      circlePath(ctx, bx, by, R);
      ctx.fillStyle = 'rgba(84,24,96,' + (0.08 + morph * 0.06).toFixed(3) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,120,150,' + (0.34 + morph * 0.3).toFixed(3) + ')';
      ctx.lineWidth = 16; ctx.setLineDash([48, 30]); ctx.stroke();
      ctx.setLineDash([]);
      circlePath(ctx, bx, by, R - 52);
      ctx.strokeStyle = 'rgba(255,214,120,' + (0.3 + morph * 0.25).toFixed(3) + ')';
      ctx.lineWidth = 7; ctx.setLineDash([20, 24]); ctx.stroke();
      ctx.setLineDash([]);
      // 放射纹
      ctx.strokeStyle = 'rgba(255,120,150,0.3)';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + t * 0.12;
        const r1 = 120 + (i % 3) * 36, r2 = R - 64;
        ctx.beginPath();
        ctx.moveTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1);
        ctx.lineTo(bx + Math.cos(a) * r2, by + Math.sin(a) * r2);
        ctx.stroke();
      }
      // 场地边缘光幕
      const L = camX - 360 / camZoom, Rr = camX + 360 / camZoom;
      const T = camY - 780 / camZoom, B = camY + 780 / camZoom;
      const glow = 0.5 + Math.sin(t * 4) * 0.25;
      ctx.fillStyle = 'rgba(255,110,140,' + (0.10 + glow * 0.06).toFixed(3) + ')';
      ctx.fillRect(L - 14, T, 28, B - T);
      ctx.fillRect(Rr - 14, T, 28, B - T);
      ctx.fillRect(L, T - 14, Rr - L, 28);
      ctx.fillRect(L, B - 14, Rr - L, 28);
      ctx.strokeStyle = 'rgba(255,206,140,' + (0.35 + glow * 0.3).toFixed(3) + ')';
      ctx.lineWidth = 7; ctx.setLineDash([30, 20]);
      ctx.strokeRect(L + 8, T + 8, Rr - L - 16, B - T - 16);
      ctx.setLineDash([]);
      // 光柱
      for (let i = 0; i < 3; i++) {
        const px = L + ((i + 0.5) / 3) * (Rr - L);
        ctx.fillStyle = 'rgba(255,170,120,' + (0.05 + glow * 0.05).toFixed(3) + ')';
        ctx.fillRect(px - 36, T + 18, 72, B - T - 36);
      }
    }
  }

  // 世界坐标风暴：安全区外污染遮罩 + 收缩边界 + 预警圈（不随玩家移动）
  function drawStormWorld(ctx, run, t, zoom) {
    const st = run.storm;
    if (!st) return;
    const vw = 720 / zoom + 500, vh = 1560 / zoom + 700;
    const x0 = camX - vw / 2 - 200, y0 = camY - vh / 2 - 200;
    if (st.phase === 'warn') {
      const left = st.warn - st.t;
      const pulse = 0.5 + Math.sin(t * 8) * 0.5;
      circlePath(ctx, st.x, st.y, st.r0);
      ctx.strokeStyle = 'rgba(255,107,122,' + (0.4 + pulse * 0.35).toFixed(2) + ')';
      ctx.lineWidth = 12; ctx.setLineDash([36, 24]); ctx.stroke(); ctx.setLineDash([]);
      circlePath(ctx, st.x, st.y, st.r0 - 26);
      ctx.strokeStyle = 'rgba(255,243,168,0.55)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,107,122,0.06)';
      circlePath(ctx, st.x, st.y, st.r0); ctx.fill();
      // 中心标记
      starPath(ctx, st.x, st.y, 34, 15, 5, t * 2);
      paint(ctx, '#FFD43B', C.outline, 5);
      drawText(ctx, '风暴中心 ' + Math.max(0, left).toFixed(1) + 's', st.x, st.y - 64, 28, app.font, '#FFF3A8', C.outline, 6);
      return;
    }
    // 安全区外：evenodd 填充（整屏减去安全圆），世界坐标固定
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, vw, vh);
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(120,24,86,0.26)';
    ctx.fill('evenodd');
    ctx.restore();
    // 边界环
    const pulse = 0.5 + Math.sin(t * 6) * 0.5;
    circlePath(ctx, st.x, st.y, st.r);
    ctx.strokeStyle = 'rgba(255,92,138,' + (0.75 + pulse * 0.2).toFixed(2) + ')';
    ctx.lineWidth = 14; ctx.setLineDash([42, 26]); ctx.stroke(); ctx.setLineDash([]);
    circlePath(ctx, st.x, st.y, st.r - 20);
    ctx.strokeStyle = 'rgba(255,243,168,' + (0.45 + pulse * 0.25).toFixed(2) + ')';
    ctx.lineWidth = 5; ctx.stroke();
    // 中心风暴眼标记
    circlePath(ctx, st.x, st.y, 40 + Math.sin(t * 4) * 5);
    ctx.fillStyle = 'rgba(255,212,59,0.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,212,59,0.7)'; ctx.lineWidth = 5; ctx.stroke();
    // 风暴边缘粒子（世界坐标沿圆环运动）
    for (let i = 0; i < 18; i++) {
      const a = t * 0.55 + (i / 18) * Math.PI * 2;
      const rr0 = st.r + Math.sin(t * 3 + i) * 16;
      const px = st.x + Math.cos(a) * rr0, py = st.y + Math.sin(a) * rr0;
      if (Math.abs(px - camX) > vw / 2 + 80 || Math.abs(py - camY) > vh / 2 + 80) continue;
      ctx.fillStyle = 'rgba(255,170,190,' + (0.35 + pulse * 0.35).toFixed(2) + ')';
      ellipsePath(ctx, px, py, 10, 5, a + Math.PI / 2); ctx.fill();
    }
  }

  function drawWorld(ctx) {
    const run = detail.run;
    if (!run) return;
    const t = run.time;
    const p = run.player;
    const theme = ARENA_THEMES[clamp(run.biome || 0, 0, ARENA_THEMES.length - 1)];
    const sh = run.shake > 0.2 ? run.shake : 0;
    const shx = sh ? (Math.random() * 2 - 1) * sh * 0.6 : 0;
    const shy = sh ? (Math.random() * 2 - 1) * sh * 0.6 : 0;
    const zoom = camZoom + fx.zoomPunch * 0.036 + (fx.levelJumpT > 0 ? 0.012 * (fx.levelJumpT / 0.5) : 0);
    const cullW = 720 / camZoom + 260, cullH = 1560 / camZoom + 300;
    ctx.save();
    ctx.translate(360 + shx, 780 + shy);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);
    // 当前激活的分块（5×5）：地面 + 地形斑块 + 地面层装饰/障碍
    const chunks = run.activeChunks || [];
    const visChunks = [];
    for (const ch of chunks) {
      if (ch.x > camX + cullW * 0.5 + 40 || ch.x + CHUNK < camX - cullW * 0.5 - 40) continue;
      if (ch.y > camY + cullH * 0.5 + 40 || ch.y + CHUNK < camY - cullH * 0.5 - 40) continue;
      visChunks.push(ch);
      drawChunkGround(ctx, ch, t, camX, camY, cullW, cullH);
      drawChunkPatches(ctx, ch, t);
      drawChunkDecor(ctx, ch, t, 'ground', camX, camY, cullW, cullH);
    }
    drawActGround(ctx, run, theme, t);
    // 风暴：世界坐标安全区外污染遮罩
    if (run.storm && run.storm.phase === 'active') {
      const st = run.storm;
      const vw = 720 / camZoom + 900, vh = 1560 / camZoom + 1100;
      ctx.save();
      ctx.beginPath();
      ctx.rect(camX - vw / 2, camY - vh / 2, vw, vh);
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(120,24,86,0.22)';
      ctx.fill('evenodd');
      ctx.restore();
    }
    // 香蕉皮（香蕉猫死亡掉落，踩到减速）
    for (const peel of run.peels) {
      if (peel.dead) continue;
      if (Math.abs(peel.x - camX) > cullW * 0.6 || Math.abs(peel.y - camY) > cullH * 0.62) continue;
      ctx.save();
      ctx.translate(peel.x, peel.y);
      ctx.rotate(Math.sin(peel.x * 0.1) * 0.6);
      ctx.globalAlpha = clamp(peel.t / 1.2, 0, 1);
      ctx.beginPath();
      ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-8, -18, 4, -4); ctx.quadraticCurveTo(14, -16, 22, 0);
      ctx.quadraticCurveTo(10, 12, 0, 4); ctx.quadraticCurveTo(-10, 14, -20, 2); ctx.closePath();
      paint(ctx, '#FFE066', C.outline, 4);
      ctx.restore();
    }
    // 隐藏奖励点（靠近自动开启）
    for (const c of run.caches) {
      if (c.opened) continue;
      if (Math.abs(c.x - camX) > cullW * 0.6 || Math.abs(c.y - camY) > cullH * 0.62) continue;
      const glow = 0.5 + Math.sin(t * 4 + c.x * 0.01) * 0.5;
      circlePath(ctx, c.x, c.y, 34 + glow * 8);
      ctx.fillStyle = 'rgba(255,212,59,' + (0.10 + glow * 0.12).toFixed(2) + ')'; ctx.fill();
      starPath(ctx, c.x, c.y + Math.sin(t * 3 + c.y * 0.02) * 4, 18, 8, 5, t * 1.4);
      paint(ctx, 'rgba(255,243,168,0.92)', C.outline, 4);
    }

    // 地形机关（可交互）
    for (const m of run.mechanisms) {
      if (Math.abs(m.x - camX) > cullW * 0.62 || Math.abs(m.y - camY) > cullH * 0.62) continue;
      drawMechanism(ctx, m, t, ARENA_THEMES[clamp(m.themeIndex || 0, 0, ARENA_THEMES.length - 1)]);
    }
    // 可破坏箱子 / 糖果罐
    for (const bk of run.breakables) {
      if (bk.dead) continue;
      if (Math.abs(bk.x - camX) > cullW * 0.6 || Math.abs(bk.y - camY) > cullH * 0.62) continue;
      drawBreakable(ctx, bk, t);
    }

    // 随机地形事件危险区（按生态类型着色）
    for (const hz of run.hazards) {
      if (hz.dead) continue;
      const hm = HZ_META[hz.kind] || HZ_META.cream;
      const active = hz.warnLeft <= 0;
      const fade = active ? clamp(hz.activeLeft / 0.45, 0, 1) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      circlePath(ctx, hz.x, hz.y, hz.r);
      if (active) {
        ctx.fillStyle = hm.fill; ctx.fill();
        ctx.strokeStyle = hm.stroke; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.stroke(); ctx.setLineDash([]);
        for (let i = 0; i < 5; i++) {
          const a = t * 1.6 + i * 1.26;
          const rr0 = hz.r * (0.28 + (i % 3) * 0.2);
          circlePath(ctx, hz.x + Math.cos(a) * rr0, hz.y + Math.sin(a) * rr0, 16 + (i % 2) * 6);
          ctx.fillStyle = hm.dot; ctx.fill();
          ctx.strokeStyle = hm.dotStroke; ctx.lineWidth = 4; ctx.stroke();
        }
      } else {
        const prog = hz.warn > 0 ? clamp(1 - hz.warnLeft / hz.warn, 0, 1) : 1;
        ctx.fillStyle = hm.fill; ctx.globalAlpha = fade * (0.5 + prog * 0.5); ctx.fill();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = hm.stroke;
        ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
        circlePath(ctx, hz.x, hz.y, hz.r * prog);
        ctx.strokeStyle = 'rgba(255,247,227,0.9)'; ctx.lineWidth = 5; ctx.stroke();
      }
      ctx.restore();
    }
    // 地面预警圈
    for (const e of run.enemies) {
      drawTelegraph(ctx, e, t);
    }
    // 地面光环
    drawPlayerGroundFx(ctx, run, t);
    if (p.buffT > 0 && detail.phase !== 'defeat') {
      for (let i = 0; i < 3; i++) {
        const a = t * 2.4 + i * 2.1;
        starPath(ctx, p.x + Math.cos(a) * 62, p.y + Math.sin(a) * 50, 8, 3.6, 4, a);
        ctx.fillStyle = 'rgba(255,226,122,0.85)'; ctx.fill();
      }
    }
    // 地面层特效
    for (const pa of fx.particles) {
      if (pa.layer === 'ground') drawParticle(ctx, pa, app.font);
    }
    // 掉落物
    for (const pk of run.pickups) drawPickup(ctx, pk, t);

    // 残影（冲刺 / 暴走）
    for (const g of fx.afterimages) {
      const k = 1 - g.t / g.life;
      ctx.save();
      ctx.globalAlpha = 0.4 * k;
      drawNaiwa(ctx, g.x, g.y, 0.74, t, {
        mood: 'rage', pose: g.stretch ? 'flail' : 'belly', aimX: 0, aimY: 0, shadow: false, sparks: false,
        squashX: g.stretch ? 1.28 : 1.06, squashY: g.stretch ? 0.8 : 1.04, rotate: 0, bob: 0, flash: 0.42,
        skin: currentSkin(),
      });
      ctx.restore();
    }

    // 敌人（按 Y 排序）
    const sorted = run.enemies.slice().sort(function (a, b) { return a.y - b.y; });
    for (const e of sorted) {
      if (e.slowT > 0) {
        ellipsePath(ctx, e.x, e.y + e.r * 0.82, e.r * 0.95, e.r * 0.32);
        ctx.strokeStyle = 'rgba(126,232,255,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
      }
      if (e.burnT > 0) {
        for (let i = 0; i < 2; i++) {
          const fy = e.y - e.r * (0.9 + i * 0.25) - Math.abs(Math.sin(t * 12 + e.phase + i)) * 10;
          circlePath(ctx, e.x + (i ? 9 : -8), fy, 7 - i * 2);
          ctx.fillStyle = 'rgba(255,155,74,0.85)'; ctx.fill();
          ctx.strokeStyle = 'rgba(255,243,168,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
        }
      }
      drawEnemy(ctx, e, t);
      drawBossMarker(ctx, e, t);
      if (e.type === 'puffer' && e.hp < e.maxHp) {
        const w = 78, r = clamp(e.hp / e.maxHp, 0, 1);
        rr(ctx, e.x - w / 2, e.y - e.r * 1.62, w, 12, 6);
        paint(ctx, '#4A3568', C.outline, 3.5);
        if (r > 0.02) {
          rr(ctx, e.x - w / 2 + 3, e.y - e.r * 1.62 + 3, (w - 6) * r, 6, 3);
          ctx.fillStyle = '#FF7A8A'; ctx.fill();
        }
      }
    }

    // 奶泡护体
    for (const orb of p.orbits) drawGuardBubble(ctx, orb, t);
    // 环绕奶滴
    if (p.damageOrbs) {
      for (const orb of p.damageOrbs) {
        circlePath(ctx, orb.x, orb.y, orb.r + 4);
        ctx.fillStyle = 'rgba(127,227,196,0.24)'; ctx.fill();
        circlePath(ctx, orb.x, orb.y, orb.r);
        paint(ctx, '#7FE3C4', C.outline, 4);
        dropletPath(ctx, orb.x, orb.y - 1, 8);
        paint(ctx, '#FFFDF4', C.outline, 2.4);
      }
    }

    // 手动瞄准指示：准星 + 淡虚线，清晰但不遮挡敌人
    if (detail.phase !== 'defeat' && p.weapons.length > 0) {
      const ax = p.x + p.aimX * 118, ay = p.y + p.aimY * 118;
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = 'rgba(255,247,227,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.moveTo(p.x + p.aimX * 52, p.y + p.aimY * 52); ctx.lineTo(ax - p.aimX * 16, ay - p.aimY * 16); ctx.stroke();
      ctx.setLineDash([]);
      circlePath(ctx, ax, ay, 13); ctx.strokeStyle = 'rgba(255,247,227,0.85)'; ctx.lineWidth = 3.5; ctx.stroke();
      circlePath(ctx, ax, ay, 3.5); ctx.fillStyle = '#FFD43B'; ctx.fill();
      ctx.restore();
      if (p.muzzle > 0) {
        const k = p.muzzle / 0.14;
        ctx.save();
        ctx.globalAlpha = k;
        const mx = p.x + p.aimX * 48, my = p.y + p.aimY * 48;
        starPath(ctx, mx, my, 18 + k * 12, 7, 6, Math.atan2(p.aimY, p.aimX));
        paint(ctx, '#FFF3A8', C.outline, 3);
        ctx.restore();
      }
    }
    // 主角
    drawPlayerSprite(ctx, run, t);

    // 奶泡子弹 / 敌方弹幕
    for (const b of run.bullets) drawPlayerBullet(ctx, b, t);
    for (const b of run.enemyBullets) drawEnemyBullet(ctx, b, t);
    // 闪电链
    for (const ln of fx.lines) {
      const k = clamp(1 - ln.t / ln.life, 0, 1);
      const mx = (ln.x1 + ln.x2) / 2 + Math.sin(ln.t * 90) * 18;
      const my = (ln.y1 + ln.y2) / 2 + Math.cos(ln.t * 70) * 18;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.strokeStyle = 'rgba(127,219,255,0.85)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(ln.x1, ln.y1); ctx.lineTo(mx, my); ctx.lineTo(ln.x2, ln.y2); ctx.stroke();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(ln.x1, ln.y1); ctx.lineTo(mx, my); ctx.lineTo(ln.x2, ln.y2); ctx.stroke();
      ctx.restore();
    }

    // 遮挡层装饰（树冠 / 旗幡 / 大叶 / 仙人掌 / 石柱）；角色走到树下时树冠变透明
    for (const ch of visChunks) drawChunkDecor(ctx, ch, t, 'over', camX, camY, cullW, cullH, run.player);

    // 前层粒子（爆炸、泡泡、星屑、漫画字）
    for (const pa of fx.particles) {
      if (pa.layer !== 'ground') drawParticle(ctx, pa, app.font);
    }
    // 飘字
    for (const tx of fx.texts) {
      const k = tx.t / tx.life;
      const alpha = k > 0.65 ? clamp(1 - (k - 0.65) / 0.35, 0, 1) : 1;
      const pop = tx.t < 0.1 ? 0.75 + (tx.t / 0.1) * 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      const size = tx.size * pop;
      drawText(ctx, tx.text, tx.x, tx.y, size, app.font, tx.color, C.outline, Math.max(4, size * 0.2));
      if (tx.crit) {
        starPath(ctx, tx.x - size * 1.25, tx.y, 8, 3.5, 4, k * 4);
        ctx.fillStyle = '#FFE66B'; ctx.fill();
      }
      ctx.restore();
    }
    // 世界坐标风暴边界 / 预警圈
    drawStormWorld(ctx, run, t, zoom);
    ctx.restore();
  }

  // ---------------- 小地图 / 离屏指示箭头 ----------------

  function drawMinimap(ctx, run, h) {
    const px = h.mapX;
    const py = h.mapY;
    if (fx.mapAccum >= 0.08 || (fx.mapSnapshot.enemies.length === 0 && run.enemies.length > 0)) refreshMapSnapshot(run);
    const snap = fx.mapSnapshot;
    const p = run.player;
    const scale = RADAR_INNER / (RADAR_RANGE * 2);
    const x0 = px + RADAR_PAD, y0 = py + RADAR_PAD, x1 = x0 + RADAR_INNER, y1 = y0 + RADAR_INNER;
    const ccx = x0 + RADAR_INNER / 2, ccy = y0 + RADAR_INNER / 2;
    const mx = function (wx) { return ccx + (wx - p.x) * scale; };
    const my = function (wy) { return ccy + (wy - p.y) * scale; };
    ctx.save();
    // 底板
    rr(ctx, px, py, RADAR_SIZE, RADAR_SIZE, 20);
    paint(ctx, 'rgba(31,24,58,0.86)', C.outline, 5);
    // 以玩家为中心的局部生态地图（按区块着色，手动裁到方形雷达内）
    if (run.chunks) {
      for (const ch of run.chunks.values()) {
        const rx0 = mx(ch.x), ry0 = my(ch.y);
        const rx1 = mx(ch.x + CHUNK), ry1 = my(ch.y + CHUNK);
        if (rx1 < x0 || rx0 > x1 || ry1 < y0 || ry0 > y1) continue;
        const th = ARENA_THEMES[clamp(ch.biome, 0, ARENA_THEMES.length - 1)];
        const cx0 = Math.max(x0, rx0), cy0 = Math.max(y0, ry0);
        const cx1 = Math.min(x1, rx1), cy1 = Math.min(y1, ry1);
        ctx.fillStyle = th.tile;
        ctx.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0);
        ctx.strokeStyle = 'rgba(43,33,64,0.25)'; ctx.lineWidth = 1;
        ctx.strokeRect(cx0 + 0.5, cy0 + 0.5, Math.max(0, cx1 - cx0 - 1), Math.max(0, cy1 - cy0 - 1));
      }
    }
    // 内框
    rr(ctx, x0, y0, RADAR_INNER, RADAR_INNER, 12);
    ctx.strokeStyle = ARENA_THEMES[clamp(run.biome || 0, 0, ARENA_THEMES.length - 1)].border; ctx.lineWidth = 2.2; ctx.stroke();
    const inRadar = function (wx, wy) {
      const a = mx(wx), b = my(wy);
      return a >= x0 && a <= x1 && b >= y0 && b <= y1 ? [a, b] : null;
    };
    // 机关点位
    const mechCol = { mud: '#7E9B63', lily: '#7FE3C4', syrup: '#F2A73B', soda: '#FF8FA8', firecracker: '#FF5C5C', wind: '#63D9E2' };
    for (const m of run.mechanisms) {
      const q = inRadar(m.x, m.y); if (!q) continue;
      circlePath(ctx, q[0], q[1], 2.6);
      ctx.fillStyle = mechCol[m.kind] || '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = C.outline; ctx.lineWidth = 1.1; ctx.stroke();
    }
    // 可破坏物点位
    for (const bk of run.breakables) {
      if (bk.dead) continue;
      const q = inRadar(bk.x, bk.y); if (!q) continue;
      ctx.fillStyle = bk.kind === 'jar' ? '#FFD1E0' : '#F0C892';
      ctx.fillRect(q[0] - 1.3, q[1] - 1.3, 2.6, 2.6);
    }
    // 世界风暴：小地图上的安全区圆（世界坐标）
    if (run.storm) {
      const st = run.storm;
      const sxm = mx(st.x), sym = my(st.y);
      const sr = Math.min(RADAR_INNER * 0.7, st.r * scale);
      if (sxm > x0 - sr && sxm < x1 + sr && sym > y0 - sr && sym < y1 + sr) {
        circlePath(ctx, clamp(sxm, x0 + 2, x1 - 2), clamp(sym, y0 + 2, y1 - 2), Math.max(4, sr));
        ctx.fillStyle = st.phase === 'warn' ? 'rgba(255,212,59,0.12)' : 'rgba(255,92,138,0.14)'; ctx.fill();
        ctx.strokeStyle = st.phase === 'warn' ? 'rgba(255,212,59,0.85)' : 'rgba(255,92,138,0.9)';
        ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
      }
      const c = inRadar(st.x, st.y);
      if (c) { starPath(ctx, c[0], c[1], 5, 2.2, 5, clock * 2); ctx.fillStyle = '#FFD43B'; ctx.fill(); }
    }
    // 隐藏奖励点
    for (const c of run.caches) {
      if (c.opened) continue;
      const q = inRadar(c.x, c.y); if (!q) continue;
      starPath(ctx, q[0], q[1], 3.6, 1.6, 4, clock * 2); ctx.fillStyle = '#FFF3A8'; ctx.fill();
    }
    // 危险区
    for (const hz of run.hazards) {
      if (hz.dead) continue;
      const q = inRadar(hz.x, hz.y); if (!q) continue;
      circlePath(ctx, q[0], q[1], Math.max(2.5, hz.r * scale));
      if (hz.friendly) { ctx.fillStyle = 'rgba(143,227,107,0.4)'; ctx.fill(); ctx.strokeStyle = 'rgba(143,227,107,0.9)'; }
      else { ctx.fillStyle = hz.warnLeft <= 0 ? 'rgba(255,243,196,0.45)' : 'rgba(255,92,92,0.25)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,92,92,0.85)'; }
      ctx.lineWidth = 1.2; ctx.stroke();
    }
    // 掉落物快照
    for (const pk of snap.pickups) {
      const q = inRadar(pk.x, pk.y); if (!q) continue;
      if (pk.t === 'heart') {
        circlePath(ctx, q[0], q[1], 2.4); ctx.fillStyle = '#FF6B7A'; ctx.fill();
      } else if (pk.t === 'buff') {
        circlePath(ctx, q[0], q[1], 2.8); ctx.fillStyle = '#FF8FB1'; ctx.fill();
        ctx.strokeStyle = '#FFF3A8'; ctx.lineWidth = 1.3; ctx.stroke();
      } else if (pk.t === 'supply') {
        ctx.fillStyle = '#FFD43B'; ctx.fillRect(q[0] - 4, q[1] - 4, 8, 8);
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.4; ctx.strokeRect(q[0] - 4, q[1] - 4, 8, 8);
      } else if (pk.t === 'relic') {
        starPath(ctx, q[0], q[1], 5.5, 2.4, 5, clock * 2); ctx.fillStyle = '#FFD43B'; ctx.fill();
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.2; ctx.stroke();
      } else {
        circlePath(ctx, q[0], q[1], 1.6); ctx.fillStyle = '#FFE27A'; ctx.fill();
      }
    }
    // 敌人快照
    for (const e of snap.enemies) {
      let ex = mx(e.x), ey = my(e.y);
      if (e.boss) {
        // Boss 超出范围时钉在雷达边缘
        ex = clamp(ex, x0 + 6, x1 - 6); ey = clamp(ey, y0 + 6, y1 - 6);
        const pr = 7 + Math.sin(clock * 5) * 2;
        const bc = ENEMY_RADAR_COL[e.t] || '#FFC83D';
        circlePath(ctx, ex, ey, pr);
        ctx.strokeStyle = bc; ctx.lineWidth = 2.4; ctx.stroke();
        circlePath(ctx, ex, ey, 4.8); ctx.fillStyle = bc; ctx.fill();
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.4; ctx.stroke();
      } else if (e.elite) {
        if (ex < x0 || ex > x1 || ey < y0 || ey > y1) continue;
        circlePath(ctx, ex, ey, 4); ctx.fillStyle = '#45C8D8'; ctx.fill();
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.4; ctx.stroke();
      } else {
        if (ex < x0 || ex > x1 || ey < y0 || ey > y1) continue;
        circlePath(ctx, ex, ey, e.t === 'hunter' ? 3.6 : 2.6);
        ctx.fillStyle = ENEMY_RADAR_COL[e.t] || '#FFFFFF';
        ctx.fill();
      }
    }
    // 当前镜头视野框
    const vw = 360 / camZoom, vh = 780 / camZoom;
    const vx0 = Math.max(x0, mx(camX - vw)), vy0 = Math.max(y0, my(camY - vh));
    const vx1 = Math.min(x1, mx(camX + vw)), vy1 = Math.min(y1, my(camY + vh));
    if (vx1 > vx0 && vy1 > vy0) {
      ctx.strokeStyle = 'rgba(255,247,227,0.6)'; ctx.lineWidth = 1.6;
      ctx.strokeRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    }
    // 玩家箭头（始终在雷达中心）
    const ax = mx(p.x), ay = my(p.y);
    let ang = Math.atan2(p.aimY || 0, p.aimX === undefined ? 1 : p.aimX);
    if (!Number.isFinite(ang)) ang = -Math.PI / 2;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -7.5); ctx.lineTo(5.6, 5.2); ctx.lineTo(0, 2.4); ctx.lineTo(-5.6, 5.2);
    ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    // 北向小标
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.moveTo(px + RADAR_SIZE - 14, py + 6); ctx.lineTo(px + RADAR_SIZE - 10, py + 13); ctx.lineTo(px + RADAR_SIZE - 18, py + 13); ctx.closePath();
    ctx.fill();
    // 奶糖增益倒计时（放在雷达下方，避免被屏幕顶部裁掉）
    if (p.buffT > 0) {
      pill(ctx, px + RADAR_SIZE / 2, py + RADAR_SIZE + 18, 108, 26, '#FFF0B0', C.outline, 3.5);
      drawText(ctx, '增益 ' + Math.ceil(p.buffT) + 's', px + RADAR_SIZE / 2, py + RADAR_SIZE + 19, 15, app.font, C.outline, null, 0);
    }
    ctx.restore();
  }

  function drawOffscreenArrows(ctx, run) {
    if (!run) return;
    const safe = app.safe || app.box;
    const vp = app.viewport || safe;
    const ml = vp.left + 42, mr = vp.right - 42;
    const mt = safe.top + 185, mb = vp.bottom - 400;
    if (mr <= ml || mb <= mt) return;
    const ccx = (ml + mr) / 2, ccy = (mt + mb) / 2;
    const hw = (mr - ml) / 2, hh = (mb - mt) / 2;
    const zoom = camZoom;
    const visW = 360 / zoom, visH = 780 / zoom;
    const targets = [];
    if (run.boss && !run.boss.dead) {
      targets.push({ x: run.boss.x, y: run.boss.y, color: '#FFC83D', label: BOSS_NAMES[run.boss.type] || '奶氏 Boss', boss: true });
    } else if (run.storm && run.storm.phase !== 'idle') {
      targets.push({ x: run.storm.x, y: run.storm.y, color: '#FF8FB1', label: '风暴中心', boss: true });
    } else if (run.eliteTarget) {
      targets.push({ x: run.eliteTarget.x, y: run.eliteTarget.y, color: '#45C8D8', label: '精英怪' });
    }
    const p = run.player;
    for (const tg of targets) {
      if (Math.abs(tg.x - camX) < visW - 36 && Math.abs(tg.y - camY) < visH - 46) continue;
      const sx = 360 + (tg.x - camX) * zoom;
      const sy = 780 + (tg.y - camY) * zoom;
      const dx = sx - 360, dy = sy - 780;
      const ang = Math.atan2(dy, dx);
      const kx = hw / Math.max(0.001, Math.abs(Math.cos(ang)));
      const ky = hh / Math.max(0.001, Math.abs(Math.sin(ang)));
      const k = Math.min(kx, ky);
      const ax = ccx + Math.cos(ang) * k;
      const ay = ccy + Math.sin(ang) * k;
      ctx.save();
      if (tg.boss) {
        const pr = 39 + Math.sin(clock * 5) * 5;
        circlePath(ctx, ax, ay, pr);
        ctx.fillStyle = 'rgba(255,200,61,0.18)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,61,0.72)'; ctx.lineWidth = 4; ctx.stroke();
      }
      ctx.fillStyle = 'rgba(43,33,64,0.35)';
      circlePath(ctx, ax, ay + 4, 29); ctx.fill();
      circlePath(ctx, ax, ay, 28);
      paint(ctx, tg.color, C.outline, 5);
      // 指向箭头
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(17, 0); ctx.lineTo(-4, -11); ctx.lineTo(1, 0); ctx.lineTo(-4, 11);
      ctx.closePath();
      paint(ctx, C.outline, C.outline, 3);
      ctx.restore();
      if (tg.boss) drawIcon(ctx, 'crown', ax, ay, 12, C.outline, C.coral);
      // 距离标签
      const dist = Math.max(1, Math.round(Math.hypot(tg.x - p.x, tg.y - p.y) / 60));
      const label = tg.label + ' ' + dist + 'm';
      const ly = ay + Math.sin(ang) >= 0 ? ay - 44 : ay + 44;
      const lw = Math.min(210, 44 + label.length * 18);
      const lx = clamp(ax, vp.left + lw / 2 + 6, vp.right - lw / 2 - 6);
      pill(ctx, lx, ly, lw, 32, tg.boss ? '#3B245E' : '#1F3B4A', C.outline, 3.5);
      drawText(ctx, label, lx, ly + 1, 19, app.font, tg.boss ? C.yellowHi : C.cream, null, 0);
      ctx.restore();
    }
  }

  // ---------------- 绘制：HUD 与操控 ----------------

  function hudLayout() {
    const safe = app.safe || app.box;
    const vp = app.viewport || safe;
    const band = app.centeredBand(safe.top, safe.top + 240);
    const ctl = controlLayout();
    // 小地图/生命/时间/得分直接贴画布上边界与左右边界（不遵守抖音小站安全区）
    const mapX = vp.left + 2;
    const mapY = vp.top + 2;
    const left = mapX + RADAR_SIZE + 6;
    const right = Math.max(left + 240, ctl.pauseCx - 46);
    const width = right - left, cx = (left + right) / 2;
    const top = vp.top + 2;
    const rowH = 88;
    const gap = 6;
    const contentW = width;
    const hpW = Math.round(contentW * 0.46);
    const timerW = contentW - hpW - gap;
    return { safe, vp, band, left, right, width, cx, top, rowH, hpW, timerW, pauseW: 0, gap, xpY: top + 101, bossY: top + 140, mapX, mapY };
  }

  function drawHud(ctx, run) {
    const h = hudLayout();
    const store = app.store;
    // 第一行：生命面板
    const hpX = h.left, hpY = h.top, hpW = h.hpW, hp = h.rowH;
    panel(ctx, hpX, hpY, hpW, hp, { r: 26 });
    drawIcon(ctx, 'heart', hpX + 34, hpY + hp / 2, 21, C.coral, C.coral);
    drawText(ctx, '生命', hpX + 60, hpY + 23, 22, app.font, C.outline, null, 0, 'left');
    const hpRatio = clamp(run.player.hp / run.player.maxHp, 0, 1);
    drawText(ctx, Math.ceil(run.player.hp) + '/' + run.player.maxHp, hpX + hpW - 18, hpY + 23, 21, app.font, hpRatio < 0.3 ? C.coralDark : C.outline, null, 0, 'right');
    const hpFill = hpRatio > 0.5 ? C.hpGood : hpRatio > 0.25 ? C.hpMid : C.hpLow;
    progressBar(ctx, hpX + 60, hpY + 42, Math.max(40, hpW - 80), 24, hpRatio, hpFill, { track: '#4A3568', lw: 5 });

    // 第一行：计时 / 波次 / 得分面板（时间与得分分区排版，分数过长时自动缩字避免重叠）
    const tx = hpX + hpW + h.gap, ty = h.top, tw = h.timerW;
    panel(ctx, tx, ty, tw, hp, { r: 26 });
    drawIcon(ctx, 'clock', tx + 24, ty + 30, 15, C.cream, C.coral);
    const timeStr = formatTime(run.time);
    drawText(ctx, timeStr, tx + 44, ty + 30, 26, app.font, C.outline, null, 0, 'left');
    ctx.font = '26px ' + app.font;
    const timeW = ctx.measureText(timeStr).width;
    const scoreStr = fmtNum(run.score) + '分';
    const scoreMaxW = Math.max(28, tw - 44 - timeW - 14 - 8);
    ctx.font = '19px ' + app.font;
    const scoreW = ctx.measureText(scoreStr).width;
    const scoreSize = scoreW > scoreMaxW ? Math.max(11, Math.floor(19 * scoreMaxW / scoreW)) : 19;
    drawText(ctx, scoreStr, tx + tw - 14, ty + 30, scoreSize, app.font, C.coralDark, null, 0, 'right');
    const comboNow = Math.floor(run.player.combo || 0);
    const comboTag = comboNow >= 2 ? ' · 连击x' + comboNow : '';
    ctx.fillStyle = C.outlineSoft;
    app.drawFittedText(ctx, '第' + run.wave + '波 · 击杀' + run.kills + comboTag, tx + 16, ty + 64, Math.max(40, tw - 28), 22, {
      fontSize: 17, minFontSize: 11, fontFamily: app.font, maxLines: 1, textAlign: 'left',
    });

    // 暂停键
    const ctl = controlLayout();
    roundButton(ctx, ctl.pauseCx, ctl.pauseCy, 42, C.cream, 'pause', false);

    // 经验条 + 等级徽章
    const xpY = h.xpY;
    progressBar(ctx, h.left + 6, xpY, h.width - 12, 28, run.xpNeed > 0 ? run.xp / run.xpNeed : 0, C.mint, { track: '#4A3568', lw: 5 });
    circlePath(ctx, h.left + 28, xpY + 14, 25);
    paint(ctx, C.yellow, C.outline, 6);
    drawText(ctx, 'Lv' + run.level, h.left + 28, xpY + 15, 18, app.font, C.outline, null, 0);
    drawText(ctx, Math.floor(run.xp) + '/' + run.xpNeed, h.right - 22, xpY + 15, 17, app.font, C.cream, C.outline, 4, 'right');

    // 热度（Heat）条：与 Combo 完全独立，连续击杀升温、无击杀回落
    const heatY = xpY + 34;
    const heatTier = run.heatTier || 0;
    const heatCols = ['#7EDBFF', '#FFD43B', '#FF9B4A', '#FF6B7A', '#FF4D5E'];
    const heatMultArr = [1, 1.15, 1.35, 1.6, 2.0];
    const heatNames = ['平静', '升温', '沸腾', '狂热', '爆表'];
    const heatW = h.width - 12;
    rr(ctx, h.left + 6, heatY, heatW, 22, 11);
    ctx.fillStyle = '#4A3568'; ctx.fill();
    rr(ctx, h.left + 6, heatY, Math.max(10, heatW * clamp(run.heat / 100, 0, 1)), 22, 11);
    ctx.fillStyle = heatCols[heatTier]; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4;
    rr(ctx, h.left + 6, heatY, heatW, 22, 11); ctx.stroke();
    drawText(ctx, '热度 ' + heatNames[heatTier] + ' x' + heatMultArr[heatTier].toFixed(2), h.left + 16, heatY + 11, 15, app.font, C.outline, null, 0, 'left');
    drawText(ctx, Math.round(run.heat) + '/100', h.right - 18, heatY + 11, 15, app.font, C.cream, C.outline, 3.5, 'right');

    // Boss 独立血条 + 名称
    let bossBarBottom = 0;
    if (run.boss) {
      const b = run.boss;
      const bx = h.left + 6, by = heatY + 30, bw = h.width - 12, bh = 66;
      bossBarBottom = by + bh;
      panel(ctx, bx, by, bw, bh, { r: 24, fill: C.cream, lw: 5, gloss: false });
      drawIcon(ctx, 'crown', bx + 34, by + 32, 18, C.yellow, C.coral);
      const bname = BOSS_NAMES[b.type] || '奶氏 Boss';
      drawText(ctx, bname, bx + 60, by + 22, 23, app.font, C.outline, null, 0, 'left');
      const sub = b.type === 'naidan' ? (b.cloneT > 0 ? '分身中 · 认准本体' : '机制干扰') : b.type === 'naitianshi' ? '辅助召唤' : (b.enraged ? '猛男爆发！' : '力量压制');
      drawText(ctx, sub, bx + bw - 22, by + 22, 20, app.font, b.enraged ? C.coralDark : C.purpleDark, null, 0, 'right');
      progressBar(ctx, bx + 22, by + 37, bw - 44, 20, clamp(b.hp / b.maxHp, 0, 1), b.enraged ? C.hpLow : '#FF9B4A', { track: '#4A3568', lw: 4.5 });
    }

    // 屏幕受击红边
    const pulseLow = hpRatio < 0.3 ? (0.5 + Math.sin(clock * 6) * 0.5) * 0.16 : 0;
    const edge = Math.max(run.hurtFlash > 0 ? (run.hurtFlash / 0.3) * 0.34 : 0, pulseLow);
    if (edge > 0.01) {
      ctx.fillStyle = 'rgba(255,77,94,' + edge.toFixed(3) + ')';
      ctx.fillRect(-200, -260, 1120, 330);
      ctx.fillRect(-200, 1490, 1120, 380);
      ctx.fillRect(-200, 60, 250, 1440);
      ctx.fillRect(670, 60, 250, 1440);
    }

    // 波次 / Boss / 风暴横幅
    if (fx.banner) {
      const bannerY = run.boss ? bossBarBottom + 66 : h.xpY + 114;
      drawBanner(ctx, h.cx, bannerY, fx.banner, h.width);
    }
    // 小地图雷达
    drawMinimap(ctx, run, h);
    // 风暴状态条（雷达下方）
    let underMapY = h.mapY + RADAR_SIZE + (run.player.buffT > 0 ? 42 : 12);
    if (run.storm && run.storm.phase !== 'idle') {
      const st = run.storm;
      const stormTxt = st.phase === 'warn' ? '风暴预警 ' + Math.max(0, st.warn - st.t).toFixed(1) + 's' : '风暴 ' + Math.max(0, st.dur - st.t).toFixed(1) + 's';
      pill(ctx, h.mapX + RADAR_SIZE / 2, underMapY + 14, 132, 28, st.phase === 'warn' ? '#FFE27A' : '#FF8FB1', C.outline, 3.5);
      drawText(ctx, stormTxt, h.mapX + RADAR_SIZE / 2, underMapY + 15, 16, app.font, C.outline, null, 0);
      underMapY += 34;
    }
    // 当前武器与强化列表（雷达下方，最多显示 5 条）
    const chips = [];
    for (const w of run.player.weapons) {
      const info = describeUpgrade(run, 'w:' + w.id);
      if (info) chips.push({ name: (w.evo ? '★' : '') + info.name + ' Lv.' + w.level, color: info.color, evo: !!w.evo });
    }
    const upIds = Object.keys(run.upgrades || {}).filter(function (k) { return run.upgrades[k] > 0 && k.indexOf('w:') !== 0 && k.indexOf('wup:') !== 0 && k.indexOf('wevo:') !== 0; });
    for (const id of upIds) {
      const info = describeUpgrade(run, id);
      if (!info) continue;
      chips.push({ name: info.name + (info.max > 1 ? ' ' + (run.upgrades[id] || 1) : ''), color: info.color, evo: false });
    }
    if (chips.length) {
      let chipY = underMapY + (run.storm && run.storm.phase !== 'idle' ? 8 : 0);
      const shown = chips.slice(0, 5);
      const chipW = 142, chipH = 26;
      for (let i = 0; i < shown.length; i++) {
        const c = shown[i];
        const cx0 = h.mapX + chipW / 2;
        rr(ctx, cx0 - chipW / 2, chipY, chipW, chipH, 13);
        ctx.fillStyle = c.evo ? 'rgba(255,240,176,0.95)' : 'rgba(255,247,227,0.92)'; ctx.fill();
        ctx.strokeStyle = C.outline; ctx.lineWidth = 3; ctx.stroke();
        circlePath(ctx, h.mapX + 16, chipY + chipH / 2, 7);
        paint(ctx, c.color || C.yellow, C.outline, 2.5);
        drawText(ctx, c.name, h.mapX + 28, chipY + chipH / 2 + 1, 15, app.font, C.outline, null, 0, 'left');
        chipY += chipH + 4;
      }
      if (chips.length > 5) {
        rr(ctx, h.mapX, chipY, 76, 24, 12);
        ctx.fillStyle = 'rgba(255,247,227,0.9)'; ctx.fill();
        ctx.strokeStyle = C.outline; ctx.lineWidth = 3; ctx.stroke();
        drawText(ctx, '+' + (chips.length - 5) + ' 项', h.mapX + 38, chipY + 13, 15, app.font, C.outline, null, 0);
      }
    }
  }

  function drawBanner(ctx, cx, y, b, bandW) {
    const tin = clamp(b.t / 0.22, 0, 1);
    const tout = clamp((b.dur - b.t) / 0.24, 0, 1);
    const ease = 1 - Math.pow(1 - tin, 3);
    const alpha = Math.min(ease, tout);
    if (alpha <= 0.01) return;
    const tones = {
      cream: { fill: C.cream, dark: '#EAD6B4', title: C.outline, sub: C.outlineSoft, stroke: 0 },
      teal: { fill: '#63D9E2', dark: '#2F9EAE', title: C.outline, sub: C.outline, stroke: 0 },
      coral: { fill: C.coral, dark: C.coralDark, title: C.cream, sub: C.cream, stroke: 0 },
      boss: { fill: '#7C4FE0', dark: '#5632AE', title: C.yellow, sub: C.cream, stroke: 0 },
    };
    const tone = tones[b.tone] || tones.cream;
    const w = Math.min(Math.max(220, bandW), 474);
    const h = b.sub ? 104 : 74;
    const pop = 0.84 + 0.16 * ease + Math.sin(Math.min(1, b.t / 0.42) * Math.PI) * 0.045;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, y - (1 - ease) * 26);
    ctx.scale(pop, pop);
    // 丝带两端的旗尾
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * (w / 2 - 8), -h / 2 + 14);
      ctx.lineTo(side * (w / 2 + 30), -h / 2 + 14);
      ctx.lineTo(side * (w / 2 + 20), 0);
      ctx.lineTo(side * (w / 2 + 30), h / 2 - 14);
      ctx.lineTo(side * (w / 2 - 8), h / 2 - 14);
      ctx.closePath();
      paint(ctx, tone.dark, C.outline, 5.5);
    }
    rr(ctx, -w / 2, -h / 2, w, h, 28);
    ctx.fillStyle = 'rgba(43,33,64,0.26)';
    rr(ctx, -w / 2, -h / 2 + 8, w, h, 28);
    ctx.fill();
    rr(ctx, -w / 2, -h / 2, w, h, 28);
    paint(ctx, tone.fill, C.outline, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, -w / 2 + 16, -h / 2 + 8, w - 32, Math.min(22, h * 0.24), 12);
    ctx.fill();
    const titleSize = b.sub ? 36 : 38;
    ctx.fillStyle = tone.title;
    if (b.tone === 'coral' || b.tone === 'boss') {
      ctx.font = titleSize + 'px ' + app.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeText(b.text, 0, b.sub ? -14 : 1);
      ctx.fillText(b.text, 0, b.sub ? -14 : 1);
    } else {
      app.drawFittedText(ctx, b.text, 0, b.sub ? -14 : 1, w - 48, 46, {
        fontSize: titleSize, minFontSize: 24, fontFamily: app.font, lineHeight: 1.05, maxLines: 1,
      });
    }
    if (b.sub) {
      ctx.fillStyle = tone.sub;
      app.drawFittedText(ctx, b.sub, 0, 24, w - 44, 28, {
        fontSize: 22, minFontSize: 16, fontFamily: app.font, lineHeight: 1.05, maxLines: 1,
      });
    }
    ctx.restore();
  }

  function drawActionButton(ctx, b, id, run, cds, t) {
    const p = run.player;
    const st = SKILL_COLORS[id];
    const pulse = fx.buttonPulse[id] || 0;
    const denied = fx.denied[id] || 0;
    const isAttack = id === 'attack';
    const locked = (id === 'roll' && !p.rollUnlocked) || (id === 'ult' && !p.ultUnlocked);
    const s = isAttack ? null : cds[id];
    const ready = !locked && (isAttack ? true : (s.active || s.cd <= 0));
    const cooling = !locked && !isAttack && !s.active && s.cd > 0;
    const cdRatio = cooling ? clamp(s.cd / Math.max(0.1, s.max), 0, 1) : 0;
    const held = isAttack && fireHeld;
    let R = b.visR + (pulse > 0 ? Math.sin((pulse / 0.22) * Math.PI) * 3.2 : 0);
    if (held) R *= 0.93;
    let cx = b.x, cy = b.y;
    if (denied > 0) cx += Math.sin(t * 70) * 3.5 * (denied / 0.38);

    // 就绪 / 激活光晕
    if (!isAttack && ready) {
      const strong = id === 'ult';
      const glow = 0.5 + Math.sin(t * (strong ? 5.5 : 4)) * 0.5;
      if (strong) {
        circlePath(ctx, cx, cy, R + 10 + glow * 7);
        ctx.fillStyle = 'rgba(255,212,59,' + (0.14 + glow * 0.15).toFixed(3) + ')'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,247,227,' + (0.55 + glow * 0.3).toFixed(3) + ')';
        ctx.lineWidth = 5; ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a = t * 1.4 + i * Math.PI / 2;
          starPath(ctx, cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16), 7, 3, 4, a);
          ctx.fillStyle = 'rgba(255,247,227,0.92)'; ctx.fill();
        }
      } else if (s && s.active) {
        circlePath(ctx, cx, cy, R + 8 + glow * 5);
        ctx.strokeStyle = 'rgba(255,247,227,' + (0.45 + glow * 0.35).toFixed(3) + ')'; ctx.lineWidth = 5; ctx.stroke();
      }
    }
    if (held) {
      const glow = 0.5 + Math.sin(t * 12) * 0.5;
      circlePath(ctx, cx, cy, R + 9 + glow * 5);
      ctx.fillStyle = 'rgba(255,224,130,' + (0.16 + glow * 0.14).toFixed(3) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,247,227,' + (0.6 + glow * 0.3).toFixed(3) + ')'; ctx.lineWidth = 5; ctx.stroke();
    }
    // 投影与按钮体
    ctx.fillStyle = 'rgba(43,33,64,0.26)';
    circlePath(ctx, cx, cy + 7, R); ctx.fill();
    circlePath(ctx, cx, cy, R);
    paint(ctx, locked ? '#8A7FA0' : cooling ? '#6B5C86' : st.fill, C.outline, isAttack ? 6.5 : 6);
    if (!cooling && !locked) {
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ellipsePath(ctx, cx - R * 0.18, cy - R * 0.54, R * 0.56, R * 0.2, -0.25); ctx.fill();
    }
    if (locked) {
      // 未解锁：暗色 + 小锁图标 + “升级解锁”
      drawSkillGlyph(ctx, id, cx, cy - R * 0.22, R * 0.42, 'rgba(255,247,227,0.35)');
      ctx.strokeStyle = C.cream; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy + R * 0.04, R * 0.2, Math.PI, 0); ctx.stroke();
      rr(ctx, cx - R * 0.3, cy + R * 0.02, R * 0.6, R * 0.42, 5);
      paint(ctx, C.cream, C.outline, 3.5);
      drawText(ctx, '升级解锁', cx, cy + R * 0.62, Math.max(13, R * 0.28), app.font, C.cream, C.outline, 4);
    } else if (cooling) {
      // 冷却环：剩余时间比例，越转越短
      ctx.beginPath();
      ctx.arc(cx, cy, R - 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cdRatio);
      ctx.strokeStyle = id === 'ult' ? '#FFE27A' : 'rgba(255,247,227,0.92)';
      ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.stroke();
      drawSkillGlyph(ctx, id, cx, cy - R * 0.14, R * 0.44, 'rgba(255,247,227,0.34)');
      const cdText = s.cd < 3 ? s.cd.toFixed(1) : String(Math.ceil(s.cd));
      drawText(ctx, cdText, cx, cy - R * 0.08, R * 0.7, app.font, C.cream, C.outline, 5.5);
      drawText(ctx, st.label, cx, cy + R * 0.58, Math.max(17, R * 0.42), app.font, C.cream, C.outline, 4.5);
    } else if (isAttack) {
      drawSkillGlyph(ctx, id, cx, cy - R * 0.16, R * 0.44, C.cream);
      drawText(ctx, st.label, cx, cy + R * 0.54, Math.max(18, R * 0.36), app.font, C.outline, null, 0);
    } else {
      const glyphColor = id === 'ult' ? '#FFF3C4' : C.cream;
      drawSkillGlyph(ctx, id, cx, cy - R * 0.16, R * 0.46, glyphColor);
      drawText(ctx, st.label, cx, cy + R * 0.56, Math.max(17, R * 0.42), app.font, C.outline, null, 0);
    }
    if (denied > 0) {
      circlePath(ctx, cx, cy, R + 4);
      ctx.strokeStyle = 'rgba(255,77,94,' + (0.8 * denied / 0.38).toFixed(3) + ')';
      ctx.lineWidth = 5; ctx.stroke();
    }
  }

  function drawHealButton(ctx, b, run, t) {
    const p = run.player;
    const cd = Math.max(0, p.healCd || 0);
    const full = p.hp >= p.maxHp;
    const ready = cd <= 0 && !full;
    const pulse = fx.buttonPulse.heal || 0;
    const denied = fx.denied.heal || 0;
    const R = b.visR * (1 + pulse * 0.5 + (ready ? Math.sin(t * 4.2) * 0.025 : 0));
    const ox = denied > 0 ? Math.sin(t * 60) * 4 : 0;
    ctx.save();
    ctx.translate(ox, 0);
    circlePath(ctx, b.x, b.y + 5, R);
    ctx.fillStyle = 'rgba(43,33,64,0.28)'; ctx.fill();
    circlePath(ctx, b.x, b.y, R);
    ctx.fillStyle = ready ? '#D6F8DF' : 'rgba(255,247,227,0.62)'; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 5.5; ctx.stroke();
    if (cd > 0) {
      // 冷却进度弧（20 秒刷新）
      ctx.beginPath();
      ctx.arc(b.x, b.y, R - 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cd / 20));
      ctx.strokeStyle = 'rgba(255,212,59,0.92)'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = 'rgba(43,33,64,0.42)';
      circlePath(ctx, b.x, b.y, R - 3); ctx.fill();
    }
    drawIcon(ctx, 'heart', b.x, b.y - 9, 15, ready ? C.coral : '#D8CBE6', ready ? C.coral : '#D8CBE6');
    if (cd > 0) {
      drawText(ctx, Math.ceil(cd) + 's', b.x, b.y + 15, 21, app.font, C.cream, C.outline, 4.5);
    } else if (full) {
      drawText(ctx, '满', b.x, b.y + 15, 19, app.font, C.outline, null, 0);
    } else {
      drawText(ctx, '回血', b.x, b.y + 15, 18, app.font, C.outline, null, 0);
    }
    ctx.restore();
  }

  function drawControls(ctx, run) {
    const ctl = controlLayout();
    const cds = getSkillCds(run.player);
    const safe = app.safe || app.box;
    const t = clock;

    // 虚拟摇杆
    if (joy) {
      const bx = joy.ox, by = joy.oy;
      circlePath(ctx, bx, by, 66);
      ctx.fillStyle = 'rgba(255,247,227,0.26)'; ctx.fill();
      ctx.strokeStyle = 'rgba(43,33,64,0.62)'; ctx.lineWidth = 6; ctx.stroke();
      circlePath(ctx, bx, by, 54);
      ctx.strokeStyle = 'rgba(255,247,227,0.7)'; ctx.lineWidth = 3.5; ctx.stroke();
      const kx = bx + joy.dx * 44, ky = by + joy.dy * 44;
      ctx.fillStyle = 'rgba(43,33,64,0.22)';
      circlePath(ctx, kx, ky + 5, 33); ctx.fill();
      circlePath(ctx, kx, ky, 33);
      paint(ctx, C.yellow, C.outline, 6);
      circlePath(ctx, kx - 6, ky - 7, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    } else {
      const gx = ctl.joyHomeX, gy = ctl.joyHomeY;
      circlePath(ctx, gx, gy, 62);
      ctx.fillStyle = 'rgba(255,247,227,0.2)'; ctx.fill();
      ctx.strokeStyle = 'rgba(43,33,64,0.42)'; ctx.lineWidth = 5.5; ctx.stroke();
      ctx.setLineDash([9, 10]);
      circlePath(ctx, gx, gy, 52);
      ctx.strokeStyle = 'rgba(255,247,227,0.65)'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.setLineDash([]);
      circlePath(ctx, gx, gy, 32);
      paint(ctx, 'rgba(255,247,227,0.72)', 'rgba(43,33,64,0.55)', 5);
      ctx.fillStyle = C.outline;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate((i * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(0, -15); ctx.lineTo(-6, -7); ctx.lineTo(6, -7); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      drawText(ctx, '拖动摇杆', gx, gy + 88, 21, app.font, C.cream, C.outline, 4.5);
    }

    // 回血按钮（左侧摇杆上方，20 秒刷新一次）
    drawHealButton(ctx, ctl.heal, run, t);
    // 右侧按键群（先画后排，再画大号攻击键；攻击键开局即显示可用）
    const order = ['dash', 'ult', 'roll', 'attack'];
    for (const id of order) drawActionButton(ctx, ctl.buttons[id], id, run, cds, t);

    // 新手引导条：前 20 秒融入式提示（不弹窗、不遮挡战斗）
    const p = run.player;
    const shotsFired = (run.stats && run.stats.shots) || 0;
    let tip = '';
    if (run.time < 6 && shotsFired === 0) {
      tip = '拖动摇杆移动 · 按住右下攻击键开火（电脑：WASD + 鼠标瞄准）';
    } else if (shotsFired === 0) {
      tip = '按住右下攻击键开火 · 松开立即停火（电脑：鼠标瞄准 + 按住左键）';
    } else if ((p.comboMax || 0) < 10) {
      tip = '连续命中怪物累积 Combo · 2.5 秒不命中会逐渐清零';
    } else if (!p.rollUnlocked && !p.ultUnlocked) {
      tip = '主动技能改为升级自动解锁：3 级打滚 · 6 级大笑震波';
    } else if (p.hp < p.maxHp * 0.55 && p.healCd <= 0) {
      tip = '血少了点左侧「回血」按钮，每 20 秒刷新一次';
    } else if (p.autoModule > 0) {
      tip = '自动攻击模块：自动普攻；技能仍需手动点，会自动瞄准最近敌人';
    } else if ((p.rollUnlocked && p.rollCd <= 0 && !p.comboMaxRollTip) || (p.ultUnlocked && p.ultCd <= 0 && !p.comboMaxUltTip)) {
      tip = '主动技能要手动点：' + (p.rollUnlocked ? '打滚' : '震波') + '突破包围 · 弹射随时保命';
    } else {
      tip = '保持移动探索 · 风暴来临时进入安全区抢夺稀有奖励';
    }
    const tutAlpha = run.time < 20 ? 1 : clamp(1 - (run.time - 20) / 1.2, 0, 1);
    if (tutAlpha > 0.01 && tip) {
      const vp = app.viewport || safe;
      const tipW = Math.min(500, vp.right - vp.left - 16);
      const tipX = clamp(360 - tipW / 2, vp.left + 6, vp.right - tipW - 6);
      const tipY = clamp(ctl.clusterTop - 50, safe.top + 380, vp.bottom - 430);
      ctx.save();
      ctx.globalAlpha = tutAlpha;
      rr(ctx, tipX, tipY - 27, tipW, 54, 27);
      ctx.fillStyle = 'rgba(43,33,64,0.86)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,247,227,0.55)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = C.cream;
      app.drawFittedText(ctx, tip, tipX + tipW / 2, tipY + 1, tipW - 34, 38, {
        fontSize: 20, minFontSize: 13, fontFamily: app.font, maxLines: 2, lineHeight: 1.12,
      });
      ctx.restore();
    }
  }

  // ---------------- 绘制：菜单 / 升级 / 暂停 / 结算 ----------------

  function drawBunting(ctx, left, right, baseY, t) {
    const n = 9;
    const colors = [C.coral, C.yellow, C.mint, C.sky, C.purple, '#FF9FC4'];
    const sag = 20;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const p = i / 24;
      const x = left + (right - left) * p;
      const y = baseY + Math.sin(p * Math.PI) * sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n;
      const x = left + (right - left) * p;
      const y = baseY + Math.sin(p * Math.PI) * sag + 2;
      const sway = Math.sin(t * 2.6 + i * 0.8) * 4;
      const w = Math.min(34, ((right - left) / n) * 0.52);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + sway, y + 32);
      ctx.closePath();
      paint(ctx, colors[i % colors.length], C.outline, 4.2);
    }
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const p = i / 24;
      const x = left + (right - left) * p;
      const y = baseY + Math.sin(p * Math.PI) * sag;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
  }

  function drawMenuBg(ctx, m, theme) {
    const t = clock;
    const th = theme || ARENA_THEMES[0];
    const horizon = m.heroY - 58 * m.k;
    ctx.fillStyle = th.sky;
    ctx.fillRect(-80, -520, 900, 2400);
    // 太阳 / 夜市月亮
    ctx.fillStyle = th.sun1; circlePath(ctx, 606, m.top - 40, 126); ctx.fill();
    ctx.fillStyle = th.sun2; circlePath(ctx, 606, m.top - 40, 86); ctx.fill();
    ctx.fillStyle = th.sun3; circlePath(ctx, 590, m.top - 58, 30); ctx.fill();
    if (th.dark) {
      ctx.fillStyle = th.sun1;
      circlePath(ctx, 632, m.top - 66, 70); ctx.fill();
      ctx.fillStyle = th.sun2;
      circlePath(ctx, 603, m.top - 48, 7); ctx.fill();
      circlePath(ctx, 642, m.top - 18, 5); ctx.fill();
    }
    // 云 / 夜雾
    const clouds = [[70, m.subY - 14, 0.9], [560, m.subY + 44, 0.72], [190, m.tagY + 8, 0.6]];
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      const cx = ((c[0] + t * (5 + i * 2)) % 860) - 70;
      const cy = c[1];
      const r = 36 * c[2];
      ctx.fillStyle = th.cloud;
      circlePath(ctx, cx - r * 0.8, cy + r * 0.18, r * 0.62); ctx.fill();
      circlePath(ctx, cx, cy - r * 0.12, r * 0.86); ctx.fill();
      circlePath(ctx, cx + r * 0.86, cy + r * 0.16, r * 0.58); ctx.fill();
      rr(ctx, cx - r * 1.35, cy + r * 0.1, r * 2.7, r * 0.62, r * 0.3); ctx.fill();
    }
    // 丘陵
    ctx.fillStyle = th.hill1;
    ctx.beginPath();
    ctx.moveTo(-80, horizon + 60);
    ctx.quadraticCurveTo(100, horizon - 100, 260, horizon + 30);
    ctx.quadraticCurveTo(430, horizon - 130, 620, horizon + 20);
    ctx.quadraticCurveTo(710, horizon - 40, 820, horizon + 40);
    ctx.lineTo(820, horizon + 160);
    ctx.lineTo(-80, horizon + 160);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = th.hill2;
    ctx.beginPath();
    ctx.moveTo(-80, horizon + 104);
    ctx.quadraticCurveTo(160, horizon + 20, 370, horizon + 96);
    ctx.quadraticCurveTo(560, horizon + 170, 820, horizon + 76);
    ctx.lineTo(820, horizon + 220);
    ctx.lineTo(-80, horizon + 220);
    ctx.closePath(); ctx.fill();
    // 地面 + 棋盘格
    ctx.fillStyle = th.floor;
    ctx.fillRect(-80, horizon + 108, 900, 1800);
    ctx.fillStyle = th.floorAlt;
    const fy = Math.floor((horizon + 108) / 180) * 180;
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 5; col++) {
        if ((row + col) % 2 === 0) ctx.fillRect(-80 + col * 180, fy + row * 180, 180, 180);
      }
    }
    // 地面小纹理
    ctx.fillStyle = th.floorDeco;
    const spots = [[84, horizon + 210], [640, horizon + 360], [60, horizon + 590], [664, horizon + 730], [100, horizon + 950], [636, horizon + 1010]];
    for (const p of spots) {
      if (th.id === 'desert') {
        ctx.beginPath(); ctx.arc(p[0], p[1] + 6, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
      } else if (th.id === 'lava' || th.id === 'ruins') {
        starPath(ctx, p[0], p[1], 11, 4.5, 4, 0.4); ctx.fill();
      } else {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + 0.4;
          ellipsePath(ctx, p[0] + Math.cos(a) * 10, p[1] + Math.sin(a) * 10, 10, 7, a); ctx.fill();
        }
      }
    }
    // 主题装饰（只放在主角舞台两侧，不压住生态图例与按钮）
    const dk = th.props;
    drawProp(ctx, { x: 56, y: m.heroY + 74 * m.k, kind: dk[0], s: 0.56, flip: 1, phase: 0.5 }, t);
    drawProp(ctx, { x: 666, y: m.heroY + 36 * m.k, kind: dk[1], s: 0.5, flip: -1, phase: 1.4 }, t);
    // 漂浮泡泡 / 萤火 / 糖星
    for (let i = 0; i < 10; i++) {
      const bx = [80, 180, 600, 660, 120, 540, 80, 640, 300, 420][i] + Math.sin(t * 0.7 + i) * 16;
      const by = ((i * 173 + 160 - t * (14 + (i % 3) * 6)) % 1300 + 1300) % 1300 + 70;
      const br = 6 + (i % 4) * 4.5;
      if (th.ambient === 'firefly') {
        ctx.fillStyle = 'rgba(255,224,138,0.16)'; circlePath(ctx, bx, by, br * 2.2); ctx.fill();
        ctx.fillStyle = 'rgba(255,232,150,0.9)'; circlePath(ctx, bx, by, br * 0.55); ctx.fill();
      } else if (th.ambient === 'sparkle') {
        starPath(ctx, bx, by, br * 0.9, br * 0.4, 4, t * 0.4 + i); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
      } else {
        circlePath(ctx, bx, by, br);
        ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.stroke();
      }
    }
  }

  function drawBiomeCard(ctx, c, i, t, theme) {
    const bob = Math.sin(t * 2.2 + i * 0.9) * 1.4;
    ctx.save();
    ctx.translate(0, bob);
    // 阴影
    ctx.fillStyle = 'rgba(43,33,64,0.22)';
    rr(ctx, c.x, c.y + 5, c.w, c.h, 18); ctx.fill();
    rr(ctx, c.x, c.y, c.w, c.h, 18);
    paint(ctx, theme.tile, C.outline, 4.5);
    // 微缩场景
    const x = c.x, y = c.y, w = c.w, h = c.h;
    ctx.fillStyle = theme.tileAlt;
    rr(ctx, x + 7, y + 7, w * 0.46, 28, 9); ctx.fill();
    ctx.fillStyle = theme.floorAlt;
    rr(ctx, x + w * 0.55, y + 11, w * 0.36, 22, 9); ctx.fill();
    ctx.fillStyle = theme.sun2;
    circlePath(ctx, x + w - 22, y + 20, 8); ctx.fill();
    // 迷你奶蛙
    ellipsePath(ctx, x + w * 0.5, y + 27, 11, 14);
    paint(ctx, '#FFD43B', C.outline, 3);
    circlePath(ctx, x + w * 0.5 - 4, y + 22, 3.4); paint(ctx, '#77C26A', C.outline, 1.8);
    circlePath(ctx, x + w * 0.5 + 4, y + 22, 3.4); paint(ctx, '#77C26A', C.outline, 1.8);
    circlePath(ctx, x + w * 0.5, y + 24, 1.7); ctx.fillStyle = '#17141D'; ctx.fill();
    // 底部名牌
    rr(ctx, x + 7, y + h - 29, w - 14, 23, 8);
    paint(ctx, theme.outside, C.outline, 3.2);
    ctx.fillStyle = theme.dark ? '#FFE9A8' : C.cream;
    app.drawFittedText(ctx, theme.name, x + w / 2, y + h - 17, w - 28, 21, {
      fontSize: 17, minFontSize: 12, fontFamily: app.font, maxLines: 1,
    });
    ctx.restore();
  }

  function drawMenu(ctx) {
    const m = menuLayout();
    const store = app.store;
    const t = clock;
    const theme = ARENA_THEMES[0];
    drawMenuBg(ctx, m, theme);
    app.applyDesignTransform(ctx);

    drawBunting(ctx, m.band.left - 4, m.band.right + 4, m.top - 6, t);

    // 标题
    const titleCx = m.cx;
    const titleSize = Math.min(66, (m.bandW / 440) * 66);
    drawText(ctx, '奶蛙特攻队', titleCx + 3, m.titleY + 6, titleSize, app.font, 'rgba(43,33,64,0.28)', 'rgba(43,33,64,0.28)', 13);
    drawText(ctx, app.title, titleCx, m.titleY, titleSize, app.font, C.yellow, C.outline, 14);
    pill(ctx, titleCx, m.subY, Math.min(292, m.bandW), 38, C.outline, C.outline, 0);
    drawText(ctx, 'FROG  ATTACK  SQUAD', titleCx, m.subY + 1, 22, app.font, C.cream, null, 0);

    // 舞台
    const st = { x: m.cx, y: m.heroY + 94 * m.k, rx: 220 * m.k, ry: 54 * m.k };
    ctx.fillStyle = 'rgba(43,33,64,0.16)';
    ellipsePath(ctx, st.x, st.y + 14, st.rx + 14, st.ry + 6); ctx.fill();
    ellipsePath(ctx, st.x, st.y + 7, st.rx + 18, st.ry + 11);
    paint(ctx, theme.stageDark, C.outline, 7);
    ellipsePath(ctx, st.x, st.y, st.rx, st.ry);
    paint(ctx, theme.stage, C.outline, 6);
    ellipsePath(ctx, st.x, st.y - 5, st.rx * 0.82, st.ry * 0.68);
    ctx.strokeStyle = theme.stageLine; ctx.lineWidth = 5; ctx.setLineDash([16, 16]); ctx.stroke(); ctx.setLineDash([]);

    // 两侧的热梗小怪
    const fakeBig = { type: 'bigfish', x: m.cx - 172 * m.k, y: m.heroY + 94 * m.k, r: 30 * m.k, anim: t * 1.4, phase: 1.2, faceX: 0.7, faceY: 0.15, hitFlash: 0, spawnPop: 0, mode: 'idle', affixes: [], elite: false, boss: false, dead: false };
    const fakeCat = { type: 'bananacat', x: m.cx + 174 * m.k, y: m.heroY + 96 * m.k, r: 24 * m.k, anim: t * 1.5, phase: 0.4, faceX: -0.7, faceY: 0.15, hitFlash: 0, spawnPop: 0, mode: 'idle', affixes: [], elite: false, boss: false, dead: false };
    const fakeAlien = { type: 'alien', x: m.cx + 152 * m.k, y: m.heroY - 76 * m.k, r: 24 * m.k, anim: t * 1.2, phase: 2.1, faceX: -0.5, faceY: 0.5, hitFlash: 0, spawnPop: 0, mode: 'idle', affixes: [], elite: false, boss: false, dead: false };
    drawEnemy(ctx, fakeBig, t);
    drawEnemy(ctx, fakeCat, t);
    drawEnemy(ctx, fakeAlien, t);

    // 奶蛙大立绘（捧腹大笑）
    drawNaiwa(ctx, m.cx, m.heroY, m.hs, t, {
      mood: 'joy', laugh: 0.88 + Math.sin(t * 3.6) * 0.12, aimX: Math.sin(t * 0.8) * 0.45, aimY: 0.25,
      sparks: true, bob: Math.sin(t * 3) * 3.5, skin: currentSkin(),
    });

    // 生态区域图例（世界自动生成，无需选择地图）
    for (let i = 0; i < m.biomes.length; i++) {
      const th = ARENA_THEMES[i];
      if (!th) continue;
      drawBiomeCard(ctx, m.biomes[i], i, t, th);
    }

    // 一行玩法提示
    drawText(ctx, '手动瞄准开火 · 六种生态无限探索 · 90秒首位奶氏Boss', m.cx, m.hintY, 19, app.font, theme.footerInk, null, 0);

    // 战绩面板
    const sx = m.cx - m.bandW / 2, sy = m.statsCy - m.statsH / 2, sw = m.bandW, sh = m.statsH;
    panel(ctx, sx, sy, sw, sh, { r: 24, lw: 6 });
    const cols = [
      { label: '最高分', value: fmtNum(store.best) },
      { label: '最长生存', value: formatTime(store.bestTime || 0) },
      { label: '最高击败', value: fmtNum(store.bestKills) },
    ];
    const colW = sw / 3;
    for (let i = 0; i < 3; i++) {
      const ccx = sx + colW * (i + 0.5);
      if (i > 0) {
        ctx.strokeStyle = 'rgba(43,33,64,0.18)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sx + colW * i, sy + 18); ctx.lineTo(sx + colW * i, sy + sh - 18); ctx.stroke();
      }
      drawText(ctx, cols[i].value, ccx, sy + 28, 27, app.font, C.outline, null, 0);
      drawText(ctx, cols[i].label, ccx, sy + 55, 19, app.font, '#6B5A85', null, 0);
    }
    drawText(ctx, '本地排行榜 ›', sx + sw - 16, sy + 17, 15, app.font, '#8A6FD0', null, 0, 'right');

    // 笑气加持条
    const eFull = hasFullEnergy(store);
    const energy = feedEnergy(store);
    const eW = Math.min(440, m.bandW);
    pill(ctx, m.cx, m.energyCy, eW, 44, eFull ? '#FFF0B0' : C.cream, C.outline, 5);
    drawIcon(ctx, 'drop', m.cx - eW / 2 + 30, m.energyCy, 14, eFull ? C.yellow : C.sky, C.coral);
    const eText = eFull ? '笑气满格 · 开局赠送 1 次强化' : '出战笑气 ' + energy + '/' + FEED_MAX_ENERGY + ' · 满 3 格开局送强化';
    ctx.fillStyle = C.outline;
    app.drawFittedText(ctx, eText, m.cx + 16, m.energyCy + 1, eW - 64, 30, {
      fontSize: 21, minFontSize: 15, fontFamily: app.font, maxLines: 1,
    });

    // 开始按钮
    button(ctx, app, m.start, '开始特攻', { color: 'coral', icon: 'play', fontSize: 46, minFontSize: 32 });

    // 静音按钮
    roundButton(ctx, m.muteCx, m.muteCy, 34, C.cream, audio.isMuted() ? 'mute' : 'sound', false);

    // 图鉴 / 皮肤 / 成就入口
    roundButton(ctx, m.codexCx, m.codexCy, 34, C.cream, 'book', false);
    drawText(ctx, '图鉴', m.codexCx, m.codexCy + 54, 19, app.font, theme.dark ? '#FFE9A8' : C.cream, C.outline, 4.5);
    const skinBadge = SKINS.filter(function (s) { return store.unlockedSkins && store.unlockedSkins.indexOf(s.id) !== -1; }).length;
    if (skinBadge > 1) {
      circlePath(ctx, m.codexCx + 26, m.codexCy - 24, 15);
      paint(ctx, C.pink, C.outline, 3.6);
      drawText(ctx, String(skinBadge), m.codexCx + 26, m.codexCy - 23, 17, app.font, C.outline, null, 0);
    }

    // 底部小字
    drawText(ctx, '五把武器 · 三大奶氏Boss · 无尽高分挑战', m.cx, m.footerY, 20, app.font, theme.footerInk, null, 0);
  }

  function drawLevelUp(ctx) {
    const L = levelLayout();
    const run = detail.run;
    ctx.fillStyle = C.dim;
    ctx.fillRect(-260, -360, 1240, 2300);
    // 漂浮贴纸装饰
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + clock * 0.3;
      const rr0 = 235 + (i % 2) * 78;
      const sx = L.cx + Math.cos(a) * rr0 * 0.92;
      const sy = L.titleY + 90 + Math.sin(a) * 280;
      if (i % 3 === 0) {
        circlePath(ctx, sx, sy, 15 + (i % 2) * 6);
        ctx.strokeStyle = 'rgba(255,247,227,0.26)'; ctx.lineWidth = 4; ctx.stroke();
        circlePath(ctx, sx - 5, sy - 5, 3); ctx.fillStyle = 'rgba(255,247,227,0.34)'; ctx.fill();
      } else {
        starPath(ctx, sx, sy, 11 + (i % 3) * 3, 5, 4, a);
        ctx.fillStyle = i % 2 ? 'rgba(255,226,122,0.42)' : 'rgba(255,247,227,0.28)';
        ctx.fill();
      }
    }
    const pop = fx.cardT < 0.22 ? 0.86 + (fx.cardT / 0.22) * 0.14 + Math.sin(Math.min(1, fx.cardT / 0.22) * Math.PI) * 0.05 : 1;
    ctx.save();
    ctx.translate(L.cx, L.titleY - 6);
    ctx.scale(pop, pop);
    ctx.translate(-L.cx, -(L.titleY - 6));
    // 标题贴纸：白色贴纸边 + 黄色底
    const rw = Math.min(330, L.bandW || 330);
    ctx.save();
    ctx.translate(L.cx, L.titleY + 1);
    ctx.rotate(-0.025 + Math.sin(clock * 2.4) * 0.012);
    rr(ctx, -rw / 2 - 6, -43, rw + 12, 86, 40);
    paint(ctx, '#FFFDF6', C.outline, 6.5);
    pill(ctx, 0, 0, rw, 72, C.yellow, C.outline, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    rr(ctx, -rw / 2 + 20, -28, rw - 40, 16, 8); ctx.fill();
    const firstWeapon = !run.firstUpgradeDone && !detail.rareChoice;
    const titleTxt = firstWeapon ? '选择武器！' : (detail.rareChoice ? '稀有强化！' : '升级啦！');
    drawText(ctx, titleTxt, 0, 2, firstWeapon ? 40 : 42, app.font, C.outline, null, 0);
    ctx.restore();
    // 标题旁的小贴纸
    starPath(ctx, L.cx - rw / 2 - 24, L.titleY - 20, 19, 8.5, 5, -Math.PI / 2 + Math.sin(clock * 3) * 0.2); paint(ctx, C.mint, C.outline, 4.5);
    starPath(ctx, L.cx + rw / 2 + 22, L.titleY + 14, 15, 6.5, 4, 0.4 + Math.sin(clock * 3) * 0.2); paint(ctx, C.coral, C.outline, 4.5);
    const subTxt = firstWeapon ? '第一次升级：武器强化 + 副武器 + 通用强化 · 按住右下攻击键开火' : detail.rareChoice ? 'Boss / 隐藏奖励三选一 · 稀有强化改变战斗方式' : 'Lv.' + run.level + ' 选一张奶蛙贴纸，继续笑翻全场';
    drawText(ctx, subTxt, L.cx, L.subY, firstWeapon ? 22 : 24, app.font, C.cream, C.outline, 5.5);
    ctx.restore();

    for (let i = 0; i < L.cards.length; i++) {
      const c = L.cards[i];
      const def = detail.choices[i];
      if (!def) continue;
      const d = Math.min(1, Math.max(0, (fx.cardT - i * 0.05) / 0.2));
      const ease = 1 - Math.pow(1 - d, 3);
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(c.x + c.w / 2, c.y + c.h / 2 + (1 - ease) * 30);
      const rots = [-0.018, 0.014, -0.012];
      ctx.rotate((rots[i] || 0) + Math.sin(clock * 1.8 + i) * 0.004);
      const x = -c.w / 2, y = -c.h / 2, w = c.w, h = c.h;
      const face = mixHex(def.color, '#FFF7E3', 0.76);
      // 贴纸投影
      ctx.fillStyle = 'rgba(20,14,36,0.3)';
      rr(ctx, x - 4, y, w + 8, h + 12, 34); ctx.fill();
      // 白色贴纸外框
      rr(ctx, x - 5, y - 5, w + 10, h + 10, 33);
      paint(ctx, '#FFFDF6', C.outline, 6.5);
      // 贴纸内底
      rr(ctx, x + 3, y + 3, w - 6, h - 6, 26);
      paint(ctx, face, C.outline, 4.5);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      rr(ctx, x + 20, y + 10, w - 40, 18, 9); ctx.fill();
      // 和纸胶带
      ctx.save();
      ctx.translate(x + w * 0.22, y - 4);
      ctx.rotate(-0.12);
      rr(ctx, -40, -10, 80, 21, 4);
      paint(ctx, def.accent, C.outline, 3.6);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      rr(ctx, -34, -6, 68, 5, 2.5); ctx.fill();
      ctx.restore();
      // 左侧色条
      rr(ctx, x + 15, y + 22, 8, h - 46, 4);
      ctx.fillStyle = def.accent; ctx.fill();
      const cy = y + h / 2;
      const badgeR = Math.min(44, h * 0.32);
      drawIconBadge(ctx, x + 82, cy + 2, badgeR, def.color, def.accent, def.icon, clock + i);
      // 名称
      ctx.fillStyle = C.outline;
      const chipW = 114;
      app.drawFittedText(ctx, def.name, x + 142, cy - 25, Math.max(40, w - 142 - chipW - 28), 44, {
        fontSize: 33, minFontSize: 22, fontFamily: app.font, maxLines: 1, textAlign: 'left',
      });
      // 等级胶囊（小贴纸）
      const chipText = def.gold ? '★ Lv.' + def.level + ' → ' + def.nextLevel : def.kind === 'weapon' ? '新武器' : def.kind === 'evolve' ? '进化！' : def.kind === 'skill' ? '解锁' : def.kind === 'auto' ? '自动模块' : def.repeatable ? '回复' : 'Lv.' + def.level + ' → ' + def.nextLevel;
      const chipCx = x + w - chipW / 2 - 22, chipCy = cy - 27;
      ctx.save();
      ctx.translate(chipCx, chipCy);
      ctx.rotate(0.035 * (i % 2 === 0 ? 1 : -1));
      rr(ctx, -chipW / 2 - 3, -19 - 3, chipW + 6, 38 + 6, 22);
      ctx.fillStyle = '#FFFDF6'; ctx.fill();
      ctx.strokeStyle = C.outline; ctx.lineWidth = 3.5; ctx.stroke();
      pill(ctx, 0, 0, chipW, 36, def.gold ? '#FFE27A' : def.repeatable ? C.mint : C.yellow, C.outline, 4.5);
      drawText(ctx, chipText, 0, 1, 19, app.font, C.outline, null, 0);
      ctx.restore();
      // 描述：选下这张卡会让组合首次激活时，压缩原文并突出「选后激活」预告条
      const hasSyn = !!def.synergy;
      ctx.fillStyle = C.outline;
      app.drawFittedText(ctx, def.desc, x + 142, hasSyn ? cy + 8 : cy + 28, Math.max(40, w - 142 - 30), hasSyn ? 24 : 60, {
        fontSize: hasSyn ? 20 : 24, minFontSize: hasSyn ? 13 : 17, fontFamily: app.font, lineHeight: 1.15, maxLines: hasSyn ? 1 : 2, textAlign: 'left',
      });
      if (hasSyn) {
        const spW = Math.max(120, w - 142 - 24), spH = 30;
        const spY = y + h - 36;
        rr(ctx, x + 142, spY - spH / 2, spW, spH, 15);
        paint(ctx, '#FFE27A', def.accent, 2.6);
        app.drawFittedText(ctx, '选后激活：' + def.synergy.name + ' · ' + def.synergy.short, x + 142 + spW / 2, spY + 1, spW - 16, 22, {
          fontSize: 17, minFontSize: 11, fontFamily: app.font, maxLines: 1,
        });
      } else {
        // 右下角小贴纸星
        starPath(ctx, x + w - 38, y + h - 30, 12, 5.2, 5, -Math.PI / 2 + 0.3);
        paint(ctx, def.accent, C.outline, 3.2);
      }
      // 小气泡
      circlePath(ctx, x + w - 66, y + 26, 9); ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 3.5; ctx.stroke();
      circlePath(ctx, x + w - 50, y + 44, 5); ctx.stroke();
      ctx.restore();
    }
    if (L.showReroll && canRerollUpgrade(run)) {
      const left = run.rerollsLeft || 0;
      button(ctx, app, L.reroll, '换牌（本局剩 ' + left + ' 次）', { color: 'mint', icon: 'star', fontSize: 27, minFontSize: 18 });
    }
    drawText(ctx, '每次强化还会回 6 点生命 · 贴纸越贴越强', L.cx, L.noteY, 21, app.font, 'rgba(255,247,227,0.9)', C.outline, 4.5);
  }

  function drawPause(ctx) {
    const m = pauseLayout();
    ctx.fillStyle = C.dim;
    ctx.fillRect(-260, -360, 1240, 2300);
    panel(ctx, m.panelX, m.panelY, m.panelW, m.panelH, { r: 36, lw: 7 });
    drawText(ctx, '暂停中', m.cx, m.titleY, 42, app.font, C.outline, null, 0);
    drawNaiwa(ctx, m.cx, m.heroY, m.heroS, clock, { mood: 'laugh', laugh: 0.65 + Math.sin(clock * 3) * 0.1, aimX: 0, aimY: 0.2, sparks: false, bob: Math.sin(clock * 2.6) * 2, skin: currentSkin() });
    button(ctx, app, m.resume, '继续战斗', { color: 'yellow', icon: 'play', fontSize: 38 });
    button(ctx, app, m.restart, '重新开始', { color: 'mint', icon: 'star', fontSize: 34 });

    // 音量调节行：[-] [音量 70%] [+]
    const boxW = Math.min(360, Math.max(230, m.panelW - 46));
    rr(ctx, m.cx - boxW / 2, m.volY - 39, boxW, 78, 26);
    paint(ctx, '#FFF1D8', C.outline, 5);
    const vol = audio.getVolume();
    drawIcon(ctx, audio.isMuted() ? 'mute' : 'sound', m.cx - 44, m.volY - 8, 14, C.cream, C.coral);
    drawText(ctx, audio.isMuted() ? '已静音 · ' + vol + '%' : '音量 ' + vol + '%', m.cx + 14, m.volY - 9, 25, app.font, C.outline, null, 0);
    // 5 段音量条
    const segs = 5;
    const filled = Math.round(vol / 20);
    const segW = 22, segGap = 6;
    const startX = m.cx - (segs * segW + (segs - 1) * segGap) / 2;
    for (let i = 0; i < segs; i++) {
      rr(ctx, startX + i * (segW + segGap), m.volY + 13, segW, 12, 6);
      paint(ctx, i < filled ? (vol <= 20 ? C.coral : C.mint) : '#E5D2B4', C.outline, 3);
    }
    // 减 / 加 按钮
    for (const side of [-1, 1]) {
      const bx = m.cx + side * m.volDx, by = m.volY;
      ctx.fillStyle = 'rgba(43,33,64,0.2)';
      circlePath(ctx, bx, by + 5, 29); ctx.fill();
      circlePath(ctx, bx, by, 28);
      paint(ctx, side < 0 ? '#FFC2B8' : '#B8EFD9', C.outline, 5);
      ctx.strokeStyle = C.outline; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 9, by); ctx.lineTo(bx + 9, by);
      if (side > 0) { ctx.moveTo(bx, by - 9); ctx.lineTo(bx, by + 9); }
      ctx.stroke();
    }

    button(ctx, app, m.mute, audio.isMuted() ? '音效：已静音' : '音效：开启', { color: 'cream', icon: audio.isMuted() ? 'mute' : 'sound', fontSize: 31 });
    button(ctx, app, m.camp, '回到营地', { color: 'purple', fontSize: 31, minFontSize: 22 });
  }

  function drawResult(ctx) {
    const m = resultLayout();
    const d = detail;
    const run = d.run;
    const won = false;
    const t = clock;
    ctx.fillStyle = 'rgba(43,33,64,0.7)';
    ctx.fillRect(-260, -360, 1240, 2300);

    // 结算彩纸（纯装饰，不影响点击）
    const count = won ? 26 : 12;
    for (let i = 0; i < count; i++) {
      const h1 = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
      const fx0 = h1 - Math.floor(h1);
      const h2 = Math.sin(i * 78.233 + 1.7) * 12543.123;
      const fy0 = h2 - Math.floor(h2);
      const x = -40 + fx0 * 800 + Math.sin(t * 1.5 + i) * 26;
      const y = ((fy0 * 1700 + t * (50 + (i % 4) * 22)) % 1700) - 70;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * (1.2 + (i % 3)) + i);
      ctx.globalAlpha = won ? 0.9 : 0.35;
      rr(ctx, -8, -4, 16, 8, 4);
      ctx.fillStyle = [C.yellow, C.coral, C.mint, C.sky, '#FF9FC4'][i % 5];
      ctx.fill();
      ctx.restore();
    }

    panel(ctx, m.panelX, m.panelTop, m.panelW, m.panelH, { r: 38, lw: 7 });

    // 顶部飘带
    const ribbonW = Math.min(340, m.panelW - 50);
    pill(ctx, m.cx, m.ribbonY, ribbonW, 78, won ? C.yellow : '#B59BFF', C.outline, 6.5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, m.cx - ribbonW / 2 + 18, m.ribbonY - 31, ribbonW - 36, 16, 8); ctx.fill();
    drawText(ctx, '挑战结束', m.cx, m.ribbonY + 2, 42, app.font, C.cream, null, 0);
    if (won) {
      starPath(ctx, m.cx - ribbonW / 2 - 16, m.ribbonY - 20, 17, 7.5, 5, -Math.PI / 2 + Math.sin(t * 3) * 0.2); paint(ctx, C.mint, C.outline, 4.5);
      starPath(ctx, m.cx + ribbonW / 2 + 16, m.ribbonY + 14, 13, 6, 4, 0.3 + Math.sin(t * 3) * 0.2); paint(ctx, C.coral, C.outline, 4.5);
    }

    // 奶蛙结算立绘
    const hs = (m.panelW < 380 ? 0.82 : 1.0) * 0.96;
    if (won) {
      drawNaiwa(ctx, m.cx, m.heroY, hs, t, {
        mood: 'joy', laugh: 0.95 + Math.sin(t * 4) * 0.05,
        aimX: 0, aimY: 0.15, sparks: true, bob: Math.sin(t * 3.4) * 3.5, skin: currentSkin(),
      });
      // 歪戴小皇冠（按新奶蛙头顶位置）
      ctx.save();
      ctx.translate(m.cx + 42 * hs, m.heroY - 94 * hs);
      ctx.rotate(0.28 + Math.sin(t * 2.2) * 0.03);
      drawIcon(ctx, 'crown', 0, 0, 18 * hs, C.gold, C.coral);
      ctx.restore();
      // 两侧小星星
      starPath(ctx, m.cx - 88, m.heroY - 46, 12, 5, 5, t * 1.6); paint(ctx, C.yellow, C.outline, 3.4);
      starPath(ctx, m.cx + 92, m.heroY - 12, 9, 4, 4, -t * 1.4); paint(ctx, C.mint, C.outline, 3);
    } else {
      // 软绵绵躺平 + 呆滞眼神 + 荒诞文字（左右分栏，不互相遮挡）
      ctx.save();
      ctx.translate(m.cx - 86, m.heroY + 8);
      ctx.rotate(1.18);
      drawNaiwa(ctx, 0, 0, hs * 0.76, t, {
        mood: 'blank', pose: 'droop', aimX: 0, aimY: 0, sparks: false, shadow: false,
        squashX: 1.04, squashY: 0.92, bob: Math.sin(t * 1.8) * 1.2, skin: currentSkin(),
      });
      ctx.restore();
      drawText(ctx, '我是谁？', m.cx + 36, m.heroY - 26, 23, app.font, C.coralDark, null, 0);
      drawText(ctx, '发生甚么事了？', m.cx + 36, m.heroY + 16, 23, app.font, C.outlineSoft, null, 0);
      for (let i = 0; i < 3; i++) {
        const a = t * 2.6 + i * 2.1;
        starPath(ctx, m.cx - 86 + Math.cos(a) * 46, m.heroY - 50 + Math.sin(a) * 10, 7.5, 3.4, 5, a);
        paint(ctx, '#FFE27A', C.outline, 2.8);
      }
    }
    drawText(ctx, run.bossKills > 0 ? '笑翻 ' + run.bossKills + ' 位奶氏 Boss · 再来一局！' : '被怪潮淹没了…再来一局！', m.cx, m.titleY, 27, app.font, C.outline, null, 0);

    // 得分
    drawText(ctx, '本局得分', m.cx, m.scoreLabelY, 23, app.font, C.outlineSoft, null, 0);
    drawText(ctx, fmtNum(run.score), m.cx, m.scoreY, 58, app.font, C.yellow, C.outline, 10);
    ctx.save(); ctx.globalAlpha = 0.45;
    drawText(ctx, fmtNum(run.score), m.cx, m.scoreY - 2, 54, app.font, C.yellowHi, null, 0);
    ctx.restore();
    const newBest = !!(d.recordInfo && d.recordInfo.newBest);
    const newBestTime = !!(d.recordInfo && d.recordInfo.newBestTime);
    if (newBest || newBestTime) {
      const pulse = 1 + Math.sin(t * 5) * 0.05;
      ctx.save();
      ctx.translate(m.cx, m.recordY);
      ctx.scale(pulse, pulse);
      const both = newBest && newBestTime;
      pill(ctx, 0, 0, both ? 252 : 204, 40, C.coral, C.outline, 5);
      drawText(ctx, both ? '双料新纪录！' : newBest ? '最高分新纪录！' : '最长生存新纪录！', 0, 2, 24, app.font, C.cream, null, 0);
      ctx.restore();
    } else {
      drawText(ctx, '历史最高 ' + fmtNum(app.store.best) + ' · 最长 ' + formatTime(app.store.bestTime), m.cx, m.recordY, 22, app.font, C.outlineSoft, null, 0);
    }

    // 街机成绩面板：三行九项（Combo 与 Heat 独立展示）
    const ri = d.recordInfo;
    const statRows = [
      [
        { label: '生存时间', value: formatTime(run.time) },
        { label: '击败怪物', value: fmtNum(run.kills) },
        { label: '最高 Combo', value: 'x' + Math.floor(run.player.comboMax || 0) },
      ],
      [
        { label: '最高 Heat', value: String(Math.round(run.maxHeat || 0)) },
        { label: '击败精英', value: fmtNum(run.eliteKills || 0) },
        { label: '击败 Boss', value: fmtNum(run.bossKills || 0) },
      ],
      [
        { label: '风暴幸存', value: fmtNum(run.stormsSurvived || 0) },
        { label: '达到等级', value: 'Lv.' + run.level },
        { label: '本地排名', value: ri && ri.localRank ? '#' + ri.localRank : '—' },
      ],
    ];
    const colW = (m.panelW - 60) / 3;
    const rowYs = [m.statsY, m.statsY2, m.statsY3];
    for (let row = 0; row < 3; row++) {
      const yy = rowYs[row];
      for (let i = 0; i < 3; i++) {
        const ccx = m.panelX + 30 + colW * (i + 0.5);
        if (i > 0) {
          ctx.strokeStyle = 'rgba(43,33,64,0.16)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(m.panelX + 30 + colW * i, yy - 16); ctx.lineTo(m.panelX + 30 + colW * i, yy + 40); ctx.stroke();
        }
        drawText(ctx, statRows[row][i].value, ccx, yy, row === 0 ? 32 : 30, app.font, C.outline, null, 0);
        drawText(ctx, statRows[row][i].label, ccx, yy + 28, 18, app.font, C.outlineSoft, null, 0);
      }
    }
    app.drawFittedText(ctx, '历史最高 ' + fmtNum(app.store.best) + ' · 最长 ' + formatTime(app.store.bestTime) + ' · 本地榜 ' + (app.store.records ? app.store.records.length : 0) + ' 条', m.cx, m.infoY, m.panelW - 44, 26, {
      fontSize: 20, minFontSize: 13, fontFamily: app.font, maxLines: 1, fill: C.outlineSoft,
    });

    // 本局构筑摘要：武器 / 技能 / 规则
    const sum = getRunSummary(run);
    const buildLine1 = '武器：' + (sum.weaponNames.length ? sum.weaponNames.join(' + ') : '未获得武器');
    const buildLine2 = '技能：' + sum.skillNames.join(' / ') + ' · 规则：' + (sum.rules.length ? sum.rules.join(' / ') : '无');
    app.drawFittedText(ctx, buildLine1, m.cx, m.buildY, m.panelW - 44, 24, {
      fontSize: 18, minFontSize: 12, fontFamily: app.font, maxLines: 1, fill: C.outline,
    });
    app.drawFittedText(ctx, buildLine2, m.cx, m.buildY + 23, m.panelW - 44, 24, {
      fontSize: 17, minFontSize: 11, fontFamily: app.font, maxLines: 1, fill: C.outlineSoft,
    });
    // 本局复盘：最终激活的组合（无组合不占行）+ 至多一条可成型的“下局试试”
    const synReview = getSynergyReview(run);
    if (synReview.active.length) {
      app.drawFittedText(ctx, '本局组合：' + synReview.active.map(function (s) { return s.name; }).join(' / '), m.cx, m.synergyY, m.panelW - 44, 24, {
        fontSize: 19, minFontSize: 12, fontFamily: app.font, maxLines: 1, fill: '#B4531A',
      });
    }
    if (synReview.hint) {
      app.drawFittedText(ctx, synReview.hint, m.cx, m.hintY, m.panelW - 44, 24, {
        fontSize: 17, minFontSize: 11, fontFamily: app.font, maxLines: 1, fill: C.outlineSoft,
      });
    }

    // 新解锁：奶氏家族皮肤 / 成就
    if (ri && ((ri.newSkins && ri.newSkins.length) || (ri.newAchievements && ri.newAchievements.length))) {
      const names = [];
      if (ri.newSkins) for (const id of ri.newSkins) names.push(skinById(id).name);
      if (ri.newAchievements) for (const id of ri.newAchievements) {
        const a = achievementById(id);
        if (a) names.push('成就·' + a.name);
      }
      const pop = 1 + Math.sin(t * 5) * 0.025;
      ctx.save();
      ctx.translate(m.cx, m.unlockY);
      ctx.scale(pop, pop);
      const uw = Math.min(m.panelW - 48, 430);
      pill(ctx, 0, 0, uw, 30, '#FFF0B0', C.outline, 4);
      ctx.fillStyle = C.outline;
      app.drawFittedText(ctx, '解锁 ' + names.join(' / '), 0, 1, uw - 22, 24, {
        fontSize: 16, minFontSize: 10, fontFamily: app.font, maxLines: 1,
      });
      ctx.restore();
    }

    // 本地排行榜入口（仅本机记录，不伪装全服榜）
    rr(ctx, m.rankHit.x, m.rankHit.y, m.rankHit.w, m.rankHit.h, 23);
    ctx.fillStyle = '#EFE7FF'; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.stroke();
    drawText(ctx, '查看本地排行榜 ›', m.cx, m.rankHit.y + m.rankHit.h / 2 + 1, 21, app.font, '#5B3FB5', null, 0);

    button(ctx, app, m.primary, '再来一局', { color: 'coral', icon: 'play', fontSize: 44 });
    button(ctx, app, m.secondary, '回到营地', { color: 'cream', fontSize: 32 });
  }

  function drawCodex(ctx) {
    const L = codexLayout();
    const t = clock;
    const store = app.store;
    const unlockedList = Array.isArray(store.unlockedSkins) ? store.unlockedSkins : ['classic'];
    ctx.fillStyle = 'rgba(43,33,64,0.78)';
    ctx.fillRect(-260, -360, 1240, 2300);
    panel(ctx, L.px, L.py, L.panelW, L.panelH, { r: 30, lw: 4 });
    // 标题
    ctx.save();
    ctx.translate(L.cx, L.titleY);
    ctx.rotate(-0.02 + Math.sin(t * 2.2) * 0.012);
    drawText(ctx, '奶氏图鉴', 0, 0, 38, app.font, C.outline, null, 0);
    starPath(ctx, -122, 0, 14, 6, 5, -Math.PI / 2 + Math.sin(t * 3) * 0.2);
    paint(ctx, C.yellow, '#4A3A66', 2.4);
    starPath(ctx, 122, 0, 11, 4.6, 4, 0.4 + Math.sin(t * 3) * 0.2);
    paint(ctx, C.mint, '#4A3A66', 2.4);
    ctx.restore();
    // 标签页（更轻的边框）
    for (const tab of L.tabs) {
      const active = tab.index === L.tab;
      rr(ctx, tab.x, tab.y, tab.w, tab.h, 16);
      paint(ctx, active ? C.yellow : '#EFE6D4', active ? '#4A3A66' : '#B9AAC4', active ? 2.8 : 2);
      if (active) {
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        rr(ctx, tab.x + 10, tab.y + 7, tab.w - 20, 13, 6); ctx.fill();
      }
      drawText(ctx, tab.label, tab.x + tab.w / 2, tab.y + tab.h / 2 + 1, 24, app.font, active ? C.outline : '#6B5A85', null, 0);
    }

    if (L.tab === 0) {
      // 家族皮肤
      for (const card of L.cards) {
        const skin = SKINS[card.index];
        if (!skin) continue;
        const unlocked = unlockedList.indexOf(skin.id) !== -1;
        const selected = store.skin === skin.id && unlocked;
        const cxo = card.x + card.w / 2, cyo = card.y + card.h / 2;
        rr(ctx, card.x, card.y, card.w, card.h, 18);
        paint(ctx, unlocked ? mixHex(skin.color, '#FFF7E3', 0.76) : '#EFE8DC', '#4A3A66', 2.4);
        if (selected) {
          rr(ctx, card.x - 3, card.y - 3, card.w + 6, card.h + 6, 21);
          paint(ctx, null, C.yellow, 3.2);
        }
        // 角色预览（更大占比，柔和接触阴影替代厚重底座，按翅膀/耳朵展开宽度控制比例避免溢出卡片）
        const pvx = card.x + card.w * 0.28;
        const pvy = card.y + card.h * 0.57;
        ellipsePath(ctx, pvx, pvy + card.h * 0.21, card.w * 0.16, card.h * 0.032);
        ctx.fillStyle = 'rgba(58,44,86,0.12)'; ctx.fill();
        const ns = Math.min(card.h / 270, card.w / 400, (card.w * 0.28 - 6) / 105, 0.68);
        ctx.save();
        if (!unlocked) ctx.globalAlpha = 0.24;
        drawNaiwa(ctx, pvx, pvy - card.h * 0.02, ns, t + card.index, {
          mood: selected ? 'joy' : 'idle', laugh: selected ? 0.7 : 0.15,
          aimX: 0.25, aimY: 0.2, sparks: selected, bob: Math.sin(t * 2.2 + card.index) * 1.5,
          shadow: false, skin: skin.id,
        });
        ctx.restore();
        if (!unlocked) {
          circlePath(ctx, pvx, pvy - card.h * 0.06, 18);
          paint(ctx, '#8A7A96', '#4A3A66', 2.2);
          drawText(ctx, '锁', pvx, pvy - card.h * 0.055, 17, app.font, C.cream, null, 0);
        }
        // 文案（统一高度，留白更充足）
        const tx = card.x + card.w * 0.42;
        const tw = card.w * 0.54;
        ctx.fillStyle = unlocked ? C.outline : '#7A6A86';
        app.drawFittedText(ctx, skin.name, tx, card.y + card.h * 0.15, tw, 30, {
          fontSize: 22, minFontSize: 16, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        if (unlocked) {
          ctx.fillStyle = '#6B5A85';
          app.drawFittedText(ctx, skin.tag, tx, card.y + card.h * 0.26, tw, 18, {
            fontSize: 15, minFontSize: 11, fontFamily: app.font, maxLines: 1, textAlign: 'left',
          });
        }
        ctx.fillStyle = unlocked ? C.outlineSoft : '#8B7D96';
        app.drawFittedText(ctx, unlocked ? skin.desc : skin.unlockText, tx, card.y + card.h * 0.42, tw, Math.max(32, card.h * 0.3), {
          fontSize: 15, minFontSize: 11, fontFamily: app.font, lineHeight: 1.12, maxLines: 3, textAlign: 'left',
        });
        if (unlocked) {
          const label = selected ? '出战中' : '点击选为出战';
          const bw = Math.min(tw, 124);
          pill(ctx, tx + bw / 2, card.y + card.h * 0.84, bw, 26, selected ? C.yellow : C.cream, '#4A3A66', 2.2);
          drawText(ctx, label, tx + bw / 2, card.y + card.h * 0.84 + 1, 15, app.font, C.outline, null, 0);
        } else {
          drawText(ctx, '未解锁', tx + 34, card.y + card.h * 0.85, 18, app.font, C.coralDark, null, 0);
        }
      }
    } else if (L.tab === 1) {
      // 怪物图鉴
      for (const card of L.cards) {
        const def = CODEX_ENEMIES[card.index];
        if (!def) continue;
        rr(ctx, card.x, card.y, card.w, card.h, 18);
        paint(ctx, mixHex(def.color, '#FFF7E3', 0.80), '#4A3A66', 2.4);
        const ex = card.x + card.w * 0.24;
        const ey = card.y + card.h * 0.47;
        // 按各角色实际展开宽度控制头像比例，确保大翅膀/大尾巴/长刀盾不溢出卡片
        const extMap = { bigfish: 1.35, bananacat: 1.05, kangaroo: 1.55, alien: 1.05, stickman: 1.15, shielddog: 1.55, sharkshoe: 1.75, hunter: 1.6, naidan: 1.25, naitianshi: 1.9, naigema: 1.5 };
        const ext = extMap[def.type] || 1.3;
        const maxR = Math.min(card.w * 0.24 - 8, card.h * 0.34);
        const er = Math.min(def.r * 1.45, card.h * 0.31, maxR / ext);
        ellipsePath(ctx, ex, ey + er * 1.15, er * 1.15, er * 0.34);
        ctx.fillStyle = 'rgba(58,44,86,0.12)'; ctx.fill();
        const fake = {
          type: def.type, x: ex, y: ey, r: er, anim: t * 1.6 + card.index,
          phase: card.index * 0.9, faceX: 0.45, faceY: 0.15, hitFlash: 0, squashT: 0, spawnPop: 0,
          action: null, mode: 'idle', affixes: [], enraged: false, elite: false,
          boss: def.type === 'naidan' || def.type === 'naitianshi' || def.type === 'naigema',
          clone: false, cloneT: 0, dead: false, castT: 0, fuseT: 0, fuseMax: 0, aiming: false, aimT: 0, aimDur: 0, aimAngle: 0,
          act: null, entranceT: 0, vulnerableT: 0, guardFlash: 0, landT: 0, knockTimer: 0, jumpH: 0, tx: 0, ty: 0, eatTimer: 0,
        };
        drawEnemy(ctx, fake, t);
        // 本体标识放在独立 UI 图层，不画进角色原画
        if (def.type === 'naidan') {
          pill(ctx, card.x + 36, card.y + 18, 50, 22, '#FFF3C4', '#4A3A66', 1.8);
          drawText(ctx, '本体', card.x + 36, card.y + 19, 13, app.font, C.outline, null, 0);
        }
        const tx = card.x + card.w * 0.44;
        const tw = card.w * 0.53;
        ctx.fillStyle = C.outline;
        app.drawFittedText(ctx, def.name, tx, card.y + card.h * 0.15, tw, 28, {
          fontSize: 21, minFontSize: 13, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        ctx.fillStyle = C.outlineSoft;
        app.drawFittedText(ctx, def.desc, tx, card.y + card.h * 0.35, tw, Math.max(34, card.h * 0.42), {
          fontSize: 13.5, minFontSize: 9, fontFamily: app.font, lineHeight: 1.12, maxLines: 4, textAlign: 'left',
        });
        // 怪物击杀统计（云存档 / 本地统计）
        const kc = (store.killStats && store.killStats[def.type]) || 0;
        const kTxt = '击杀 ' + kc;
        ctx.font = '13px ' + app.font;
        const kw = Math.max(54, ctx.measureText(kTxt).width + 18);
        const kx = card.x + card.w - 12 - kw / 2;
        pill(ctx, kx, card.y + card.h - 18, kw, 22, '#FFF7E3', '#4A3A66', 2);
        drawText(ctx, kTxt, kx, card.y + card.h - 17, 13, app.font, C.outline, null, 0);
      }
    } else if (L.tab === 2) {
      // 精英怪词缀图鉴
      for (const card of L.cards) {
        const def = CODEX_AFFIXES[card.index];
        if (!def) continue;
        rr(ctx, card.x, card.y, card.w, card.h, 20);
        paint(ctx, mixHex(def.color, '#FFF7E3', 0.74), C.outline, 4.2);
        const ix = card.x + card.w * 0.2, iy = card.y + card.h * 0.5;
        const pulse = 1 + Math.sin(t * 4 + card.index) * 0.06;
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.arc(ix, iy, 26 * pulse + i * 7, t * 1.4 + i, t * 1.4 + i + 4.2);
          ctx.strokeStyle = def.color; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
        }
        const cy0 = iy - 24;
        ctx.beginPath();
        ctx.moveTo(ix - 15, cy0 + 10); ctx.lineTo(ix - 17, cy0 - 8); ctx.lineTo(ix - 6, cy0); ctx.lineTo(ix, cy0 - 12);
        ctx.lineTo(ix + 6, cy0); ctx.lineTo(ix + 17, cy0 - 8); ctx.lineTo(ix + 15, cy0 + 10); ctx.closePath();
        paint(ctx, def.color, C.outline, 4);
        const tx = card.x + card.w * 0.38;
        const tw = card.w * 0.58;
        ctx.fillStyle = C.outline;
        app.drawFittedText(ctx, '精英词缀 · ' + def.name, tx, card.y + card.h * 0.25, tw, 28, {
          fontSize: 20, minFontSize: 13, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        ctx.fillStyle = C.outlineSoft;
        app.drawFittedText(ctx, def.desc, tx, card.y + card.h * 0.62, tw, Math.max(34, card.h * 0.52), {
          fontSize: 15, minFontSize: 10, fontFamily: app.font, lineHeight: 1.12, maxLines: 3, textAlign: 'left',
        });
      }
    } else if (L.tab === 3) {
      // 机关与可破坏物图鉴
      for (const card of L.cards) {
        const def = CODEX_MECHS[card.index];
        if (!def) continue;
        rr(ctx, card.x, card.y, card.w, card.h, 20);
        paint(ctx, mixHex(def.color, '#FFF7E3', 0.74), C.outline, 4.2);
        const ix = card.x + card.w * 0.2;
        const iy = card.y + card.h * 0.55;
        if (def.id === 'crate' || def.id === 'jar') {
          drawBreakable(ctx, { x: ix, y: iy, kind: def.id, r: 20, hp: 1, maxHp: 1, hitFlash: 0, shakeT: 0, dead: false }, t);
        } else {
          const rrMap = { mud: 30, lily: 25, syrup: 30, soda: 26, firecracker: 22, wind: 30 };
          drawMechanism(ctx, { x: ix, y: iy, kind: def.id, r: rrMap[def.id] || 26, cd: 0, cdMax: 0, pulse: 0, wasIn: false }, t, ARENA_THEMES[0]);
        }
        const tx = card.x + card.w * 0.38;
        const tw = card.w * 0.58;
        ctx.fillStyle = C.outline;
        app.drawFittedText(ctx, def.name, tx, card.y + card.h * 0.26, tw, 28, {
          fontSize: 20, minFontSize: 14, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        ctx.fillStyle = C.outlineSoft;
        app.drawFittedText(ctx, def.desc, tx, card.y + card.h * 0.64, tw, Math.max(30, card.h * 0.5), {
          fontSize: 14, minFontSize: 10, fontFamily: app.font, lineHeight: 1.1, maxLines: 2, textAlign: 'left',
        });
      }
    } else {
      // 成就列表
      const achs = store.achievements || {};
      for (const row of L.rows) {
        const def = ACHIEVEMENTS[row.index];
        if (!def) continue;
        const done = !!achs[def.id];
        rr(ctx, row.x, row.y, row.w, row.h, 20);
        paint(ctx, done ? '#FFF3C4' : '#EDE4D6', C.outline, 4);
        const cx = row.x + 42, cy = row.y + row.h / 2;
        circlePath(ctx, cx, cy, Math.min(25, row.h * 0.33));
        paint(ctx, done ? def.color : '#B7A9B8', C.outline, 4);
        drawIcon(ctx, def.icon === 'heart' ? 'heart' : def.icon === 'crown' ? 'crown' : 'star', cx, cy, 12, done ? C.outline : C.cream, C.coral);
        drawText(ctx, def.name, row.x + 78, row.y + row.h * 0.34, 21, app.font, done ? C.outline : '#6B5E75', null, 0, 'left');
        ctx.fillStyle = done ? C.outlineSoft : '#8B7D96';
        app.drawFittedText(ctx, def.desc, row.x + 78, row.y + row.h * 0.68, row.w - 200, Math.max(20, row.h * 0.4), {
          fontSize: 15, minFontSize: 10, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        const pw = 86, ph = 30;
        pill(ctx, row.x + row.w - 54, cy, pw, ph, done ? C.mint : '#D6C9D2', C.outline, 3.2);
        drawText(ctx, done ? '已达成' : '未达成', row.x + row.w - 54, cy + 1, 15, app.font, C.outline, null, 0);
      }
    }
    button(ctx, app, L.close, '关闭图鉴', { color: 'cream', fontSize: 28, icon: 'star' });
  }

  // 本地排行榜 / 历史战绩详情（数据来自 localStorage，仅本机，不冒充全服榜）
  function drawRank(ctx) {
    const L = rankLayout();
    const store = app.store;
    const t = clock;
    ctx.fillStyle = 'rgba(43,33,64,0.8)';
    ctx.fillRect(-260, -360, 1240, 2300);
    panel(ctx, L.px, L.py, L.panelW, L.panelH, { r: 34, lw: 7 });
    drawText(ctx, '本地排行榜', L.cx, L.titleY, 38, app.font, C.outline, null, 0);
    const note = (store.cloudLeaderboard && store.cloudLeaderboard.note) ? store.cloudLeaderboard.note : '当前仅支持本机存档，未接入公共全服榜';
    drawText(ctx, note, L.cx, L.noteY, 17, app.font, '#6B5A85', null, 0);

    if (detail.rankSel) {
      const rec = (store.records || []).find(function (r) { return r.id === detail.rankSel; });
      if (!rec) { detail.rankSel = null; app.invalidate(); return; }
      const x = L.contentX + 8, w = L.contentW - 16;
      let y = L.contentTop + 10;
      const lineH = Math.min(46, (L.contentBottom - y - 20) / 14);
      const rows = [
        ['昵称', rec.nickname || '奶蛙特工'],
        ['最终分数', fmtNum(rec.score)],
        ['生存时间', formatTime(rec.time)],
        ['击败怪物', fmtNum(rec.kills) + '（精英 ' + (rec.eliteKills || 0) + '）'],
        ['最高 Combo', 'x' + (rec.maxCombo || 0)],
        ['最高 Heat', String(rec.maxHeat || 0)],
        ['击败 Boss', (rec.bossKills || 0) + (rec.bossTypes && rec.bossTypes.length ? '（' + rec.bossTypes.map(function (b) { return BOSS_NAMES[b] || b; }).join(' / ') + '）' : '')],
        ['风暴幸存', String(rec.storms || 0)],
        ['使用武器', rec.weapons && rec.weapons.length ? rec.weapons.join(' + ') : '无'],
        ['使用技能', rec.skills && rec.skills.length ? rec.skills.join(' / ') : '—'],
        ['局内规则', rec.rules && rec.rules.length ? rec.rules.join(' / ') : '无'],
        ['构筑摘要', rec.build && rec.build.length ? rec.build.join(' · ') : '无'],
        ['游戏版本', 'v' + (rec.version || '2.2')],
        ['记录时间', new Date(rec.timestamp || Date.now()).toLocaleString('zh-CN', { hour12: false })],
      ];
      for (let i = 0; i < rows.length; i++) {
        const cy = y + i * lineH;
        if (i % 2 === 0) {
          rr(ctx, x, cy - lineH / 2 + 2, w, lineH - 4, 12);
          ctx.fillStyle = 'rgba(255,247,227,0.55)'; ctx.fill();
        }
        const label = rows[i][0];
        const val = String(rows[i][1]);
        drawText(ctx, label, x + 16, cy, 18, app.font, '#6B5A85', null, 0, 'left');
        ctx.fillStyle = C.outline;
        const valX = x + 132;
        const maxW = w - 148;
        const maxLines = label === '构筑摘要' ? 2 : 1;
        app.drawFittedText(ctx, val, valX + maxW / 2, cy, maxW, lineH - 8, {
          fontSize: 19, minFontSize: 11, fontFamily: app.font, maxLines: maxLines, textAlign: 'left',
        });
      }
      button(ctx, app, L.close, '返回列表', { color: 'cream', fontSize: 28, icon: 'arrow' });
      return;
    }

    for (const tab of L.tabs) {
      const active = tab.index === L.tab;
      rr(ctx, tab.x, tab.y, tab.w, tab.h, 20);
      paint(ctx, active ? C.yellow : '#E9DEC8', C.outline, active ? 5 : 3.8);
      drawText(ctx, tab.label, tab.x + tab.w / 2, tab.y + tab.h / 2 + 1, 22, app.font, active ? C.outline : '#6B5A85', null, 0);
    }
    if (!L.rows.length) {
      drawText(ctx, '还没有战绩记录，先去挑战一局吧！', L.cx, L.contentTop + 110, 24, app.font, '#6B5A85', null, 0);
    }
    for (const row of L.rows) {
      const rec = row.rec;
      const rank = L.tab === 0 ? row.index + 1 : 0;
      rr(ctx, row.x, row.y, row.w, row.h, 18);
      paint(ctx, row.index === 0 && L.tab === 0 ? '#FFF3C4' : '#FFF9EC', C.outline, 4);
      const cy = row.y + row.h / 2;
      if (L.tab === 0) {
        const badgeCol = rank === 1 ? '#FFD43B' : rank === 2 ? '#D7DEE8' : rank === 3 ? '#FFB07A' : '#E9DEC8';
        circlePath(ctx, row.x + 34, cy, Math.min(22, row.h * 0.32));
        paint(ctx, badgeCol, C.outline, 3.6);
        drawText(ctx, String(rank), row.x + 34, cy + 1, rank >= 10 ? 17 : 20, app.font, C.outline, null, 0);
        const nx = row.x + 66;
        ctx.fillStyle = C.outline;
        app.drawFittedText(ctx, (rec.nickname || '奶蛙特工'), nx, row.y + row.h * 0.3, Math.max(60, row.w * 0.4), row.h * 0.36, {
          fontSize: Math.min(23, row.h * 0.32), minFontSize: 13, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        ctx.fillStyle = C.outlineSoft;
        const info = '生存 ' + formatTime(rec.time) + ' · 击杀 ' + rec.kills + ' · Combo x' + (rec.maxCombo || 0) + ' · Heat ' + (rec.maxHeat || 0) + ' · Boss ' + (rec.bossKills || 0);
        app.drawFittedText(ctx, info, nx, row.y + row.h * 0.68, row.w * 0.64, row.h * 0.34, {
          fontSize: Math.min(16, row.h * 0.22), minFontSize: 10, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        drawText(ctx, fmtNum(rec.score) + ' 分', row.x + row.w - 18, cy, Math.min(25, row.h * 0.36), app.font, C.coralDark, null, 0, 'right');
      } else {
        const dt = new Date(rec.timestamp || Date.now());
        const dateTxt = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + (dt.getHours() < 10 ? '0' : '') + dt.getHours() + ':' + (dt.getMinutes() < 10 ? '0' : '') + dt.getMinutes();
        drawText(ctx, dateTxt, row.x + 14, cy, 17, app.font, '#6B5A85', null, 0, 'left');
        ctx.fillStyle = C.outline;
        app.drawFittedText(ctx, (rec.nickname || '奶蛙特工') + ' · ' + (rec.weapons && rec.weapons.length ? rec.weapons.join('+') : '无武器'), row.x + 120, row.y + row.h * 0.32, row.w - 250, row.h * 0.36, {
          fontSize: Math.min(21, row.h * 0.3), minFontSize: 12, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        ctx.fillStyle = C.outlineSoft;
        const info = '生存 ' + formatTime(rec.time) + ' · 击杀 ' + rec.kills + ' · Combo x' + (rec.maxCombo || 0) + ' · Heat ' + (rec.maxHeat || 0) + ' · Boss ' + (rec.bossKills || 0);
        app.drawFittedText(ctx, info, row.x + 120, row.y + row.h * 0.68, row.w - 250, row.h * 0.34, {
          fontSize: Math.min(15, row.h * 0.21), minFontSize: 10, fontFamily: app.font, maxLines: 1, textAlign: 'left',
        });
        drawText(ctx, fmtNum(rec.score) + ' 分', row.x + row.w - 16, cy, Math.min(24, row.h * 0.34), app.font, C.coralDark, null, 0, 'right');
      }
    }
    const foot = '点击任意战绩查看详情 · 记录保存在本机 localStorage · v' + VERSION;
    drawText(ctx, foot, L.cx, L.contentBottom + 2, 15, app.font, '#8B7D96', null, 0);
    button(ctx, app, L.close, '关闭', { color: 'cream', fontSize: 28, icon: 'arrow' });
  }

  function drawDeathOverlay(ctx) {
    const k = clamp(fx.resultT / 0.85, 0, 1);
    ctx.fillStyle = 'rgba(43,33,64,' + (k * 0.42).toFixed(3) + ')';
    ctx.fillRect(-260, -360, 1240, 2300);
    for (let i = 0; i < 3; i++) {
      const t0 = 0.06 + i * 0.15;
      const p = clamp((fx.resultT - t0) / 0.22, 0, 1);
      if (p <= 0) continue;
      const ease = 1 - Math.pow(1 - p, 3);
      const ex = 360 + [-118, 112, -24][i];
      const ey = 690 + [-84, -122, -10][i] - ease * 12;
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(ex, ey);
      ctx.rotate([-0.12, 0.09, 0.03][i]);
      const sc = 0.8 + ease * 0.2 + Math.sin(p * Math.PI) * 0.08;
      ctx.scale(sc, sc);
      drawText(ctx, REF_DEATH_LINES[i], 0, 0, i === 1 ? 32 : 34, app.font, i === 0 ? C.cream : C.yellowHi, C.outline, 7);
      ctx.restore();
    }
    if (fx.resultT > 0.1) {
      drawText(ctx, '奶蛙软绵绵地倒下了…', 360, 862, 24, app.font, C.cream, C.outline, 5.5);
    }
  }

  // ---------------- 电脑端键盘 / 鼠标输入（与触控共用 pointer 输入） ----------------
  function onKeyDown(e) {
    if (!app) return;
    const code = e.code;
    if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Space') {
      if (e.preventDefault) e.preventDefault();
    }
    if (!detail) detail = ensureDetail();
    keys[code] = true;
    if (e.repeat) return;
    if (detail.phase === 'playing') {
      if (code === 'Digit1' || code === 'KeyQ') useSkill('dash');
      else if (code === 'Digit2' || code === 'KeyE') useSkill('roll');
      else if (code === 'Digit3' || code === 'KeyR') useSkill('ult');
      else if (code === 'Escape' || code === 'KeyP') {
        detail.phase = 'paused';
        joy = null; fireHeld = false; fireId = null; mouse.down = false;
        audio.playSfx('tap');
      }
    } else if (detail.phase === 'paused') {
      if (code === 'Escape' || code === 'KeyP') {
        detail.phase = 'playing';
        joy = null; fireHeld = false; fireId = null; mouse.down = false;
        audio.playSfx('tap');
      }
    } else if (detail.phase === 'menu') {
      if (code === 'Enter' || code === 'Space') beginRun();
    } else if (detail.phase === 'levelup') {
      if (code === 'Digit1') pickUpgrade(0);
      else if (code === 'Digit2') pickUpgrade(1);
      else if (code === 'Digit3') pickUpgrade(2);
    } else if (detail.phase === 'codex' || detail.phase === 'rank') {
      if (code === 'Escape') {
        if (detail.phase === 'codex') { detail.phase = 'menu'; cache.codex = null; }
        else if (detail.rankSel) detail.rankSel = null;
        else { detail.phase = detail.rankFrom || 'menu'; cache.rank = null; }
      }
    }
    if (app.invalidate) app.invalidate();
  }
  function onKeyUp(e) {
    keys[e.code] = false;
  }
  function onWindowBlur() {
    for (const k of Object.keys(keys)) keys[k] = false;
    mouse.down = false;
    joy = null;
    fireHeld = false;
    fireId = null;
  }
  function bindKeys() {
    if (typeof window === 'undefined') return;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
  }
  function unbindKeys() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWindowBlur);
  }

  // ---------------- 场景生命周期 ----------------

  return {
    mount(hostApp) {
      app = hostApp;
      sceneHost = hostApp;
      detail = ensureDetail();
      joy = null;
      fireHeld = false;
      fireId = null;
      wasMoving = false;
      for (const k of Object.keys(keys)) keys[k] = false;
      mouse.down = false; mouse.active = false; mouse.sx = 0; mouse.sy = 0;
      cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null, codex: null, rank: null };
      fx = makeFx();
      clock = 0;
      camZoom = 1;
      bindKeys();
      audio.setVolume(app.store && app.store.volume !== undefined ? app.store.volume : 70);
      if (detail.run) {
        const p = detail.run.player;
        camX = p.x;
        camY = p.y;
      }
      if (detail.phase === 'menu' || detail.phase === 'codex') audio.bgm('feed');
      else if (detail.phase === 'playing' || detail.phase === 'levelup' || detail.phase === 'paused') {
        if (detail.run) audio.bgm(detail.run.boss ? 'boss' : 'battle');
      } else {
        audio.bgm(null);
      }
    },

    unmount() {
      if (detail) {
        if (detail.phase === 'playing') detail.phase = 'paused';
      }
      unbindKeys();
      joy = null;
      fireHeld = false;
      fireId = null;
      mouse.down = false;
      for (const k of Object.keys(keys)) keys[k] = false;
      app = null;
      sceneHost = null;
    },

    onHide() {
      if (detail && detail.phase === 'playing') detail.phase = 'paused';
      joy = null;
      fireHeld = false;
      fireId = null;
      mouse.down = false;
      for (const k of Object.keys(keys)) keys[k] = false;
    },

    onShow() {
      // 音频模块在 visibilitychange 中恢复；此处仅清空触点，避免旧触点锁死摇杆
      joy = null;
      fireHeld = false;
      fireId = null;
      mouse.down = false;
      for (const k of Object.keys(keys)) keys[k] = false;
      cache.pause = null;
      cache.result = null;
      cache.ctrl = null;
      cache.rank = null;
    },

    onLayout() {
      joy = null;
      fireHeld = false;
      fireId = null;
      mouse.down = false;
      cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null, codex: null, rank: null };
    },

    cancelPress() {
      joy = null;
      fireHeld = false;
      fireId = null;
      mouse.down = false;
      for (const k of Object.keys(keys)) keys[k] = false;
    },

    update(dt) {
      if (!app) return true;
      if (!detail) detail = ensureDetail();
      clock += dt;
      const phase = detail.phase;
      if (phase === 'menu') {
        fx.menuT += dt;
        updateFx(dt);
        return true;
      }
      if (phase === 'codex') {
        fx.menuT += dt;
        fx.mapT += dt;
        updateFx(dt);
        return true;
      }
      if (phase === 'playing') {
        const run = detail.run;
        if (!run) { detail.phase = 'menu'; return true; }
        // 命中顿帧：短暂停住世界，只让特效慢速流动
        if (fx.hitStop > 0) {
          fx.hitStop = Math.max(0, fx.hitStop - dt);
          updateFx(dt * 0.3);
          if (fx.pendingLevelT > 0) {
            fx.pendingLevelT -= dt;
            if (fx.pendingLevelT <= 0 && run.phase === 'running' && hasPendingChoices(run)) openLevelUp();
          }
          return true;
        }
        fx.tutT += dt;
        // 键盘移动（WASD / 方向键）+ 摇杆；鼠标瞄准（世界坐标 = 摄像机投影）+ 按住开火
        let kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        let ky = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
        let mxIn = joy ? joy.dx : 0;
        let myIn = joy ? joy.dy : 0;
        if (kx !== 0 || ky !== 0) {
          const kl = Math.hypot(kx, ky) || 1;
          mxIn = kx / kl; myIn = ky / kl;
        }
        const pCur = run.player;
        const fireNow = fireHeld || mouse.down || !!keys.Space || !!keys.KeyJ || !!keys.KeyK;
        let aimActive = false, aimX = pCur.aimX, aimY = pCur.aimY;
        if (mouse.active) {
          const psx = 360 + (pCur.x - camX) * camZoom;
          const psy = 780 + (pCur.y - camY) * camZoom;
          const dxm = mouse.sx - psx, dym = mouse.sy - psy;
          const dm = Math.hypot(dxm, dym);
          if (dm > 6) { aimActive = true; aimX = dxm / dm; aimY = dym / dm; }
        }
        stepGame(run, dt, { mx: mxIn, my: myIn, fire: fireNow, autoEnabled: true, aimActive: aimActive, aimX: aimX, aimY: aimY });
        const p2 = run.player;
        if (p2.moving && !wasMoving) fx.stopBounce = 0;
        if (!p2.moving && wasMoving) fx.stopBounce = 0.36;
        wasMoving = p2.moving;
        // 冲刺 / 打滚 / 暴走残影
        if (p2.dashT > 0 || p2.rollT > 0) {
          fx.ghostT -= dt;
          if (fx.ghostT <= 0) {
            fx.ghostT = p2.dashT > 0 ? 0.035 : 0.06;
            addAfterimage(run);
          }
        }
        // 暴走时身边持续冒奶泡
        if (p2.rageT > 0) {
          fx.rageBubbleT -= dt;
          if (fx.rageBubbleT <= 0) {
            fx.rageBubbleT = 0.115;
            const a = Math.random() * Math.PI * 2;
            const rad = 36 + Math.random() * 42;
            pushParticle({
              type: 'bubble', layer: 'front', x: p2.x + Math.cos(a) * rad, y: p2.y + Math.sin(a) * rad - 10,
              vx: Math.cos(a) * 26, vy: -46 - Math.random() * 30, size: 4 + Math.random() * 5,
              t: 0, life: 0.45, gravity: -18, alphaMax: 0.9,
            });
          }
        }
        // 连杀时持续冒小笑声
        if (p2.combo >= 3 && p2.laughT > 0.05) {
          fx.comboTxtT -= dt;
          if (fx.comboTxtT <= 0) {
            fx.comboTxtT = p2.comboTier >= 3 ? 0.5 : p2.comboTier >= 2 ? 0.68 : 0.88;
            const words = ['哈哈哈', '噗哈哈', '嘿嘿嘿', '笑死'];
            addComicWord(words[(Math.random() * words.length) | 0], p2.x + (Math.random() - 0.5) * 130, p2.y - 92 - Math.random() * 30, 22 + p2.comboTier * 2, (Math.random() - 0.5) * 0.3, C.yellowHi, 0.64);
            addBubbleBurst(p2.x, p2.y - 10, 1, 0.6);
          }
        }
        // 自由镜头：动态缩放 + 朝移动方向前瞻，平滑跟随但不越出大地图
        let targetZoom = 1;
        if (p2.rollT > 0) targetZoom = 0.955;
        else if (p2.ultChargeT > 0) targetZoom = 0.95;
        else if (p2.dashT > 0) targetZoom = 0.972;
        else if (run.storm && run.storm.phase === 'active') targetZoom = 0.94;
        targetZoom -= fx.arenaMorph * 0.025;
        camZoom += (targetZoom - camZoom) * (1 - Math.exp(-4.5 * dt));
        const leadX = (p2.moveX || 0) * 94 + (p2.aimX || 0) * 14;
        const leadY = (p2.moveY || 0) * 94 + (p2.aimY || 0) * 14;
        const camTargetX = p2.x + leadX;
        const camTargetY = p2.y + leadY;
        const k = 1 - Math.exp(-6.5 * dt);
        camX += (camTargetX - camX) * k;
        camY += (camTargetY - camY) * k;
        processEvents();
        updateFx(dt);
        if (fx.mapAccum >= 0.08) refreshMapSnapshot(run);
        if (detail.phase === 'playing') {
          audio.bgm(run.boss ? 'boss' : 'battle');
          if (fx.pendingLevelT > 0) {
            fx.pendingLevelT -= dt;
            if (fx.pendingLevelT <= 0 && run.phase === 'running' && hasPendingChoices(run)) openLevelUp();
          }
        }
        return true;
      }
      if (phase === 'levelup') {
        fx.cardT += dt;
        fx.tutT += dt;
        updateFx(dt);
        if (detail.run) audio.bgm(detail.run.boss ? 'boss' : 'battle');
        return true;
      }
      if (phase === 'paused') {
        updateFx(dt);
        return true;
      }
      // victory / defeat
      fx.resultT += dt;
      fx.deathAnim = Math.min(1, fx.deathAnim + dt);
      updateFx(dt);
      return true;
    },

    onPointer(type, p, e) {
      if (!app) return;
      if (!detail) detail = ensureDetail();
      const isMouseEvt = e && e.pointerType === 'mouse';
      if (isMouseEvt && p) {
        mouse.sx = p.x; mouse.sy = p.y;
        if (type === 'pointermove') mouse.active = true;
      }
      if (type === 'pointerdown') {
        if (isMouseEvt && e.button !== undefined && e.button !== 0) return;
        if (isMouseEvt && detail.phase === 'playing') { mouse.active = true; }
        if (detail.phase === 'menu') onMenuDown(p);
        else if (detail.phase === 'codex') onCodexDown(p);
        else if (detail.phase === 'rank') onRankDown(p);
        else if (detail.phase === 'playing') onPlayDown(p, e);
        else if (detail.phase === 'levelup') onLevelDown(p);
        else if (detail.phase === 'paused') onPauseDown(p);
        else if (detail.phase === 'victory' || detail.phase === 'defeat') {
          if (detail.phase === 'defeat' && fx.resultT < 0.85) return;
          onResultDown(p);
        }
        return;
      }
      if (detail.phase === 'playing') {
        if (joy && e.pointerId === joy.id) {
          if (type === 'pointermove') {
            updateJoy(p);
            app.invalidate();
          } else if (type === 'pointerup' || type === 'pointercancel') {
            joy = null;
            app.invalidate();
          }
        }
        if (fireId !== null && e.pointerId === fireId && (type === 'pointerup' || type === 'pointercancel')) {
          fireId = null;
          fireHeld = false;
          app.invalidate();
        }
        if (isMouseEvt && (type === 'pointerup' || type === 'pointercancel')) {
          mouse.down = false;
          app.invalidate();
        }
      } else if (isMouseEvt && (type === 'pointerup' || type === 'pointercancel')) {
        mouse.down = false;
      }
    },

    render(ctx) {
      if (!app) return;
      if (!detail) detail = ensureDetail();
      const themeIdx = clamp(detail.phase === 'menu' || detail.phase === 'codex' || !detail.run ? 0 : (detail.run.biome || 0), 0, ARENA_THEMES.length - 1);
      const theme = ARENA_THEMES[themeIdx];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = theme.outside;
      ctx.fillRect(0, 0, app.canvas.width, app.canvas.height);
      app.applyDesignTransform(ctx);
      const phase = detail.phase;
      if (phase === 'codex') {
        drawMenu(ctx);
        drawCodex(ctx);
        return;
      }
      if (phase === 'rank') {
        if (detail.rankFrom === 'defeat' && detail.run) drawWorld(ctx);
        else drawMenu(ctx);
        drawRank(ctx);
        return;
      }
      if (phase === 'menu' || !detail.run) {
        drawMenu(ctx);
        return;
      }
      if (phase === 'victory') {
        drawWorld(ctx);
        drawResult(ctx);
        return;
      }
      if (phase === 'defeat') {
        drawWorld(ctx);
        if (fx.resultT < 0.85) {
          drawDeathOverlay(ctx);
          return;
        }
        drawResult(ctx);
        return;
      }
      drawWorld(ctx);
      drawOffscreenArrows(ctx, detail.run);
      drawHud(ctx, detail.run);
      drawControls(ctx, detail.run);
      if (fx.flash > 0.012) {
        ctx.fillStyle = 'rgba(255,250,236,' + Math.min(0.55, fx.flash).toFixed(3) + ')';
        ctx.fillRect(-260, -360, 1240, 2300);
      }
      if (phase === 'levelup') drawLevelUp(ctx);
      else if (phase === 'paused') drawPause(ctx);
    },
  };
}

export async function prepareScene() {
  // 详情页资源全部是程序化绘制 + 预置音频，无需额外拉取数据
}
