// Feed 沉浸流场景：只认独立单击（按下 + 抬起、无滑动、不超时）。
// 刷到时先看到奶娃在泡泡沼泽里捧腹大笑；点一下奶娃就震飞周围捣蛋怪并蓄 1 格「笑气」。
// 蓄满 3 格后点「集结特攻队」进入详情页，开局直接送 1 次强化选择。

import {
  C, clamp, drawNaiwa, drawEnemy, drawParticle, drawText, rr, paint, circlePath, ellipsePath,
  starPath, heartPath, dropletPath,
} from '../game/art.js';
import { button, panel, pill, drawIcon } from '../game/ui.js';
import { FEED_MAX_ENERGY, feedEnergy, hasFullEnergy, session } from '../game/shared.js';
import * as audio from '../game/audio.js';

const TAP_SLOP = 22;
const TAP_TIME = 750;
const MAX_PARTICLES = 90;

export function createScene() {
  let app = null;
  let press = null;
  let pressTarget = null;
  let cachedKey = '';
  let cachedMetrics = null;
  let time = 0;
  let energyPulse = 0;
  let lastEnergy = -1;
  let bubbleText = '';
  let bubbleT = 0;
  let blastIndex = 0;
  const particles = [];
  let bubbles = null;
  let lastTapAt = 0;
  const mascots = [
    { type: 'sour', ox: -148, oy: -4, r: 29, delay: 0.0, hitT: 0, dir: -1 },
    { type: 'shroom', ox: 146, oy: -12, r: 24, delay: 0.15, hitT: 0, dir: 1 },
    { type: 'pig', ox: -96, oy: 104, r: 35, delay: 0.3, hitT: 0, dir: -1 },
    { type: 'bee', ox: 102, oy: 102, r: 25, delay: 0.45, hitT: 0, dir: 1 },
  ];
  let decor = [
    { x: 36, y: 520, r: 1, kind: 'cloud' },
    { x: 560, y: 600, r: 0.8, kind: 'cloud' },
    { x: 640, y: 470, r: 0.6, kind: 'cloud' },
  ];

  function initAmbient() {
    bubbles = [];
    for (let i = 0; i < 14; i++) {
      bubbles.push({
        x: Math.random() * 720, y: 300 + Math.random() * 1100,
        r: 8 + Math.random() * 18, sp: 12 + Math.random() * 22, ph: Math.random() * 6.28, sway: 14 + Math.random() * 22,
      });
    }
  }

  function metrics() {
    const box = app.box;
    const safe = app.safe || box;
    if (!box || !safe) return null;
    const key = [box.left, box.top, box.right, box.bottom, safe.left, safe.top, safe.right, safe.bottom].join(',');
    if (key === cachedKey && cachedMetrics) return cachedMetrics;
    const bandW = Math.max(200, box.right - box.left);
    const cx = (safe.left + safe.right) / 2;
    const top = safe.top;
    const bottom = safe.bottom;
    const titleBand = app.centeredBand(top, top + 250);
    const k = clamp(Math.min(bandW / 430, (bottom - top) / 800), 0.68, 1.1);

    const entryHit = app.placeCenteredHitbox({
      width: Math.min(440, bandW),
      height: 108,
      preferredY: bottom - 36 - 54,
      hardMinWidth: 190,
      minHeight: 96,
      bottomGap: 36,
      avoidGap: 10,
    });
    const entry = { x: entryHit.x, y: entryHit.y, w: entryHit.width, h: entryHit.height };

    const gaugeW = Math.min(430, bandW);
    const gaugeH = 74;
    const gaugeY = entry.y - gaugeH - 26;
    const captionY = gaugeY - 26;

    const titleY = top + 98;
    const subY = top + 148;
    const tagY = top + 194;
    const heroTop = tagY + 46;
    const heroBottom = gaugeY - 22;
    const heroY = clamp(heroTop + (heroBottom - heroTop) * 0.56, heroTop + 120 * k, heroBottom - 126 * k);
    const hero = { x: cx, y: heroY, s: 1.18 * k, r: 172 * k };
    const stage = { x: cx, y: heroY + 76 * k, rx: 222 * k, ry: 80 * k };
    cachedKey = key;
    cachedMetrics = {
      box, safe, cx, top, bottom, bandW, k, titleBand,
      titleY, subY, tagY, entry, gauge: { x: cx - gaugeW / 2, y: gaugeY, w: gaugeW, h: gaugeH },
      captionY, hero, stage,
    };
    return cachedMetrics;
  }

  function inside(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function inHeroZone(p, m) {
    return Math.hypot(p.x - m.hero.x, p.y - m.hero.y) <= m.hero.r;
  }

  function pushParticle(p) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    particles.push(p);
  }

  function spawnBurst(x, y, n, colors, power) {
    const palette = colors || [C.yellow, C.coral, C.mint, C.sky, '#FF9B4A'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (80 + Math.random() * 190) * (power || 1);
      pushParticle({
        type: Math.random() < 0.45 ? 'star' : Math.random() < 0.75 ? 'confetti' : 'heart',
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
        size: 8 + Math.random() * 8, color: palette[(Math.random() * palette.length) | 0],
        t: 0, life: 0.55 + Math.random() * 0.45, gravity: 360, outline: true, alphaMax: 1,
      });
    }
  }

  function say(text) {
    bubbleText = text;
    bubbleT = 0;
  }

  function addLaughParticles(m, full) {
    pushParticle({ type: 'ring', x: m.hero.x, y: m.hero.y - 40 * m.k, size: 52 * m.k, grow: 250 * m.k, width: 15, color: C.yellow, fill: true, t: 0, life: 0.5 });
    pushParticle({ type: 'ring', x: m.hero.x, y: m.hero.y - 40 * m.k, size: 30 * m.k, grow: 330 * m.k, width: 8, color: C.cream, fill: false, t: 0, life: 0.62 });
    const words = ['哈哈哈', '笑气 +1', '噗哈哈', '嘿嘿嘿'];
    const counts = full ? 1 : 2;
    for (let i = 0; i < counts; i++) {
      pushParticle({
        type: 'laugh', text: full ? '满格啦！' : words[(Math.random() * words.length) | 0],
        x: m.hero.x + (i === 0 ? -1 : 1) * (62 + Math.random() * 34) * m.k,
        y: m.hero.y - (108 + i * 16) * m.k,
        vx: (i === 0 ? -1 : 1) * 26, vy: -70, size: (i === 0 ? 34 : 28) * m.k,
        color: full ? C.cream : C.yellowHi, t: 0, life: 0.85, gravity: -20, alphaMax: 1,
      });
    }
    if (full) {
      pushParticle({ type: 'laugh', text: '笑气 +1', x: m.hero.x, y: m.hero.y - 134 * m.k, vx: 0, vy: -64, size: 30 * m.k, color: C.yellow, t: 0, life: 0.9, gravity: -15, alphaMax: 1 });
    }
    // 从奶娃脚边炸开一圈彩色糖纸
    const n = full ? 20 : 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 130 + Math.random() * 190;
      pushParticle({
        type: Math.random() < 0.5 ? 'confetti' : 'star',
        x: m.hero.x + Math.cos(a) * 40 * m.k, y: m.hero.y + Math.sin(a) * 36 * m.k + 50 * m.k,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
        size: 7 + Math.random() * 7,
        color: [C.yellow, C.coral, C.mint, C.sky, '#FF9B4A', '#FF8FB1'][(Math.random() * 6) | 0],
        t: 0, life: 0.6 + Math.random() * 0.45, gravity: 380, outline: true, alphaMax: 1,
      });
    }
  }

  function doLaugh(p, m) {
    const now = Date.now();
    const store = app.store;
    const full = hasFullEnergy(store);
    let gained = false;
    if (!full) {
      gained = store.addEnergy();
      energyPulse = 1;
      if (laughEnergy(store) >= FEED_MAX_ENERGY) {
        say('笑气满格啦！出发！');
        audio.playSfx('levelup');
      } else {
        say(['点我！笑气 +1', '再来一下，哈哈！', '肚皮鼓鼓，笑气满满'][blastIndex % 3]);
        audio.playSfx('feed_blast');
      }
    } else {
      say(['笑气满格，随时出发！', '哈哈哈！蛙王等着瞧！', '肚皮拍拍，准备出击！'][blastIndex % 3]);
      audio.playSfx('laugh');
    }
    session.lastFeedTapAt = now;

    // 震飞一只（满格时震飞两只）捣蛋怪
    const count = full ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const idx = blastIndex % mascots.length;
      blastIndex += 1;
      const target = mascots[idx];
      target.hitT = 0.56;
      const ex = m.hero.x + target.ox * m.k;
      const ey = m.hero.y + target.oy * m.k;
      pushParticle({ type: 'puff', x: ex, y: ey, vx: 0, vy: -30, size: 24 * m.k, color: C.cream, t: 0, life: 0.36, alphaMax: 0.95 });
      pushParticle({ type: 'star', x: ex, y: ey - 10, vx: 0, vy: -140, size: 18 * m.k, color: C.yellow, rot: 0.3, vr: 6, t: 0, life: 0.42, gravity: 160, alphaMax: 1 });
      spawnBurst(ex, ey - 10, 7, null, 0.8);
    }
    addLaughParticles(m, full);
    if (app.vibrate) app.vibrate();
    void gained;
    app.invalidate();
  }

  function laughEnergy(store) {
    return feedEnergy(store);
  }

  function drawBackdrop(ctx, m, w, h) {
    // 全屏底色（物理像素），保证任何比例都没有黑边
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFEFC5';
    ctx.fillRect(0, 0, w, h);
    app.applyDesignTransform(ctx);

    const horizon = m.hero.y - 50 * m.k;
    // 天空
    ctx.fillStyle = '#FFEFC5';
    ctx.fillRect(-50, -520, 820, horizon + 520 + 90);
    // 太阳光晕（纯色圆，不用渐变）
    ctx.fillStyle = '#FFE6A6';
    circlePath(ctx, 610, m.top - 30, 128); ctx.fill();
    ctx.fillStyle = '#FFDD7A';
    circlePath(ctx, 610, m.top - 30, 86); ctx.fill();
    ctx.fillStyle = '#FFF0BE';
    circlePath(ctx, 594, m.top - 48, 30); ctx.fill();
    // 云朵
    for (let i = 0; i < decor.length; i++) {
      const d = decor[i];
      const cx = ((d.x + time * (5 + i * 2.2)) % 860) - 70;
      const cy = d.kind === 'cloud' ? m.subY - 30 + (i - 1) * 54 : d.y;
      ctx.fillStyle = i === 0 ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.5)';
      const r = 36 * d.r;
      circlePath(ctx, cx - r * 0.8, cy + r * 0.18, r * 0.62); ctx.fill();
      circlePath(ctx, cx, cy - r * 0.12, r * 0.86); ctx.fill();
      circlePath(ctx, cx + r * 0.86, cy + r * 0.16, r * 0.58); ctx.fill();
      rr(ctx, cx - r * 1.35, cy + r * 0.1, r * 2.7, r * 0.62, r * 0.3); ctx.fill();
    }
    // 远景丘陵
    ctx.fillStyle = '#C5EFD9';
    ctx.beginPath();
    ctx.moveTo(-60, horizon + 60);
    ctx.quadraticCurveTo(90, horizon - 90, 250, horizon + 30);
    ctx.quadraticCurveTo(420, horizon - 120, 610, horizon + 20);
    ctx.quadraticCurveTo(700, horizon - 40, 800, horizon + 40);
    ctx.lineTo(800, horizon + 140);
    ctx.lineTo(-60, horizon + 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#B3EBD3';
    ctx.beginPath();
    ctx.moveTo(-60, horizon + 100);
    ctx.quadraticCurveTo(160, horizon + 10, 360, horizon + 90);
    ctx.quadraticCurveTo(560, horizon + 160, 800, horizon + 70);
    ctx.lineTo(800, horizon + 200);
    ctx.lineTo(-60, horizon + 200);
    ctx.closePath();
    ctx.fill();
    // 地面
    ctx.fillStyle = C.floor;
    ctx.fillRect(-50, horizon + 96, 820, 1500);
    // 地面大色块（模拟棋盘，但更柔）
    ctx.fillStyle = C.floorAlt;
    ctx.fillRect(-50, horizon + 96, 400, 150);
    ctx.fillRect(350, horizon + 246, 420, 150);
    ctx.fillRect(-50, horizon + 396, 400, 150);
    ctx.fillRect(350, horizon + 546, 420, 150);
    ctx.fillRect(-50, horizon + 696, 400, 150);
    ctx.fillRect(350, horizon + 846, 420, 150);
    ctx.fillRect(-50, horizon + 996, 400, 200);
    // 地面小纹理
    ctx.fillStyle = 'rgba(142,214,189,0.85)';
    const clovers = [[80, horizon + 190], [640, horizon + 330], [56, horizon + 560], [666, horizon + 700], [96, horizon + 900], [640, horizon + 980]];
    for (const p of clovers) {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        ellipsePath(ctx, p[0] + Math.cos(a) * 10, p[1] + Math.sin(a) * 10, 10, 7, a);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    const dots = [[180, horizon + 270], [560, horizon + 190], [300, horizon + 480], [620, horizon + 560], [130, horizon + 760], [520, horizon + 830]];
    for (const p of dots) {
      circlePath(ctx, p[0], p[1], 5); ctx.fill();
    }
    // 飘动的泡泡
    if (bubbles) {
      for (const b of bubbles) {
        const y = ((b.y - time * b.sp) % 1250 + 1250) % 1250 - 60;
        const x = b.x + Math.sin(time * 0.7 + b.ph) * b.sway;
        circlePath(ctx, x, y, b.r);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.62)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x, y, b.r * 0.62, Math.PI * 1.05, Math.PI * 1.42);
        ctx.stroke();
      }
    }
    // 地面边缘与远景之间的深色过渡线
    ctx.strokeStyle = 'rgba(43,33,64,0.25)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-40, horizon + 96);
    ctx.lineTo(760, horizon + 96);
    ctx.stroke();
  }

  function drawHeroStage(ctx, m) {
    const st = m.stage;
    // 舞台下的阴影
    ctx.fillStyle = 'rgba(43,33,64,0.16)';
    ellipsePath(ctx, st.x, st.y + 18 * m.k, st.rx + 12, st.ry + 4);
    ctx.fill();
    // 大荷叶舞台
    ellipsePath(ctx, st.x, st.y + 8 * m.k, st.rx + 18 * m.k, st.ry + 14 * m.k);
    paint(ctx, '#6DCFAF', C.outline, 7);
    ellipsePath(ctx, st.x, st.y, st.rx, st.ry);
    paint(ctx, '#96E3C9', C.outline, 6);
    ellipsePath(ctx, st.x, st.y - 8 * m.k, st.rx * 0.84, st.ry * 0.72);
    ctx.strokeStyle = 'rgba(255,247,227,0.78)';
    ctx.lineWidth = 5;
    ctx.setLineDash([16, 16]);
    ctx.stroke();
    ctx.setLineDash([]);
    // 舞台边的小花
    const flowers = [[-0.96, 0.22, '#FF9FC4'], [0.97, 0.16, '#FFD43B'], [-0.6, 1.02, '#FFF7E3'], [0.62, 1.04, '#FF9FC4']];
    for (const f of flowers) {
      const fx = st.x + f[0] * st.rx;
      const fy = st.y + f[1] * st.ry + 6;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        circlePath(ctx, fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6.5);
        paint(ctx, f[2], C.outline, 3.6);
      }
      circlePath(ctx, fx, fy, 5);
      paint(ctx, C.orange, C.outline, 3.2);
    }
  }

  function drawMascots(ctx, m) {
    for (let i = 0; i < mascots.length; i++) {
      const e = mascots[i];
      const hit = e.hitT > 0 ? e.hitT / 0.56 : 0;
      const push = e.hitT > 0 ? Math.sin((1 - hit) * Math.PI) * 66 * e.dir : 0;
      const wob = Math.sin(time * 2.2 + i * 1.4) * 3;
      const fake = {
        type: e.type, x: m.hero.x + (e.ox + push * 0.8) * m.k, y: m.hero.y + (e.oy - Math.abs(push) * 0.18) * m.k + wob,
        r: e.r * m.k, anim: time * (e.type === 'shroom' ? 1.7 : 1) + e.delay * 6, phase: i * 1.7 + e.delay * 4,
        faceX: e.type === 'pig' ? 0.25 * -e.dir : -e.dir * 0.4, faceY: 0.85,
        hitFlash: e.hitT > 0.36 ? 0.12 : 0, spawnPop: 0, action: null, enraged: false, elite: false, boss: false,
        kx: 0, ky: 0, castT: 0, dead: false, id: i, bobbing: wob,
      };
      drawEnemy(ctx, fake, time);
    }
  }

  function drawEnergyGauge(ctx, m, energy, full) {
    const g = m.gauge;
    // 满格时外圈柔光
    if (full) {
      const pulse = 0.5 + Math.sin(time * 5) * 0.5;
      rr(ctx, g.x - 8 - pulse * 5, g.y - 8 - pulse * 5, g.w + 16 + pulse * 10, g.h + 16 + pulse * 10, (g.h + 16 + pulse * 10) / 2);
      ctx.fillStyle = 'rgba(255,212,59,' + (0.16 + pulse * 0.16).toFixed(3) + ')';
      ctx.fill();
    }
    panel(ctx, g.x, g.y, g.w, g.h, { r: g.h / 2, fill: full ? '#FFF3C4' : C.cream, lw: 6 });
    drawIcon(ctx, 'drop', g.x + 42, g.y + g.h / 2 - 1, 19, full ? C.yellow : C.sky, C.coral);
    drawText(ctx, '出战笑气', g.x + 62, g.y + g.h / 2 + 1, 27, app.font, C.outline, null, 0, 'left');
    const pipGap = Math.min(58, (g.w - 170) / 3);
    const startX = g.x + g.w - 42 - pipGap * 2;
    const cy = g.y + g.h / 2 - 1;
    for (let i = 0; i < FEED_MAX_ENERGY; i++) {
      const px = startX + i * pipGap;
      const filled = i < energy;
      const activePulse = filled && i === energy - 1 ? energyPulse : 0;
      const sc = 1 + activePulse * 0.28 + (full ? Math.sin(time * 6 + i * 0.9) * 0.05 : 0);
      const r = 23 * sc;
      ctx.fillStyle = 'rgba(43,33,64,0.16)';
      circlePath(ctx, px, cy + 4, r); ctx.fill();
      circlePath(ctx, px, cy, r);
      paint(ctx, filled ? C.yellow : '#F1E4CC', C.outline, 5);
      if (filled) {
        starPath(ctx, px, cy, 12, 5.5, 4, Math.PI / 4 + Math.sin(time * 2 + i) * 0.15);
        ctx.fillStyle = C.outline; ctx.fill();
        ellipsePath(ctx, px - 8, cy - 10, 6, 3.2, -0.5);
        ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
      } else {
        dropletPath(ctx, px, cy + 1, 4.5);
        ctx.fillStyle = 'rgba(43,33,64,0.22)'; ctx.fill();
      }
    }
  }

  function drawBunting(ctx, m) {
    const left = m.box.left - 6;
    const right = m.box.right + 6;
    const baseY = m.top + 14;
    const n = 9;
    const colors = [C.coral, C.yellow, C.mint, C.sky, C.purple, '#FF9FC4'];
    const sag = 26;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const p = i / 24;
      pts.push({ x: left + (right - left) * p, y: baseY + Math.sin(p * Math.PI) * sag });
    }
    // 旗子
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n;
      const x = left + (right - left) * p;
      const y = baseY + Math.sin(p * Math.PI) * sag + 2;
      const sway = Math.sin(time * 2.6 + i * 0.8) * 5;
      const w = Math.min(38, (right - left) / n * 0.52);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + sway, y + 40);
      ctx.closePath();
      paint(ctx, colors[i % colors.length], C.outline, 4.5);
      ellipsePath(ctx, x - w * 0.12, y + 8, w * 0.16, 4, -0.3);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    }
    // 绳子
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawSpeechBubble(ctx, m, text) {
    const bx = m.cx;
    const by = m.hero.y - 166 * m.k;
    const w = Math.min(m.bandW - 10, 318);
    const h = 58;
    const pop = bubbleT < 0.16 ? 0.9 + (bubbleT / 0.16) * 0.1 : 1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pop, pop);
    // 小尾巴
    ctx.beginPath();
    ctx.moveTo(-14, h / 2 - 4);
    ctx.lineTo(2, h / 2 + 22);
    ctx.lineTo(18, h / 2 - 4);
    ctx.closePath();
    paint(ctx, C.cream, C.outline, 5);
    // 盖住尾巴与气泡的接缝
    rr(ctx, -w / 2, -h / 2, w, h, 26);
    paint(ctx, C.cream, C.outline, 5.5);
    ctx.fillStyle = C.cream;
    ctx.fillRect(-10, h / 2 - 10, 24, 14);
    ctx.restore();
    drawText(ctx, text, bx, by + 1, 26, app.font, C.outline, null, 0);
  }

  return {
    mount(hostApp) {
      app = hostApp;
      press = null;
      pressTarget = null;
      cachedKey = '';
      cachedMetrics = null;
      time = 0;
      energyPulse = 0;
      lastEnergy = feedEnergy(app.store);
      bubbleT = 1;
      blastIndex = 0;
      particles.length = 0;
      initAmbient();
      say(lastEnergy >= FEED_MAX_ENERGY ? '笑气满格啦！出发！' : '点我！笑气 +1');
      audio.bgm('feed');
    },

    unmount() {
      app = null;
      press = null;
      pressTarget = null;
      particles.length = 0;
    },

    onLayout() {
      press = null;
      pressTarget = null;
      cachedKey = '';
      cachedMetrics = null;
    },

    cancelPress() {
      press = null;
      pressTarget = null;
    },

    update(dt) {
      if (!app) return true;
      time += dt;
      bubbleT += dt;
      if (energyPulse > 0) energyPulse = Math.max(0, energyPulse - dt * 3.2);
      const energy = feedEnergy(app.store);
      if (energy !== lastEnergy) {
        if (energy > lastEnergy) energyPulse = 1;
        lastEnergy = energy;
      }
      for (let i = mascots.length - 1; i >= 0; i--) {
        if (mascots[i].hitT > 0) mascots[i].hitT = Math.max(0, mascots[i].hitT - dt);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.t += dt;
        if (p.t >= p.life) { particles.splice(i, 1); continue; }
        if (p.vx !== undefined) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.gravity) p.vy += p.gravity * dt;
          p.rot = (p.rot || 0) + (p.vr || 0) * dt;
          if (p.type === 'confetti' || p.type === 'star') { p.vx *= (1 - 1.6 * dt); }
        }
      }
      return true;
    },

    onPointer(type, p, e) {
      if (!app || !app.box) return;
      const m = metrics();
      if (type === 'pointerdown') {
        if (press && e.pointerId !== press.id) return;
        const hitEntry = inside(p, m.entry);
        const hitHero = inHeroZone(p, m);
        if (hitEntry || hitHero) {
          press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, hit: hitEntry ? 'entry' : 'hero', entry: m.entry, heroR: m.hero.r, hx: m.hero.x, hy: m.hero.y };
          pressTarget = press.hit;
          // 按下即给轻微按压反馈，不改变分数与能量
          app.invalidate();
        }
        return;
      }
      if (!press || e.pointerId !== press.id) return;
      if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_SLOP) {
        press.moved = true;
        app.invalidate();
      }
      if (type === 'pointerup') {
        const ok = !press.moved && e.timeStamp - press.time <= TAP_TIME;
        let action;
        if (ok && press.hit === 'entry' && inside(p, press.entry)) {
          audio.playSfx('tap');
          action = 'enter-detail';
        } else if (ok && press.hit === 'hero' && Math.hypot(p.x - press.hx, p.y - press.hy) <= press.heroR + 14) {
          doLaugh(p, m);
        }
        press = null;
        pressTarget = null;
        app.invalidate();
        return action;
      }
      if (type === 'pointercancel') {
        press = null;
        pressTarget = null;
        app.invalidate();
      }
    },

    render(ctx) {
      if (!app) return;
      const m = metrics();
      if (!m) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#FFEFC5';
        ctx.fillRect(0, 0, app.canvas.width, app.canvas.height);
        return;
      }
      drawBackdrop(ctx, m, app.canvas.width, app.canvas.height);
      app.applyDesignTransform(ctx);
      const energy = feedEnergy(app.store);
      const full = energy >= FEED_MAX_ENERGY;

      // 舞台
      drawHeroStage(ctx, m);

      // 捣蛋怪（奶娃身后的小可爱们）
      drawMascots(ctx, m);

      // 奶娃
      const pressedHero = press && pressTarget === 'hero' && !press.moved;
      const laugh = pressedHero ? 1 : 0.82 + Math.sin(time * 3.4) * 0.18;
      const hero = m.hero;
      // 落在地面的影子由 drawNaiwa 自己画；这里给个大笑声波光圈
      if (energyPulse > 0.02) {
        const pr = 1 - energyPulse;
        circlePath(ctx, hero.x, hero.y - 8, (96 + pr * 84) * m.k);
        ctx.strokeStyle = 'rgba(255,212,59,' + (energyPulse * 0.75).toFixed(3) + ')';
        ctx.lineWidth = 10 * energyPulse;
        ctx.stroke();
      }
      drawNaiwa(ctx, hero.x, hero.y, hero.s * (pressedHero ? 0.955 : 1), time, {
        mood: 'joy', laugh: clamp(laugh, 0, 1), aimX: Math.sin(time * 0.8) * 0.3, aimY: 0.2,
        shadow: true, sparks: true, bob: Math.sin(time * 3.2) * 3.2,
      });

      // 粒子
      for (const p of particles) drawParticle(ctx, p, app.font);

      // 顶部装饰与标题（居中优先）
      drawBunting(ctx, m);
      const titleCx = m.titleBand.cx || m.cx;
      const titleW = m.titleBand.width || m.bandW;
      const titleSize = Math.min(78, (titleW / 460) * 78);
      // 标题投影 + 粗描边 + 亮黄填充
      drawText(ctx, '奶蛙特攻队', titleCx + 3, m.titleY + 6, titleSize, app.font, 'rgba(43,33,64,0.28)', 'rgba(43,33,64,0.28)', 14);
      drawText(ctx, app.title, titleCx, m.titleY, titleSize, app.font, C.yellow, C.outline, 15);
      // 标题旁的小星星
      const starPulse = 1 + Math.sin(time * 4) * 0.12;
      starPath(ctx, titleCx - Math.min(246, titleW * 0.49), m.titleY - 16, 17 * starPulse, 8 * starPulse, 5, -Math.PI / 2 + Math.sin(time) * 0.2);
      paint(ctx, C.cream, C.outline, 4.5);
      starPath(ctx, titleCx + Math.min(246, titleW * 0.49), m.titleY + 10, 13 * starPulse, 6 * starPulse, 4, 0.4 + Math.sin(time) * 0.2);
      paint(ctx, C.mint, C.outline, 4);

      // 英文副标
      const subW = Math.min(306, titleW);
      pill(ctx, titleCx, m.subY, subW, 38, C.outline, C.outline, 0);
      drawText(ctx, 'FROG  ATTACK  SQUAD', titleCx, m.subY + 1, 22, app.font, C.cream, null, 0);
      // 口号胶囊
      pill(ctx, titleCx, m.tagY, Math.min(310, titleW), 44, C.cream, C.outline, 5);
      drawText(ctx, '捧腹大笑 · 笑弹退敌', titleCx, m.tagY + 1, 26, app.font, C.outline, null, 0);

      // 对话气泡
      drawSpeechBubble(ctx, m, bubbleText);

      // 笑气槽
      drawEnergyGauge(ctx, m, energy, full);

      // 提示文案
      const caption = full ? '满格！进入战斗开局送 1 次强化' : '点一下奶娃，蓄 1 格出战笑气';
      const capW = Math.min(m.bandW, 356);
      pill(ctx, m.cx, m.captionY, capW, 38, 'rgba(255,247,227,0.86)', C.outline, 4);
      drawText(ctx, caption, m.cx, m.captionY + 1, 23, app.font, C.outline, null, 0);

      // 主入口按钮（唯一主行动按钮）
      const entryPressed = press && pressTarget === 'entry' && !press.moved;
      if (full) {
        // 满格时的闪光装饰
        for (let i = 0; i < 4; i++) {
          const a = time * 1.5 + i * (Math.PI / 2);
          const sx = m.entry.x + m.entry.w / 2 + Math.cos(a) * (m.entry.w * 0.52);
          const sy = m.entry.y + m.entry.h * 0.45 + Math.sin(a) * 34;
          starPath(ctx, sx, sy, 10, 4.5, 4, a);
          ctx.fillStyle = 'rgba(255,247,227,0.95)';
          ctx.fill();
        }
      }
      button(ctx, app, m.entry, '集结特攻队', { color: 'yellow', icon: 'star', pressed: !!entryPressed, fontSize: 44, minFontSize: 30 });

      // 底部小字（在安全区底边之上）
      const footY = Math.min(m.bottom - 10, m.entry.y + m.entry.h + 20);
      drawText(ctx, full ? '开局自带 1 次强化 · 冲向咕噜蛙王' : '收集奶滴升级 · 挑战 3 分钟蛙王战', m.cx, footY, 20, app.font, 'rgba(43,33,64,0.72)', null, 0);
    },
  };
}
