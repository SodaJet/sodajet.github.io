// 《奶蛙特攻队》统一视觉绘制层：粗描边、糖果色、圆滚滚造型。
// 只使用基础 2D 路径 / 纯色填充 / 描边，不用 clip、高级混合模式、锥形渐变或运行时滤镜，
// 保证在抖音小站容器与移动端 WebView 里表现一致。

export const C = {
  outline: '#2B2140',
  outlineSoft: '#453463',
  cream: '#FFF7E3',
  creamDark: '#EAD6B4',
  white: '#FFFFFF',
  yellow: '#FFD43B',
  yellowHi: '#FFF3A8',
  yellowSh: '#EFA51E',
  orange: '#FF9B4A',
  coral: '#FF6B7A',
  coralDark: '#C93A56',
  pink: '#FF8FB1',
  pinkDark: '#E06088',
  berry: '#FF5C8A',
  mouth: '#5A2138',
  tongue: '#FF7C93',
  mint: '#7FE3C4',
  mintDark: '#3FBF9F',
  teal: '#45C8D8',
  sky: '#7EDBFF',
  purple: '#9B7BFF',
  purpleDark: '#6F52D9',
  purpleHi: '#D6C8FF',
  green: '#65D66E',
  greenDark: '#38A85A',
  greenHi: '#B9F2A8',
  floor: '#A6E5CE',
  floorAlt: '#9CE0C8',
  floorDeco: '#8ED6BD',
  floorEdge: '#56B49A',
  shadow: 'rgba(43,33,64,0.20)',
  dim: 'rgba(43,33,64,0.74)',
  red: '#FF4D5E',
  hpGood: '#5FD97A',
  hpMid: '#FFC53D',
  hpLow: '#FF5C5C',
  gold: '#FFC83D',
  goldDark: '#D98B12',
};

// 三张主题地图（只换视觉主题，不改变碰撞与规则）
export const ARENA_THEMES = [
  {
    id: 'swamp', name: '泡泡沼泽', tag: '软乎乎的主场', dark: false,
    sky: '#FFEFC5', sun1: '#FFE6A6', sun2: '#FFDD7A', sun3: '#FFF0BE',
    hill1: '#C5EFD9', hill2: '#B3EBD3',
    tile: '#A6E5CE', tileAlt: '#9CE0C8', tileDeco: '#8ED6BD', tileDot: 'rgba(255,255,255,0.26)',
    floor: '#A6E5CE', floorAlt: '#9CE0C8', floorDeco: '#8ED6BD',
    outside: '#4FA98F', border: '#FFF0C2',
    stage: '#96E3C9', stageDark: '#6DCFAF', stageLine: 'rgba(255,247,227,0.78)',
    props: ['lily', 'mushroom', 'puddle', 'flowers', 'rock'],
    ambient: 'bubble', cloud: 'rgba(255,255,255,0.72)', footerInk: 'rgba(43,33,64,0.7)',
    preview: ['#A6E5CE', '#FF9FC4', '#FFD43B'],
  },
  {
    id: 'candy', name: '奶糖沙丘', tag: '甜到掉牙的沙海', dark: false,
    sky: '#FFE9D0', sun1: '#FFD9A8', sun2: '#FFC989', sun3: '#FFF1D6',
    hill1: '#F8D8B0', hill2: '#F2C79A',
    tile: '#F6E3BC', tileAlt: '#EFD6A8', tileDeco: '#E3C489', tileDot: 'rgba(255,255,255,0.36)',
    floor: '#F6E3BC', floorAlt: '#EFD6A8', floorDeco: '#E3C489',
    outside: '#C5965F', border: '#FFF8E6',
    stage: '#FFD59A', stageDark: '#E5AE66', stageLine: 'rgba(255,250,236,0.86)',
    props: ['cane', 'shell', 'sandcastle', 'flowers', 'rock'],
    ambient: 'sparkle', cloud: 'rgba(255,255,255,0.72)', footerInk: 'rgba(72,45,28,0.74)',
    preview: ['#F6E3BC', '#FF8FA8', '#FFE27A'],
  },
  {
    id: 'night', name: '苦瓜夜市', tag: '灯亮着，笑就完事', dark: true,
    sky: '#252B52', sun1: '#343B68', sun2: '#FFF0B8', sun3: '#4A5182',
    hill1: '#323A68', hill2: '#2B325B',
    tile: '#434E84', tileAlt: '#3B4678', tileDeco: '#343E6C', tileDot: 'rgba(255,224,138,0.26)',
    floor: '#434E84', floorAlt: '#3B4678', floorDeco: '#343E6C',
    outside: '#1D2342', border: '#FFD86B',
    stage: '#4E5B93', stageDark: '#2F396C', stageLine: 'rgba(255,224,138,0.82)',
    props: ['lantern', 'stall', 'crate', 'glowshroom', 'lantern'],
    ambient: 'firefly', cloud: 'rgba(120,138,196,0.28)', footerInk: 'rgba(255,247,227,0.84)',
    preview: ['#3B4470', '#FF7A5C', '#FFD86B'],
  },
];

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, k) { return a + (b - a) * k; }

export function mixHex(a, b, k) {
  if (!k) return a;
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
  const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

function lit(color, flash) {
  if (!flash || flash <= 0) return color;
  return mixHex(color, '#FFFFFF', clamp(flash * 7, 0, 0.78));
}

// ---------------- 基础路径 ----------------

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

export function ellipsePath(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  ctx.closePath();
}

export function circlePath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  ctx.closePath();
}

export function starPath(ctx, x, y, outer, inner, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.95);
  ctx.bezierCurveTo(x - s * 1.4, y + s * 0.08, x - s * 0.85, y - s * 1.0, x, y - s * 0.28);
  ctx.bezierCurveTo(x + s * 0.85, y - s * 1.0, x + s * 1.4, y + s * 0.08, x, y + s * 0.95);
  ctx.closePath();
}

export function dropletPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.25);
  ctx.bezierCurveTo(x + s * 0.25, y - s * 0.72, x + s * 1.02, y - s * 0.1, x + s * 1.0, y + s * 0.35);
  ctx.bezierCurveTo(x + s * 0.95, y + s * 1.05, x - s * 0.95, y + s * 1.05, x - s * 1.0, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.02, y - s * 0.1, x - s * 0.25, y - s * 0.72, x, y - s * 1.25);
  ctx.closePath();
}

export function paint(ctx, fill, stroke = C.outline, lw = 6) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function drawGroundShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = C.shadow;
  ellipsePath(ctx, x, y, rx, ry);
  ctx.fill();
}

