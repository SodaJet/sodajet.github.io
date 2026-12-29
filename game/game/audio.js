// 音频控制：只播放包内离线烘焙好的 44.1kHz MP3，运行时不做任何合成。
// - BGM 跟随场景切换（feed / battle / boss），切后台自动暂停，回前台恢复
// - 音效按节流间隔轮播；支持总音量调节与静音

const BGM_SRC = {
  feed: 'assets/audio/bgm-feed.mp3',
  battle: 'assets/audio/bgm-battle.mp3',
  boss: 'assets/audio/bgm-boss.mp3',
};

const SFX_DEFS = {
  tap: { src: 'assets/audio/tap.mp3', vol: 0.5, min: 40 },
  laugh: { src: 'assets/audio/laugh.mp3', vol: 0.56, min: 90 },
  blast: { src: 'assets/audio/blast.mp3', vol: 0.55, min: 80 },
  feed_blast: { src: 'assets/audio/feed_blast.mp3', vol: 0.62, min: 60 },
  attack: { src: 'assets/audio/attack.mp3', vol: 0.42, min: 95 },
  shoot: { src: 'assets/audio/shoot.mp3', vol: 0.26, min: 80 },
  hit: { src: 'assets/audio/hit.mp3', vol: 0.36, min: 42 },
  explode: { src: 'assets/audio/explode.mp3', vol: 0.38, min: 80 },
  pickup: { src: 'assets/audio/pickup.mp3', vol: 0.3, min: 55 },
  heal: { src: 'assets/audio/heal.mp3', vol: 0.48, min: 150 },
  levelup: { src: 'assets/audio/levelup.mp3', vol: 0.58, min: 200 },
  choose: { src: 'assets/audio/choose.mp3', vol: 0.52, min: 120 },
  skill: { src: 'assets/audio/skill.mp3', vol: 0.6, min: 250 },
  hurt: { src: 'assets/audio/hurt.mp3', vol: 0.5, min: 180 },
  boss_roar: { src: 'assets/audio/boss_roar.mp3', vol: 0.64, min: 400 },
  boss_cast: { src: 'assets/audio/boss_cast.mp3', vol: 0.4, min: 150 },
  enemy_shoot: { src: 'assets/audio/enemy_shoot.mp3', vol: 0.2, min: 110 },
  victory: { src: 'assets/audio/victory.mp3', vol: 0.64, min: 600 },
  defeat: { src: 'assets/audio/defeat.mp3', vol: 0.58, min: 600 },
  // —— 奶蛙新技能音效 ——
  roll_start: { src: 'assets/audio/roll_start.mp3', vol: 0.56, min: 300 },
  roll_wave: { src: 'assets/audio/roll_wave.mp3', vol: 0.52, min: 120 },
  slank_start: { src: 'assets/audio/slank_start.mp3', vol: 0.58, min: 300 },
  slank_end: { src: 'assets/audio/slank_end.mp3', vol: 0.58, min: 200 },
  rage_start: { src: 'assets/audio/rage_start.mp3', vol: 0.58, min: 300 },
  exhaust: { src: 'assets/audio/exhaust.mp3', vol: 0.42, min: 300 },
  dash: { src: 'assets/audio/dash.mp3', vol: 0.46, min: 160 },
  boing: { src: 'assets/audio/boing.mp3', vol: 0.46, min: 160 },
  ult_charge: { src: 'assets/audio/ult_charge.mp3', vol: 0.6, min: 400 },
  ult_blast: { src: 'assets/audio/ult_blast.mp3', vol: 0.68, min: 500 },
  combo_laugh: { src: 'assets/audio/combo_laugh.mp3', vol: 0.46, min: 250 },
  infect: { src: 'assets/audio/infect.mp3', vol: 0.44, min: 140 },
  bubble_block: { src: 'assets/audio/bubble_block.mp3', vol: 0.56, min: 180 },
  bubble_regen: { src: 'assets/audio/bubble_regen.mp3', vol: 0.34, min: 300 },
};

let muted = false;
let master = 0.7;
let hidden = typeof document !== 'undefined' && !!document.hidden;
let currentBgm = null;
let bgmPausedBySystem = false;
const bgmEls = {};
const sfxPools = {};
const lastAt = {};
const BGM_VOLUME = 0.4;

