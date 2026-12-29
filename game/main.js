/// <reference path="./.dy/dy.d.ts" />
// 奶蛙特攻队：按互动内容容器规范（container.md）做的双场景 Canvas 2D 参考模板：
//   - Feed 页（scenes/feed.js）和详情页（scenes/detail.js）是同一个互动内容实例，共用画布和计分
//   - Feed 首屏上报后预加载详情分包，切到详情才读取关卡并挂载
//   - 生命周期只用 dy.onLifecycleChange：注册时同步拿到当前场景，之后切页、切后台、回前台都走它；还没收到场景（null）时按 Feed 处理
//   - 布局统一走 dy.watchSafeArea()：同步拿到初值并在安全区/避让区变化时重排；没有快照时用对称保守留边
//   - 同步初始化时先拿 dy.deferFeedReady() 的 ready，首个场景画出来、点按接好后调用它，标记 SDK 首屏就绪
//   - Feed 自绘入口由场景负责；此处只向宿主发出进入详情请求。
// 通过全局 dy 使用已接入的能力（接口见 .dy/dy.d.ts）；文字绘制在画布上，中文字体随包提供（fonts/）。

import { createCloudProgress } from './cloud-progress.js';
import { createLayerCache } from './layer-cache.js';
import { pointerToCanvasUV } from './pointer-coordinates.js';
import { centeredBand, drawFittedText, isPointInteractive, placeCenteredHitbox, resolveSafeRegions, safeBox } from './safe-layout.js';
import { createScene as createFeedScene } from './scenes/feed.js';
import * as audio from './game/audio.js';
import { SKIN_IDS, defaultMeta, evaluateUnlocks } from './game/meta.js';

window.__bootLoaded = true;

const ready = dy.deferFeedReady();
// 独立网页 / 静态部署时没有宿主容器，进入详情由本地切换场景兜底；在抖音小站宿主内仍走 dy.enterDetail。
let localScene = null;
function openLocalDetail() {
  localScene = 'detail';
  switchScene('detail');
  invalidate();
}
const requestDetail = () => {
  try {
    const result = dy.enterDetail();
    if (result && typeof result.catch === 'function') return result.catch(function () { openLocalDetail(); });
    return Promise.resolve(result);
  } catch (err) {
    openLocalDetail();
    return Promise.resolve();
  }
};

const TITLE = '奶蛙特攻队';
const W = 720;
const H = 1560;
const MIN_HIT = 88;
const DESIGN_BOUNDS = { left: 0, top: 0, right: W, bottom: H };

// ---------------- 画布和坐标 ----------------
const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const view = { dpr: 0, scale: 1, ox: 0, oy: 0 };

// 手机浏览器地址栏伸缩会改变可视高度，优先跟随 visualViewport，其次用窗口尺寸。
// 不用页面元素尺寸：互动内容容器里页面元素没有布局，尺寸恒为 0。
function viewportCssSize() {
  const vv = window.visualViewport;
  const w = vv && vv.width > 0 ? vv.width : window.innerWidth;
  const h = vv && vv.height > 0 ? vv.height : window.innerHeight;
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) };
}

function applyCanvasSize() {
  const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = viewportCssSize();
  const nextW = Math.max(1, Math.round(vp.w * nextDpr));
  const nextH = Math.max(1, Math.round(vp.h * nextDpr));
  if (view.dpr === nextDpr && canvas.width === nextW && canvas.height === nextH) return false;
  view.dpr = nextDpr;
  if (canvas.width !== nextW) canvas.width = nextW;
  if (canvas.height !== nextH) canvas.height = nextH;
  // 显式写回 CSS 尺寸，避免 backing store 与显示框不一致导致的拉伸或裁切
  canvas.style.width = vp.w + 'px';
  canvas.style.height = vp.h + 'px';
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
  return true;
}