export function drawText(ctx, text, x, y, size, font, fill = C.cream, stroke = C.outline, strokeW = 0, align = 'center') {
  ctx.font = size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (strokeW > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeW;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// ---------------- 主角：Milky Frog 奶蛙（黄色梨形身体 · 绿眼圈黑瞳） ----------------

export function drawNaiwa(ctx, x, y, s, t, opts = {}) {
  const mood = opts.mood || 'idle';
  let laugh = opts.laugh;
  if (laugh === undefined) laugh = (mood === 'joy' || mood === 'laugh') ? 1 : 0;
  laugh = clamp(laugh, 0, 1);
  const aimX = opts.aimX || 0;
  const aimY = opts.aimY === undefined ? 0.2 : opts.aimY;
  const moving = !!opts.moving;
  const flash = opts.flash || 0;
  const pose = opts.pose || 'belly';
  const happyMood = mood === 'joy' || mood === 'laugh';
  const slank = pose === 'slank';
  const breathe = 1 + Math.sin(t * (happyMood ? 8.2 : 2.2)) * (happyMood ? 0.024 : 0.016);
  const bob = opts.bob !== undefined ? opts.bob : Math.sin(t * 2.4) * 2.2 * s;
  const step = moving ? Math.sin(t * 13.5) : 0;

  let squashX = opts.squashX === undefined ? 1 : opts.squashX;
  let squashY = opts.squashY === undefined ? breathe * (moving ? 1 + Math.abs(step) * 0.035 : 1) : opts.squashY;
  if (opts.squashX === undefined) squashX = 1 / Math.sqrt(Math.max(0.55, squashY));

  let rot = opts.rotate === undefined ? aimX * 0.05 : opts.rotate;
  if (opts.rotate === undefined) {
    if (moving) rot += Math.sin(t * 13.5) * 0.085;
    else if (mood === 'idle') rot += Math.sin(t * 0.85) * 0.035 * (Math.sin(t * 0.31 + 1) > 0 ? 1 : 0.15);
  }
  const shakeX = opts.shakeX !== undefined ? opts.shakeX
    : (happyMood && laugh > 0.8 ? Math.sin(t * 46) * 1.7 * laugh : 0);

  if (opts.shadow !== false) {
    const shY = y + (slank ? 36 : 72) * s * Math.max(0.5, squashY);
    drawGroundShadow(ctx, x, shY, (slank ? 54 : 45) * s * squashX, (slank ? 9 : 12.5) * s);
  }

  ctx.save();
  ctx.translate(x + shakeX * s, y + bob - (moving ? Math.abs(step) * 5 * s : 0) + (opts.dy || 0) * s);
  ctx.rotate(rot);
  ctx.scale(s * squashX, s * squashY);

  const col = lit('#FFD43B', flash);
  const colHi = lit('#FFE272', flash);
  const colSh = lit('#EFA51E', flash);
  const belly = lit('#FBE6BE', flash);
  const bellyEdge = lit('#DDBB82', flash);
  const hand = lit('#8E7C4B', flash);
  const handLine = '#5E4F2B';
  const LINE = C.outline;

  // 小脚
  if (!slank) {
    const footL = moving ? Math.max(0, step) * 5 : 0;
    const footR = moving ? Math.max(0, -step) * 5 : 0;
    for (const side of [-1, 1]) {
      const fy = 74 - (side < 0 ? footL : footR);
      ellipsePath(ctx, side * 22, fy, 19.5, 11.5);
      paint(ctx, colSh, LINE, 6);
      ellipsePath(ctx, side * 22 - 5, fy - 3, 6.5, 3, -0.2);
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
    }
  }

  // 黄色梨形身体（Milky Frog 经典轮廓）
  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.bezierCurveTo(25, -82, 41, -59, 47, -26);
  ctx.bezierCurveTo(56, 3, 64, 33, 58, 54);
  ctx.bezierCurveTo(51, 72, 29, 79, 0, 79);
  ctx.bezierCurveTo(-29, 79, -51, 72, -58, 54);
  ctx.bezierCurveTo(-64, 33, -56, 3, -47, -26);
  ctx.bezierCurveTo(-41, -59, -25, -82, 0, -82);
  ctx.closePath();
  paint(ctx, col, LINE, 7.5);
  ctx.beginPath();
  ctx.arc(0, 4, 50, Math.PI * 1.08, Math.PI * 1.3);
  ctx.strokeStyle = 'rgba(255,255,255,0.46)'; ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.stroke();
  ellipsePath(ctx, 34, -46, 6.5, 3.4, -0.65);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();

  // 奶白肚皮（贴合参考图的浅色大肚皮）
  ellipsePath(ctx, 0, 36, 38, 36);
  paint(ctx, belly, bellyEdge, 3.6);
  ellipsePath(ctx, -11, 25, 12, 8, -0.35);
  ctx.fillStyle = 'rgba(255,255,255,0.62)'; ctx.fill();
  if (pose === 'belly' && !happyMood) {
    ctx.beginPath();
    ctx.arc(0, 33, 4.2, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = bellyEdge; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
  }

  // 腮红
  ctx.fillStyle = mood === 'rage' ? 'rgba(255,96,96,0.6)' : 'rgba(255,138,120,0.55)';
  ellipsePath(ctx, -38, -24, 8.5, 5, -0.1); ctx.fill();
  ellipsePath(ctx, 38, -24, 8.5, 5, 0.1); ctx.fill();

  // 手臂与橄榄色小手
  const squeeze = Math.sin(t * 9) * 1.6 * laugh;
  for (const side of [-1, 1]) {
    let ex, ey;
    ctx.beginPath();
    if (pose === 'belly' || pose === 'charge') {
      ctx.moveTo(side * 48, -10);
      ctx.bezierCurveTo(side * 66, 8, side * 50, 35, side * 25, 34 + squeeze);
      ex = side * 23; ey = 35 + squeeze;
    } else if (pose === 'flail') {
      const wav = Math.sin(t * 24 + side) * 4;
      ctx.moveTo(side * 46, -12);
      ctx.bezierCurveTo(side * 64, -30, side * 78, -38 + wav, side * 88, -24 + wav);
      ex = side * 89; ey = -22 + wav;
    } else if (pose === 'droop' || pose === 'flex' || pose === 'slank') {
      ctx.moveTo(side * 50, -4);
      ctx.bezierCurveTo(side * 64, 14, side * 62, 38, side * 55, 54);
      ex = side * 55; ey = 57;
      if (pose === 'slank') {
        ctx.bezierCurveTo(side * 68, 20, side * 74, 40, side * 70, 52);
        ex = side * 70; ey = 52;
      }
    } else {
      ctx.moveTo(side * 48, -6);
      ctx.bezierCurveTo(side * 62, 12, side * 56, 36, side * 34, 38);
      ex = side * 32; ey = 38;
    }
    ctx.strokeStyle = LINE; ctx.lineWidth = 16.5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    ellipsePath(ctx, ex, ey, 11.6, 10.4, side * 0.25);
    paint(ctx, hand, LINE, 5);
    ctx.strokeStyle = handLine; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - side * 2, ey + 3); ctx.lineTo(ex + side * 2, ey + 5);
    ctx.moveTo(ex - side * 5, ey - 1); ctx.lineTo(ex - side * 1, ey + 1);
    ctx.stroke();
  }

  // 眼睛：绿色眼圈 + 黑色大瞳孔
  const eyeY = -49;
  const eyeX = 22;
  const blink = mood === 'idle' && (((t * 0.85 + 0.4) % 3.7) > 3.5);
  // 保留绿色眼圈 + 黑色瞳孔的经典辨识度：只有笑到眯眼（closeEyes）或禅意/眨眼才闭眼
  const closedHappy = mood === 'laugh' && laugh > 0.88 && opts.closeEyes === true;
  const closed = closedHappy || blink || mood === 'zen';
  for (const side of [-1, 1]) {
    const cx = side * eyeX;
    if (closed) {
      const ry = mood === 'zen' || blink ? 5.2 : 8.2;
      ellipsePath(ctx, cx, eyeY + 1, 13.2, ry);
      paint(ctx, lit('#77C26A', flash), LINE, 4.2);
      ctx.beginPath();
      if (closedHappy) {
        ctx.arc(cx, eyeY + 4, 9.5, Math.PI * 1.12, Math.PI * 1.88);
      } else {
        ctx.moveTo(cx - 8.5, eyeY + 1); ctx.quadraticCurveTo(cx, eyeY + 3.5, cx + 8.5, eyeY + 1);
      }
      ctx.strokeStyle = '#274A2C'; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.stroke();
      continue;
    }
    let rx = 13.3, ry = 14.5, prx = 7.7, pry = 8.9, pdx = aimX * 3.0, pdy = aimY * 2.4, sh = 0;
    if (mood === 'shock') { rx = 14.5; ry = 16; prx = 4.3; pry = 5.2; pdx = 0; pdy = 0; }
    else if (mood === 'rage') { ry = 11.5; prx = 9.6; pry = 10.2; pdx = 0; pdy = 0; }
    else if (mood === 'blank') { ry = 9.8; prx = 6.6; pry = 7.2; pdx = 0; pdy = 0; }
    else if (mood === 'tired') { ry = 7.6; prx = 5.8; pry = 5.2; pdx = 0; pdy = 2; }
    else if (mood === 'panic') { rx = 14.2; ry = 15.5; prx = 4.9; pry = 5.8; pdx = 0; pdy = 0; sh = Math.sin(t * 28 + side * 2) * 1.8; }
    ellipsePath(ctx, cx, eyeY, rx, ry);
    paint(ctx, lit('#77C26A', flash), LINE, 4.6);
    ellipsePath(ctx, cx, eyeY, rx - 2.8, ry - 2.9);
    ctx.strokeStyle = 'rgba(190,236,160,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
    const px = cx + pdx + sh, py = eyeY + pdy;
    ellipsePath(ctx, px, py, prx, pry);
    ctx.fillStyle = '#17141D'; ctx.fill();
    if (mood !== 'rage') {
      circlePath(ctx, px - prx * 0.32, py - pry * 0.34, Math.min(2.5, prx * 0.33));
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
    } else {
      circlePath(ctx, px - prx * 0.3, py - pry * 0.35, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    }
  }
  if (mood === 'panic' || mood === 'tired') {
    const sy = Math.sin(t * 6) * 2;
    dropletPath(ctx, 46, -68 + sy, 5.2); paint(ctx, C.sky, LINE, 3);
    if (mood === 'panic') { dropletPath(ctx, -45, -62 - sy, 4.2); paint(ctx, C.sky, LINE, 2.8); }
  }

  // 嘴巴：经典小嘴 / 狂笑大嘴 / 呆滞一字嘴
  const my = -21;
  if (mood === 'shock') {
    ellipsePath(ctx, 0, my + 1, 6.2, 8.2); paint(ctx, C.mouth, LINE, 4.8);
    ellipsePath(ctx, 0, my + 5.5, 3.4, 2.4); ctx.fillStyle = C.tongue; ctx.fill();
  } else if (mood === 'blank' || mood === 'rage' || mood === 'tired') {
    ctx.beginPath();
    ctx.moveTo(-9, my + (mood === 'tired' ? 1.5 : 0));
    ctx.quadraticCurveTo(0, my + (mood === 'rage' ? 2 : 0.6), 9, my + (mood === 'tired' ? 1.5 : 0));
    ctx.strokeStyle = '#5A3A1E'; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.stroke();
  } else if (mood === 'sad') {
    ctx.beginPath();
    ctx.moveTo(-9, my + 2); ctx.quadraticCurveTo(0, my - 5, 9, my + 2);
    ctx.strokeStyle = '#5A3A1E'; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.stroke();
  } else if (mood === 'zen') {
    ctx.beginPath();
    ctx.moveTo(-8, my); ctx.quadraticCurveTo(0, my + 4, 8, my);
    ctx.strokeStyle = '#5A3A1E'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
  } else if (happyMood || laugh > 0.35) {
    const mw = 13 + 12 * laugh;
    const mh = 4.5 + 13.5 * laugh;
    ellipsePath(ctx, 0, my + 2, mw, mh);
    paint(ctx, C.mouth, LINE, 5.2);
    ellipsePath(ctx, 0, my + 2 + mh * 0.42, mw * 0.58, Math.max(2.2, mh * 0.38));
    ctx.fillStyle = C.tongue; ctx.fill();
    if (laugh > 0.7) {
      ctx.beginPath();
      ctx.arc(0, my + 2, mw * 0.74, Math.PI * 0.16, Math.PI * 0.84);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
    }
  } else {
    const grin = Math.sin(t * 0.8 + 0.6) > 0.45;
    ctx.beginPath();
    ctx.moveTo(-9, my);
    ctx.quadraticCurveTo(0, my + (grin ? 4.8 : 2.4), 9, my);
    ctx.strokeStyle = '#5A3A1E'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
    if (grin) {
      ellipsePath(ctx, 0, my + 4.2, 4.6, 2.6);
      ctx.fillStyle = C.tongue; ctx.fill();
    }
  }

  if (laugh > 0.35 && opts.sparks !== false) {
    ctx.strokeStyle = 'rgba(43,33,64,0.5)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    const k = 1 + Math.sin(t * 12) * 0.15;
    ctx.beginPath();
    ctx.moveTo(-68, -34); ctx.lineTo(-77 - 2 * k, -41 - 2 * k);
    ctx.moveTo(-74, -12); ctx.lineTo(-84 - 2 * k, -12);
    ctx.moveTo(68, -36); ctx.lineTo(77 + 2 * k, -43 - 2 * k);
    ctx.moveTo(74, -14); ctx.lineTo(84 + 2 * k, -14);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------- 圆滚滚的敌人 ----------------

function drawEyes(ctx, x1, x2, y, r, faceX, faceY, col = C.outline, lw = 3.5) {
  for (const cx of [x1, x2]) {
    circlePath(ctx, cx, y, r);
    paint(ctx, C.white, C.outline, lw);
    circlePath(ctx, cx + faceX * r * 0.34, y + faceY * r * 0.34, r * 0.46);
    ctx.fillStyle = col;
    ctx.fill();
    circlePath(ctx, cx + faceX * r * 0.34 - r * 0.16, y + faceY * r * 0.34 - r * 0.16, r * 0.16);
    ctx.fillStyle = C.white;
    ctx.fill();
  }
}

function drawSour(ctx, e, u, flash, t) {
  const col = lit('#9B7BFF', flash);
  const colDark = lit('#7B5BE6', flash);
  drawGroundShadow(ctx, e.x, e.y + u * 1.05, u * 0.86, u * 0.28);
  const hop = Math.abs(Math.sin(e.anim * 1.5 + e.phase)) * u * 0.22;
  ctx.save();
  ctx.translate(e.x, e.y - hop + u * 0.04);

  // 小叶芽
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.9);
  ctx.quadraticCurveTo(u * 0.05, -u * 1.2, u * 0.16, -u * 1.28);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.15; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = lit(C.green, flash); ctx.lineWidth = u * 0.07; ctx.stroke();
  ellipsePath(ctx, u * 0.3, -u * 1.24, u * 0.26, u * 0.14, 0.5);
  paint(ctx, lit(C.green, flash), C.outline, u * 0.11);

  // 小脚
  ellipsePath(ctx, -u * 0.42, u * 0.94, u * 0.28, u * 0.17);
  paint(ctx, colDark, C.outline, u * 0.15);
  ellipsePath(ctx, u * 0.42, u * 0.94, u * 0.28, u * 0.17);
  paint(ctx, colDark, C.outline, u * 0.15);

  // 身体
  ellipsePath(ctx, 0, 0, u * 1.0, u * 0.97);
  paint(ctx, col, C.outline, u * 0.19);
  ellipsePath(ctx, 0, u * 0.42, u * 0.56, u * 0.36);
  ctx.fillStyle = lit('#C9B8FF', flash);
  ctx.fill();
  // 高光
  ellipsePath(ctx, -u * 0.45, -u * 0.52, u * 0.26, u * 0.14, -0.55);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();

  // 眼睛（一大一小，呆呆的）
  drawEyes(ctx, -u * 0.34, u * 0.36, -u * 0.18, u * 0.31, e.faceX, e.faceY);
  // 小眉毛
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.12; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.56, -u * 0.52); ctx.lineTo(-u * 0.24, -u * 0.42);
  ctx.moveTo(u * 0.56, -u * 0.52); ctx.lineTo(u * 0.26, -u * 0.42);
  ctx.stroke();
  // 小嘴 + 一颗牙
  ctx.beginPath();
  ctx.arc(0, u * 0.26, u * 0.2, Math.PI * 0.12, Math.PI * 0.88);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.11; ctx.lineCap = 'round'; ctx.stroke();
  rr(ctx, -u * 0.09, u * 0.4, u * 0.18, u * 0.16, u * 0.04);
  paint(ctx, C.cream, C.outline, u * 0.08);
  ctx.restore();
}

function drawShroom(ctx, e, u, flash, t) {
  const hop = Math.abs(Math.sin(e.anim * 4.2 + e.phase));
  drawGroundShadow(ctx, e.x, e.y + u * 1.0, u * 0.82, u * 0.24);
  ctx.save();
  ctx.translate(e.x, e.y - hop * u * 0.5);
  const col = lit('#FF8A5C', flash);
  const colStem = lit('#FFF0D2', flash);

  // 小运动鞋
  ellipsePath(ctx, -u * 0.36, u * 0.94, u * 0.3, u * 0.18);
  paint(ctx, lit('#45C8D8', flash), C.outline, u * 0.16);
  ellipsePath(ctx, u * 0.36, u * 0.94, u * 0.3, u * 0.18);
  paint(ctx, lit('#45C8D8', flash), C.outline, u * 0.16);
  ctx.strokeStyle = C.cream; ctx.lineWidth = u * 0.08; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.5, u * 0.94); ctx.lineTo(-u * 0.22, u * 0.94); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.22, u * 0.94); ctx.lineTo(u * 0.5, u * 0.94); ctx.stroke();

  // 菌柄身体
  rr(ctx, -u * 0.56, -u * 0.25, u * 1.12, u * 1.14, u * 0.44);
  paint(ctx, colStem, C.outline, u * 0.18);

  // 眼睛和坚定的嘴
  drawEyes(ctx, -u * 0.24, u * 0.24, u * 0.24, u * 0.2, e.faceX, e.faceY, C.outline, u * 0.1);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.1; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.42, u * 0.02); ctx.lineTo(-u * 0.14, u * 0.1);
  ctx.moveTo(u * 0.42, u * 0.02); ctx.lineTo(u * 0.14, u * 0.1);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, u * 0.52, u * 0.13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();

  // 大菌盖
  ctx.beginPath();
  ctx.moveTo(-u * 1.16, -u * 0.1);
  ctx.bezierCurveTo(-u * 1.2, -u * 0.95, -u * 0.55, -u * 1.22, 0, -u * 1.22);
  ctx.bezierCurveTo(u * 0.55, -u * 1.22, u * 1.2, -u * 0.95, u * 1.16, -u * 0.1);
  ctx.quadraticCurveTo(0, u * 0.16, -u * 1.16, -u * 0.1);
  ctx.closePath();
  paint(ctx, col, C.outline, u * 0.19);
  // 菌盖斑点
  ellipsePath(ctx, -u * 0.52, -u * 0.62, u * 0.24, u * 0.19, -0.3);
  paint(ctx, lit(C.cream, flash), C.outline, u * 0.09);
  ellipsePath(ctx, u * 0.42, -u * 0.72, u * 0.3, u * 0.22, 0.25);
  paint(ctx, lit(C.cream, flash), C.outline, u * 0.09);
  ellipsePath(ctx, u * 0.02, -u * 0.38, u * 0.16, u * 0.12);
  paint(ctx, lit(C.cream, flash), C.outline, u * 0.08);
  ellipsePath(ctx, -u * 0.62, -u * 0.84, u * 0.16, u * 0.08, -0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  ctx.restore();
}

function drawPig(ctx, e, u, flash, t) {
  const col = lit('#FF8FB1', flash);
  const colDark = lit('#E06088', flash);
  drawGroundShadow(ctx, e.x, e.y + u * 1.02, u * 0.98, u * 0.3);
  const waddle = Math.sin(e.anim * 7 + e.phase) * 0.035;
  ctx.save();
  ctx.translate(e.x, e.y + u * 0.04);
  ctx.rotate(waddle);

  // 蹄子
  ellipsePath(ctx, -u * 0.55, u * 0.96, u * 0.3, u * 0.19);
  paint(ctx, colDark, C.outline, u * 0.15);
  ellipsePath(ctx, u * 0.55, u * 0.96, u * 0.3, u * 0.19);
  paint(ctx, colDark, C.outline, u * 0.15);

  // 小卷尾
  ctx.beginPath();
  ctx.arc(u * 1.0, u * 0.08, u * 0.2, Math.PI * 0.2, Math.PI * 1.7);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.18; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = u * 0.08; ctx.stroke();

  // 耳朵
  ellipsePath(ctx, -u * 0.7, -u * 0.68, u * 0.28, u * 0.34, -0.5);
  paint(ctx, col, C.outline, u * 0.16);
  ellipsePath(ctx, u * 0.7, -u * 0.68, u * 0.28, u * 0.34, 0.5);
  paint(ctx, col, C.outline, u * 0.16);
  ellipsePath(ctx, -u * 0.7, -u * 0.66, u * 0.13, u * 0.18, -0.5);
  ctx.fillStyle = C.pinkDark; ctx.fill();
  ellipsePath(ctx, u * 0.7, -u * 0.66, u * 0.13, u * 0.18, 0.5);
  ctx.fill();

  // 圆滚滚身体
  ellipsePath(ctx, 0, 0, u * 1.08, u * 0.96);
  paint(ctx, col, C.outline, u * 0.16);
  ellipsePath(ctx, -u * 0.48, -u * 0.52, u * 0.3, u * 0.15, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();

  // 腮红
  ctx.fillStyle = 'rgba(255,92,120,0.35)';
  ellipsePath(ctx, -u * 0.72, u * 0.12, u * 0.16, u * 0.11); ctx.fill();
  ellipsePath(ctx, u * 0.72, u * 0.12, u * 0.16, u * 0.11); ctx.fill();

  // 眼睛 + 凶凶的眉毛
  drawEyes(ctx, -u * 0.4, u * 0.4, -u * 0.3, u * 0.24, e.faceX, e.faceY, C.outline, u * 0.1);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.14; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.68, -u * 0.68); ctx.lineTo(-u * 0.22, -u * 0.52);
  ctx.moveTo(u * 0.68, -u * 0.68); ctx.lineTo(u * 0.22, -u * 0.52);
  ctx.stroke();

  // 大猪鼻
  ellipsePath(ctx, 0, u * 0.22, u * 0.45, u * 0.34);
  paint(ctx, lit('#FFC2D6', flash), C.outline, u * 0.13);
  ellipsePath(ctx, -u * 0.16, u * 0.22, u * 0.08, u * 0.12);
  ctx.fillStyle = C.outline; ctx.fill();
  ellipsePath(ctx, u * 0.16, u * 0.22, u * 0.08, u * 0.12);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, u * 0.62, u * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.1; ctx.lineCap = 'round'; ctx.stroke();
  // 一颗小虎牙
  ctx.beginPath();
  ctx.moveTo(-u * 0.15, u * 0.62); ctx.lineTo(-u * 0.09, u * 0.78); ctx.lineTo(-u * 0.02, u * 0.64);
  ctx.closePath();
  paint(ctx, C.cream, C.outline, u * 0.07);
  ctx.restore();
}

function drawBee(ctx, e, u, flash, t) {
  const hover = Math.sin(e.anim * 3 + e.phase) * u * 0.16;
  drawGroundShadow(ctx, e.x, e.y + u * 1.22, u * 0.62, u * 0.2);
  ctx.save();
  ctx.translate(e.x, e.y - u * 0.15 + hover);
  // 小翅膀
  const flap = Math.sin(t * 34 + e.phase) * 0.35;
  ellipsePath(ctx, -u * 0.62, -u * 0.72, u * 0.42, u * 0.7, -0.55 + flap);
  paint(ctx, 'rgba(205,240,255,0.86)', C.outline, u * 0.11);
  ellipsePath(ctx, u * 0.62, -u * 0.72, u * 0.42, u * 0.7, 0.55 - flap);
  paint(ctx, 'rgba(205,240,255,0.86)', C.outline, u * 0.11);

  const col = lit('#FFD43B', flash);
  // 尾针
  ctx.beginPath();
  ctx.moveTo(-u * 0.14, u * 0.82); ctx.lineTo(0, u * 1.16); ctx.lineTo(u * 0.14, u * 0.82);
  ctx.closePath();
  paint(ctx, lit('#6A4A9C', flash), C.outline, u * 0.12);

  // 身体
  ellipsePath(ctx, 0, 0, u * 1.0, u * 0.92);
  paint(ctx, col, C.outline, u * 0.18);
  // 条纹（收在身体椭圆内部）
  rr(ctx, -u * 0.48, -u * 0.26, u * 0.24, u * 0.52, u * 0.12);
  ctx.fillStyle = lit('#4A3568', flash); ctx.fill();
  rr(ctx, u * 0.24, -u * 0.32, u * 0.24, u * 0.64, u * 0.12);
  ctx.fill();
  // 触角
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.22, -u * 0.82); ctx.quadraticCurveTo(-u * 0.42, -u * 1.14, -u * 0.24, -u * 1.24);
  ctx.moveTo(u * 0.22, -u * 0.82); ctx.quadraticCurveTo(u * 0.42, -u * 1.14, u * 0.24, -u * 1.24);
  ctx.stroke();
  circlePath(ctx, -u * 0.24, -u * 1.24, u * 0.1);
  paint(ctx, col, C.outline, u * 0.08);
  circlePath(ctx, u * 0.24, -u * 1.24, u * 0.1);
  paint(ctx, col, C.outline, u * 0.08);

  drawEyes(ctx, -u * 0.27, u * 0.27, -u * 0.2, u * 0.27, e.faceX, e.faceY, C.outline, u * 0.11);
  // 生气的嘴
  ctx.beginPath();
  ctx.arc(0, u * 0.38, u * 0.16, Math.PI * 1.15, Math.PI * 1.85);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.1; ctx.lineCap = 'round'; ctx.stroke();
  // 蓄力提示
  if (e.castT > 0) {
    circlePath(ctx, 0, u * 0.52, u * 0.2 + e.castT * u * 0.7);
    paint(ctx, 'rgba(255,107,122,0.85)', C.outline, u * 0.09);
  } else {
    ellipsePath(ctx, 0, u * 0.56, u * 0.15, u * 0.1);
    ctx.fillStyle = C.mouth; ctx.fill();
  }
  ctx.restore();
}

