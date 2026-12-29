// 详情页场景：完整俯视角生存射击。拖动摇杆移动、自动瞄准发射笑弹、点按「狂笑冲击」清屏，
// 收集奶滴升级选强化，撑到 1:30 击败咕噜蛙王。所有状态保存在 shared.session.detail，切回 Feed 再回来可续玩。

import {
  createRun, stepGame, activateSkill, rollUpgradeChoices, applyUpgrade, drainEvents, getRunSummary,
  getSkillCds, SKILL_INFO,
} from '../game/core.js';
import {
  C, clamp, ARENA_THEMES, drawNaiwa, drawEnemy, drawTelegraph, drawPlayerBullet, drawEnemyBullet, drawPickup,
  drawParticle, drawArena, createDecor, drawProp, drawText, rr, paint, circlePath, ellipsePath, starPath,
  heartPath, dropletPath, drawGroundShadow, mixHex,
} from '../game/art.js';
import { button, panel, pill, roundButton, drawIconBadge, progressBar, drawIcon, drawSkillGlyph } from '../game/ui.js';
import { session, feedEnergy, hasFullEnergy, FEED_MAX_ENERGY } from '../game/shared.js';
import * as audio from '../game/audio.js';

const WORLD_CENTER = { x: 1000, y: 1000 };
const CAM_X_MIN = 360, CAM_X_MAX = 1640, CAM_Y_MIN = 780, CAM_Y_MAX = 1220;
const MAX_PARTICLES = 230;
const MAX_TEXTS = 50;
const WAVE_SUB = {
  2: '新面孔：跳跳菇',
  3: '墩墩猪和嗡嗡蜂来啦',
  4: '怪潮加速，注意走位',
  5: '奶氏大哥暴走了！',
};
const SKILL_COLORS = {
  attack: { fill: '#FFE480', accent: C.outline, label: '奶泡' },
  dash: { fill: '#8ADFFF', accent: C.outline, label: '冲刺' },
  roll: { fill: '#FFD43B', accent: C.outline, label: '打滚' },
  slank: { fill: '#B6A2FF', accent: C.outline, label: '摆烂' },
  rage: { fill: '#FF8A7A', accent: C.outline, label: '暴走' },
  ult: { fill: '#FF9B4A', accent: C.outline, label: '大笑' },
};
const REF_DEATH_LINES = ['我是谁？', '发生甚么事了？', '刚才笑太猛了…'];

const decorCache = {};
function getDecor(theme) {
  if (!decorCache[theme.id]) decorCache[theme.id] = createDecor(20261229, theme);
  return decorCache[theme.id];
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
      recorded: false, recordInfo: null, resultT: 0, startedAt: 0, selectedMap: 0,
    };
  }
  if (!Number.isFinite(session.detail.selectedMap)) session.detail.selectedMap = 0;
  return session.detail;
}

function makeFx() {
  return {
    particles: [], texts: [], banner: null, afterimages: [],
    hurtT: 0, tutT: 0, cardT: 0, resultT: 0, startedBanner: false,
    menuT: 0, skillPressT: 0, deniedT: 0,
    // 手感与状态
    hitStop: 0, zoomPunch: 0, flash: 0, stopBounce: 0, levelJumpT: 0, pendingLevelT: 0,
    deathAnim: 0, deathDirX: 0, deathDirY: -1, deathShown: false,
    buttonPulse: {}, denied: {}, comboWordT: 0, comboTxtT: 0, rageBubbleT: 0, ghostT: 0,
    mapT: 0, mapPulse: 0, comboTierShown: 0, hurtStarT: 0, regenT: 0, dazeT: 0,
  };
}