// 先确定主画布尺寸再取 2D 上下文，避免首屏重复重建底层 RenderBuffer。
applyCanvasSize();
const ctx = canvas.getContext('2d');
let snapshot = null;
let lastSnapshot = undefined;
let wanted = 'feed';
let regions = null;
let box = null;
let font = 'sans-serif';

// 逻辑像素（安全区快照）换成设计坐标 720×1560
function toDesign(x, y) {
  return { x: (x * view.dpr - view.ox) / view.scale, y: (y * view.dpr - view.oy) / view.scale };
}

function pointerToDesign(e) {
  const point = pointerToCanvasUV(e, canvas);
  if (!point) return null;
  return { x: (point.x * canvas.width - view.ox) / view.scale, y: (point.y * canvas.height - view.oy) / view.scale };
}

function designRect(rect) {
  const a = toDesign(rect.left, rect.top);
  const b = toDesign(rect.right, rect.bottom);
  return { left: a.x, top: a.y, right: b.x, bottom: b.y };
}

function viewportDesignRect() {
  return {
    left: -view.ox / view.scale,
    top: -view.oy / view.scale,
    right: (canvas.width - view.ox) / view.scale,
    bottom: (canvas.height - view.oy) / view.scale,
  };
}

function safeLayoutOptions() {
  return { transformRect: designRect, fallbackBounds: DESIGN_BOUNDS };
}

function computeRegions(scene = wanted) {
  return resolveSafeRegions(viewportDesignRect(), snapshot, scene, safeLayoutOptions());
}

// layoutBox 优先在 safeArea 避开 avoidAreas 后的区域里取以屏幕水平中轴对称的最大矩形，
// 既确保交互按钮避开宿主控件，又高优先级保持居中；对称区域放不下时按距中轴最近回退，完全放不下时为 null
function layoutBox(resolved = regions, scene = wanted) {
  return safeBox(resolved || computeRegions(scene), snapshot, scene, {
    ...safeLayoutOptions(),
    minWidth: MIN_HIT * 2,
    minHeight: MIN_HIT * 3,
  });
}