function drawPuffer(ctx, e, u, flash, t) {
  const inflate = e.action && e.action.kind === 'inflate' ? 1 - e.action.t / e.action.dur : 0;
  const pulse = 1 + inflate * 0.26 + (inflate > 0 ? Math.sin(t * 42) * 0.025 : Math.sin(e.anim * 2.4) * 0.02);
  const col = lit('#45C8D8', flash);
  drawGroundShadow(ctx, e.x, e.y + u * 1.05, u * 0.95, u * 0.28);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(pulse, pulse);

  // 圆钝的刺
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n + 0.15;
    const bx = Math.cos(a) * u * 0.95;
    const by = Math.sin(a) * u * 0.95;
    const tx = Math.cos(a) * u * 1.24;
    const ty = Math.sin(a) * u * 1.24;
    const nx = -Math.sin(a) * u * 0.16;
    const ny = Math.cos(a) * u * 0.16;
    ctx.beginPath();
    ctx.moveTo(bx + nx, by + ny);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx - nx, by - ny);
    ctx.closePath();
    paint(ctx, lit('#8FE9F2', flash), C.outline, u * 0.1);
  }
  // 身体
  ellipsePath(ctx, 0, 0, u * 1.0, u * 0.96);
  paint(ctx, col, C.outline, u * 0.16);
  ellipsePath(ctx, 0, u * 0.34, u * 0.62, u * 0.44);
  ctx.fillStyle = lit('#BDF4F8', flash); ctx.fill();
  ellipsePath(ctx, -u * 0.45, -u * 0.5, u * 0.26, u * 0.14, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
  // 小侧鳍
  ellipsePath(ctx, -u * 0.96, u * 0.06, u * 0.22, u * 0.34, -0.4);
  paint(ctx, lit('#7FE3F0', flash), C.outline, u * 0.12);
  ellipsePath(ctx, u * 0.96, u * 0.06, u * 0.22, u * 0.34, 0.4);
  paint(ctx, lit('#7FE3F0', flash), C.outline, u * 0.12);

  drawEyes(ctx, -u * 0.36, u * 0.36, -u * 0.24, u * 0.26, e.faceX, e.faceY, C.outline, u * 0.11);
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.68, -u * 0.6); ctx.lineTo(-u * 0.2, -u * 0.48);
  ctx.moveTo(u * 0.68, -u * 0.6); ctx.lineTo(u * 0.2, -u * 0.48);
  ctx.stroke();
  // 嘟起的嘴
  ellipsePath(ctx, 0, u * 0.44, u * 0.19, u * 0.15);
  paint(ctx, lit('#FF8FB1', flash), C.outline, u * 0.1);
  if (inflate > 0) {
    // 鼓气蓄力环
    ctx.strokeStyle = 'rgba(255,107,122,0.95)';
    ctx.lineWidth = u * 0.12;
    ctx.setLineDash([u * 0.28, u * 0.2]);
    circlePath(ctx, 0, 0, u * (1.42 + Math.sin(t * 16) * 0.04));
    ctx.stroke();
    ctx.setLineDash([]);
    dropletPath(ctx, -u * 0.72, -u * 0.82, u * 0.17);
    paint(ctx, C.sky, C.outline, u * 0.08);
  }
  ctx.restore();
}

