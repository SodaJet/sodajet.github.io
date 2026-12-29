// 通用糖果风 UI 组件：果冻按钮、奶油面板、强化图标、HUD 小图标。
import { C, rr, paint, circlePath, ellipsePath, heartPath, starPath, clamp } from './art.js';

const BTN = {
  yellow: { face: C.yellow, lip: C.yellowSh, text: C.outline, gloss: 'rgba(255,255,255,0.42)' },
  coral: { face: C.coral, lip: C.coralDark, text: C.cream, gloss: 'rgba(255,255,255,0.28)' },
  mint: { face: C.mint, lip: C.mintDark, text: C.outline, gloss: 'rgba(255,255,255,0.38)' },
  cream: { face: C.cream, lip: C.creamDark, text: C.outline, gloss: 'rgba(255,255,255,0.5)' },
  purple: { face: '#A27BFF', lip: C.purpleDark, text: C.cream, gloss: 'rgba(255,255,255,0.28)' },
};

export function panel(ctx, x, y, w, h, opts = {}) {
  const r = opts.r === undefined ? Math.min(30, h / 2) : opts.r;
  ctx.fillStyle = 'rgba(43,33,64,0.26)';
  rr(ctx, x, y + (opts.shadow === false ? 0 : 9), w, h, r);
  ctx.fill();
  rr(ctx, x, y, w, h, r);
  paint(ctx, opts.fill || C.cream, C.outline, opts.lw || 6);
  if (opts.gloss !== false) {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    rr(ctx, x + 12, y + 7, w - 24, Math.min(18, h * 0.22), Math.min(12, r * 0.6));
    ctx.fill();
  }
}