export function createScene() {
  let app = null;
  let detail = null;
  let camX = WORLD_CENTER.x, camY = WORLD_CENTER.y;
  let joy = null;
  let fireHeld = false;
  let fireId = null;
  let wasMoving = false;
  let fx = makeFx();
  // 电脑浏览器通过鼠标指针事件操作（按住摇杆区拖动、按住奶泡键连射），与手机触控共用同一套 pointer 输入
  let clock = 0;
  let cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null };
  let lastResultPhase = '';

  // ---------------- 布局计算 ----------------

  function safeKey(extra) {
    const box = app.box;
    const safe = app.safe || box;
    return [box ? box.left + ',' + box.top + ',' + box.right + ',' + box.bottom : '-', safe.left + ',' + safe.top + ',' + safe.right + ',' + safe.bottom, extra || ''].join('|');
  }

  function controlLayout() {
    const safe = app.safe || app.box;
    const key = safeKey('ctrl');
    if (cache.ctrl && cache.ctrl.key === key) return cache.ctrl;
    const left = safe.left, right = safe.right, top = safe.top, bottom = safe.bottom;
    // 暂停键：与 HUD 第一行对齐
    const pauseCx = right - 44;
    const pauseCy = top + 54;
    const pauseHit = { x: pauseCx - 46, y: pauseCy - 46, w: 92, h: 92 };
    // 右侧六键操控区：底排奶泡/冲刺，中排打滚/摆烂，上排暴走/大笑
    const defs = [
      { id: 'attack', x: right - 110, y: bottom - 104, visR: 62, hitR: 72 },
      { id: 'dash', x: right - 240, y: bottom - 100, visR: 40, hitR: 48 },
      { id: 'roll', x: right - 100, y: bottom - 240, visR: 42, hitR: 50 },
      { id: 'slank', x: right - 216, y: bottom - 214, visR: 40, hitR: 48 },
      { id: 'rage', x: right - 102, y: bottom - 352, visR: 40, hitR: 48 },
      { id: 'ult', x: right - 222, y: bottom - 326, visR: 50, hitR: 58 },
    ];
    const fits = function (shiftY, shiftX) {
      for (const b of defs) {
        const bx = b.x + shiftX, by = b.y + shiftY;
        for (const a of [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75, Math.PI, Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
          if (!app.isPointInteractive({ x: bx + Math.cos(a) * b.hitR, y: by + Math.sin(a) * b.hitR })) return false;
        }
      }
      return true;
    };
    let shiftY = 0, shiftX = 0;
    for (let i = 0; i < 18; i++) {
      if (fits(shiftY, shiftX)) break;
      shiftY -= 14;
    }
    if (defs[0].x + shiftX + defs[0].hitR > right) shiftX -= (defs[0].x + shiftX + defs[0].hitR - right);
    if (defs[1].x + shiftX - defs[1].hitR < left + 20) shiftX += (left + 20 - (defs[1].x + shiftX - defs[1].hitR));
    const buttons = {};
    for (const b of defs) buttons[b.id] = { id: b.id, x: b.x + shiftX, y: b.y + shiftY, visR: b.visR, hitR: b.hitR };
    // 固定摇杆展示位（左下角）
    let joyHomeX = left + 86;
    let joyHomeY = bottom - 98;
    if (!app.isPointInteractive({ x: joyHomeX, y: joyHomeY })) {
      joyHomeX = left + 86;
      joyHomeY = Math.min(joyHomeY, buttons.attack.y - 30);
    }
    cache.ctrl = {
      key, pauseCx, pauseCy, pauseHit, buttons,
      joyHomeX, joyHomeY,
      clusterTop: buttons.rage.y - 54,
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
    const mapIdx = detail ? (detail.selectedMap || 0) : 0;
    const key = safeKey('menu' + mapIdx);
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
    const heroY = top + safeH * 0.292;
    const hs = 1.36 * k;
    const mapCy = top + safeH * 0.462;
    const mapH = 84;
    const statsCy = top + safeH * 0.598;
    const statsH = 78;
    const hintY = (mapCy + mapH / 2 + (statsCy - statsH / 2)) / 2;
    const energyCy = top + safeH * 0.69;
    const startHit = app.placeCenteredHitbox({
      width: Math.min(440, bandW),
      height: 112,
      preferredY: top + safeH * 0.845,
      hardMinWidth: 196,
      minHeight: 100,
      bottomGap: 24,
    });
    const start = rectFromHit(startHit);
    const muteCx = Math.min(safe.right - 44, cx + bandW / 2 - 40);
    const muteCy = Math.min(bottom - 60, top + 52);
    const mapGap = 10;
    const mapW = (bandW - mapGap * 2) / 3;
    const maps = [];
    for (let i = 0; i < 3; i++) {
      maps.push({ x: cx - bandW / 2 + i * (mapW + mapGap), y: mapCy - mapH / 2, w: mapW, h: mapH, index: i });
    }
    cache.menu = {
      key, cx, top, bottom, safeH, band, bandW, k, titleY, subY, tagY, heroY, hs,
      mapCy, mapH, maps, statsCy, statsH, hintY, energyCy, start, muteCx, muteCy,
      muteHit: { x: muteCx - 44, y: muteCy - 44, w: 88, h: 88 },
      footerY: Math.min(bottom - 16, start.y + start.h + 38),
    };
    return cache.menu;
  }

  function levelLayout() {
    const safe = app.safe || app.box;
    const chKey = detail.choices.map(function (c) { return c.id; }).join(',');
    const key = safeKey('level' + (detail.run ? detail.run.level : 0) + ':' + chKey);
    if (cache.level && cache.level.key === key) return cache.level;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const cardH = 150, gap = 18, headH = 100, footH = 54;
    const blockH = headH + 40 + 3 * cardH + 2 * gap + footH;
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
    cache.level = { key, cx, top, bottom, titleY, subY, cards, noteY: cards[2].y + cardH + 32 };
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
    const panelH = Math.min(744, Math.max(560, safeH - 30));
    const panelX = cx - panelW / 2;
    const panelY = top + (safeH - panelH) / 2;
    const s = panelH / 744;
    const resumeHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 96, preferredY: panelY + 278 * s, hardMinWidth: 190, minHeight: 92 });
    const restartHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 88, preferredY: panelY + 382 * s, hardMinWidth: 190, minHeight: 84 });
    const muteHit = app.placeCenteredHitbox({ width: Math.min(380, panelW - 60), height: 82, preferredY: panelY + 574 * s, hardMinWidth: 190, minHeight: 78 });
    const campHit = app.placeCenteredHitbox({ width: Math.min(320, panelW - 80), height: 80, preferredY: panelY + 670 * s, hardMinWidth: 180, minHeight: 76 });
    let volY = panelY + 478 * s;
    let volDx = Math.min(126, panelW / 2 - 76);
    // 音量行：- [70%] +，确保三个触控点都在可交互安全区内
    for (let i = 0; i < 12; i++) {
      if (app.isPointInteractive({ x: cx - volDx, y: volY }) && app.isPointInteractive({ x: cx + volDx, y: volY }) && app.isPointInteractive({ x: cx, y: volY })) break;
      volY -= 10;
    }
    cache.pause = {
      key, cx, panelX, panelY, panelW, panelH, heroY: panelY + 154 * s, titleY: panelY + 52 * s, heroS: 0.76 * Math.min(1, s + 0.12),
      resume: rectFromHit(resumeHit), restart: rectFromHit(restartHit), mute: rectFromHit(muteHit), camp: rectFromHit(campHit),
      volY: volY, volDx: volDx,
      volMinus: { x: cx - volDx - 44, y: volY - 44, w: 88, h: 88 },
      volPlus: { x: cx + volDx - 44, y: volY - 44, w: 88, h: 88 },
    };
    return cache.pause;
  }

  function resultLayout() {
    const d = detail;
    const key = safeKey('result' + d.phase + (d.recordInfo ? d.recordInfo.newBest : ''));
    if (cache.result && cache.result.key === key) return cache.result;
    const safe = app.safe || app.box;
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top, bottom = safe.bottom;
    const safeH = bottom - top;
    const band = app.centeredBand(top, bottom);
    const panelW = Math.min(540, Math.max(280, band.width));
    const panelH = Math.min(846, safeH - 20);
    const panelTop = top + Math.max(8, (safeH - panelH) / 2);
    const panelX = cx - panelW / 2;
    const primaryHit = app.placeCenteredHitbox({ width: Math.min(400, panelW - 56), height: 108, preferredY: panelTop + 648, hardMinWidth: 200, minHeight: 100, bottomGap: 16 });
    const secondaryHit = app.placeCenteredHitbox({ width: Math.min(290, panelW - 90), height: 82, preferredY: panelTop + 760, hardMinWidth: 170, minHeight: 78, bottomGap: 16 });
    cache.result = {
      key, cx, panelX, panelTop, panelW, panelH, band,
      heroY: panelTop + 174, ribbonY: panelTop + 8, titleY: panelTop + 284, scoreLabelY: panelTop + 330,
      scoreY: panelTop + 378, recordY: panelTop + 428, statsY: panelTop + 486, infoY: panelTop + 566,
      primary: rectFromHit(primaryHit), secondary: rectFromHit(secondaryHit),
    };
    return cache.result;
  }

  // ---------------- 状态流转 ----------------

  function resetViewForRun() {
    const run = detail.run;
    camX = clamp(run.player.x, CAM_X_MIN, CAM_X_MAX);
    camY = clamp(run.player.y, CAM_Y_MIN, CAM_Y_MAX);
    joy = null;
    fireHeld = false;
    fireId = null;
    wasMoving = false;
  }

  function beginRun() {
    if (!app) return;
    const store = app.store;
    const bonus = hasFullEnergy(store) ? 1 : 0;
    if (bonus) store.consumeEnergy();
    detail.run = createRun({ bonusLevels: bonus, mapIndex: detail.selectedMap || 0 });
    detail.phase = 'playing';
    detail.choices = [];
    detail.cardIndex = 0;
    detail.recorded = false;
    detail.recordInfo = null;
    detail.resultT = 0;
    detail.bonusGranted = !!bonus;
    resetViewForRun();
    fx = makeFx();
    cache.level = null;
    cache.result = null;
    cache.ctrl = null;
    audio.setVolume(store.volume);
    audio.playSfx('choose');
    if (detail.run.pendingLevelUps > 0) {
      openLevelUp();
    } else {
      audio.bgm('battle');
      pushBanner('特攻开始！', '按住奶泡连射 · 四大骚技能亮了就点', 2.6, 'cream');
      fx.startedBanner = true;
    }
  }

  function selectMap(index) {
    const next = Math.max(0, Math.min(ARENA_THEMES.length - 1, index));
    if (detail.selectedMap === next) return;
    detail.selectedMap = next;
    cache.menu = null;
    fx.mapPulse = 0.4;
    audio.playSfx('choose');
    app.invalidate();
  }

  function openLevelUp() {
    if (!detail.run) return;
    detail.phase = 'levelup';
    detail.choices = rollUpgradeChoices(detail.run, 3);
    detail.cardIndex = 0;
    fx.cardT = 0;
    fx.pendingLevelT = 0;
    joy = null;
    fireHeld = false;
    fireId = null;
    audio.playSfx('levelup');
  }

  function pickUpgrade(i) {
    const run = detail.run;
    const c = detail.choices[i];
    if (!c || detail.phase !== 'levelup') return;
    applyUpgrade(run, c.id);
    audio.playSfx('choose');
    const p = run.player;
    addBurst(p.x, p.y, 14, [C.yellow, C.cream, C.mint, C.coral, C.sky], 1.05, 'front', 'star');
    addBubbleBurst(p.x, p.y, 7, 0.9);
    addGroundRing(p.x, p.y, 26, 210, 14, C.yellow, 0.5, true);
    addText(p.x, p.y - 118, c.name + ' Lv.' + (c.level + 1), C.yellow, 28, 0.9, 0, -64);
    fx.levelJumpT = 0.42;
    fx.zoomPunch = Math.max(fx.zoomPunch, 0.25);
    if (app.vibrate) app.vibrate();
    if (run.pendingLevelUps > 0) {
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
        pushBanner('特攻开始！', '按住奶泡连射 · 四大骚技能亮了就点', 2.6, 'cream');
      }
    }
    app.invalidate();
  }

  function enterResult(won) {
    if (detail.phase === 'victory' || detail.phase === 'defeat') return;
    const run = detail.run;
    if (!run) return;
    detail.phase = won ? 'victory' : 'defeat';
    if (!detail.recorded) {
      detail.recorded = true;
      const record = app.store.recordRun(getRunSummary(run));
      detail.recordInfo = record;
      session.lastSummary = Object.assign({}, getRunSummary(run), { newBest: record.newBest });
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
    if (won) {
      const p = run.player;
      addBurst(p.x, p.y, 30, [C.yellow, C.cream, C.coral, C.mint, C.sky], 1.4, 'front', 'star');
      addBubbleBurst(p.x, p.y, 10, 1.2);
      addGroundRing(p.x, p.y, 40, 520, 24, C.yellow, 0.8, true);
      fx.zoomPunch = 0.7;
      fx.flash = 0.3;
    } else {
      // 奶蛙被击飞的方向
      const p = run.player;
      let dx = -p.aimX, dy = -p.aimY;
      if (run.boss) { dx = p.x - run.boss.x; dy = p.y - run.boss.y; }
      const d = Math.hypot(dx, dy) || 1;
      fx.deathDirX = dx / d;
      fx.deathDirY = dy / d;
      fx.hitStop = 0.05;
      if (p._lastHurtX !== undefined) void p._lastHurtX;
    }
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
    addGroundRing(ev.x, ev.y, ev.radius * 0.4, ev.radius * (ev.boss ? 5 : 1.6), ev.boss ? 26 : 8, ev.boss ? C.yellow : C.cream, ev.boss ? 0.8 : 0.28, !!ev.boss);
    addBurst(ev.x, ev.y, ev.boss ? 40 : ev.elite ? 20 : 9, ev.boss ? [C.yellow, C.cream, C.coral, C.mint, C.sky] : null, ev.boss ? 1.7 : ev.elite ? 1.25 : 0.85, 'front');
    addBubbleBurst(ev.x, ev.y, ev.boss ? 14 : ev.elite ? 5 : 2, ev.boss ? 1.5 : 0.8);
    addImpact(ev.x, ev.y - 6, ev.boss ? 46 : ev.elite ? 30 : 18, ev.boss ? '#FFE66B' : '#FFF7E3');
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
          addImpact(ev.x, ev.y, ev.crit ? 24 : (ev.boss ? 12 : 15), ev.crit ? '#FFE66B' : '#FFF7E3');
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
            addBurst(run.player.x, run.player.y, 4, ['#FF6B7A', '#FF8FB1', '#FFF7E3'], 0.65, 'front', 'heart');
            audio.playSfx('heal');
          }
          break;
        case 'pickup': audio.playSfx('pickup'); break;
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
            audio.playSfx('levelup');
          }
          break;
        case 'upgrade': break;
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
          const phrases = ['哈哈哈哈！', '笑不活了！！', '救命笑岔气啦！！！'];
          const sizes = [34, 40, 46];
          const tierIdx = Math.max(0, Math.min(2, ev.tier - 1));
          addComicWord(phrases[tierIdx], run.player.x, run.player.y - 132 - ev.tier * 8, sizes[tierIdx], (ev.tier % 2 ? 0.07 : -0.07), ev.tier >= 2 ? '#FFE27A' : C.yellowHi, 1.0);
          fx.hitStop = Math.max(fx.hitStop, 0.022);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.25 + ev.tier * 0.1);
          fx.comboTierShown = ev.tier;
          break;
        }
        case 'comboEnd': break;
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
        case 'bossCast': audio.playSfx('boss_cast'); break;
        case 'bossSpawn':
          pushBanner('奶氏大哥 来袭！', '肌肉奶蛙王暴走了，快笑醒他！', 3.0, 'boss');
          audio.bgm('boss');
          audio.playSfx('boss_roar');
          addGroundRing(ev.x, ev.y, 40, 440, 20, '#FF6B7A', 0.72, true);
          fx.hitStop = Math.max(fx.hitStop, 0.07);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.6);
          fx.flash = Math.max(fx.flash, 0.22);
          break;
        case 'bossEnrage':
          pushBanner('奶氏大哥 暴怒了！', '肌肉膨胀，弹幕更密', 2.3, 'coral');
          audio.playSfx('boss_roar');
          addBurst(ev.x, ev.y, 18, ['#FF6B7A', '#FFD43B', '#FF9B4A', C.cream], 1.3, 'front');
          addGroundRing(ev.x, ev.y, 40, 300, 18, C.coral, 0.55, true);
          fx.hitStop = Math.max(fx.hitStop, 0.05);
          fx.zoomPunch = Math.max(fx.zoomPunch, 0.5);
          fx.flash = Math.max(fx.flash, 0.18);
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
        case 'victory': enterResult(true); break;
        case 'defeat': enterResult(false); break;
        default: break;
      }
    }
    if (detail.phase === 'playing' && run.phase === 'running' && run.pendingLevelUps > 0 && fx.pendingLevelT <= 0) openLevelUp();
    else if (detail.phase === 'playing' && run.phase === 'victory') enterResult(true);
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
    if (activateSkill(run, id)) {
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
    if (hitCircle(p, b.slank.x, b.slank.y, b.slank.hitR)) { useSkill('slank'); return; }
    if (hitCircle(p, b.rage.x, b.rage.y, b.rage.hitR)) { useSkill('rage'); return; }
    if (hitCircle(p, b.ult.x, b.ult.y, b.ult.hitR)) { useSkill('ult'); return; }
    if (joy) return;
    const safe = app.safe || app.box;
    if (p.y < safe.top + 140) return;
    if (!app.isPointInteractive(p)) return;
    const ox = clamp(p.x, safe.left + 66, safe.right - 66);
    const oy = clamp(p.y, safe.top + 148, safe.bottom - 72);
    joy = { id: e.pointerId, ox, oy, px: p.x, py: p.y, dx: 0, dy: 0 };
    updateJoy(p);
    app.invalidate();
  }

  function onMenuDown(p) {
    const m = menuLayout();
    if (hitRect(p, m.muteHit)) {
      const muted = audio.toggleMuted();
      if (!muted) audio.playSfx('choose');
      app.invalidate();
      return;
    }
    for (let i = 0; i < m.maps.length; i++) {
      if (hitRect(p, m.maps[i])) {
        if (detail.selectedMap === i) audio.playSfx('tap');
        else selectMap(i);
        return;
      }
    }
    if (hitRect(p, m.start)) {
      audio.playSfx('tap');
      beginRun();
      app.invalidate();
    }
  }

  function onLevelDown(p) {
    const L = levelLayout();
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
    if (p.combo < 2 || detail.phase === 'defeat') return;
    const tier = p.comboTier;
    const pop = 1 + Math.min(0.28, (fx.comboWordT || 0) * 0.55) + Math.sin(t * 18) * 0.025;
    const bx = p.x + 80, by = p.y - 78;
    const label = tier >= 3 ? '笑到失控!' : tier === 2 ? '笑不活了!' : '越打越乐!';
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pop, pop);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = '27px ' + app.font;
    ctx.strokeStyle = C.outline; ctx.lineWidth = 6.5;
    ctx.strokeText('x' + p.combo, 0, 0);
    ctx.fillStyle = tier >= 2 ? '#FFE27A' : C.yellow;
    ctx.fillText('x' + p.combo, 0, 0);
    ctx.font = '17px ' + app.font;
    ctx.lineWidth = 4.5;
    ctx.strokeText(label, 0, 25);
    ctx.fillStyle = C.cream;
    ctx.fillText(label, 0, 25);
    for (let i = 0; i < Math.min(3, tier + 1); i++) {
      starPath(ctx, 6 + i * 15, -23, 6.5, 3, 5, t * 2 + i);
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
        shadow: k < 0.25, sparks: false, bob: 0,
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
    };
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

  function drawWorld(ctx) {
    const run = detail.run;
    if (!run) return;
    const t = run.time;
    const p = run.player;
    const theme = ARENA_THEMES[clamp(run.mapIndex || 0, 0, ARENA_THEMES.length - 1)];
    const sh = run.shake > 0.2 ? run.shake : 0;
    const shx = sh ? (Math.random() * 2 - 1) * sh * 0.6 : 0;
    const shy = sh ? (Math.random() * 2 - 1) * sh * 0.6 : 0;
    const zoom = 1 + fx.zoomPunch * 0.036 + (fx.levelJumpT > 0 ? 0.012 * (fx.levelJumpT / 0.5) : 0);
    ctx.save();
    ctx.translate(360 + shx, 780 + shy);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);
    drawArena(ctx, camX, camY, 900, 1800, getDecor(theme), t, theme);

    // 地面预警圈
    for (const e of run.enemies) {
      if (e.type === 'king' || e.type === 'puffer') drawTelegraph(ctx, e, t);
    }
    // 地面光环
    drawPlayerGroundFx(ctx, run, t);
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
      });
      ctx.restore();
    }

    // 敌人（按 Y 排序）
    const sorted = run.enemies.slice().sort(function (a, b) { return a.y - b.y; });
    for (const e of sorted) {
      drawEnemy(ctx, e, t);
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

    // 主角
    drawPlayerSprite(ctx, run, t);

    // 奶泡子弹 / 敌方弹幕
    for (const b of run.bullets) drawPlayerBullet(ctx, b, t);
    for (const b of run.enemyBullets) drawEnemyBullet(ctx, b, t);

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
    ctx.restore();
  }

  // ---------------- 绘制：HUD 与操控 ----------------

  function hudLayout() {
    const safe = app.safe || app.box;
    const band = app.centeredBand(safe.top, safe.top + 240);
    const left = band.left, right = band.right, width = band.width, cx = band.cx;
    const top = safe.top + 10;
    const rowH = 88;
    const pauseW = 88;
    const gap = 10;
    const contentW = Math.max(220, width - pauseW - gap);
    const hpW = Math.round(contentW * 0.55);
    const timerW = contentW - hpW - gap;
    return { safe, band, left, right, width, cx, top, rowH, hpW, timerW, pauseW, gap, xpY: top + 101, bossY: top + 140 };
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

    // 第一行：计时 / 波次 / 得分面板
    const tx = hpX + hpW + h.gap, ty = h.top, tw = h.timerW;
    panel(ctx, tx, ty, tw, hp, { r: 26 });
    drawIcon(ctx, 'clock', tx + 30, ty + 30, 16, C.cream, C.coral);
    drawText(ctx, formatTime(run.time), tx + 52, ty + 30, 28, app.font, C.outline, null, 0, 'left');
    ctx.fillStyle = C.outlineSoft;
    app.drawFittedText(ctx, '第' + run.wave + '波 · ' + fmtNum(run.score) + '分', tx + 20, ty + 63, Math.max(40, tw - 36), 24, {
      fontSize: 20, minFontSize: 14, fontFamily: app.font, maxLines: 1, textAlign: 'left',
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

    // Boss 血条
    if (run.boss) {
      const b = run.boss;
      const bx = h.left + 6, by = h.xpY + 40, bw = h.width - 12, bh = 66;
      panel(ctx, bx, by, bw, bh, { r: 24, fill: C.cream, lw: 5, gloss: false });
      drawIcon(ctx, 'crown', bx + 34, by + 32, 18, C.yellow, C.coral);
      drawText(ctx, '奶氏大哥·蛙王', bx + 60, by + 22, 23, app.font, C.outline, null, 0, 'left');
      drawText(ctx, b.enraged ? '暴怒！' : '肌肉暴走', bx + bw - 22, by + 22, 20, app.font, b.enraged ? C.coralDark : C.purpleDark, null, 0, 'right');
      progressBar(ctx, bx + 22, by + 37, bw - 44, 20, b.hp / b.maxHp, b.enraged ? C.hpLow : '#FF9B4A', { track: '#4A3568', lw: 4.5 });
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

    // 波次横幅
    if (fx.banner) {
      const bannerY = run.boss ? h.bossY + 132 : h.xpY + 88;
      drawBanner(ctx, h.cx, bannerY, fx.banner, h.width);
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
    const s = isAttack ? null : cds[id];
    const ready = isAttack ? true : (s.active || s.cd <= 0);
    const cooling = !isAttack && !s.active && s.cd > 0;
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
    paint(ctx, cooling ? '#6B5C86' : st.fill, C.outline, isAttack ? 6.5 : 6);
    if (!cooling) {
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ellipsePath(ctx, cx - R * 0.18, cy - R * 0.54, R * 0.56, R * 0.2, -0.25); ctx.fill();
    }
    if (cooling) {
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

    // 右侧按键群（先画后排，再画大号攻击键）
    const order = ['dash', 'slank', 'rage', 'ult', 'roll', 'attack'];
    for (const id of order) drawActionButton(ctx, ctl.buttons[id], id, run, cds, t);

    // 新手提示条
    const tutAlpha = fx.tutT < 7.0 ? 1 : clamp(1 - (fx.tutT - 7.0) / 1.2, 0, 1);
    if (tutAlpha > 0.01) {
      const tipW = Math.min(470, safe.right - safe.left - 16);
      const tipX = clamp(360 - tipW / 2, safe.left + 6, safe.right - tipW - 6);
      const tipY = clamp(ctl.clusterTop - 46, safe.top + 360, safe.bottom - 430);
      ctx.save();
      ctx.globalAlpha = tutAlpha;
      rr(ctx, tipX, tipY - 25, tipW, 50, 25);
      ctx.fillStyle = C.outline; ctx.fill();
      ctx.fillStyle = C.cream;
      app.drawFittedText(ctx, '拖动摇杆 · 按住奶泡连射 · 技能亮了就点', tipX + tipW / 2, tipY + 1, tipW - 32, 34, {
        fontSize: 22, minFontSize: 16, fontFamily: app.font, maxLines: 1,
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
      if (th.id === 'candy') {
        ctx.beginPath(); ctx.arc(p[0], p[1] + 6, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
      } else if (th.id === 'night') {
        starPath(ctx, p[0], p[1], 11, 4.5, 4, 0.4); ctx.fill();
      } else {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + 0.4;
          ellipsePath(ctx, p[0] + Math.cos(a) * 10, p[1] + Math.sin(a) * 10, 10, 7, a); ctx.fill();
        }
      }
    }
    // 主题装饰（只放在主角舞台两侧，不压住地图选择与按钮）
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

  function drawMapCard(ctx, c, i, selected, t, theme) {
    const lift = selected ? -4 + Math.sin(t * 3 + i) * 1.2 - (fx.mapPulse > 0 ? Math.sin((fx.mapPulse / 0.4) * Math.PI) * 5 : 0) : 0;
    ctx.save();
    ctx.translate(0, lift);
    // 阴影
    ctx.fillStyle = 'rgba(43,33,64,0.24)';
    rr(ctx, c.x, c.y + 6, c.w, c.h, 20); ctx.fill();
    // 选中金边
    if (selected) {
      rr(ctx, c.x - 4, c.y - 4, c.w + 8, c.h + 8, 23);
      paint(ctx, C.yellow, C.outline, 5.5);
    }
    rr(ctx, c.x, c.y, c.w, c.h, 19);
    paint(ctx, theme.tile, C.outline, selected ? 4.5 : 5);
    // 微缩场景（内缩 8px，不越界）
    const x = c.x, y = c.y, w = c.w, h = c.h;
    ctx.fillStyle = theme.tileAlt;
    rr(ctx, x + 8, y + 8, w * 0.48, 34, 10); ctx.fill();
    ctx.fillStyle = theme.floorAlt;
    rr(ctx, x + w * 0.55, y + 14, w * 0.37, 26, 10); ctx.fill();
    ctx.fillStyle = theme.sun2;
    circlePath(ctx, x + w - 24, y + 22, 10); ctx.fill();
    // 迷你奶蛙（只占很小一块）
    ellipsePath(ctx, x + w * 0.5, y + 30, 12, 15);
    paint(ctx, '#FFD43B', C.outline, 3.2);
    circlePath(ctx, x + w * 0.5 - 4.5, y + 25, 3.6); paint(ctx, '#77C26A', C.outline, 1.8);
    circlePath(ctx, x + w * 0.5 + 4.5, y + 25, 3.6); paint(ctx, '#77C26A', C.outline, 1.8);
    circlePath(ctx, x + w * 0.5, y + 27, 1.8); ctx.fillStyle = '#17141D'; ctx.fill();
    // 底部名牌
    rr(ctx, x + 8, y + h - 30, w - 16, 24, 9);
    paint(ctx, theme.outside, C.outline, 3.5);
    ctx.fillStyle = theme.dark ? '#FFE9A8' : C.cream;
    app.drawFittedText(ctx, theme.name, x + w / 2, y + h - 17, w - 30, 22, {
      fontSize: 18, minFontSize: 13, fontFamily: app.font, maxLines: 1,
    });
    if (selected) {
      starPath(ctx, x + w - 15, y + 15, 13, 6, 5, -Math.PI / 2 + Math.sin(t * 3) * 0.15);
      paint(ctx, C.yellow, C.outline, 3.6);
    }
    ctx.restore();
  }

  function drawMenu(ctx) {
    const m = menuLayout();
    const store = app.store;
    const t = clock;
    const theme = ARENA_THEMES[clamp(detail.selectedMap || 0, 0, ARENA_THEMES.length - 1)];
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
    pill(ctx, titleCx, m.tagY, Math.min(320, m.bandW), 40, C.cream, C.outline, 5);
    drawText(ctx, '捧腹大笑 · 笑翻肌肉大哥', titleCx, m.tagY + 1, 23, app.font, C.outline, null, 0);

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

    // 两侧的小怪
    const fakeSour = { type: 'sour', x: m.cx - 170 * m.k, y: m.heroY + 92 * m.k, r: 31 * m.k, anim: t * 1.4, phase: 1.2, faceX: 0.6, faceY: 0.2, hitFlash: 0, spawnPop: 0, action: null, enraged: false, elite: false, boss: false, dead: false };
    const fakeShroom = { type: 'shroom', x: m.cx + 170 * m.k, y: m.heroY + 96 * m.k, r: 27 * m.k, anim: t * 1.5, phase: 0.4, faceX: -0.6, faceY: 0.2, hitFlash: 0, spawnPop: 0, action: null, enraged: false, elite: false, boss: false, dead: false };
    const fakeBee = { type: 'bee', x: m.cx + 148 * m.k, y: m.heroY - 74 * m.k, r: 27 * m.k, anim: t * 1.2, phase: 2.1, faceX: -0.5, faceY: 0.5, hitFlash: 0, spawnPop: 0, action: null, enraged: false, elite: false, boss: false, dead: false, castT: 0 };
    drawEnemy(ctx, fakeSour, t);
    drawEnemy(ctx, fakeShroom, t);
    drawEnemy(ctx, fakeBee, t);

    // 奶蛙大立绘（捧腹大笑）
    drawNaiwa(ctx, m.cx, m.heroY, m.hs, t, {
      mood: 'joy', laugh: 0.88 + Math.sin(t * 3.6) * 0.12, aimX: Math.sin(t * 0.8) * 0.45, aimY: 0.25,
      sparks: true, bob: Math.sin(t * 3) * 3.5,
    });

    // 地图选择（三张主题战场）
    for (let i = 0; i < m.maps.length; i++) {
      const th = ARENA_THEMES[i];
      if (!th) continue;
      drawMapCard(ctx, m.maps[i], i, (detail.selectedMap || 0) === i, t, th);
    }

    // 一行玩法提示
    drawText(ctx, '拖动摇杆 · 按住奶泡连射 · 四大骚技能', m.cx, m.hintY, 21, app.font, theme.footerInk, null, 0);

    // 战绩面板
    const sx = m.cx - m.bandW / 2, sy = m.statsCy - m.statsH / 2, sw = m.bandW, sh = m.statsH;
    panel(ctx, sx, sy, sw, sh, { r: 24, lw: 6 });
    const cols = [
      { label: '最高分', value: fmtNum(store.best) },
      { label: '通关次数', value: fmtNum(store.wins) + ' 次' },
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

    // 底部小字
    drawText(ctx, '在' + theme.name + '笑翻奶氏大哥，成为最靓的仔！', m.cx, m.footerY, 20, app.font, theme.footerInk, null, 0);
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
    drawText(ctx, '升级啦！', 0, 2, 42, app.font, C.outline, null, 0);
    ctx.restore();
    // 标题旁的小贴纸
    starPath(ctx, L.cx - rw / 2 - 24, L.titleY - 20, 19, 8.5, 5, -Math.PI / 2 + Math.sin(clock * 3) * 0.2); paint(ctx, C.mint, C.outline, 4.5);
    starPath(ctx, L.cx + rw / 2 + 22, L.titleY + 14, 15, 6.5, 4, 0.4 + Math.sin(clock * 3) * 0.2); paint(ctx, C.coral, C.outline, 4.5);
    drawText(ctx, 'Lv.' + run.level + ' 选一张奶蛙贴纸，继续笑翻全场', L.cx, L.subY, 24, app.font, C.cream, C.outline, 5.5);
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
      const chipText = def.repeatable ? '回复' : 'Lv.' + def.level + ' → ' + def.nextLevel;
      const chipCx = x + w - chipW / 2 - 22, chipCy = cy - 27;
      ctx.save();
      ctx.translate(chipCx, chipCy);
      ctx.rotate(0.035 * (i % 2 === 0 ? 1 : -1));
      rr(ctx, -chipW / 2 - 3, -19 - 3, chipW + 6, 38 + 6, 22);
      ctx.fillStyle = '#FFFDF6'; ctx.fill();
      ctx.strokeStyle = C.outline; ctx.lineWidth = 3.5; ctx.stroke();
      pill(ctx, 0, 0, chipW, 36, def.repeatable ? C.mint : C.yellow, C.outline, 4.5);
      drawText(ctx, chipText, 0, 1, 19, app.font, C.outline, null, 0);
      ctx.restore();
      // 描述
      ctx.fillStyle = C.outline;
      app.drawFittedText(ctx, def.desc, x + 142, cy + 28, Math.max(40, w - 142 - 30), 60, {
        fontSize: 24, minFontSize: 17, fontFamily: app.font, lineHeight: 1.15, maxLines: 2, textAlign: 'left',
      });
      // 右下角小贴纸星
      starPath(ctx, x + w - 38, y + h - 30, 12, 5.2, 5, -Math.PI / 2 + 0.3);
      paint(ctx, def.accent, C.outline, 3.2);
      // 小气泡
      circlePath(ctx, x + w - 66, y + 26, 9); ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 3.5; ctx.stroke();
      circlePath(ctx, x + w - 50, y + 44, 5); ctx.stroke();
      ctx.restore();
    }
    drawText(ctx, '每次强化还会回 6 点生命 · 贴纸越贴越强', L.cx, L.noteY, 21, app.font, 'rgba(255,247,227,0.9)', C.outline, 4.5);
  }

  function drawPause(ctx) {
    const m = pauseLayout();
    ctx.fillStyle = C.dim;
    ctx.fillRect(-260, -360, 1240, 2300);
    panel(ctx, m.panelX, m.panelY, m.panelW, m.panelH, { r: 36, lw: 7 });
    drawText(ctx, '暂停中', m.cx, m.titleY, 42, app.font, C.outline, null, 0);
    drawNaiwa(ctx, m.cx, m.heroY, m.heroS, clock, { mood: 'laugh', laugh: 0.65 + Math.sin(clock * 3) * 0.1, aimX: 0, aimY: 0.2, sparks: false, bob: Math.sin(clock * 2.6) * 2 });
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
    const won = d.phase === 'victory';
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
    drawText(ctx, won ? '特攻成功！' : '挑战失败', m.cx, m.ribbonY + 2, 42, app.font, won ? C.outline : C.cream, null, 0);
    if (won) {
      starPath(ctx, m.cx - ribbonW / 2 - 16, m.ribbonY - 20, 17, 7.5, 5, -Math.PI / 2 + Math.sin(t * 3) * 0.2); paint(ctx, C.mint, C.outline, 4.5);
      starPath(ctx, m.cx + ribbonW / 2 + 16, m.ribbonY + 14, 13, 6, 4, 0.3 + Math.sin(t * 3) * 0.2); paint(ctx, C.coral, C.outline, 4.5);
    }

    // 奶蛙结算立绘
    const hs = (m.panelW < 380 ? 0.82 : 1.0) * 0.96;
    if (won) {
      drawNaiwa(ctx, m.cx, m.heroY, hs, t, {
        mood: 'joy', laugh: 0.95 + Math.sin(t * 4) * 0.05,
        aimX: 0, aimY: 0.15, sparks: true, bob: Math.sin(t * 3.4) * 3.5,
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
        squashX: 1.04, squashY: 0.92, bob: Math.sin(t * 1.8) * 1.2,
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
    drawText(ctx, won ? '奶氏大哥被笑翻啦！' : '被肌肉奶王拍扁了…再来一次！', m.cx, m.titleY, 27, app.font, C.outline, null, 0);

    // 得分
    drawText(ctx, '本局得分', m.cx, m.scoreLabelY, 23, app.font, C.outlineSoft, null, 0);
    drawText(ctx, fmtNum(run.score), m.cx, m.scoreY, 58, app.font, C.yellow, C.outline, 10);
    ctx.save(); ctx.globalAlpha = 0.45;
    drawText(ctx, fmtNum(run.score), m.cx, m.scoreY - 2, 54, app.font, C.yellowHi, null, 0);
    ctx.restore();
    const newBest = !!(d.recordInfo && d.recordInfo.newBest);
    if (newBest) {
      const pulse = 1 + Math.sin(t * 5) * 0.05;
      ctx.save();
      ctx.translate(m.cx, m.recordY);
      ctx.scale(pulse, pulse);
      pill(ctx, 0, 0, 160, 40, C.coral, C.outline, 5);
      drawText(ctx, '新纪录！', 0, 2, 25, app.font, C.cream, null, 0);
      ctx.restore();
    } else {
      drawText(ctx, '历史最高 ' + fmtNum(app.store.best), m.cx, m.recordY, 23, app.font, C.outlineSoft, null, 0);
    }

    // 三项数据
    const cols = [
      { label: '击败怪物', value: fmtNum(run.kills) },
      { label: '坚持时间', value: formatTime(run.time) },
      { label: '奶娃等级', value: 'Lv.' + run.level },
    ];
    const colW = (m.panelW - 60) / 3;
    for (let i = 0; i < 3; i++) {
      const ccx = m.panelX + 30 + colW * (i + 0.5);
      if (i > 0) {
        ctx.strokeStyle = 'rgba(43,33,64,0.16)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(m.panelX + 30 + colW * i, m.statsY - 16); ctx.lineTo(m.panelX + 30 + colW * i, m.statsY + 40); ctx.stroke();
      }
      drawText(ctx, cols[i].value, ccx, m.statsY, 33, app.font, C.outline, null, 0);
      drawText(ctx, cols[i].label, ccx, m.statsY + 30, 19, app.font, C.outlineSoft, null, 0);
    }
    drawText(ctx, '累计通关 ' + app.store.wins + ' 次 · 最高击败 ' + fmtNum(app.store.bestKills), m.cx, m.infoY, 21, app.font, C.outlineSoft, null, 0);

    button(ctx, app, m.primary, '再战一局', { color: 'coral', icon: 'play', fontSize: 44 });
    button(ctx, app, m.secondary, '回到营地', { color: 'cream', fontSize: 32 });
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

  // ---------------- 场景生命周期 ----------------

  return {
    mount(hostApp) {
      app = hostApp;
      detail = ensureDetail();
      joy = null;
      fireHeld = false;
      fireId = null;
      wasMoving = false;
      cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null };
      fx = makeFx();
      clock = 0;
      audio.setVolume(app.store && app.store.volume !== undefined ? app.store.volume : 70);
      if (detail.run) {
        const p = detail.run.player;
        camX = clamp(p.x, CAM_X_MIN, CAM_X_MAX);
        camY = clamp(p.y, CAM_Y_MIN, CAM_Y_MAX);
      }
      if (detail.phase === 'menu') audio.bgm('feed');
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
      joy = null;
      fireHeld = false;
      fireId = null;
      app = null;
    },

    onHide() {
      if (detail && detail.phase === 'playing') detail.phase = 'paused';
      joy = null;
      fireHeld = false;
      fireId = null;
    },

    onShow() {
      // 音频模块在 visibilitychange 中恢复；此处仅清空触点，避免旧触点锁死摇杆
      joy = null;
      fireHeld = false;
      fireId = null;
      cache.pause = null;
      cache.result = null;
      cache.ctrl = null;
    },

    onLayout() {
      joy = null;
      fireHeld = false;
      fireId = null;
      cache = { key: '', menu: null, pause: null, result: null, level: null, ctrl: null };
    },

    cancelPress() {
      joy = null;
      fireHeld = false;
      fireId = null;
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
      if (phase === 'playing') {
        const run = detail.run;
        if (!run) { detail.phase = 'menu'; return true; }
        // 命中顿帧：短暂停住世界，只让特效慢速流动
        if (fx.hitStop > 0) {
          fx.hitStop = Math.max(0, fx.hitStop - dt);
          updateFx(dt * 0.3);
          if (fx.pendingLevelT > 0) {
            fx.pendingLevelT -= dt;
            if (fx.pendingLevelT <= 0 && run.phase === 'running' && run.pendingLevelUps > 0) openLevelUp();
          }
          return true;
        }
        fx.tutT += dt;
        stepGame(run, dt, { mx: joy ? joy.dx : 0, my: joy ? joy.dy : 0, fire: fireHeld });
        const p2 = run.player;
        if (p2.moving && !wasMoving) fx.stopBounce = 0;
        if (!p2.moving && wasMoving) fx.stopBounce = 0.36;
        wasMoving = p2.moving;
        // 冲刺 / 暴走残影
        if (p2.dashT > 0 || p2.rageT > 0) {
          fx.ghostT -= dt;
          if (fx.ghostT <= 0) {
            fx.ghostT = p2.dashT > 0 ? 0.035 : 0.085;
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
        const k = 1 - Math.exp(-7.5 * dt);
        camX += (clamp(p2.x, CAM_X_MIN, CAM_X_MAX) - camX) * k;
        camY += (clamp(p2.y, CAM_Y_MIN, CAM_Y_MAX) - camY) * k;
        processEvents();
        updateFx(dt);
        if (detail.phase === 'playing') {
          audio.bgm(run.boss ? 'boss' : 'battle');
          if (fx.pendingLevelT > 0) {
            fx.pendingLevelT -= dt;
            if (fx.pendingLevelT <= 0 && run.phase === 'running' && run.pendingLevelUps > 0) openLevelUp();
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
      if (type === 'pointerdown') {
        if (detail.phase === 'menu') onMenuDown(p);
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
      }
    },

    render(ctx) {
      if (!app) return;
      if (!detail) detail = ensureDetail();
      const themeIdx = clamp(detail.phase === 'menu' || !detail.run ? (detail.selectedMap || 0) : (detail.run.mapIndex || 0), 0, ARENA_THEMES.length - 1);
      const theme = ARENA_THEMES[themeIdx];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = theme.outside;
      ctx.fillRect(0, 0, app.canvas.width, app.canvas.height);
      app.applyDesignTransform(ctx);
      const phase = detail.phase;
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