// ---------------- Boss：奶氏大哥 · 肌肉奶蛙王 ----------------

export function drawKing(ctx, e, t) {
  const u = e.r;
  const flash = e.hitFlash || 0;
  const act = e.action;
  const enraged = !!e.enraged;
  let swell = 1 + Math.sin(e.anim * 3) * 0.018;
  let open = 0;
  let flex = 0;
  if (act) {
    const prog = clamp(1 - act.t / act.dur, 0, 1);
    if (act.kind === 'ring') { swell += prog * 0.09 + Math.sin(t * 30) * 0.016; open = 0.72 + prog * 0.28; flex = prog; }
    else if (act.kind === 'slam') { swell += prog * 0.05; open = 0.32 + prog * 0.25; flex = prog; }
    else if (act.kind === 'volley') { open = prog; }
    else if (act.kind === 'summon') { open = 0.4 + Math.sin(t * 22) * 0.2; }
  }
  if (enraged) swell += Math.sin(t * 12) * 0.02;
  const sq = e.squashT > 0 ? clamp(e.squashT / 0.09, 0, 1) * 0.035 : 0;

  drawGroundShadow(ctx, e.x, e.y + u * 0.98, u * 1.16, u * 0.32);
  ctx.save();
  ctx.translate(e.x, e.y + u * 0.02);
  ctx.scale(swell * (1 + sq), swell * (1 - sq));

  const LINE = C.outline;
  const ow = 8.5;
  const bodyCol = lit(enraged ? '#FFC52E' : '#FFCF3A', flash);
  const bodyDark = lit('#EBA42A', flash);
  const bellyCol = lit('#FFE9C2', flash);
  const bellyEdge = lit('#DDB57D', flash);
  const eyeGreen = lit('#77C26A', flash);
  const eyeRim = 'rgba(190,236,160,0.92)';
  const handCol = lit('#8E7C4B', flash);

  // 紫色金边披风
  ellipsePath(ctx, 0, u * 0.2, u * 1.24, u * 0.96);
  paint(ctx, lit('#7C4FE0', flash), LINE, ow * 1.15);
  for (let i = -2; i <= 2; i++) {
    circlePath(ctx, i * u * 0.44, u * 1.02 - Math.abs(i) * u * 0.04, u * 0.1);
    paint(ctx, C.gold, LINE, ow * 0.55);
  }
  ctx.beginPath(); ctx.arc(0, u * 0.18, u * 1.06, Math.PI * 0.2, Math.PI * 0.8);
  ctx.strokeStyle = 'rgba(255,215,90,0.75)'; ctx.lineWidth = u * 0.05; ctx.lineCap = 'round'; ctx.stroke();

  // 大脚
  for (const side of [-1, 1]) {
    ellipsePath(ctx, side * u * 0.64, u * 0.93, u * 0.4, u * 0.2);
    paint(ctx, bodyDark, LINE, ow);
  }

  // 大金叉（右手举着）
  ctx.save();
  ctx.translate(u * 1.1, u * 0.1);
  ctx.rotate(-0.58 + Math.sin(t * 3) * 0.04 + flex * 0.25);
  rr(ctx, -u * 0.055, -u * 0.52, u * 0.11, u * 0.86, u * 0.055);
  paint(ctx, C.gold, LINE, ow);
  rr(ctx, -u * 0.22, -u * 0.88, u * 0.44, u * 0.22, u * 0.09);
  paint(ctx, C.gold, LINE, ow);
  for (let i = -1; i <= 1; i++) {
    rr(ctx, i * u * 0.13 - u * 0.038, -u * 1.12, u * 0.076, u * 0.28, u * 0.038);
    paint(ctx, C.gold, LINE, ow * 0.75);
  }
  ctx.restore();

  // 粗壮手臂（两侧秀二头肌）
  const flexPulse = 1 + Math.sin(t * 2.6) * 0.03 + flex * 0.1;
  for (const side of [-1, 1]) {
    const dir = side;
    ellipsePath(ctx, dir * u * 1.06, -u * 0.02, u * 0.32 * flexPulse, u * 0.4 * flexPulse, dir * 0.5);
    paint(ctx, bodyCol, LINE, ow * 1.05);
    ellipsePath(ctx, dir * u * 1.0, u * 0.42, u * 0.25, u * 0.3, -dir * 0.35);
    paint(ctx, bodyDark, LINE, ow * 0.95);
    ellipsePath(ctx, dir * u * 0.96, u * 0.66, u * 0.21, u * 0.19, dir * 0.15);
    paint(ctx, handCol, LINE, ow * 0.9);
    ctx.beginPath();
    ctx.arc(dir * u * 1.1, u * 0.02, u * 0.17, dir > 0 ? Math.PI * 0.75 : Math.PI * 0.05, dir > 0 ? Math.PI * 1.25 : Math.PI * 0.55);
    ctx.strokeStyle = 'rgba(43,33,64,0.4)'; ctx.lineWidth = u * 0.035; ctx.lineCap = 'round'; ctx.stroke();
    ellipsePath(ctx, dir * u * 1.06 - u * 0.08, -u * 0.16, u * 0.12, u * 0.06, -0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.36)'; ctx.fill();
  }

  // 黄色梨形巨躯
  ctx.beginPath();
  ctx.moveTo(0, -u * 1.0);
  ctx.bezierCurveTo(u * 0.42, -u * 1.0, u * 0.74, -u * 0.66, u * 0.82, -u * 0.16);
  ctx.bezierCurveTo(u * 0.94, u * 0.26, u * 0.9, u * 0.74, u * 0.52, u * 0.92);
  ctx.bezierCurveTo(u * 0.28, u * 1.0, -u * 0.28, u * 1.0, -u * 0.52, u * 0.92);
  ctx.bezierCurveTo(-u * 0.9, u * 0.74, -u * 0.94, u * 0.26, -u * 0.82, -u * 0.16);
  ctx.bezierCurveTo(-u * 0.74, -u * 0.66, -u * 0.42, -u * 1.0, 0, -u * 1.0);
  ctx.closePath();
  paint(ctx, bodyCol, LINE, ow * 1.15);
  ellipsePath(ctx, -u * 0.36, -u * 0.58, u * 0.26, u * 0.13, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.36)'; ctx.fill();

  // 奶油大肚皮 + 腹肌线
  ellipsePath(ctx, 0, u * 0.38, u * 0.58, u * 0.48);
  paint(ctx, bellyCol, bellyEdge, ow * 0.55);
  ellipsePath(ctx, -u * 0.2, u * 0.22, u * 0.16, u * 0.08, -0.3);
  ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,100,0.65)'; ctx.lineWidth = u * 0.045; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, u * 0.08); ctx.lineTo(0, u * 0.64);
  ctx.moveTo(-u * 0.3, u * 0.28); ctx.quadraticCurveTo(0, u * 0.36, u * 0.3, u * 0.28);
  ctx.moveTo(-u * 0.27, u * 0.48); ctx.quadraticCurveTo(0, u * 0.55, u * 0.27, u * 0.48);
  ctx.stroke();

  // 绿色眼圈 + 黑瞳（奶氏家族同款脸）
  const eyeY = -u * 0.58;
  const eyeX = u * 0.4;
  const pupilCol = '#17141D';
  const shake = enraged ? Math.sin(t * 24) * u * 0.014 : 0;
  for (const side of [-1, 1]) {
    ellipsePath(ctx, side * eyeX, eyeY, u * 0.27, u * 0.28);
    paint(ctx, eyeGreen, LINE, ow * 0.95);
    ellipsePath(ctx, side * eyeX, eyeY, u * 0.215, u * 0.225);
    ctx.strokeStyle = eyeRim; ctx.lineWidth = u * 0.04; ctx.stroke();
    const ps = enraged ? 0.78 : 1;
    ellipsePath(ctx, side * eyeX + (e.faceX || 0) * u * 0.08 + shake, eyeY + (e.faceY || 0) * u * 0.06 + u * 0.01, u * 0.155 * ps, u * 0.185 * ps);
    ctx.fillStyle = pupilCol; ctx.fill();
    circlePath(ctx, side * eyeX - u * 0.05 + (e.faceX || 0) * u * 0.08, eyeY - u * 0.07 + (e.faceY || 0) * u * 0.06, u * 0.042);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  }
  ctx.strokeStyle = LINE; ctx.lineWidth = u * 0.095; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.74, -u * 0.97); ctx.lineTo(-u * 0.14, -u * 0.8);
  ctx.moveTo(u * 0.74, -u * 0.97); ctx.lineTo(u * 0.14, -u * 0.8);
  ctx.stroke();

  ctx.fillStyle = enraged ? 'rgba(255,90,90,0.5)' : 'rgba(255,140,120,0.42)';
  ellipsePath(ctx, -u * 0.62, -u * 0.22, u * 0.14, u * 0.09, -0.15); ctx.fill();
  ellipsePath(ctx, u * 0.62, -u * 0.22, u * 0.14, u * 0.09, 0.15); ctx.fill();

  // 嘴
  if (open > 0.05) {
    const mw = u * (0.34 + 0.1 * open);
    const mh = u * (0.08 + 0.26 * open);
    ellipsePath(ctx, 0, -u * 0.18 + mh * 0.25, mw, mh);
    paint(ctx, C.mouth, LINE, ow * 0.95);
    ellipsePath(ctx, 0, -u * 0.18 + mh * 0.25 + mh * 0.45, mw * 0.56, mh * 0.34);
    ctx.fillStyle = C.tongue; ctx.fill();
    for (const tx of [-0.17, 0.17]) {
      ellipsePath(ctx, tx * u, -u * 0.18 - mh * 0.3, u * 0.05, u * 0.08);
      paint(ctx, C.cream, LINE, ow * 0.5);
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(-u * 0.28, -u * 0.18);
    ctx.quadraticCurveTo(0, -u * 0.1, u * 0.28, -u * 0.18);
    ctx.strokeStyle = '#5A3A1E'; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round'; ctx.stroke();
  }

  // 金皇冠（歪戴）
  ctx.save();
  ctx.translate(u * 0.04, -u * 1.12);
  ctx.rotate(0.13 + (enraged ? Math.sin(t * 16) * 0.045 : Math.sin(t * 2.2) * 0.015));
  ctx.beginPath();
  ctx.moveTo(-u * 0.44, u * 0.16);
  ctx.lineTo(-u * 0.5, -u * 0.26);
  ctx.lineTo(-u * 0.22, -u * 0.06);
  ctx.lineTo(0, -u * 0.38);
  ctx.lineTo(u * 0.22, -u * 0.06);
  ctx.lineTo(u * 0.5, -u * 0.26);
  ctx.lineTo(u * 0.44, u * 0.16);
  ctx.closePath();
  paint(ctx, C.gold, LINE, ow * 0.9);
  rr(ctx, -u * 0.44, u * 0.04, u * 0.88, u * 0.16, u * 0.08);
  paint(ctx, C.yellowHi, LINE, ow * 0.8);
  circlePath(ctx, 0, -u * 0.4, u * 0.095);
  paint(ctx, enraged ? C.coral : C.sky, LINE, ow * 0.65);
  circlePath(ctx, -u * 0.48, -u * 0.28, u * 0.07);
  paint(ctx, C.cream, LINE, ow * 0.65);
  circlePath(ctx, u * 0.48, -u * 0.28, u * 0.07);
  paint(ctx, C.cream, LINE, ow * 0.65);
  ctx.restore();

  if (enraged) {
    for (const p of [[-0.92, -0.95, 0], [0.92, -0.9, 0.6]]) {
      const ph = (t * 1.8 + p[2]) % 1;
      const px = p[0] * u + Math.sin(t * 6 + p[2] * 5) * u * 0.04;
      const py = p[1] * u - ph * u * 0.3;
      const sz = u * (0.12 + ph * 0.08);
      circlePath(ctx, px, py, sz);
      paint(ctx, 'rgba(255,247,227,0.92)', LINE, ow * 0.8);
      circlePath(ctx, px - sideSign(px) * sz * 0.7, py + sz * 0.1, sz * 0.62);
      paint(ctx, 'rgba(255,247,227,0.92)', LINE, ow * 0.7);
    }
  }
  ctx.restore();
}