export function pill(ctx, cx, cy, w, h, fill, stroke = C.outline, lw = 5) {
  rr(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  paint(ctx, fill, stroke, lw);
}

// 果冻按钮：r 使用 {x,y,w,h} 设计坐标；label 用 app.drawFittedText 无变形绘制。
export function button(ctx, app, r, label, opts = {}) {
  const style = BTN[opts.color || 'yellow'];
  const w = r.w;
  const h = r.h;
  const rad = Math.min(h / 2, opts.radius === undefined ? 34 : opts.radius);
  const shift = opts.pressed ? 6 : 0;
  const disabled = !!opts.disabled;
  const face = disabled ? '#CFC6B8' : style.face;
  const lip = disabled ? '#A79C8E' : style.lip;
  // 底部投影
  ctx.fillStyle = 'rgba(43,33,64,0.22)';
  rr(ctx, r.x, r.y + 14, w, h - 6, rad);
  ctx.fill();
  // 果冻厚底
  rr(ctx, r.x, r.y + 8, w, h - 4, rad);
  paint(ctx, lip, C.outline, 6);
  // 果冻面
  rr(ctx, r.x, r.y + shift, w, h - 10, rad);
  paint(ctx, face, C.outline, 6);
  // 高光
  ctx.fillStyle = style.gloss;
  rr(ctx, r.x + 16, r.y + shift + 8, w - 32, Math.max(10, (h - 10) * 0.28), Math.min(18, rad * 0.6));
  ctx.fill();
  // 左侧小星星装饰
  if (opts.icon) {
    const ix = r.x + Math.min(56, w * 0.16);
    const iy = r.y + shift + (h - 10) / 2;
    drawIcon(ctx, opts.icon, ix, iy, Math.min(20, (h - 10) * 0.25), disabled ? '#F3EEE4' : style.text);
  }
  // 文案
  const padX = opts.icon ? 76 : 24;
  const cy = r.y + shift + (h - 10) / 2 + (opts.textDy || 0);
  ctx.fillStyle = disabled ? '#F3EEE4' : style.text;
  app.drawFittedText(ctx, label, r.x + w / 2 + (opts.icon ? 14 : 0), cy, w - padX * 2 + (opts.icon ? 14 : 0), h - 26, {
    fontSize: opts.fontSize || 42,
    minFontSize: opts.minFontSize || 26,
    fontFamily: app.font,
    lineHeight: 1.08,
    maxLines: 1,
  });
  if (opts.sub) {
    ctx.fillStyle = style.text;
    ctx.globalAlpha = 0.82;
    app.drawFittedText(ctx, opts.sub, r.x + w / 2, r.y + shift + h - 30, w - 50, 26, {
      fontSize: 24, minFontSize: 18, fontFamily: app.font, lineHeight: 1.05, maxLines: 1,
    });
    ctx.globalAlpha = 1;
  }
}

export function drawIcon(ctx, name, cx, cy, s, fill = C.cream, accent = C.coral) {
  const lw = Math.max(3, s * 0.2);
  if (name === 'heart') {
    heartPath(ctx, cx, cy + s * 0.05, s);
    paint(ctx, fill, C.outline, lw);
    ellipsePath(ctx, cx - s * 0.35, cy - s * 0.3, s * 0.24, s * 0.14, -0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
  } else if (name === 'clock') {
    circlePath(ctx, cx, cy, s);
    paint(ctx, fill, C.outline, lw);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.52); ctx.lineTo(cx, cy); ctx.lineTo(cx + s * 0.42, cy + s * 0.2);
    ctx.stroke();
  } else if (name === 'pause') {
    rr(ctx, cx - s * 0.62, cy - s * 0.72, s * 0.42, s * 1.44, s * 0.16);
    paint(ctx, fill, C.outline, lw);
    rr(ctx, cx + s * 0.2, cy - s * 0.72, s * 0.42, s * 1.44, s * 0.16);
    paint(ctx, fill, C.outline, lw);
  } else if (name === 'play') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy - s * 0.8);
    ctx.lineTo(cx + s * 0.78, cy);
    ctx.lineTo(cx - s * 0.55, cy + s * 0.8);
    ctx.closePath();
    paint(ctx, fill, C.outline, lw);
  } else if (name === 'star') {
    starPath(ctx, cx, cy, s, s * 0.48, 5, -Math.PI / 2);
    paint(ctx, fill, C.outline, lw);
  } else if (name === 'crown') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.9, cy + s * 0.55);
    ctx.lineTo(cx - s, cy - s * 0.45);
    ctx.lineTo(cx - s * 0.42, cy - s * 0.05);
    ctx.lineTo(cx, cy - s * 0.75);
    ctx.lineTo(cx + s * 0.42, cy - s * 0.05);
    ctx.lineTo(cx + s, cy - s * 0.45);
    ctx.lineTo(cx + s * 0.9, cy + s * 0.55);
    ctx.closePath();
    paint(ctx, fill, C.outline, lw);
    rr(ctx, cx - s * 0.9, cy + s * 0.28, s * 1.8, s * 0.34, s * 0.14);
    paint(ctx, accent === C.coral ? C.coral : fill, C.outline, lw * 0.7);
  } else if (name === 'drop') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.bezierCurveTo(cx + s * 0.2, cy - s * 0.5, cx + s * 0.85, cy - s * 0.05, cx + s * 0.82, cy + s * 0.3);
    ctx.bezierCurveTo(cx + s * 0.78, cy + s * 0.9, cx - s * 0.78, cy + s * 0.9, cx - s * 0.82, cy + s * 0.3);
    ctx.bezierCurveTo(cx - s * 0.85, cy - s * 0.05, cx - s * 0.2, cy - s * 0.5, cx, cy - s);
    ctx.closePath();
    paint(ctx, fill, C.outline, lw);
  } else if (name === 'sound') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy - s * 0.28);
    ctx.lineTo(cx - s * 0.38, cy - s * 0.28);
    ctx.lineTo(cx + s * 0.05, cy - s * 0.68);
    ctx.lineTo(cx + s * 0.05, cy + s * 0.68);
    ctx.lineTo(cx - s * 0.38, cy + s * 0.28);
    ctx.lineTo(cx - s * 0.8, cy + s * 0.28);
    ctx.closePath();
    paint(ctx, fill, C.outline, lw);
    ctx.beginPath();
    ctx.arc(cx + s * 0.14, cy, s * 0.5, -0.9, 0.9);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round'; ctx.stroke();
  } else if (name === 'mute') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy - s * 0.28);
    ctx.lineTo(cx - s * 0.38, cy - s * 0.28);
    ctx.lineTo(cx + s * 0.05, cy - s * 0.68);
    ctx.lineTo(cx + s * 0.05, cy + s * 0.68);
    ctx.lineTo(cx - s * 0.38, cy + s * 0.28);
    ctx.lineTo(cx - s * 0.8, cy + s * 0.28);
    ctx.closePath();
    paint(ctx, fill, C.outline, lw);
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.3, cy - s * 0.3); ctx.lineTo(cx + s * 0.85, cy + s * 0.3);
    ctx.moveTo(cx + s * 0.85, cy - s * 0.3); ctx.lineTo(cx + s * 0.3, cy + s * 0.3);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round'; ctx.stroke();
  } else if (name === 'book') {
    // 图鉴：摊开的书页
    rr(ctx, cx - s * 0.85, cy - s * 0.62, s * 0.82, s * 1.26, s * 0.14);
    paint(ctx, fill, C.outline, lw);
    rr(ctx, cx + s * 0.03, cy - s * 0.62, s * 0.82, s * 1.26, s * 0.14);
    paint(ctx, fill, C.outline, lw);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.5); ctx.lineTo(cx, cy + s * 0.55);
    ctx.moveTo(cx - s * 0.62, cy - s * 0.26); ctx.lineTo(cx - s * 0.24, cy - s * 0.26);
    ctx.moveTo(cx - s * 0.62, cy + s * 0.04); ctx.lineTo(cx - s * 0.24, cy + s * 0.04);
    ctx.moveTo(cx + s * 0.24, cy - s * 0.26); ctx.lineTo(cx + s * 0.62, cy - s * 0.26);
    ctx.moveTo(cx + s * 0.24, cy + s * 0.04); ctx.lineTo(cx + s * 0.62, cy + s * 0.04);
    ctx.stroke();
  } else if (name === 'arrow') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy);
    ctx.lineTo(cx + s * 0.25, cy);
    ctx.moveTo(cx + s * 0.02, cy - s * 0.48);
    ctx.lineTo(cx + s * 0.62, cy);
    ctx.lineTo(cx + s * 0.02, cy + s * 0.48);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.15; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
}