function makeSfxPool(key) {
  const def = SFX_DEFS[key];
  if (!def) return null;
  const pool = [];
  try {
    const a = new Audio(def.src);
    a.volume = clamp01(def.vol * master);
    pool.push(a);
  } catch (err) {
    // 音频不可用时不影响玩法
  }
  sfxPools[key] = { list: pool, idx: 0 };
  return sfxPools[key];
}

function ensureBgm(key) {
  if (!BGM_SRC[key]) return null;
  if (bgmEls[key]) return bgmEls[key];
  try {
    const a = new Audio(BGM_SRC[key]);
    a.loop = true;
    a.volume = clamp01(BGM_VOLUME * master);
    bgmEls[key] = a;
    return a;
  } catch (err) {
    return null;
  }
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function safePlay(el) {
  if (!el) return;
  try {
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  } catch (err) {
    // 忽略自动播放限制，下一次用户点按再重试
  }
}

export function playSfx(key) {
  if (muted || hidden || master <= 0.001) return;
  const def = SFX_DEFS[key];
  if (!def) return;
  const now = Date.now();
  if (lastAt[key] && now - lastAt[key] < def.min) return;
  lastAt[key] = now;
  const pool = sfxPools[key] || makeSfxPool(key);
  if (!pool || pool.list.length === 0) return;
  const item = pool.list[pool.idx % pool.list.length];
  pool.idx = (pool.idx + 1) % pool.list.length;
  try {
    item.volume = clamp01(def.vol * master);
    item.currentTime = 0;
  } catch (err) {
    // 某些播放器不允许在未就绪时设置进度
  }
  safePlay(item);
}

export function bgm(key) {
  if (key === currentBgm) {
    if (!muted && !hidden && bgmPausedBySystem) {
      bgmPausedBySystem = false;
      const el = ensureBgm(key);
      if (el) safePlay(el);
    }
    return;
  }
  if (currentBgm) {
    const old = bgmEls[currentBgm];
    if (old) {
      try { old.pause(); old.currentTime = 0; } catch (err) { /* ignore */ }
    }
  }
  currentBgm = key || null;
  bgmPausedBySystem = false;
  if (!key || muted || hidden) return;
  const el = ensureBgm(key);
  if (!el) return;
  try { el.currentTime = 0; el.volume = clamp01(BGM_VOLUME * master); } catch (err) { /* ignore */ }
  safePlay(el);
}

export function stopBgm() {
  bgm(null);
}

export function isMuted() { return muted; }

export function setMuted(next) {
  muted = !!next;
  if (muted) {
    for (const key in bgmEls) {
      try { bgmEls[key].pause(); } catch (err) { /* ignore */ }
    }
    bgmPausedBySystem = !!currentBgm;
  } else if (currentBgm && !hidden) {
    bgmPausedBySystem = false;
    const el = ensureBgm(currentBgm);
    if (el) {
      try { el.volume = clamp01(BGM_VOLUME * master); } catch (err) { /* ignore */ }
      safePlay(el);
    }
  }
}

export function toggleMuted() {
  setMuted(!muted);
  return muted;
}

// 总音量 0~100（0 时完全静音但不改变静音开关状态）
export function getVolume() {
  return Math.round(master * 100);
}

export function setVolume(percent) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  master = pct / 100;
  for (const key in bgmEls) {
    try { bgmEls[key].volume = clamp01(BGM_VOLUME * master); } catch (err) { /* ignore */ }
  }
  for (const key in sfxPools) {
    const def = SFX_DEFS[key];
    if (!def) continue;
    for (const a of sfxPools[key].list) {
      try { a.volume = clamp01(def.vol * master); } catch (err) { /* ignore */ }
    }
  }
  return pct;
}

export function stepVolume(deltaPct) {
  const cur = getVolume();
  const next = Math.max(0, Math.min(100, Math.round((cur + deltaPct) / 5) * 5));
  return setVolume(next);
}

// 用户首次点按后，补一次 BGM 自动播放（浏览器通常要求用户手势）
let unlocked = false;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  if (!muted && !hidden && currentBgm) {
    const el = ensureBgm(currentBgm);
    if (el && el.paused) { bgmPausedBySystem = false; safePlay(el); }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', function () {
    hidden = !!document.hidden;
    if (hidden) {
      for (const key in bgmEls) {
        try { bgmEls[key].pause(); } catch (err) { /* ignore */ }
      }
      bgmPausedBySystem = !!currentBgm;
    } else if (currentBgm && !muted) {
      bgmPausedBySystem = false;
      const el = ensureBgm(currentBgm);
      if (el) safePlay(el);
    }
  });
}