// ---------------- 共享状态（Feed 和详情页共用） ----------------
// 云档：最高分、通关次数、最高击败数、出战笑气（0~3）、音量（0~100）
// 以及图鉴/皮肤/成就（skin、unlockedSkins、achievements、winsByMap）。先成功读档，再写入。
const LOCAL_RECORDS_KEY = 'naiwa_frog_v22_records';
function loadLocalRecords() {
  try {
    const raw = window.localStorage.getItem(LOCAL_RECORDS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(function (r) { return r && typeof r === 'object' && Number.isFinite(r.score) && Number.isFinite(r.time); }).slice(0, 100);
  } catch (err) { return []; }
}
function saveLocalRecords(records) {
  try { window.localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(records.slice(0, 100))); } catch (err) { /* 容器不支持 localStorage 时仅保留内存记录 */ }
}
const progress = createCloudProgress(
  () => ({
    v: 1, best: store.best, wins: store.wins, bestKills: store.bestKills, bestTime: store.bestTime,
    energy: store.energy, volume: store.volume,
    skin: store.skin, unlockedSkins: store.unlockedSkins,
    achievements: store.achievements, winsByMap: store.winsByMap,
    autoFire: store.autoFire, killStats: store.killStats,
  }),
  function (record) {
    const clean = function (v) { return Number.isSafeInteger(v) && v >= 0; };
    if (!record || record.v !== 1 || !clean(record.best) || !clean(record.wins) || !clean(record.bestKills) || !clean(record.energy)) {
      throw new Error('无效的存档');
    }
    const validVol = Number.isSafeInteger(record.volume) && record.volume >= 0 && record.volume <= 100;
    if (record.volume !== undefined && !validVol) throw new Error('无效的存档');
    const validTime = Number.isFinite(record.bestTime) && record.bestTime >= 0 && record.bestTime < 86400;
    if (record.bestTime !== undefined && !validTime) throw new Error('无效的存档');
    let changed = false;
    if (record.best > store.best) { store.best = record.best; changed = true; }
    if (record.wins > store.wins) { store.wins = record.wins; changed = true; }
    if (record.bestKills > store.bestKills) { store.bestKills = record.bestKills; changed = true; }
    if (validTime && record.bestTime > store.bestTime) { store.bestTime = record.bestTime; changed = true; }
    const energy = Math.min(3, record.energy);
    if (energy > store.energy) { store.energy = energy; changed = true; }
    if (validVol && record.volume !== store.volume) {
      store.volume = record.volume;
      audio.setVolume(store.volume);
      changed = true;
    }
    // 兼容旧档：新字段缺失时使用默认值；存在时校验后按“只增不减”合并
    // 旧档 winsByMap 长度为 3，新版本扩展到 6 张地图，读取时自动补齐
    if (record.winsByMap !== undefined) {
      if (!Array.isArray(record.winsByMap) || (record.winsByMap.length !== 3 && record.winsByMap.length !== 6) || !record.winsByMap.every(clean)) {
        throw new Error('无效的存档');
      }
      if (!Array.isArray(store.winsByMap)) store.winsByMap = [0, 0, 0, 0, 0, 0];
      while (store.winsByMap.length < 6) store.winsByMap.push(0);
      for (let i = 0; i < record.winsByMap.length; i++) {
        if (record.winsByMap[i] > store.winsByMap[i]) {
          store.winsByMap[i] = record.winsByMap[i];
          changed = true;
        }
      }
    }
    if (record.unlockedSkins !== undefined) {
      if (!Array.isArray(record.unlockedSkins)) throw new Error('无效的存档');
      for (const id of record.unlockedSkins) {
        if (typeof id !== 'string' || SKIN_IDS.indexOf(id) === -1) throw new Error('无效的存档');
        if (store.unlockedSkins.indexOf(id) === -1) {
          store.unlockedSkins.push(id);
          changed = true;
        }
      }
    }
    if (record.skin !== undefined) {
      if (typeof record.skin !== 'string' || SKIN_IDS.indexOf(record.skin) === -1) throw new Error('无效的存档');
      if (store.unlockedSkins.indexOf(record.skin) !== -1 && store.skin !== record.skin) {
        store.skin = record.skin;
        changed = true;
      }
    }
    if (record.achievements !== undefined) {
      if (!record.achievements || typeof record.achievements !== 'object' || Array.isArray(record.achievements)) {
        throw new Error('无效的存档');
      }
      for (const key of Object.keys(record.achievements)) {
        const val = record.achievements[key];
        if (val !== true && val !== false) throw new Error('无效的存档');
        if (val === true && store.achievements[key] !== true) {
          store.achievements[key] = true;
          changed = true;
        }
      }
    }
    if (record.autoFire !== undefined) {
      if (typeof record.autoFire !== 'boolean') throw new Error('无效的存档');
      if (record.autoFire !== store.autoFire) { store.autoFire = record.autoFire; changed = true; }
    }
    if (record.killStats !== undefined) {
      if (!record.killStats || typeof record.killStats !== 'object' || Array.isArray(record.killStats)) throw new Error('无效的存档');
      if (!store.killStats || typeof store.killStats !== 'object') store.killStats = {};
      for (const key of Object.keys(record.killStats)) {
        if (!clean(record.killStats[key])) throw new Error('无效的存档');
        if (record.killStats[key] > (store.killStats[key] || 0)) { store.killStats[key] = record.killStats[key]; changed = true; }
      }
    }
    if (changed) invalidate();
  }
);
const store = {
  score: 0,
  best: 0,
  wins: 0,
  bestKills: 0,
  bestTime: 0,
  energy: 0,
  volume: 70,
  autoFire: true,
  nickname: '奶蛙特工',
  ...defaultMeta(),
  records: loadLocalRecords(),
  // 云端目前只有“玩家自己的存档”，没有公共全服榜能力；这里明确标记，界面不会伪装成全服排名。
  cloudLeaderboard: { available: false, note: '当前仅支持本机存档，未接入公共全服榜' },
  setAutoFire(v) {
    this.autoFire = !!v;
    progress.changed();
    return this.autoFire;
  },
  getLeaderboard() {
    if (!Array.isArray(this.records)) this.records = [];
    return this.records.slice().sort(function (a, b) {
      return (b.score || 0) - (a.score || 0) || (b.time || 0) - (a.time || 0) || (b.timestamp || 0) - (a.timestamp || 0);
    });
  },
  getRecentRecords(limit) {
    if (!Array.isArray(this.records)) this.records = [];
    return this.records.slice().sort(function (a, b) { return (b.timestamp || 0) - (a.timestamp || 0); }).slice(0, limit || 10);
  },
  setVolume(v) {
    this.volume = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    audio.setVolume(this.volume);
    progress.changed();
    return this.volume;
  },
  setSkin(id) {
    if (this.unlockedSkins.indexOf(id) === -1) return false;
    if (this.skin === id) return false;
    this.skin = id;
    progress.changed();
    return true;
  },
  start() { return progress.start(); },
  addEnergy() {
    if (this.energy >= 3) return false;
    this.energy += 1;
    progress.changed();
    return true;
  },
  consumeEnergy() {
    const spent = this.energy;
    if (spent > 0) {
      this.energy = 0;
      progress.changed();
    }
    return spent;
  },
  // 一局结束时记录：返回最高分、最长生存与新解锁（奶氏家族皮肤 / 成就），供结算页展示。
  recordRun(summary) {
    const score = Math.max(0, Math.round(Number(summary && summary.score) || 0));
    const kills = Math.max(0, Math.round(Number(summary && summary.kills) || 0));
    const time = Math.max(0, Number(summary && summary.time) || 0);
    // 单局坚持 90 秒记作完成一次地图巡演（用于「三图巡演」成就与旧档兼容）
    const cleared = time >= 90 || !!(summary && summary.victory);
    const mapIdx = Math.max(0, Math.min(5, Math.floor(Number(summary && summary.mapIndex) || 0)));
    const prevBest = this.best;
    const prevBestTime = this.bestTime;
    if (score > this.best) this.best = score;
    if (kills > this.bestKills) this.bestKills = kills;
    if (time > this.bestTime) this.bestTime = time;
    if (cleared) {
      this.wins += 1;
      if (!Array.isArray(this.winsByMap)) this.winsByMap = [0, 0, 0, 0, 0, 0];
      while (this.winsByMap.length < 6) this.winsByMap.push(0);
      this.winsByMap[mapIdx] = (this.winsByMap[mapIdx] || 0) + 1;
    }
    // 本地战绩记录（每局单独保存：昵称、分数、时间、击杀、Combo、Heat、Boss、武器、技能、构筑、版本、时间戳）
    if (!Array.isArray(this.records)) this.records = [];
    if (!this.killStats || typeof this.killStats !== 'object') this.killStats = {};
    const ks = summary && summary.killStats && typeof summary.killStats === 'object' ? summary.killStats : {};
    for (const key of Object.keys(ks)) {
      const v = Math.max(0, Math.round(Number(ks[key]) || 0));
      if (v > 0) this.killStats[key] = (this.killStats[key] || 0) + v;
    }
    const rec = {
      id: Date.now() + '-' + Math.floor(Math.random() * 100000),
      nickname: String((summary && summary.nickname) || this.nickname || '奶蛙特工').slice(0, 12),
      score: score, time: Math.round(time * 10) / 10, kills: kills,
      level: Math.max(1, Math.round(Number(summary && summary.level) || 1)),
      maxCombo: Math.max(0, Math.round(Number(summary && summary.maxCombo) || 0)),
      maxHeat: Math.max(0, Math.round(Number(summary && summary.maxHeat) || 0)),
      bossKills: Math.max(0, Math.round(Number(summary && summary.bossKills) || 0)),
      bossTypes: Array.isArray(summary && summary.bossTypes) ? summary.bossTypes.slice(0, 12) : [],
      eliteKills: Math.max(0, Math.round(Number(summary && summary.eliteKills) || 0)),
      storms: Math.max(0, Math.round(Number(summary && summary.storms) || 0)),
      weapons: Array.isArray(summary && summary.weaponNames) ? summary.weaponNames.slice(0, 2) : [],
      skills: Array.isArray(summary && summary.skillNames) ? summary.skillNames.slice(0, 3) : [],
      build: Array.isArray(summary && summary.build) ? summary.build.slice(0, 14) : [],
      rules: Array.isArray(summary && summary.rules) ? summary.rules.slice(0, 2) : [],
      version: String((summary && summary.version) || '2.2'),
      timestamp: Date.now(),
    };
    this.records.unshift(rec);
    if (this.records.length > 100) this.records.length = 100;
    saveLocalRecords(this.records);
    const sorted = this.getLeaderboard();
    const localRank = sorted.findIndex(function (r) { return r.id === rec.id; }) + 1;
    const prevBestScore = prevBest;
    const unlock = evaluateUnlocks(this, summary || {});
    progress.changed();
    return {
      newBest: score > prevBest,
      best: this.best,
      prevBest: prevBestScore,
      newBestTime: time > prevBestTime && time >= 1,
      bestTime: this.bestTime,
      newSkins: unlock.newSkins,
      newAchievements: unlock.newAchievements,
      localRank: localRank > 0 ? localRank : null,
      recordsCount: sorted.length,
      record: rec,
    };
  },
};