// 强化卡片左侧的圆形徽章 + 专属图标
export function drawIconBadge(ctx, cx, cy, radius, color, accent, icon, t = 0) {
  const bob = Math.sin(t * 2.4 + radius) * 1.5;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.fillStyle = 'rgba(43,33,64,0.2)';
  rr(ctx, -radius, -radius + 7, radius * 2, radius * 2, radius * 0.66);
  ctx.fill();
  rr(ctx, -radius, -radius, radius * 2, radius * 2, radius * 0.66);
  paint(ctx, color, C.outline, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  rr(ctx, -radius + 10, -radius + 8, radius * 2 - 20, radius * 0.56, radius * 0.3);
  ctx.fill();
  drawUpgradeIcon(ctx, icon, 0, 2, radius * 0.7, accent);
  ctx.restore();
}

export function drawUpgradeIcon(ctx, icon, cx, cy, s, accent = C.orange) {
  const lw = Math.max(3.6, s * 0.2);
  const cream = '#FFFDF2';
  const gold = '#FFE27A';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (icon === 'rate') {
    for (let i = 0; i < 3; i++) {
      const x = -s * 0.6 + i * s * 0.62;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.34, -s * 0.28); ctx.lineTo(x - s * 0.58, -s * 0.28);
      ctx.moveTo(x - s * 0.3, s * 0.08); ctx.lineTo(x - s * 0.6, s * 0.08);
      ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ellipsePath(ctx, x + s * 0.08, -s * 0.1 + i * s * 0.18 * 0, s * 0.3, s * 0.42, 0.35);
      paint(ctx, cream, C.outline, lw);
    }
  } else if (icon === 'power') {
    starPath(ctx, 0, 0, s * 0.95, s * 0.46, 5, -Math.PI / 2);
    paint(ctx, gold, C.outline, lw);
    starPath(ctx, s * 0.62, -s * 0.6, s * 0.26, s * 0.12, 4, 0.3);
    paint(ctx, cream, C.outline, lw * 0.7);
  } else if (icon === 'multi') {
    const pts = [[-s * 0.6, -s * 0.45], [0, -s * 0.72], [s * 0.6, -s * 0.45]];
    for (const p of pts) {
      ctx.beginPath();
      ctx.moveTo(p[0] * 0.35, s * 0.62);
      ctx.lineTo(p[0], p[1]);
      ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.05; ctx.stroke();
      circlePath(ctx, p[0], p[1], s * 0.24);
      paint(ctx, gold, C.outline, lw);
    }
    circlePath(ctx, 0, s * 0.62, s * 0.16);
    paint(ctx, cream, C.outline, lw * 0.8);
  } else if (icon === 'pierce') {
    circlePath(ctx, -s * 0.2, 0, s * 0.55);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.2; ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = lw * 0.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.86, 0); ctx.lineTo(s * 0.72, 0);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.25; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.2, -s * 0.36); ctx.lineTo(s * 0.86, 0); ctx.lineTo(s * 0.2, s * 0.36);
    ctx.closePath();
    paint(ctx, cream, C.outline, lw);
  } else if (icon === 'orbit') {
    ctx.save();
    ctx.rotate(-0.35);
    ellipsePath(ctx, 0, 0, s * 0.92, s * 0.46);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.85; ctx.stroke();
    ctx.restore();
    circlePath(ctx, 0, 0, s * 0.3);
    paint(ctx, gold, C.outline, lw);
    circlePath(ctx, s * 0.62, -s * 0.42, s * 0.24);
    paint(ctx, cream, C.outline, lw);
    circlePath(ctx, -s * 0.6, s * 0.42, s * 0.2);
    paint(ctx, '#FFC2DC', C.outline, lw);
  } else if (icon === 'speed') {
    ctx.beginPath();
    ctx.moveTo(s * 0.12, -s * 0.95);
    ctx.lineTo(-s * 0.52, s * 0.06);
    ctx.lineTo(-s * 0.04, s * 0.06);
    ctx.lineTo(-s * 0.22, s * 0.95);
    ctx.lineTo(s * 0.56, -s * 0.16);
    ctx.lineTo(s * 0.08, -s * 0.16);
    ctx.closePath();
    paint(ctx, gold, C.outline, lw);
    ctx.beginPath();
    ctx.moveTo(-s * 0.88, -s * 0.52); ctx.lineTo(-s * 0.56, -s * 0.22);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.85; ctx.stroke();
  } else if (icon === 'tank') {
    heartPath(ctx, 0, 0, s * 0.86);
    paint(ctx, cream, C.outline, lw);
    ctx.fillStyle = accent;
    rr(ctx, -s * 0.13, -s * 0.45, s * 0.26, s * 0.64, s * 0.06); ctx.fill();
    rr(ctx, -s * 0.32, -s * 0.26, s * 0.64, s * 0.26, s * 0.06); ctx.fill();
  } else if (icon === 'boom') {
    starPath(ctx, 0, 0, s * 1.0, s * 0.52, 8, 0.25);
    paint(ctx, gold, C.outline, lw);
    starPath(ctx, 0, 0, s * 0.46, s * 0.22, 5, -Math.PI / 2);
    paint(ctx, '#FF8A5C', C.outline, lw * 0.75);
  } else if (icon === 'infect') {
    circlePath(ctx, 0, 0, s * 0.78);
    paint(ctx, gold, C.outline, lw);
    ellipsePath(ctx, 0, s * 0.12, s * 0.4, s * 0.3);
    paint(ctx, C.mouth, C.outline, lw * 0.7);
    ellipsePath(ctx, 0, s * 0.24, s * 0.2, s * 0.1);
    ctx.fillStyle = C.tongue; ctx.fill();
    circlePath(ctx, -s * 0.62, -s * 0.62, s * 0.24); paint(ctx, cream, C.outline, lw * 0.7);
    circlePath(ctx, s * 0.66, -s * 0.5, s * 0.18); paint(ctx, cream, C.outline, lw * 0.65);
  } else if (icon === 'thick') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.92);
    ctx.bezierCurveTo(-s * 0.9, s * 0.3, -s * 0.86, -s * 0.6, -s * 0.42, -s * 0.7);
    ctx.quadraticCurveTo(0, -s * 0.86, s * 0.42, -s * 0.7);
    ctx.bezierCurveTo(s * 0.86, -s * 0.6, s * 0.9, s * 0.3, 0, s * 0.92);
    ctx.closePath();
    paint(ctx, '#FFE0E8', C.outline, lw);
    heartPath(ctx, 0, 0, s * 0.42);
    paint(ctx, '#FF6B7A', C.outline, lw * 0.7);
  } else if (icon === 'belly') {
    ellipsePath(ctx, 0, s * 0.34, s * 0.7, s * 0.42);
    paint(ctx, gold, C.outline, lw);
    ellipsePath(ctx, -s * 0.16, s * 0.24, s * 0.22, s * 0.1, -0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.42, -s * 0.18, s * 0.36, Math.PI * 1.05, Math.PI * 1.5);
    ctx.moveTo(s * 0.42, -s * 0.18);
    ctx.arc(s * 0.42, -s * 0.18, s * 0.36, Math.PI * 1.5, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.86); ctx.lineTo(-s * 0.24, -s * 0.5); ctx.moveTo(0, -s * 0.86); ctx.lineTo(s * 0.24, -s * 0.5);
    ctx.stroke();
  } else if (icon === 'joy') {
    circlePath(ctx, -s * 0.12, 0, s * 0.72);
    paint(ctx, gold, C.outline, lw);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.85; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.34, -s * 0.14, s * 0.14, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(s * 0.1, -s * 0.14, s * 0.14, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ellipsePath(ctx, -s * 0.12, s * 0.18, s * 0.26, s * 0.2);
    paint(ctx, C.mouth, C.outline, lw * 0.7);
    ctx.beginPath();
    ctx.moveTo(s * 0.56, s * 0.5); ctx.lineTo(s * 0.56, -s * 0.38);
    ctx.moveTo(s * 0.3, -s * 0.12); ctx.lineTo(s * 0.56, -s * 0.4); ctx.lineTo(s * 0.82, -s * 0.12);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.1; ctx.stroke();
  } else if (icon === 'lazy') {
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.82, -s * 0.56); ctx.lineTo(-s * 0.18, -s * 0.56); ctx.lineTo(-s * 0.82, s * 0.04); ctx.lineTo(-s * 0.18, s * 0.04);
    ctx.moveTo(s * 0.06, s * 0.22); ctx.lineTo(s * 0.58, s * 0.22); ctx.lineTo(s * 0.06, s * 0.72); ctx.lineTo(s * 0.58, s * 0.72);
    ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = lw * 0.5; ctx.stroke();
    heartPath(ctx, s * 0.52, -s * 0.46, s * 0.26);
    paint(ctx, '#FF7E93', C.outline, lw * 0.65);
  } else if (icon === 'guard') {
    circlePath(ctx, -s * 0.08, s * 0.06, s * 0.72);
    paint(ctx, '#E8FAFF', C.outline, lw);
    ctx.beginPath(); ctx.arc(-s * 0.08, s * 0.06, s * 0.5, Math.PI * 1.05, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round'; ctx.stroke();
    circlePath(ctx, -s * 0.3, -s * 0.14, s * 0.12); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    starPath(ctx, -s * 0.04, s * 0.1, s * 0.26, s * 0.12, 4, 0.4); ctx.fillStyle = '#62C6F2'; ctx.fill();
    circlePath(ctx, s * 0.58, -s * 0.52, s * 0.22); paint(ctx, '#E8FAFF', C.outline, lw * 0.65);
  } else if (icon === 'resonance') {
    circlePath(ctx, 0, 0, s * 0.42); paint(ctx, gold, C.outline, lw);
    ellipsePath(ctx, 0, s * 0.1, s * 0.22, s * 0.16); paint(ctx, C.mouth, C.outline, lw * 0.55);
    for (const side of [-1, 1]) {
      for (const k of [0.62, 0.92]) {
        ctx.beginPath();
        ctx.arc(0, 0, s * k, side > 0 ? -0.52 : Math.PI - 0.52, side > 0 ? 0.52 : Math.PI + 0.52);
        ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.95; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
  } else if (icon === 'zen') {
    circlePath(ctx, 0, s * 0.12, s * 0.62); paint(ctx, gold, C.outline, lw);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.85; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.22, s * 0.04, s * 0.13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.arc(s * 0.22, s * 0.04, s * 0.13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.moveTo(-s * 0.12, s * 0.38); ctx.quadraticCurveTo(0, s * 0.46, s * 0.12, s * 0.38);
    ctx.stroke();
    ellipsePath(ctx, 0, -s * 0.74, s * 0.42, s * 0.12);
    ctx.strokeStyle = '#FFF0A8'; ctx.lineWidth = lw * 0.7; ctx.stroke();
  } else if (icon === 'rage') {
    ctx.beginPath();
    ctx.moveTo(s * 0.12, -s * 0.94);
    ctx.lineTo(-s * 0.5, s * 0.08); ctx.lineTo(-s * 0.04, s * 0.08);
    ctx.lineTo(-s * 0.2, s * 0.94); ctx.lineTo(s * 0.56, -s * 0.18); ctx.lineTo(s * 0.1, -s * 0.18);
    ctx.closePath();
    paint(ctx, '#FF8A7A', C.outline, lw);
    circlePath(ctx, -s * 0.36, -s * 0.52, s * 0.1); ctx.fillStyle = C.cream; ctx.fill();
    circlePath(ctx, s * 0.5, s * 0.52, s * 0.08); ctx.fillStyle = C.cream; ctx.fill();
  } else if (icon === 'magnet') {
    ctx.beginPath();
    ctx.arc(0, -s * 0.12, s * 0.62, 0, Math.PI, false);
    ctx.lineTo(s * 0.62, s * 0.2);
    ctx.lineTo(s * 0.26, s * 0.2);
    ctx.lineTo(s * 0.26, -s * 0.02);
    ctx.arc(0, -s * 0.12, s * 0.26, 0, Math.PI, true);
    ctx.lineTo(-s * 0.26, s * 0.2);
    ctx.lineTo(-s * 0.62, s * 0.2);
    ctx.closePath();
    paint(ctx, cream, C.outline, lw);
    rr(ctx, -s * 0.68, s * 0.22, s * 0.46, s * 0.26, s * 0.08);
    paint(ctx, accent, C.outline, lw * 0.8);
    rr(ctx, s * 0.22, s * 0.22, s * 0.46, s * 0.26, s * 0.08);
    paint(ctx, accent, C.outline, lw * 0.8);
  } else if (icon === 'skill') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72);
      ctx.lineTo(Math.cos(a) * s * 1.02, Math.sin(a) * s * 1.02);
      ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.95; ctx.stroke();
    }
    ellipsePath(ctx, 0, 0, s * 0.62, s * 0.56);
    paint(ctx, gold, C.outline, lw);
    ellipsePath(ctx, 0, s * 0.06, s * 0.32, s * 0.26);
    paint(ctx, C.mouth, C.outline, lw * 0.75);
    ellipsePath(ctx, 0, s * 0.19, s * 0.18, s * 0.1);
    ctx.fillStyle = C.tongue; ctx.fill();
    rr(ctx, -s * 0.16, -s * 0.15, s * 0.13, s * 0.14, s * 0.03);
    paint(ctx, cream, C.outline, lw * 0.5);
    rr(ctx, s * 0.03, -s * 0.15, s * 0.13, s * 0.14, s * 0.03);
    paint(ctx, cream, C.outline, lw * 0.5);
  } else {
    circlePath(ctx, 0, 0, s * 0.7);
    paint(ctx, cream, C.outline, lw);
  }
  ctx.restore();
}