function sideSign(v) { return v >= 0 ? 1 : -1; }

export function drawEnemy(ctx, e, t) {
  const u = e.r;
  const flash = e.hitFlash || 0;
  ctx.save();
  // 受击压扁：从脚底往上弹一下
  if (e.squashT > 0) {
    const sq = clamp(e.squashT / 0.17, 0, 1);
    ctx.translate(e.x, e.y + u * 0.95);
    ctx.scale(1 + 0.17 * sq, 1 - 0.15 * sq);
    ctx.translate(-e.x, -(e.y + u * 0.95));
  }
  if (e.spawnPop > 0) {
    const k = 1 - e.spawnPop / 0.25;
    const s = 0.55 + k * 0.45 + Math.sin(k * Math.PI) * 0.12;
    ctx.translate(e.x, e.y);
    ctx.scale(s, s);
    ctx.translate(-e.x, -e.y);
    drawEnemyBody(ctx, e, u, flash, t);
    ctx.restore();
    return;
  }
  drawEnemyBody(ctx, e, u, flash, t);
  ctx.restore();
}

function drawEnemyBody(ctx, e, u, flash, t) {
  if (e.type === 'sour') drawSour(ctx, e, u, flash, t);
  else if (e.type === 'shroom') drawShroom(ctx, e, u, flash, t);
  else if (e.type === 'pig') drawPig(ctx, e, u, flash, t);
  else if (e.type === 'bee') drawBee(ctx, e, u, flash, t);
  else if (e.type === 'puffer') drawPuffer(ctx, e, u, flash, t);
  else if (e.type === 'king') drawKing(ctx, e, t);
}