let lastVibrateAt = 0;

const app = {
  title: TITLE,
  W: W,
  H: H,
  canvas: canvas,
  store: store,
  selfDrawnDetail: requestDetail !== null,
  createLayerCache,
  get dpr() {
    return view.dpr || 1;
  },
  get font() {
    return font;
  },
  // box 是当前整体居中安全区矩形（设计坐标），放不下时为 null；safe 为外层安全区
  get box() {
    return box;
  },
  get safe() {
    return (regions || computeRegions(wanted)).safe;
  },
  // 当前画布完整可视区域（设计坐标），宽屏/横屏时比 720 设计带更宽，用于把操控贴合屏幕边缘
  get viewport() {
    return viewportDesignRect();
  },
  // 非交互 UI（标题/气泡/提示条）按自身 Y 区间取最宽水平居中带，复用已解析的 regions
  centeredBand(yTop, yBottom) {
    return centeredBand(yTop, yBottom, regions || computeRegions(wanted));
  },
  // 可点击/滑动按钮按 Y 区间独立避让 safeArea 与 avoidAreas，复用已解析的 regions；
  // 收窄下限默认取 88 触控下限（兼容旧参数 minWidth），窄屏优先原位收窄而非跳位；用户明确指定尺寸时传 lockSize: true
  placeCenteredHitbox(spec) {
    return placeCenteredHitbox({ minHeight: MIN_HIT, ...spec, hardMinWidth: spec.hardMinWidth ?? spec.minWidth ?? MIN_HIT }, regions || computeRegions(wanted));
  },
  // 无变形文字绘制（支持折行与等比缩字，避免 fillText maxWidth 压扁字形）
  drawFittedText,
  // 全屏/自由点击与拖动判定：按原始 safeArea 排除 avoidAreas，不做左右对称裁剪（按钮自身命中仍用 placeCenteredHitbox 返回矩形）
  isPointInteractive(point, options) {
    return isPointInteractive(point, regions || computeRegions(wanted), snapshot, wanted, options);
  },
  invalidate,
  applyDesignTransform(target) {
    target.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  },
  vibrate() {
    if (typeof dy.vibrateShort !== 'function') return;
    const now = performance.now();
    // 节流震动 IPC，避免高频连点/拖动塞满宿主 Binder 队列。
    if (now - lastVibrateAt < 70) return;
    lastVibrateAt = now;
    dy.vibrateShort({});
  },
};