// 进度条：底槽 + 圆角填充 + 高光
export function progressBar(ctx, x, y, w, h, ratio, fillColor, opts = {}) {
  const r = h / 2;
  rr(ctx, x, y, w, h, r);
  paint(ctx, opts.track || '#4A3568', C.outline, opts.lw || 5);
  const k = clamp(ratio, 0, 1);
  if (k > 0.001) {
    const fw = Math.max(h - 2, w * k);
    ctx.save();
    rr(ctx, x + 3, y + 3, Math.min(w - 6, fw - 4), h - 6, r - 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, x + 8, y + 5, Math.max(0, Math.min(w - 16, w * k - 10)), Math.max(3, h * 0.24), h * 0.12);
    ctx.fill();
  }
}

// 操控区技能图标（不依赖字体，纯矢量）
export function drawSkillGlyph(ctx, id, cx, cy, s, color = C.cream) {
  const lw = Math.max(3.2, s * 0.2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'attack') {
    circlePath(ctx, 0, 0, s * 0.72);
    paint(ctx, '#FFFDF4', C.outline, lw);
    circlePath(ctx, 0, 0, s * 0.42);
    ctx.fillStyle = 'rgba(255,212,59,0.55)'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.72, Math.PI * 1.05, Math.PI * 1.45);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = lw * 0.8; ctx.stroke();
    circlePath(ctx, -s * 0.24, -s * 0.26, s * 0.12); ctx.fillStyle = '#fff'; ctx.fill();
    starPath(ctx, 0, 0, s * 0.32, s * 0.14, 4, 0.4); ctx.fillStyle = '#FFB020'; ctx.fill();
  } else if (id === 'dash') {
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.2;
    for (let k = 0; k < 2; k++) {
      const ox = -s * 0.5 + k * s * 0.52;
      ctx.beginPath();
      ctx.moveTo(ox - s * 0.18, -s * 0.46); ctx.lineTo(ox + s * 0.26, 0); ctx.lineTo(ox - s * 0.18, s * 0.46);
      ctx.stroke();
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw * 0.55;
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, -s * 0.2); ctx.lineTo(-s * 0.86, -s * 0.2);
    ctx.moveTo(-s * 0.62, s * 0.2); ctx.lineTo(-s * 0.86, s * 0.2);
    ctx.stroke();
  } else if (id === 'roll') {
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 1.15;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, -Math.PI * 0.2, Math.PI * 1.35); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = lw * 0.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.24, Math.PI * 0.1, Math.PI * 1.45); ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.9; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.72); ctx.lineTo(s * 0.62, -s * 0.26); ctx.lineTo(s * 0.18, -s * 0.38);
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.7; ctx.stroke();
  } else if (id === 'slank') {
    ellipsePath(ctx, 0, s * 0.34, s * 0.72, s * 0.34);
    paint(ctx, color, C.outline, lw * 1.05);
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.arc(-s * 0.24, s * 0.28, s * 0.12, Math.PI * 0.15, Math.PI * 0.85);
    ctx.arc(s * 0.24, s * 0.28, s * 0.12, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.lineWidth = lw * 1.05;
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, -s * 0.28); ctx.lineTo(-s * 0.14, -s * 0.28); ctx.lineTo(-s * 0.52, s * 0.02); ctx.lineTo(-s * 0.14, s * 0.02);
    ctx.moveTo(s * 0.12, -s * 0.66); ctx.lineTo(s * 0.46, -s * 0.66); ctx.lineTo(s * 0.12, -s * 0.38); ctx.lineTo(s * 0.46, -s * 0.38);
    ctx.stroke();
  } else if (id === 'rage') {
    // 空洞大眼 + 闪电
    ctx.beginPath();
    ctx.moveTo(s * 0.2, -s * 0.92); ctx.lineTo(-s * 0.5, s * 0.08); ctx.lineTo(-s * 0.06, s * 0.08);
    ctx.lineTo(-s * 0.22, s * 0.92); ctx.lineTo(s * 0.56, -s * 0.2); ctx.lineTo(s * 0.1, -s * 0.2);
    ctx.closePath();
    paint(ctx, color, C.outline, lw * 1.05);
    circlePath(ctx, -s * 0.54, -s * 0.44, s * 0.2); paint(ctx, '#FFF7E3', C.outline, lw * 0.8);
    circlePath(ctx, s * 0.58, s * 0.48, s * 0.16); paint(ctx, '#FFF7E3', C.outline, lw * 0.7);
    circlePath(ctx, -s * 0.54, -s * 0.44, s * 0.09); ctx.fillStyle = '#17141D'; ctx.fill();
  } else if (id === 'ult') {
    ctx.strokeStyle = C.outline; ctx.lineWidth = lw * 0.95;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68);
      ctx.lineTo(Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98);
      ctx.stroke();
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw * 0.42;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68);
      ctx.lineTo(Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98);
      ctx.stroke();
    }
    ellipsePath(ctx, 0, 0, s * 0.6, s * 0.56);
    paint(ctx, color, C.outline, lw * 1.05);
    ellipsePath(ctx, 0, s * 0.08, s * 0.32, s * 0.25);
    paint(ctx, C.mouth, C.outline, lw * 0.65);
    ellipsePath(ctx, 0, s * 0.2, s * 0.18, s * 0.1); ctx.fillStyle = C.tongue; ctx.fill();
  } else {
    circlePath(ctx, 0, 0, s * 0.6); paint(ctx, color, C.outline, lw);
  }
  ctx.restore();
}

// 圆形按钮（暂停 / 音效）
export function roundButton(ctx, cx, cy, r, fill, icon, pressed) {
  const shift = pressed ? 3 : 0;
  ctx.fillStyle = 'rgba(43,33,64,0.22)';
  circlePath(ctx, cx, cy + 6, r);
  ctx.fill();
  circlePath(ctx, cx, cy + shift, r);
  paint(ctx, fill || C.cream, C.outline, 6);
  drawIcon(ctx, icon, cx, cy + shift, r * 0.46, C.cream, C.coral);
}