// 地面预警（Boss 跳震 / 蓄力环 / 河豚鼓气）
export function drawTelegraph(ctx, e, t) {
  const u = e.r;
  if (e.type === 'king' && e.action) {
    const act = e.action;
    const prog = clamp(1 - act.t / act.dur, 0, 1);
    if (act.kind === 'slam') {
      const R = 270;
      circlePath(ctx, e.x, e.y, R);
      ctx.fillStyle = 'rgba(255,92,122,' + (0.08 + prog * 0.14).toFixed(3) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,92,122,' + (0.55 + prog * 0.4).toFixed(3) + ')';
      ctx.lineWidth = 10;
      ctx.setLineDash([26, 18]);
      ctx.stroke();
      ctx.setLineDash([]);
      circlePath(ctx, e.x, e.y, R * prog);
      ctx.strokeStyle = 'rgba(255,247,227,0.9)';
      ctx.lineWidth = 8;
      ctx.stroke();
      circlePath(ctx, e.x, e.y, R);
      ctx.strokeStyle = C.outline;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (act.kind === 'ring') {
      const R = u * (1.35 + prog * 0.55);
      circlePath(ctx, e.x, e.y, R);
      ctx.strokeStyle = 'rgba(255,247,227,' + (0.35 + prog * 0.5).toFixed(3) + ')';
      ctx.lineWidth = 12;
      ctx.setLineDash([18, 16]);
      ctx.stroke();
      ctx.setLineDash([]);
      circlePath(ctx, e.x, e.y, u * (1.2 + prog * 0.25));
      ctx.strokeStyle = 'rgba(56,168,90,0.85)';
      ctx.lineWidth = 6;
      ctx.stroke();
    } else if (act.kind === 'summon') {
      for (let i = 0; i < 4; i++) {
        const a = t * 2 + (i * Math.PI) / 2;
        starPath(ctx, e.x + Math.cos(a) * u * 1.45, e.y + Math.sin(a) * u * 1.45, u * 0.18, u * 0.08, 5, a);
        paint(ctx, 'rgba(255,247,227,' + (0.5 + prog * 0.4).toFixed(3) + ')', C.outline, 4);
      }
    }
  } else if (e.type === 'puffer' && e.action) {
    const prog = clamp(1 - e.action.t / e.action.dur, 0, 1);
    circlePath(ctx, e.x, e.y, u * (1.65 + Math.sin(t * 18) * 0.06));
    ctx.strokeStyle = 'rgba(255,107,122,' + (0.5 + prog * 0.45).toFixed(3) + ')';
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 12]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// ---------------- 子弹 / 掉落物 / 粒子 ----------------

export function drawPlayerBullet(ctx, b, t) {
  const sp = Math.hypot(b.vx, b.vy) || 1;
  const ux = b.vx / sp;
  const uy = b.vy / sp;
  // 圆润的弹性飞行轨迹：视觉上左右轻弹，判定仍走真实坐标
  const vr = b.r * 1.14;
  const wob = Math.sin(t * 17 + (b.wobble || b.spin * 2)) * vr * 0.24;
  const x = b.x - uy * wob;
  const y = b.y + ux * wob;
  const pulse = 1 + Math.sin(t * 22 + (b.wobble || 0)) * 0.07;

  // 奶泡拖尾
  ctx.fillStyle = 'rgba(255,250,236,0.32)';
  circlePath(ctx, x - ux * vr * 1.3, y - uy * vr * 1.3, vr * 0.78); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,236,0.16)';
  circlePath(ctx, x - ux * vr * 2.5, y - uy * vr * 2.5, vr * 0.54); ctx.fill();

  // 奶泡本体
  const rr0 = vr * pulse;
  circlePath(ctx, x, y, rr0);
  paint(ctx, b.explode > 0 ? '#FFE6B8' : '#FFFDF4', C.outline, 4.2);
  // 内部淡奶黄
  circlePath(ctx, x, y, rr0 * 0.64);
  ctx.fillStyle = b.explode > 0 ? 'rgba(255,155,74,0.5)' : 'rgba(255,212,59,0.45)';
  ctx.fill();
  // 高光
  ellipsePath(ctx, x - rr0 * 0.34, y - rr0 * 0.38, rr0 * 0.3, rr0 * 0.18, -0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
  circlePath(ctx, x + rr0 * 0.42, y + rr0 * 0.36, rr0 * 0.11);
  ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
  // 中心小星星
  starPath(ctx, x, y, rr0 * 0.44, rr0 * 0.2, 4, b.spin);
  ctx.fillStyle = b.manual ? '#FF9B4A' : '#FFC83D';
  ctx.fill();
  if (b.pierce > 0) {
    circlePath(ctx, x, y, rr0 + 2.5);
    ctx.strokeStyle = 'rgba(127,227,196,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

export function drawEnemyBullet(ctx, b, t) {
  const sp = Math.hypot(b.vx, b.vy) || 1;
  const ux = b.vx / sp;
  const uy = b.vy / sp;
  let fill = '#8A5CF6';
  let core = '#F0E4FF';
  if (b.color === 'green') { fill = '#6B3FA0'; core = '#C8F36A'; }
  else if (b.color === 'teal') { fill = '#FF7A4D'; core = '#FFE6B8'; }
  ctx.fillStyle = 'rgba(43,33,64,0.18)';
  circlePath(ctx, b.x - ux * b.r * 1.1, b.y - uy * b.r * 1.1, b.r * 0.8); ctx.fill();
  circlePath(ctx, b.x, b.y, b.r);
  paint(ctx, fill, C.outline, 3.6);
  circlePath(ctx, b.x - b.r * 0.18, b.y - b.r * 0.2, b.r * 0.44);
  ctx.fillStyle = core; ctx.fill();
  ellipsePath(ctx, b.x - b.r * 0.34, b.y - b.r * 0.38, b.r * 0.26, b.r * 0.15, -0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
}

export function drawPickup(ctx, pk, t) {
  const bob = Math.sin(pk.bob) * 4;
  if (pk.type === 'heart') {
    const pulse = 1 + Math.sin(pk.bob * 1.5) * 0.08;
    drawGroundShadow(ctx, pk.x, pk.y + 18, 12, 4);
    heartPath(ctx, pk.x, pk.y + bob, 13 * pulse);
    paint(ctx, '#FF6B7A', C.outline, 4.5);
    ellipsePath(ctx, pk.x - 5, pk.y + bob - 6, 3.6, 2.2, -0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    return;
  }
  const big = pk.value >= 3;
  const s = big ? 15.5 : pk.value >= 2 ? 13 : 11;
  if (big) {
    ctx.fillStyle = 'rgba(255,212,59,0.22)';
    circlePath(ctx, pk.x, pk.y + bob, s * 1.55 + Math.sin(t * 5 + pk.bob) * 2);
    ctx.fill();
  }
  drawGroundShadow(ctx, pk.x, pk.y + s + 4, s * 0.85, s * 0.3);
  dropletPath(ctx, pk.x, pk.y + bob, s);
  paint(ctx, big ? '#FFF0A8' : '#FFFDF4', C.outline, 4.2);
  ellipsePath(ctx, pk.x - s * 0.34, pk.y + bob + s * 0.12, s * 0.2, s * 0.34, 0.3);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
  if (big) {
    starPath(ctx, pk.x + s * 0.35, pk.y + bob + s * 0.25, s * 0.32, s * 0.14, 4, pk.bob);
    ctx.fillStyle = C.orange; ctx.fill();
  }
}

export function drawParticle(ctx, p, font) {
  const k = clamp(1 - p.t / p.life, 0, 1);
  ctx.globalAlpha = clamp(k * (p.alphaMax || 1), 0, 1);
  if (p.type === 'circle') {
    circlePath(ctx, p.x, p.y, Math.max(0.5, p.size * (0.35 + 0.65 * k)));
    ctx.fillStyle = p.color;
    ctx.fill();
  } else if (p.type === 'puff') {
    circlePath(ctx, p.x, p.y, Math.max(0.5, p.size * (0.5 + 0.5 * k)));
    paint(ctx, p.color || C.cream, C.outline, 3);
  } else if (p.type === 'star') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    starPath(ctx, 0, 0, p.size * (0.7 + 0.3 * k), p.size * 0.46 * (0.7 + 0.3 * k), 5, 0);
    if (p.outline !== false) paint(ctx, p.color, C.outline, 3.4);
    else { ctx.fillStyle = p.color; ctx.fill(); }
    ctx.restore();
  } else if (p.type === 'heart') {
    heartPath(ctx, p.x, p.y, p.size);
    paint(ctx, p.color || '#FF8FB1', C.outline, 3.4);
  } else if (p.type === 'confetti') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    rr(ctx, -p.size, -p.size * 0.45, p.size * 2, p.size * 0.9, p.size * 0.3);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  } else if (p.type === 'ring') {
    const rad = p.size + (p.grow || 60) * (1 - k);
    if (p.fill) {
      circlePath(ctx, p.x, p.y, Math.max(1, rad));
      ctx.fillStyle = p.color;
      ctx.globalAlpha = clamp(k * 0.22, 0, 1);
      ctx.fill();
      ctx.globalAlpha = clamp(k, 0, 1);
    }
    circlePath(ctx, p.x, p.y, Math.max(1, rad));
    ctx.strokeStyle = p.color;
    ctx.lineWidth = (p.width || 8) * (0.3 + 0.7 * k);
    if (p.dash) ctx.setLineDash(p.dash);
    ctx.stroke();
    if (p.dash) ctx.setLineDash([]);
  } else if (p.type === 'bubble') {
    const r = Math.max(1.5, p.size * (0.55 + 0.45 * k));
    circlePath(ctx, p.x, p.y, r);
    paint(ctx, p.color || 'rgba(255,253,244,0.92)', C.outline, 3.4);
    circlePath(ctx, p.x - r * 0.25, p.y - r * 0.28, r * 0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.62, Math.PI * 0.15, Math.PI * 0.55);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.stroke();
  } else if (p.type === 'impact') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    const s = p.size * (0.7 + 0.5 * (1 - k));
    starPath(ctx, 0, 0, s, s * 0.42, 6, 0);
    paint(ctx, p.color || '#FFF3A8', C.outline, 3.2);
    ctx.restore();
  } else if (p.type === 'plus') {
    ctx.fillStyle = p.color || '#8FE68A';
    rr(ctx, p.x - p.size, p.y - p.size * 0.34, p.size * 2, p.size * 0.68, p.size * 0.3); ctx.fill();
    rr(ctx, p.x - p.size * 0.34, p.y - p.size, p.size * 0.68, p.size * 2, p.size * 0.3); ctx.fill();
  } else if (p.type === 'laugh') {
    if (p.tilt) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);
      drawText(ctx, p.text || '哈', 0, 0, p.size, font, p.color || C.yellowHi, C.outline, Math.max(4, p.size * 0.18));
      ctx.restore();
    } else {
      drawText(ctx, p.text || '哈', p.x, p.y, p.size, font, p.color || C.yellowHi, C.outline, Math.max(4, p.size * 0.18));
    }
  } else if (p.type === 'ringlet') {
    circlePath(ctx, p.x, p.y, p.size);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------------- 竞技场背景 ----------------

// 画世界地面：先铺满暗色边，再铺重复地砖 + 边界 + 装饰

// ---------------- 主题地图：地砖 / 装饰 / 竞技场 ----------------

const tileCaches = {};

export function createArenaTile(theme) {
  const th = theme || ARENA_THEMES[0];
  if (tileCaches[th.id]) return tileCaches[th.id];
  const size = 360;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = th.tile;
  g.fillRect(0, 0, size, size);
  g.fillStyle = th.tileAlt;
  g.fillRect(0, 0, 180, 180);
  g.fillRect(180, 180, 180, 180);

  const markSets = {
    swamp: [
      [44, 60, 'clover'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'clover'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'clover'],
    ],
    candy: [
      [44, 60, 'shell'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'shell'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'wave'], [336, 338, 'shell'],
    ],
    night: [
      [44, 60, 'star'], [274, 42, 'dot'], [310, 208, 'star'], [112, 250, 'dot'],
      [206, 118, 'star'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'star'],
    ],
  };
  const marks = markSets[th.id] || markSets.swamp;
  for (const m of marks) {
    const x = m[0], y = m[1];
    g.fillStyle = th.tileDeco;
    if (m[2] === 'clover') {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        g.beginPath(); g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 6.5, a, 0, Math.PI * 2); g.fill();
      }
    } else if (m[2] === 'dot') {
      g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x + 13, y + 9, 2.6, 0, Math.PI * 2); g.fill();
    } else if (m[2] === 'wave') {
      g.strokeStyle = th.tileDeco; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - 20, y); g.quadraticCurveTo(x - 10, y - 8, x, y);
      g.quadraticCurveTo(x + 10, y + 8, x + 20, y); g.stroke();
    } else if (m[2] === 'shell') {
      g.beginPath(); g.arc(x, y + 8, 15, Math.PI, 0); g.closePath(); g.fill();
      g.strokeStyle = th.tile; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x - 10, y - 2); g.moveTo(x, y + 6); g.lineTo(x + 10, y - 2); g.stroke();
    } else if (m[2] === 'star') {
      starPath(g, x, y, 10, 4.2, 4, 0.3); g.fill();
    }
  }
  g.fillStyle = th.tileDot;
  const dots = [[30, 190], [146, 36], [196, 226], [332, 116], [252, 166], [22, 302], [296, 268], [160, 326], [64, 28]];
  for (const d of dots) { g.beginPath(); g.arc(d[0], d[1], 3.2, 0, Math.PI * 2); g.fill(); }
  tileCaches[th.id] = cv;
  return cv;
}