// ---------------- 场景按需加载和切换 ----------------
function loadDetailModule() {
  return import('./scenes/detail.js');
}

const loaded = { feed: createFeedScene };
let active = null;
let activeName = '';
let switching = null;
let loadFailed = false;
let readyCalled = false;
let detailPreloaded = false;
let paused = true;
let last = 0;
let frameId = null;

function prefetchDetailIfFeed() {
  if (detailPreloaded || paused || activeName !== 'feed' || wanted !== 'feed') return;
  detailPreloaded = true;
  loadDetailModule().catch(function (err) {
    detailPreloaded = false;
    console.warn('[scene] 详情分包预加载失败', err);
  });
}

function render() {
  if (paused) return;
  if (active) {
    active.render(ctx);
  } else {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#101218';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (wanted !== 'detail' || activeName === wanted || !box) return;
  app.applyDesignTransform(ctx);
  ctx.fillStyle = '#101218';
  ctx.fillRect(box.left, box.bottom - MIN_HIT, box.right - box.left, MIN_HIT);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '28px ' + font;
  ctx.fillText(loadFailed ? '详情加载失败，点此重试' : '正在加载详情…', (box.left + box.right) / 2, box.bottom - MIN_HIT / 2);
}

// 首个场景画出来、点按接好、有地方放按钮时调用 ready，只调一次
function markReady() {
  if (readyCalled || paused || !active || activeName !== wanted || !box) return;
  readyCalled = true;
  window.__bootDone = true;
  ready();
  setTimeout(function () {
    audio.setVolume(store.volume);
    void store.start();
    prefetchDetailIfFeed();
    loadFont().catch(function (err) { console.warn('[font] 中文字体加载失败', err); });
  }, 0);
}

// switchScene 切到 name：加载中又来了切换时，加载完再切到最后要的那个
function switchScene(name) {
  const sceneChanged = name !== wanted;
  if (sceneChanged) {
    active?.cancelPress?.();
    loadFailed = false;
    invalidate();
  }
  wanted = name;
  if (sceneChanged || !regions) {
    regions = computeRegions(wanted);
    box = layoutBox(regions, wanted);
  }
  if (switching || name === activeName || loadFailed) return;
  if (loaded[name]) {
    if (active) active.unmount();
    active = loaded[name]();
    activeName = name;
    active.mount(app);
    render();
    markReady();
    invalidate();
    return;
  }
  // 详情分包尚未加载完时先卸载旧场景，避免切页过渡期间把旧 Feed 画面按新视口拉伸绘制。
  if (active && activeName !== name) {
    active.unmount();
    active = null;
    activeName = '';
    render();
  }
  switching = loadDetailModule()
    .then(async function (mod) {
      if (mod.prepareScene) await mod.prepareScene();
      return mod.createScene;
    })
    .then(function (createScene) {
      loaded[name] = createScene;
    })
    .catch(function (err) {
      console.warn('[scene] 加载失败', name, err);
      if (wanted === name) {
        loadFailed = true;
        invalidate();
      }
    })
    .then(function () {
      switching = null;
      switchScene(wanted);
    });
}

function relayout(sizeChanged) {
  const snapshotChanged = snapshot !== lastSnapshot;
  const nextRegions = computeRegions(wanted);
  const nextBox = layoutBox(nextRegions, wanted);
  const sameBox = nextBox === box || (nextBox && box &&
    nextBox.left === box.left && nextBox.top === box.top &&
    nextBox.right === box.right && nextBox.bottom === box.bottom);
  regions = nextRegions;
  lastSnapshot = snapshot;
  if (!sizeChanged && !snapshotChanged && sameBox) return;
  box = nextBox;
  if (active && typeof active.onLayout === 'function') active.onLayout(sizeChanged);
  if (active) {
    render();
    markReady();
  }
}

function resize() {
  const sizeChanged = applyCanvasSize();
  if (!safeAreaSub?.supportsChanges) snapshot = dy.refreshSafeArea();
  relayout(sizeChanged);
}

// ---------------- 输入：只交给当前场景 ----------------
let enteringDetail = false;
['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(function (type) {
  canvas.addEventListener(type, function (e) {
    const point = pointerToDesign(e);
    if (paused || !point) return;
    if (loadFailed && wanted === 'detail' && box && type === 'pointerup' &&
        point.x >= box.left && point.x <= box.right && point.y >= box.bottom - MIN_HIT && point.y <= box.bottom) {
      loadFailed = false;
      switchScene(wanted);
      invalidate();
    } else if (active && activeName === wanted) {
      const action = active.onPointer(type, point, e);
      if (activeName === 'feed' && action === 'enter-detail' && requestDetail && !enteringDetail) {
        enteringDetail = true;
        requestDetail().catch(function (err) {
          console.warn('[scene] 进入详情失败', err);
        }).finally(function () {
          enteringDetail = false;
        });
      }
      // 场景在静止态（update 返回 false）停掉 RAF 后，非 move 输入保底唤醒一次重绘，避免结算/重开按钮点击后画面定格。
      if (type !== 'pointermove') invalidate();
    }
  });
});
// 鼠标拖出画布后的抬起 / 取消仍交给当前场景，避免摇杆或连射卡住；同时屏蔽长按右键菜单
['pointerup', 'pointercancel'].forEach(function (type) {
  window.addEventListener(type, function (e) {
    if (e.target === canvas) return;
    if (paused || loadFailed) return;
    const point = pointerToDesign(e);
    if (point && active && activeName === wanted) {
      active.onPointer(type, point, e);
      invalidate();
    }
  });
});
canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
window.addEventListener('resize', resize);
// 手机浏览器地址栏收起/展开只会触发 visualViewport 的 resize，需要单独跟随
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
window.addEventListener('orientationchange', function () { setTimeout(resize, 220); });
let safeAreaSub = null;