export function createDecor(seed = 12345, theme) {
  const th = theme || ARENA_THEMES[0];
  const kinds = th.props;
  let s = (seed + th.id.length * 7919) >>> 0;
  const rnd = function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const props = [];
  const center = { x: 1000, y: 1000 };
  let guard = 0;
  while (props.length < 32 && guard < 420) {
    guard++;
    const x = 120 + rnd() * 1760;
    const y = 120 + rnd() * 1760;
    if (Math.hypot(x - center.x, y - center.y) < 260) continue;
    let ok = true;
    for (const p of props) { if (Math.hypot(p.x - x, p.y - y) < 170) { ok = false; break; } }
    if (!ok) continue;
    const kind = kinds[Math.floor(rnd() * kinds.length)];
    props.push({ x, y, kind, s: 0.85 + rnd() * 0.4, flip: rnd() < 0.5 ? -1 : 1, phase: rnd() * 6.28 });
  }
  return props;
}

export function drawProp(ctx, p, t) {
  const s = p.s;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s * p.flip, s);
  if (p.kind === 'lily') {
    drawGroundShadow(ctx, 4, 14, 56, 16);
    ellipsePath(ctx, 0, 0, 56, 34);
    paint(ctx, '#6FD3A0', C.outline, 6);
    ellipsePath(ctx, 6, -2, 46, 25);
    ctx.fillStyle = '#86DEB2'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(46, 16);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.42;
      ellipsePath(ctx, Math.cos(a) * 16, -18 + Math.sin(a) * 10, 15, 8, a + Math.PI / 2);
      paint(ctx, i % 2 === 0 ? '#FF9FC4' : '#FFC2DC', C.outline, 4.5);
    }
    circlePath(ctx, 0, -20, 7); paint(ctx, C.yellow, C.outline, 4.5);
  } else if (p.kind === 'mushroom') {
    drawGroundShadow(ctx, 4, 22, 34, 10);
    rr(ctx, -12, -6, 24, 36, 11); paint(ctx, C.cream, C.outline, 5.5);
    ctx.beginPath();
    ctx.moveTo(-36, 0); ctx.bezierCurveTo(-36, -36, -16, -46, 0, -46);
    ctx.bezierCurveTo(16, -46, 36, -36, 36, 0); ctx.quadraticCurveTo(0, 10, -36, 0); ctx.closePath();
    paint(ctx, '#FF7E8C', C.outline, 5.5);
    circlePath(ctx, -15, -20, 8); paint(ctx, C.cream, C.outline, 3.6);
    circlePath(ctx, 12, -26, 6.5); paint(ctx, C.cream, C.outline, 3.6);
    circlePath(ctx, 20, -10, 4.5); paint(ctx, C.cream, C.outline, 3.2);
  } else if (p.kind === 'puddle') {
    ellipsePath(ctx, 0, 0, 64, 30); paint(ctx, '#8FD9F2', '#3E8FB6', 5);
    ellipsePath(ctx, -16, -7, 26, 9, -0.1); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    circlePath(ctx, 28, 8, 6); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
    ellipsePath(ctx, 30, -12, 12, 6, 0.2); ctx.fillStyle = '#7DD3A0'; ctx.fill();
  } else if (p.kind === 'flowers') {
    const cols = ['#FFF7E3', '#FFD43B', '#FF9FC4'];
    for (let i = 0; i < 3; i++) {
      const fx = (i - 1) * 26 + (i === 1 ? 4 : 0), fy = i === 1 ? -12 : 0;
      ctx.strokeStyle = C.outline; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx, fy + 22); ctx.lineTo(fx, fy + 4); ctx.stroke();
      ctx.strokeStyle = C.greenDark; ctx.lineWidth = 2.6; ctx.stroke();
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
        circlePath(ctx, fx + Math.cos(a) * 9, fy + Math.sin(a) * 9 - 2, 6.5);
        paint(ctx, cols[i], C.outline, 3.5);
      }
      circlePath(ctx, fx, fy - 2, 5.5); paint(ctx, C.orange, C.outline, 3.2);
    }
  } else if (p.kind === 'rock') {
    drawGroundShadow(ctx, 4, 20, 42, 11);
    ctx.beginPath();
    ctx.moveTo(-34, 14); ctx.quadraticCurveTo(-42, -8, -20, -22);
    ctx.quadraticCurveTo(2, -38, 26, -20); ctx.quadraticCurveTo(44, -4, 34, 14);
    ctx.quadraticCurveTo(0, 26, -34, 14); ctx.closePath();
    paint(ctx, '#B9C6DD', C.outline, 5.5);
    ellipsePath(ctx, -12, -14, 12, 6, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    ellipsePath(ctx, 18, 4, 9, 5, 0.2); ctx.fillStyle = '#9FAEC9'; ctx.fill();
    ellipsePath(ctx, 22, -17, 9, 4.6, -0.5); paint(ctx, C.green, C.outline, 3.2);
    ellipsePath(ctx, 30, -13, 8, 4.2, 0.4); paint(ctx, C.greenHi, C.outline, 3.2);
  } else if (p.kind === 'cane') {
    drawGroundShadow(ctx, 6, 34, 32, 9);
    ctx.beginPath();
    ctx.moveTo(-12, 34); ctx.lineTo(-12, -22);
    ctx.bezierCurveTo(-12, -50, 22, -54, 26, -30);
    ctx.bezierCurveTo(28, -18, 16, -14, 12, -22);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#FFF9EE'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
    // 斜条纹糖
    for (let i = 0; i < 4; i++) {
      const y = 26 - i * 15;
      ctx.strokeStyle = '#FF7E93'; ctx.lineWidth = 10; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(-18, y + 5); ctx.lineTo(-6, y - 5); ctx.stroke();
    }
    ctx.strokeStyle = '#FF7E93'; ctx.beginPath(); ctx.arc(7, -34, 12, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    ellipsePath(ctx, -2, -8, 4, 16, 0.2); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
  } else if (p.kind === 'shell') {
    drawGroundShadow(ctx, 2, 20, 42, 11);
    ctx.beginPath();
    ctx.moveTo(-42, 16);
    ctx.bezierCurveTo(-44, -22, -20, -40, 0, -42);
    ctx.bezierCurveTo(20, -40, 44, -22, 42, 16);
    ctx.quadraticCurveTo(0, 28, -42, 16); ctx.closePath();
    paint(ctx, '#FFD1DC', C.outline, 5.5);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(i * 14, -30 + Math.abs(i) * 6);
      ctx.strokeStyle = '#E78CA5'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    }
    circlePath(ctx, 0, 14, 10); paint(ctx, C.cream, C.outline, 4);
    ellipsePath(ctx, -4, 10, 4, 2.4, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
  } else if (p.kind === 'sandcastle') {
    drawGroundShadow(ctx, 2, 30, 52, 13);
    rr(ctx, -44, 6, 88, 26, 8); paint(ctx, '#F1CF96', C.outline, 5.5);
    rr(ctx, -28, -30, 56, 40, 7); paint(ctx, '#F7DCAE', C.outline, 5.5);
    for (let i = -1; i <= 1; i++) {
      rr(ctx, i * 24 - 9, -44, 18, 18, 4); paint(ctx, '#F7DCAE', C.outline, 5);
    }
    rr(ctx, -7, -4, 14, 20, 6); paint(ctx, '#B98A5A', C.outline, 4);
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -66); ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(24, -59); ctx.lineTo(0, -52); ctx.closePath();
    paint(ctx, '#FF7E93', C.outline, 3.6);
  } else if (p.kind === 'lantern') {
    // 夜市灯笼
    ctx.fillStyle = 'rgba(255,214,110,0.16)';
    circlePath(ctx, 0, -8, 64 + Math.sin(t * 2 + p.phase) * 5); ctx.fill();
    rr(ctx, -5, -78, 10, 72, 4); paint(ctx, '#8A5A38', C.outline, 5);
    rr(ctx, -32, -82, 64, 9, 4); paint(ctx, '#8A5A38', C.outline, 4.5);
    ctx.beginPath(); ctx.moveTo(-18, -72); ctx.lineTo(-14, -64); ctx.moveTo(18, -72); ctx.lineTo(14, -64);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 3.5; ctx.stroke();
    ellipsePath(ctx, 0, -10, 30, 34); paint(ctx, '#FF7A5C', C.outline, 5.5);
    ellipsePath(ctx, 0, -10, 18, 32); ctx.strokeStyle = '#FFB56B'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, 2); ctx.strokeStyle = '#FFB56B'; ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, -14, -38, 28, 8, 3); paint(ctx, C.gold, C.outline, 3.5);
    rr(ctx, -14, 6, 28, 8, 3); paint(ctx, C.gold, C.outline, 3.5);
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 34); ctx.strokeStyle = '#FFD86B'; ctx.lineWidth = 4; ctx.stroke();
    ellipsePath(ctx, 0, 38, 5, 9); paint(ctx, '#FFD86B', C.outline, 3);
    ellipsePath(ctx, -10, -20, 6, 11, 0.2); ctx.fillStyle = 'rgba(255,255,255,0.38)'; ctx.fill();
  } else if (p.kind === 'stall') {
    drawGroundShadow(ctx, 4, 34, 64, 14);
    rr(ctx, -58, -10, 116, 46, 8); paint(ctx, '#9A6A45', C.outline, 5.5);
    rr(ctx, -52, -22, 104, 16, 6); paint(ctx, '#B98358', C.outline, 4.5);
    // 条纹雨棚
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-58 + i * 29, -74); ctx.lineTo(-58 + (i + 1) * 29, -74);
      ctx.lineTo(-58 + (i + 1) * 32, -34); ctx.lineTo(-58 + i * 32, -34); ctx.closePath();
      paint(ctx, i % 2 === 0 ? '#FF8FA8' : '#FFF4E0', C.outline, 4.5);
    }
    rr(ctx, -58, -80, 116, 10, 5); paint(ctx, '#7C5A8F', C.outline, 4.5);
    rr(ctx, -40, -10, 80, 14, 5); paint(ctx, '#FFD86B', C.outline, 4);
    drawText(ctx, '奶', 0, 4, 18, 'sans-serif', C.outline, null, 0);
    ellipsePath(ctx, 34, -18, 16, 9); paint(ctx, C.cream, C.outline, 3.5);
    circlePath(ctx, 34, -24, 6); paint(ctx, '#FFD1DC', C.outline, 3);
  } else if (p.kind === 'crate') {
    drawGroundShadow(ctx, 4, 28, 46, 12);
    rr(ctx, -40, -14, 52, 44, 7); paint(ctx, '#A9774B', C.outline, 5.5);
    rr(ctx, -16, -38, 52, 44, 7); paint(ctx, '#C08A58', C.outline, 5.5);
    ctx.strokeStyle = '#7A5232'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, -8); ctx.lineTo(6, 24); ctx.moveTo(6, -8); ctx.lineTo(-34, 24);
    ctx.moveTo(-10, -32); ctx.lineTo(30, 0); ctx.moveTo(30, -32); ctx.lineTo(-10, 0);
    ctx.stroke();
    starPath(ctx, 10, -16, 12, 5, 5, -Math.PI / 2); paint(ctx, '#FFD86B', C.outline, 3.4);
  } else if (p.kind === 'glowshroom') {
    ctx.fillStyle = 'rgba(90,230,220,0.13)';
    circlePath(ctx, 0, -18, 58 + Math.sin(t * 2.4 + p.phase) * 5); ctx.fill();
    drawGroundShadow(ctx, 4, 26, 32, 9);
    rr(ctx, -10, -8, 20, 36, 9); paint(ctx, '#E8FFF6', C.outline, 5);
    ctx.beginPath();
    ctx.moveTo(-36, 2); ctx.bezierCurveTo(-36, -34, -15, -46, 0, -46);
    ctx.bezierCurveTo(15, -46, 36, -34, 36, 2); ctx.quadraticCurveTo(0, 12, -36, 2); ctx.closePath();
    paint(ctx, '#4FD7C8', C.outline, 5.5);
    circlePath(ctx, -14, -20, 7); paint(ctx, '#C8FFF4', C.outline, 3.4);
    circlePath(ctx, 12, -26, 5.5); paint(ctx, '#C8FFF4', C.outline, 3.4);
    circlePath(ctx, 18, -8, 4); paint(ctx, '#C8FFF4', C.outline, 3);
  }
  ctx.restore();
}