function invalidate() {
  if (paused || frameId !== null) return;
  last = performance.now();
  frameId = requestAnimationFrame(frame);
}

function frame(now) {
  frameId = null;
  if (paused) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  // update 返回 false 时场景已静止，等下一次输入或状态变化再画。
  const animating = active?.update && active.update(dt) !== false;
  render();
  markReady();
  if (animating && frameId === null) frameId = requestAnimationFrame(frame);
}

async function loadFont() {
  const path = 'fonts/NotoSansSC-Bold-Subset.otf';
  let family = dy.loadFont?.(path);
  if (!family && typeof FontFace === 'function' && document.fonts) {
    const face = await new FontFace('GameFont', 'url(' + path + ')').load();
    document.fonts.add(face);
    family = face.family;
  }
  if (family) {
    font = JSON.stringify(family) + ', sans-serif';
    invalidate();
  }
}

// ---------------- 启动 ----------------
if (typeof dy.setPreferredFramesPerSecond === 'function') dy.setPreferredFramesPerSecond(60);
// 移动端首帧时地址栏可能仍处于展开状态，稍后再校一次尺寸
setTimeout(resize, 320);
safeAreaSub = dy.watchSafeArea(function (next) {
  snapshot = next;
  relayout(applyCanvasSize());
});
window.addEventListener('pagehide', function (event) {
  if (event && event.persisted) return;
  safeAreaSub?.unsubscribe();
});
dy.onLifecycleChange(function (state) {
  paused = !state.visible;
  if (paused) {
    active?.onHide?.();
    active?.cancelPress?.();
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    return;
  }
  if (state.type === 'show') void store.start();
  let targetScene = state.scene;
  if (targetScene !== 'feed' && targetScene !== 'detail') targetScene = localScene || 'feed';
  switchScene(targetScene);
  if (state.type === 'show') {
    active?.onShow?.();
    setTimeout(prefetchDetailIfFeed, 0);
  }
  // 直接重新排帧，切页 / 回前台后即使此前 update 返回 false 也能恢复渲染循环
  if (frameId === null) {
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  }
});