export function drawArena(ctx, camX, camY, viewW, viewH, decor, t, theme) {
  const th = theme || ARENA_THEMES[0];
  const left = camX - viewW / 2;
  const top = camY - viewH / 2;
  const right = camX + viewW / 2;
  const bottom = camY + viewH / 2;
  ctx.fillStyle = th.outside;
  ctx.fillRect(left - 20, top - 20, viewW + 40, viewH + 40);
  ctx.fillStyle = th.dark ? 'rgba(255,224,138,0.08)' : 'rgba(255,255,255,0.08)';
  const gx0 = Math.floor(left / 140) * 140;
  const gy0 = Math.floor(top / 140) * 140;
  for (let gx = gx0; gx < right + 140; gx += 140) {
    for (let gy = gy0; gy < bottom + 140; gy += 140) {
      if (gx > 20 && gx < 1980 && gy > 20 && gy < 1980) continue;
      circlePath(ctx, gx + 40, gy + 40, 9); ctx.fill();
    }
  }
  const tile = createArenaTile(th);
  const ts = 360;
  const ix0 = Math.max(0, Math.floor(left / ts) * ts);
  const ix1 = Math.min(1980, Math.ceil(right / ts) * ts);
  const iy0 = Math.max(0, Math.floor(top / ts) * ts);
  const iy1 = Math.min(1980, Math.ceil(bottom / ts) * ts);
  for (let y = iy0; y < iy1; y += ts) {
    for (let x = ix0; x < ix1; x += ts) ctx.drawImage(tile, 0, 0, ts, ts, x, y, ts, ts);
  }
  rr(ctx, 0, 0, 2000, 2000, 64);
  ctx.strokeStyle = th.dark ? '#0F142C' : C.outline;
  ctx.lineWidth = 26; ctx.stroke();
  rr(ctx, 13, 13, 1974, 1974, 54);
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 8; ctx.setLineDash([36, 24]); ctx.stroke();
  ctx.setLineDash([]);
  if (decor) {
    for (const p of decor) {
      if (p.x < left - 130 || p.x > right + 130 || p.y < top - 130 || p.y > bottom + 130) continue;
      drawProp(ctx, p, t);
    }
  }
}
