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

// 六种生态区域（无限世界按区块自动生成；索引与 core.js 的 BIOMES 一致）
export const ARENA_THEMES = [
  {
    id: 'grass', name: '青草平原', tag: '开阔好跑，先热热身', dark: false,
    sky: '#FFF4C9', sun1: '#FFE9A8', sun2: '#FFDF7A', sun3: '#FFF7D8',
    hill1: '#C9F0C0', hill2: '#B6E8AE',
    tile: '#A8E6A3', tileAlt: '#9FDE99', tileDeco: '#8FD389', tileDot: 'rgba(255,255,255,0.32)',
    floor: '#A8E6A3', floorAlt: '#9FDE99', floorDeco: '#8FD389',
    outside: '#4E9E63', border: '#FFF3C4',
    stage: '#9EE0A0', stageDark: '#6FC37F', stageLine: 'rgba(255,250,236,0.86)',
    props: ['flowers', 'bush', 'flowers', 'rock', 'tree', 'flag'], overKinds: ['tree', 'flag'],
    ambient: 'sparkle', cloud: 'rgba(255,255,255,0.72)', footerInk: 'rgba(36,66,44,0.75)',
    preview: ['#A8E6A3', '#FF9FC4', '#FFD43B'],
  },
  {
    id: 'forest', name: '迷雾森林', tag: '树木和草丛多了起来', dark: false,
    sky: '#D8F5E4', sun1: '#B8E8D0', sun2: '#FFE9A8', sun3: '#E8FFF2',
    hill1: '#8ACFAE', hill2: '#77C4A2',
    tile: '#5FAF86', tileAlt: '#58A67E', tileDeco: '#4A9570', tileDot: 'rgba(220,255,230,0.24)',
    floor: '#5FAF86', floorAlt: '#58A67E', floorDeco: '#4A9570',
    outside: '#2C6B55', border: '#D8FFE8',
    stage: '#6FBF96', stageDark: '#3E8C6B', stageLine: 'rgba(230,255,240,0.8)',
    props: ['mushroom', 'bush', 'bigleaf', 'tree', 'glowshroom', 'rock'], overKinds: ['tree', 'bigleaf'],
    ambient: 'firefly', cloud: 'rgba(230,255,240,0.5)', footerInk: 'rgba(240,255,244,0.9)',
    preview: ['#5FAF86', '#7FE08A', '#FFD43B'],
  },
  {
    id: 'desert', name: '黄沙戈壁', tag: '流沙与仙人掌，小心脚下', dark: false,
    sky: '#FFE9C8', sun1: '#FFD9A8', sun2: '#FFC278', sun3: '#FFF1D6',
    hill1: '#F6D7AE', hill2: '#EFC998',
    tile: '#F1D9A6', tileAlt: '#EAD09A', tileDeco: '#DCBE82', tileDot: 'rgba(255,255,255,0.38)',
    floor: '#F1D9A6', floorAlt: '#EAD09A', floorDeco: '#DCBE82',
    outside: '#B98A52', border: '#FFF8E6',
    stage: '#FFD59A', stageDark: '#E5AE66', stageLine: 'rgba(255,250,236,0.86)',
    props: ['cactus', 'rock', 'bones', 'sandcastle', 'shell'], overKinds: ['flag', 'cactus'],
    ambient: 'sparkle', cloud: 'rgba(255,255,255,0.65)', footerInk: 'rgba(84,54,28,0.78)',
    preview: ['#F1D9A6', '#FFB347', '#7EDBFF'],
  },
  {
    id: 'snow', name: '霜雪冰原', tag: '冰面打滑，移动更快', dark: false,
    sky: '#E8F6FF', sun1: '#D4EEFF', sun2: '#FFFFFF', sun3: '#F4FCFF',
    hill1: '#CDE8F6', hill2: '#BBDDEE',
    tile: '#D9EEF7', tileAlt: '#CFE8F3', tileDeco: '#BBDDEB', tileDot: 'rgba(255,255,255,0.65)',
    floor: '#D9EEF7', floorAlt: '#CFE8F3', floorDeco: '#BBDDEB',
    outside: '#7FAEC6', border: '#FFFFFF',
    stage: '#E6F6FD', stageDark: '#A9D4E8', stageLine: 'rgba(255,255,255,0.92)',
    props: ['icecrystal', 'bush', 'rock', 'tree', 'flowers'], overKinds: ['tree', 'icecrystal'],
    ambient: 'sparkle', cloud: 'rgba(255,255,255,0.85)', footerInk: 'rgba(34,66,88,0.74)',
    preview: ['#D9EEF7', '#7EDBFF', '#FFFFFF'],
  },
  {
    id: 'lava', name: '熔岩裂谷', tag: '岩浆会烫脚，别久留', dark: true,
    sky: '#2A1820', sun1: '#3A2028', sun2: '#FF8A3D', sun3: '#4A2630',
    hill1: '#3E232C', hill2: '#331B24',
    tile: '#4A2F3A', tileAlt: '#432934', tileDeco: '#361F29', tileDot: 'rgba(255,138,61,0.36)',
    floor: '#4A2F3A', floorAlt: '#432934', floorDeco: '#361F29',
    outside: '#24141C', border: '#FF9B4A',
    stage: '#5E3A45', stageDark: '#3A2029', stageLine: 'rgba(255,155,74,0.85)',
    props: ['lavarock', 'bones', 'glowshroom', 'rock', 'flag'], overKinds: ['flag', 'lavarock'],
    ambient: 'ember', cloud: 'rgba(255,120,80,0.12)', footerInk: 'rgba(255,232,214,0.86)',
    preview: ['#4A2F3A', '#FF8A3D', '#FFD43B'],
  },
  {
    id: 'ruins', name: '失落废墟', tag: '断壁残垣间藏着补给', dark: false,
    sky: '#E6E0F2', sun1: '#CFC6E8', sun2: '#FFE9A8', sun3: '#F2EEFA',
    hill1: '#B8B1CC', hill2: '#A59DBB',
    tile: '#8E8AA6', tileAlt: '#868199', tileDeco: '#77718C', tileDot: 'rgba(255,240,200,0.24)',
    floor: '#8E8AA6', floorAlt: '#868199', floorDeco: '#77718C',
    outside: '#4A4660', border: '#FFE9B8',
    stage: '#A39DB8', stageDark: '#6E6886', stageLine: 'rgba(255,240,200,0.82)',
    props: ['pillar', 'rock', 'bones', 'crate', 'bush'], overKinds: ['pillar', 'flag'],
    ambient: 'dust', cloud: 'rgba(255,255,255,0.45)', footerInk: 'rgba(255,247,227,0.86)',
    preview: ['#8E8AA6', '#FFD43B', '#B08CFF'],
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
  const skin = opts.skin || 'classic';

  // 奶氏家族皮肤装饰（只改外观，不改变碰撞与判定）
  if (skin === 'wing') {
    const flap = Math.sin(t * (moving ? 10 : 6)) * 0.22 + (pose === 'flail' || pose === 'charge' ? 0.3 : 0);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 42, 6);
      ctx.rotate(side * (0.22 + flap));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(side * 26, -48, side * 82, -68, side * 98, -26);
      ctx.bezierCurveTo(side * 82, -18, side * 74, -8, side * 78, 14);
      ctx.bezierCurveTo(side * 56, 4, side * 42, 16, side * 28, 32);
      ctx.bezierCurveTo(side * 20, 16, side * 8, 10, 0, 0);
      ctx.closePath();
      paint(ctx, lit('#FFFDF4', flash), LINE, 6);
      ctx.beginPath();
      ctx.moveTo(side * 12, 2);
      ctx.bezierCurveTo(side * 36, -24, side * 64, -36, side * 86, -28);
      ctx.strokeStyle = lit('#8ADFFF', flash); ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(side * 16, 10);
      ctx.bezierCurveTo(side * 38, -4, side * 58, -4, side * 72, 2);
      ctx.strokeStyle = lit('#8ADFFF', flash); ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    }
  }
  if (skin === 'ear') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 32, -72);
      ctx.rotate(side * 0.24);
      ctx.beginPath();
      ctx.moveTo(-16, 14);
      ctx.quadraticCurveTo(-10, -42, side * 4, -58);
      ctx.quadraticCurveTo(18, -26, 16, 14);
      ctx.closePath();
      paint(ctx, col, LINE, 7);
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.quadraticCurveTo(-2, -24, side * 3, -38);
      ctx.quadraticCurveTo(9, -18, 8, 8);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,168,160,0.75)'; ctx.fill();
      ctx.restore();
    }
  }
  if (skin === 'rooster') {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(44, 40);
      ctx.rotate(-0.45 - i * 0.26 + Math.sin(t * 5 + i) * 0.05);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(38, -8, 64, -40 - i * 5);
      ctx.quadraticCurveTo(38, 2, 16, 22);
      ctx.closePath();
      paint(ctx, [lit('#FF6B7A', flash), lit('#FFD43B', flash), lit('#7FE3C4', flash), lit('#7EDBFF', flash)][i], LINE, 5.5);
      ctx.restore();
    }
  }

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

  if (skin === 'muscle') {
    // 大哥同款肱二头肌
    for (const side of [-1, 1]) {
      ellipsePath(ctx, side * 54, 4, 23, 31, side * 0.35);
      paint(ctx, col, LINE, 6.5);
      ctx.beginPath();
      ctx.arc(side * 54, 6, 13, side < 0 ? Math.PI * 0.25 : Math.PI * 0.15, side < 0 ? Math.PI * 0.75 : Math.PI * 0.65);
      ctx.strokeStyle = handLine; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
      ellipsePath(ctx, side * 54 - 6, -6, 7, 4, -0.4);
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
    }
    // 红色运动头带
    ctx.beginPath();
    ctx.moveTo(-45, -78);
    ctx.quadraticCurveTo(0, -92, 45, -78);
    ctx.lineTo(44, -70);
    ctx.quadraticCurveTo(0, -84, -44, -70);
    ctx.closePath();
    paint(ctx, lit('#FF5C6C', flash), LINE, 4.8);
    ctx.beginPath();
    ctx.moveTo(42, -75);
    ctx.quadraticCurveTo(62, -78 + Math.sin(t * 8) * 3, 66, -58 + Math.sin(t * 8) * 4);
    ctx.strokeStyle = lit('#FF5C6C', flash); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = LINE; ctx.lineWidth = 2.4; ctx.stroke();
  }
  if (skin === 'rooster') {
    // 红鸡冠
    for (let i = -1; i <= 1; i++) {
      ellipsePath(ctx, i * 15, -89 - (i === 0 ? 8 : 0), 11, 16);
      paint(ctx, lit('#FF5C6C', flash), LINE, 5.2);
    }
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

function drawBomber(ctx, e, u, flash, t) {
  const LINE = C.outline;
  const fuse = e.fuseT > 0 ? clamp(1 - e.fuseT / Math.max(0.01, e.fuseMax || 0.75), 0, 1) : 0;
  const pulse = 1 + Math.sin(t * (fuse > 0 ? 26 : 4) + e.phase) * (fuse > 0 ? 0.07 : 0.025);
  drawGroundShadow(ctx, e.x, e.y + u * 0.9, u * 0.95, u * 0.3);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(pulse, pulse);
  // 引线 + 火花
  ctx.beginPath();
  ctx.moveTo(u * 0.18, -u * 0.82);
  ctx.quadraticCurveTo(u * 0.5, -u * 1.35, u * 0.24, -u * 1.52);
  ctx.strokeStyle = '#7A5A3A'; ctx.lineWidth = u * 0.14; ctx.lineCap = 'round'; ctx.stroke();
  starPath(ctx, u * 0.24, -u * 1.56, u * 0.24, u * 0.1, 5, t * 9);
  paint(ctx, fuse > 0 ? '#FFF3A8' : '#FFB347', LINE, u * 0.1);
  // 圆滚滚的炸弹身体
  circlePath(ctx, 0, 0, u * 0.96);
  paint(ctx, lit('#4A3B58', flash), LINE, u * 0.2);
  circlePath(ctx, -u * 0.28, -u * 0.34, u * 0.28);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  // 危险条纹
  ctx.save();
  circlePath(ctx, 0, 0, u * 0.78);
  ctx.strokeStyle = lit(fuse > 0 ? '#FF5C5C' : '#FF8A3D', flash);
  ctx.lineWidth = u * 0.22; ctx.setLineDash([u * 0.36, u * 0.28]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // 眼睛
  for (const side of [-1, 1]) {
    ellipsePath(ctx, side * u * 0.3, -u * 0.08, u * 0.2, u * 0.24);
    paint(ctx, '#FFF3A8', LINE, u * 0.11);
    circlePath(ctx, side * u * 0.3 + (e.faceX || 0) * u * 0.05, -u * 0.06, u * 0.09);
    ctx.fillStyle = '#17141D'; ctx.fill();
  }
  ctx.restore();
  if (fuse > 0) {
    circlePath(ctx, e.x, e.y, u * (1.5 + fuse * 2.2));
    ctx.strokeStyle = 'rgba(255,92,92,' + (0.35 + fuse * 0.5).toFixed(3) + ')';
    ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawSplitter(ctx, e, u, flash, t) {
  const LINE = C.outline;
  const wob = Math.sin(e.anim * 5 + e.phase) * 0.05;
  drawGroundShadow(ctx, e.x, e.y + u * 0.86, u * 0.95, u * 0.3);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(1 + wob, 1 - wob);
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.96);
  ctx.bezierCurveTo(u * 0.9, -u * 0.8, u * 1.0, u * 0.28, u * 0.42, u * 0.9);
  ctx.bezierCurveTo(u * 0.16, u * 1.02, -u * 0.16, u * 1.02, -u * 0.42, u * 0.9);
  ctx.bezierCurveTo(-u * 1.0, u * 0.28, -u * 0.9, -u * 0.8, 0, -u * 0.96);
  ctx.closePath();
  paint(ctx, lit('#7BE07B', flash), LINE, u * 0.18);
  ellipsePath(ctx, -u * 0.3, -u * 0.44, u * 0.24, u * 0.12, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
  // 中缝（暗示会分裂）
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.8);
  ctx.quadraticCurveTo(u * 0.1, 0, 0, u * 0.82);
  ctx.strokeStyle = 'rgba(38,90,48,0.7)'; ctx.lineWidth = u * 0.1; ctx.setLineDash([u * 0.16, u * 0.12]); ctx.stroke();
  ctx.setLineDash([]);
  for (const side of [-1, 1]) {
    circlePath(ctx, side * u * 0.32, -u * 0.1, u * 0.16);
    paint(ctx, '#FFFFFF', LINE, u * 0.09);
    circlePath(ctx, side * u * 0.32 + (e.faceX || 0) * u * 0.05, -u * 0.08, u * 0.08);
    ctx.fillStyle = '#17141D'; ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, u * 0.28, u * 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = LINE; ctx.lineWidth = u * 0.09; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

function drawMini(ctx, e, u, flash, t) {
  const LINE = C.outline;
  drawGroundShadow(ctx, e.x, e.y + u * 0.8, u * 0.8, u * 0.26);
  ctx.save();
  ctx.translate(e.x, e.y);
  const hop = Math.abs(Math.sin(e.anim * 6 + e.phase)) * u * 0.16;
  ctx.translate(0, -hop);
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.95);
  ctx.bezierCurveTo(u * 0.95, -u * 0.5, u * 0.9, u * 0.7, 0, u * 0.85);
  ctx.bezierCurveTo(-u * 0.9, u * 0.7, -u * 0.95, -u * 0.5, 0, -u * 0.95);
  ctx.closePath();
  paint(ctx, lit('#9BEFA0', flash), LINE, u * 0.22);
  for (const side of [-1, 1]) {
    circlePath(ctx, side * u * 0.3, -u * 0.08, u * 0.15);
    paint(ctx, '#FFFFFF', LINE, u * 0.1);
    circlePath(ctx, side * u * 0.3 + (e.faceX || 0) * u * 0.05, -u * 0.06, u * 0.075);
    ctx.fillStyle = '#17141D'; ctx.fill();
  }
  ctx.restore();
}

function drawSniper(ctx, e, u, flash, t) {
  const LINE = C.outline;
  const charge = e.aiming ? clamp(1 - e.aimT / Math.max(0.01, e.aimDur || 0.85), 0, 1) : 0;
  drawGroundShadow(ctx, e.x, e.y + u * 0.9, u * 0.9, u * 0.28);
  ctx.save();
  ctx.translate(e.x, e.y);
  // 三角形斗篷身体
  ctx.beginPath();
  ctx.moveTo(0, -u * 1.05);
  ctx.quadraticCurveTo(u * 0.95, u * 0.2, u * 0.78, u * 0.88);
  ctx.lineTo(-u * 0.78, u * 0.88);
  ctx.quadraticCurveTo(-u * 0.95, u * 0.2, 0, -u * 1.05);
  ctx.closePath();
  paint(ctx, lit('#5C7CFF', flash), LINE, u * 0.18);
  // 兜帽 + 独眼瞄准镜
  circlePath(ctx, 0, -u * 0.34, u * 0.46);
  paint(ctx, lit('#8FA8FF', flash), LINE, u * 0.15);
  circlePath(ctx, 0, -u * 0.34, u * 0.24);
  paint(ctx, charge > 0 ? '#FFF3A8' : '#FF5C7A', LINE, u * 0.1);
  circlePath(ctx, 0 + (e.faceX || 0) * u * 0.07, -u * 0.34 + (e.faceY || 0) * u * 0.07, u * 0.11);
  ctx.fillStyle = '#17141D'; ctx.fill();
  // 枪管
  ctx.save();
  ctx.rotate(e.aiming ? e.aimAngle : Math.atan2(e.faceY || 0, e.faceX === undefined ? 1 : e.faceX));
  rr(ctx, u * 0.2, -u * 0.1, u * 0.95, u * 0.2, u * 0.09);
  paint(ctx, '#3B4A8C', LINE, u * 0.11);
  ctx.restore();
  ctx.restore();
}

function drawPriest(ctx, e, u, flash, t) {
  const LINE = C.outline;
  const bob = Math.sin(e.anim * 3 + e.phase) * u * 0.05;
  drawGroundShadow(ctx, e.x, e.y + u * 0.9, u * 0.9, u * 0.28);
  ctx.save();
  ctx.translate(e.x, e.y + bob);
  // 铃铛身体
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.95);
  ctx.bezierCurveTo(u * 0.5, -u * 0.9, u * 0.85, -u * 0.2, u * 0.9, u * 0.56);
  ctx.quadraticCurveTo(u * 0.95, u * 0.86, u * 0.56, u * 0.86);
  ctx.lineTo(-u * 0.56, u * 0.86);
  ctx.quadraticCurveTo(-u * 0.95, u * 0.86, -u * 0.9, u * 0.56);
  ctx.bezierCurveTo(-u * 0.85, -u * 0.2, -u * 0.5, -u * 0.9, 0, -u * 0.95);
  ctx.closePath();
  paint(ctx, lit('#FFB84D', flash), LINE, u * 0.18);
  ellipsePath(ctx, -u * 0.3, -u * 0.42, u * 0.2, u * 0.1, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
  // 光环
  ellipsePath(ctx, 0, -u * 1.12, u * 0.5, u * 0.16);
  ctx.strokeStyle = 'rgba(255,243,168,' + (0.65 + Math.sin(t * 4 + e.phase) * 0.25).toFixed(3) + ')';
  ctx.lineWidth = u * 0.12; ctx.stroke();
  // 眼睛
  for (const side of [-1, 1]) {
    ellipsePath(ctx, side * u * 0.28, -u * 0.12, u * 0.16, u * 0.2);
    paint(ctx, '#FFF8E0', LINE, u * 0.09);
    circlePath(ctx, side * u * 0.28 + (e.faceX || 0) * u * 0.05, -u * 0.1, u * 0.075);
    ctx.fillStyle = '#17141D'; ctx.fill();
  }
  // 小铃舌
  circlePath(ctx, 0, u * 0.92, u * 0.18);
  paint(ctx, '#FFE27A', LINE, u * 0.11);
  ctx.restore();
}

// ---------------- V2.2 网络热梗怪物（Canvas 几何原创绘制） ----------------

function drawBigFish(ctx, e, u, flash, t) {
  const ang = Math.atan2(e.faceY || 0, e.faceX || 1);
  const wind = e.mode === 'windup';
  const ram = e.mode === 'ram';
  drawGroundShadow(ctx, e.x, e.y + u * 0.92, u * 1.12, u * 0.4);
  ctx.save();
  ctx.translate(e.x, e.y - (wind ? u * 0.12 : 0));
  ctx.rotate(ang);
  if (wind) ctx.scale(0.9, 1.12);
  if (ram) ctx.scale(1.22, 0.86);
  const sway = Math.sin(e.anim * 3.2) * u * 0.1;
  // 尾巴
  ctx.save();
  ctx.translate(-u * 1.05, sway * 0.5);
  ctx.rotate(Math.sin(e.anim * 5.2) * 0.32);
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-u * 0.72, -u * 0.58); ctx.lineTo(-u * 0.48, 0); ctx.lineTo(-u * 0.72, u * 0.58); ctx.closePath();
  paint(ctx, '#5A96E8', C.outline, 5.5);
  ctx.restore();
  // 背鳍
  ctx.beginPath();
  ctx.moveTo(-u * 0.15, -u * 0.82); ctx.quadraticCurveTo(u * 0.1, -u * 1.34, u * 0.42, -u * 0.74); ctx.closePath();
  paint(ctx, '#5A96E8', C.outline, 5.5);
  // 圆滚滚身体
  ellipsePath(ctx, 0, sway * 0.3, u * 1.16, u * 0.94);
  paint(ctx, lit('#7FB7FF', flash), C.outline, 6.5);
  ellipsePath(ctx, u * 0.18, u * 0.28, u * 0.72, u * 0.5, 0.08);
  ctx.fillStyle = 'rgba(226,242,255,0.85)'; ctx.fill();
  // 胸鳍
  ctx.save();
  ctx.translate(u * 0.1, u * 0.42);
  ctx.rotate(Math.sin(e.anim * 6) * 0.35 + 0.3);
  ellipsePath(ctx, 0, 0, u * 0.4, u * 0.2, 0.3);
  paint(ctx, '#5A96E8', C.outline, 5);
  ctx.restore();
  // 大眼睛
  const eyeX = u * 0.52, eyeY = -u * 0.22;
  circlePath(ctx, eyeX, eyeY, u * 0.28); paint(ctx, '#FFFFFF', C.outline, 4.5);
  circlePath(ctx, eyeX + u * 0.06, eyeY + u * 0.02, u * 0.15); ctx.fillStyle = C.outline; ctx.fill();
  circlePath(ctx, eyeX + u * 0.1, eyeY - u * 0.05, u * 0.05); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  // 眉毛（蓄力时变凶）
  ctx.strokeStyle = C.outline; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(eyeX - u * 0.22, eyeY - (wind ? u * 0.34 : u * 0.3));
  ctx.lineTo(eyeX + u * 0.22, eyeY - (wind ? u * 0.22 : u * 0.34));
  ctx.stroke();
  // 厚嘴唇
  ellipsePath(ctx, u * 0.98, u * 0.18, u * 0.2, u * 0.15);
  paint(ctx, '#FF9FC4', C.outline, 4.5);
  if (ram) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-u * 1.2, -u * 0.4 + i * u * 0.3); ctx.lineTo(-u * 1.8, -u * 0.4 + i * u * 0.3); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBananaCat(ctx, e, u, flash, t) {
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash';
  drawGroundShadow(ctx, e.x, e.y + u * 0.95, u * 0.92, u * 0.34);
  ctx.save();
  ctx.translate(e.x, e.y - u * 0.06 + Math.sin(e.anim * 5) * u * 0.08);
  ctx.scale(dir, 1);
  if (dash) ctx.rotate(-0.28);
  if (wind) ctx.scale(1.12, 0.86);
  // 香蕉身体（弯月形）
  ctx.save();
  ctx.rotate(-0.25 + Math.sin(e.anim * 6) * 0.12);
  ctx.beginPath();
  ctx.moveTo(-u * 0.9, -u * 0.95);
  ctx.quadraticCurveTo(-u * 1.35, u * 0.15, -u * 0.35, u * 0.78);
  ctx.quadraticCurveTo(-u * 0.72, u * 0.08, -u * 0.42, -u * 0.86);
  ctx.closePath();
  paint(ctx, lit('#FFE066', flash), C.outline, 5.5);
  // 香蕉皮条纹 + 两端褐色
  ctx.strokeStyle = '#D9A21E'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.86, -u * 0.7); ctx.quadraticCurveTo(-u * 0.98, u * 0.05, -u * 0.5, u * 0.56); ctx.stroke();
  ellipsePath(ctx, -u * 0.92, -u * 0.95, u * 0.13, u * 0.1, -0.4); paint(ctx, '#8A5A2B', C.outline, 3.5);
  ellipsePath(ctx, -u * 0.36, u * 0.78, u * 0.12, u * 0.09, 0.5); paint(ctx, '#8A5A2B', C.outline, 3.5);
  ctx.restore();
  // 猫头
  const hy = -u * 0.22;
  // 耳朵
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.28, hy - u * 0.62);
    ctx.lineTo(sx * u * 0.56, hy - u * 1.08 - (wind ? u * 0.08 : 0));
    ctx.lineTo(sx * u * 0.66, hy - u * 0.42);
    ctx.closePath();
    paint(ctx, lit('#FFE066', flash), C.outline, 5.5);
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.4, hy - u * 0.64); ctx.lineTo(sx * u * 0.53, hy - u * 0.9); ctx.lineTo(sx * u * 0.58, hy - u * 0.52); ctx.closePath();
    ctx.fillStyle = '#FF9FC4'; ctx.fill();
  }
  circlePath(ctx, 0, hy, u * 0.74);
  paint(ctx, lit('#FFE066', flash), C.outline, 6);
  // 猫脸
  for (const sx of [-1, 1]) {
    ellipsePath(ctx, sx * u * 0.28, hy - u * 0.06, u * 0.17, u * 0.2);
    paint(ctx, '#FFFFFF', C.outline, 4);
    circlePath(ctx, sx * u * 0.28 + (dash ? u * 0.05 : 0), hy - u * 0.04, u * 0.1);
    ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, sx * u * 0.28 + u * 0.03, hy - u * 0.08, u * 0.035); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }
  // 粉鼻子 + 嘴
  ctx.beginPath();
  ctx.moveTo(-u * 0.09, hy + u * 0.16); ctx.lineTo(u * 0.09, hy + u * 0.16); ctx.lineTo(0, hy + u * 0.27); ctx.closePath();
  paint(ctx, '#FF8FB1', C.outline, 3.2);
  ctx.strokeStyle = C.outline; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.14, hy + u * 0.34); ctx.quadraticCurveTo(-u * 0.05, hy + u * 0.44, 0, hy + u * 0.3);
  ctx.quadraticCurveTo(u * 0.05, hy + u * 0.44, u * 0.14, hy + u * 0.34);
  ctx.stroke();
  // 胡须
  ctx.lineWidth = 2.8;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.44, hy + u * 0.22); ctx.lineTo(sx * u * 0.86, hy + u * 0.14);
    ctx.moveTo(sx * u * 0.44, hy + u * 0.32); ctx.lineTo(sx * u * 0.82, hy + u * 0.38);
    ctx.stroke();
  }
  // 小爪子
  ellipsePath(ctx, u * 0.34, u * 0.62, u * 0.2, u * 0.13, 0.2); paint(ctx, '#FFF1C4', C.outline, 4);
  if (dash) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-u * 1.2, hy + i * u * 0.3); ctx.lineTo(-u * 1.75, hy + i * u * 0.3); ctx.stroke(); }
  }
  ctx.restore();
}

function drawKangaroo(ctx, e, u, flash, t) {
  const crouch = e.mode === 'crouch';
  const jumping = e.mode === 'jump';
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  drawGroundShadow(ctx, e.x, e.y + u * 0.98, u * (jumping ? 0.7 : 0.96), u * 0.34);
  ctx.save();
  ctx.translate(e.x, e.y - (jumping ? e.jumpH || 0 : 0));
  ctx.scale(dir, 1);
  if (crouch) {
    const k = 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    ctx.translate(0, u * 0.3 * k);
    ctx.scale(1 + 0.18 * k, 1 - 0.26 * k);
  }
  if (jumping) ctx.scale(0.9, 1.16);
  const bounce = Math.sin(e.anim * 6) * u * 0.05;
  // 尾巴
  ctx.beginPath();
  ctx.moveTo(-u * 0.6, u * 0.36);
  ctx.quadraticCurveTo(-u * 1.55, u * 0.55, -u * 1.3, u * 0.96);
  ctx.quadraticCurveTo(-u * 1.02, u * 0.62, -u * 0.5, u * 0.66);
  ctx.closePath();
  paint(ctx, lit('#FF9FC4', flash), C.outline, 5.5);
  // 脚
  ellipsePath(ctx, -u * 0.3, u * 0.86, u * 0.52, u * 0.2, -0.08); paint(ctx, '#FF8FB1', C.outline, 5);
  ellipsePath(ctx, u * 0.34, u * 0.86, u * 0.52, u * 0.2, 0.08); paint(ctx, '#FF8FB1', C.outline, 5);
  // 身体
  ellipsePath(ctx, 0, u * 0.18 + bounce, u * 0.68, u * 0.78);
  paint(ctx, lit('#FF9FC4', flash), C.outline, 6);
  ellipsePath(ctx, u * 0.16, u * 0.3 + bounce, u * 0.4, u * 0.52);
  ctx.fillStyle = '#FFD6E6'; ctx.fill();
  // 育儿袋
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(u * 0.14, u * 0.38 + bounce, u * 0.26, 0.15, Math.PI - 0.1); ctx.stroke();
  // 手臂
  ctx.save();
  ctx.translate(u * 0.4, u * 0.02 + bounce);
  ctx.rotate(crouch ? 0.9 : -0.25 + Math.sin(e.anim * 5) * 0.15);
  rr(ctx, -u * 0.1, -u * 0.08, u * 0.52, u * 0.2, u * 0.1); paint(ctx, '#FF9FC4', C.outline, 4.5);
  ctx.restore();
  // 耳朵
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.26, -u * 0.62 + bounce);
    ctx.rotate(sx * (0.18 + Math.sin(e.anim * 4 + sx) * 0.08));
    ellipsePath(ctx, 0, -u * 0.34, u * 0.15, u * 0.42);
    paint(ctx, lit('#FF9FC4', flash), C.outline, 5);
    ellipsePath(ctx, 0, -u * 0.32, u * 0.07, u * 0.27);
    ctx.fillStyle = '#FFD6E6'; ctx.fill();
    ctx.restore();
  }
  // 头
  circlePath(ctx, u * 0.06, -u * 0.44 + bounce, u * 0.52);
  paint(ctx, lit('#FF9FC4', flash), C.outline, 6);
  // 口鼻
  ellipsePath(ctx, u * 0.34, -u * 0.3 + bounce, u * 0.32, u * 0.24, 0.1);
  paint(ctx, '#FFD6E6', C.outline, 4.5);
  ellipsePath(ctx, u * 0.56, -u * 0.34 + bounce, u * 0.09, u * 0.07); paint(ctx, '#FF5C8A', C.outline, 3);
  // 眼睛
  for (const sx of [-0.08, 0.26]) {
    ellipsePath(ctx, u * sx, -u * 0.54 + bounce, u * 0.11, u * 0.15);
    paint(ctx, '#FFFFFF', C.outline, 3.8);
    circlePath(ctx, u * (sx + 0.04), -u * 0.52 + bounce, u * 0.065); ctx.fillStyle = C.outline; ctx.fill();
  }
  // 拳套
  if (crouch || jumping) {
    circlePath(ctx, u * 0.76, -u * 0.16 + bounce, u * 0.2); paint(ctx, '#FFD43B', C.outline, 4.5);
  }
  ctx.restore();
}

function drawAlien(ctx, e, u, flash, t) {
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  drawGroundShadow(ctx, e.x, e.y + u * 0.96, u * 0.78, u * 0.28);
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(e.anim * 2.6) * u * 0.08);
  ctx.scale(dir, 1);
  // 小身体
  ellipsePath(ctx, 0, u * 0.62, u * 0.42, u * 0.36);
  paint(ctx, lit('#6FCF5A', flash), C.outline, 5.5);
  // 手臂（急哭挥手）
  ctx.strokeStyle = C.outline; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.3, u * 0.52); ctx.lineTo(-u * 0.72, u * 0.34 + Math.sin(e.anim * 8) * u * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.3, u * 0.52); ctx.lineTo(u * 0.72, u * 0.34 - Math.sin(e.anim * 8) * u * 0.12); ctx.stroke();
  // 大脑袋
  ellipsePath(ctx, 0, -u * 0.18, u * 0.84, u * 0.8);
  paint(ctx, lit('#8FE36B', flash), C.outline, 6.5);
  // 触角
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * u * 0.32, -u * 0.86); ctx.quadraticCurveTo(sx * u * 0.5, -u * 1.32, sx * u * 0.24, -u * 1.42); ctx.strokeStyle = C.outline; ctx.lineWidth = 5.5; ctx.stroke();
    circlePath(ctx, sx * u * 0.24, -u * 1.42, u * 0.12); paint(ctx, '#FF8FB1', C.outline, 4);
  }
  // 水汪汪大眼睛 + 泪流
  for (const sx of [-1, 1]) {
    ellipsePath(ctx, sx * u * 0.32, -u * 0.22, u * 0.28, u * 0.34);
    paint(ctx, '#FFFFFF', C.outline, 4.8);
    circlePath(ctx, sx * u * 0.32, -u * 0.16, u * 0.14); ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, sx * u * 0.36, -u * 0.24, u * 0.055); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    // 泪痕
    ctx.fillStyle = 'rgba(126,219,255,0.92)';
    rr(ctx, sx * u * 0.32 - u * 0.08, -u * 0.02, u * 0.16, u * 0.44 + Math.sin(e.anim * 5 + sx) * u * 0.08, u * 0.08); ctx.fill();
    ellipsePath(ctx, sx * u * 0.32, u * 0.44 + Math.sin(e.anim * 5 + sx) * u * 0.08, u * 0.1, u * 0.13);
    paint(ctx, '#7EDBFF', C.outline, 3.2);
  }
  // 哭喊的嘴
  ellipsePath(ctx, 0, u * 0.24, u * 0.24, u * 0.19);
  paint(ctx, '#5A2138', C.outline, 4.5);
  ellipsePath(ctx, 0, u * 0.29, u * 0.12, u * 0.08);
  ctx.fillStyle = '#FF7C93'; ctx.fill();
  // 泪滴飞溅
  ctx.fillStyle = 'rgba(126,219,255,0.85)';
  for (let i = 0; i < 2; i++) {
    const k = (t * 2.2 + i * 0.5) % 1;
    circlePath(ctx, (i ? 1 : -1) * u * (0.62 + k * 0.5), u * (0.3 - k * 0.4), u * 0.09 * (1 - k * 0.5)); ctx.fill();
  }
  ctx.restore();
}

function drawStickman(ctx, e, u, flash, t) {
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash';
  drawGroundShadow(ctx, e.x, e.y + u * 1.05, u * 0.6, u * 0.2);
  ctx.save();
  ctx.translate(e.x, e.y);
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  ctx.scale(dir, 1);
  if (dash) ctx.rotate(-0.22);
  if (wind) ctx.translate(0, u * 0.12);
  const swing = Math.sin(e.anim * 9) * u * 0.34;
  const stride = dash ? 0.9 : (wind ? 0.15 : swing);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (x1, y1, x2, y2, w, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  const drawStick = (col, extra) => {
    // 头
    ctx.strokeStyle = col; ctx.lineWidth = 7 + extra;
    ctx.beginPath(); ctx.arc(0, -u * 0.82, u * 0.34, 0, Math.PI * 2); ctx.stroke();
    // 躯干
    line(0, -u * 0.48, 0, u * 0.22, 7 + extra, col);
    // 手臂
    line(0, -u * 0.28, -u * 0.5, -u * 0.02 + stride * 0.2, 7 + extra, col);
    line(0, -u * 0.28, u * 0.5, -u * 0.02 - stride * 0.2, 7 + extra, col);
    // 腿
    line(0, u * 0.22, -u * 0.34 - stride * 0.25, u * 0.86, 7 + extra, col);
    line(0, u * 0.22, u * 0.34 + stride * 0.25, u * 0.86, 7 + extra, col);
  };
  drawStick('#FFFDF4', 6);
  drawStick(lit('#2B2140', flash), 0);
  // 发光小眼睛
  circlePath(ctx, u * 0.12, -u * 0.86, u * 0.07); ctx.fillStyle = wind ? '#FF4D5E' : '#7EDBFF'; ctx.fill();
  if (dash) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-u * 0.9, -u * 0.6 + i * u * 0.4); ctx.lineTo(-u * 1.7, -u * 0.6 + i * u * 0.4); ctx.stroke(); }
  }
  ctx.restore();
}

function drawShieldDog(ctx, e, u, flash, t) {
  const ang = (e.mode === 'swing' || e.mode === 'recover') ? (e.aimAngle || 0) : Math.atan2(e.faceY || 0, e.faceX || 1);
  drawGroundShadow(ctx, e.x, e.y + u * 0.96, u * 0.96, u * 0.34);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(ang);
  const bob = Math.sin(e.anim * 4) * u * 0.05;
  // 尾巴
  ctx.strokeStyle = C.outline; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.72, u * 0.24); ctx.quadraticCurveTo(-u * 1.12, u * 0.02 + Math.sin(e.anim * 8) * u * 0.14, -u * 1.02, -u * 0.26); ctx.stroke();
  // 身体
  ellipsePath(ctx, -u * 0.12, u * 0.18 + bob, u * 0.74, u * 0.68);
  paint(ctx, lit('#C99A6B', flash), C.outline, 6);
  ellipsePath(ctx, -u * 0.1, u * 0.42 + bob, u * 0.42, u * 0.34);
  ctx.fillStyle = '#EBD3B0'; ctx.fill();
  // 头
  circlePath(ctx, u * 0.08, -u * 0.42 + bob, u * 0.56);
  paint(ctx, lit('#D9A877', flash), C.outline, 6);
  // 垂耳
  ellipsePath(ctx, -u * 0.34, -u * 0.52 + bob, u * 0.2, u * 0.36, -0.3);
  paint(ctx, '#9A6B45', C.outline, 5);
  // 口鼻
  ellipsePath(ctx, u * 0.42, -u * 0.3 + bob, u * 0.3, u * 0.23);
  paint(ctx, '#F2DEC2', C.outline, 4.5);
  ellipsePath(ctx, u * 0.68, -u * 0.34 + bob, u * 0.09, u * 0.08); paint(ctx, '#3A2A22', C.outline, 3);
  // 眼睛
  ellipsePath(ctx, u * 0.26, -u * 0.58 + bob, u * 0.12, u * 0.15); paint(ctx, '#FFFFFF', C.outline, 3.8);
  circlePath(ctx, u * 0.3, -u * 0.56 + bob, u * 0.07); ctx.fillStyle = C.outline; ctx.fill();
  // 塑料刀（另一只爪，随挥刀旋转）
  const swingK = e.mode === 'swing' ? 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1) : 0;
  const swingRot = e.mode === 'swing' ? (-1.1 + swingK * 2.0) : (e.mode === 'recover' ? 0.9 : -0.45);
  ctx.save();
  ctx.translate(u * 0.18, -u * 0.06 + bob);
  ctx.rotate(swingRot);
  rr(ctx, 0, -u * 0.11, u * 0.78, u * 0.22, u * 0.1);
  paint(ctx, '#FFE27A', C.outline, 4.5);
  rr(ctx, -u * 0.12, -u * 0.2, u * 0.22, u * 0.4, u * 0.08);
  paint(ctx, '#FF8FB1', C.outline, 4);
  ctx.restore();
  // 小盾牌（正面，减伤提示）
  const sx = u * 0.78, sy = u * 0.08 + bob;
  circlePath(ctx, sx, sy, u * 0.58);
  paint(ctx, e.guardFlash > 0 ? '#FFFFFF' : '#C9D6E8', C.outline, 6);
  circlePath(ctx, sx, sy, u * 0.36);
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5; ctx.stroke();
  starPath(ctx, sx, sy, u * 0.22, u * 0.1, 5, Math.PI / 2);
  paint(ctx, '#FF8FB1', C.outline, 3.5);
  // 盾牌高光
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(sx, sy, u * 0.46, -2.2, -1.2); ctx.stroke();
  if (e.guardFlash > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * u * 0.6, sy + Math.sin(a) * u * 0.6); ctx.lineTo(sx + Math.cos(a) * u * 0.95, sy + Math.sin(a) * u * 0.95); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSharkShoe(ctx, e, u, flash, t) {
  const ang = (e.mode === 'windup' || e.mode === 'dash') ? (e.aimAngle || 0) : Math.atan2(e.faceY || 0, e.faceX || 1);
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash';
  drawGroundShadow(ctx, e.x, e.y + u * 0.9, u * 1.2, u * 0.36);
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(e.anim * 5) * (wind ? 0 : u * 0.06));
  ctx.rotate(ang);
  if (dash) ctx.scale(1.2, 0.88);
  if (wind) ctx.scale(0.92, 1.08);
  // 尾巴
  ctx.beginPath();
  ctx.moveTo(-u * 1.1, 0);
  ctx.lineTo(-u * 1.72, -u * 0.62); ctx.lineTo(-u * 1.46, 0); ctx.lineTo(-u * 1.72, u * 0.56); ctx.closePath();
  paint(ctx, '#4276CC', C.outline, 5.5);
  // 背鳍
  ctx.beginPath();
  ctx.moveTo(-u * 0.2, -u * 0.66); ctx.lineTo(u * 0.08, -u * 1.22); ctx.lineTo(u * 0.44, -u * 0.58); ctx.closePath();
  paint(ctx, '#4276CC', C.outline, 5.5);
  // 鱼雷身体
  ctx.beginPath();
  ctx.moveTo(u * 1.24, 0.06);
  ctx.quadraticCurveTo(u * 0.62, -u * 0.86, -u * 0.32, -u * 0.62);
  ctx.quadraticCurveTo(-u * 1.12, -u * 0.36, -u * 1.16, 0);
  ctx.quadraticCurveTo(-u * 1.12, u * 0.42, -u * 0.3, u * 0.62);
  ctx.quadraticCurveTo(u * 0.62, u * 0.8, u * 1.24, 0.06);
  ctx.closePath();
  paint(ctx, lit('#5C8FE8', flash), C.outline, 6.5);
  // 白肚皮
  ctx.beginPath();
  ctx.moveTo(u * 1.05, u * 0.1);
  ctx.quadraticCurveTo(u * 0.4, u * 0.66, -u * 0.5, u * 0.5);
  ctx.quadraticCurveTo(u * 0.1, u * 0.34, u * 0.62, u * 0.06);
  ctx.closePath();
  ctx.fillStyle = '#E8F3FF'; ctx.fill();
  // 锯齿笑 + 眼睛
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(u * 0.46, u * 0.18); ctx.quadraticCurveTo(u * 0.78, u * 0.3, u * 1.02, u * 0.12); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 4; i++) {
    const tx = u * (0.54 + i * 0.12), ty = u * (0.21 + Math.sin(i * 1.1) * 0.035);
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + u * 0.06, ty + u * 0.14); ctx.lineTo(tx + u * 0.12, ty + 2); ctx.closePath(); ctx.fill();
  }
  circlePath(ctx, u * 0.56, -u * 0.2, u * 0.16); paint(ctx, '#FFFFFF', C.outline, 4);
  circlePath(ctx, u * 0.62, -u * 0.2, u * 0.08); ctx.fillStyle = C.outline; ctx.fill();
  // 运动鞋（穿在身体下方）
  ctx.save();
  ctx.translate(u * 0.12, u * 0.5);
  ctx.rotate(0.08 + Math.sin(e.anim * 10) * (dash ? 0.1 : 0.04));
  rr(ctx, -u * 0.62, -u * 0.16, u * 1.3, u * 0.46, u * 0.2);
  paint(ctx, '#FFFFFF', C.outline, 5.5);
  rr(ctx, -u * 0.6, u * 0.18, u * 1.28, u * 0.14, u * 0.06);
  paint(ctx, '#FF8FB1', C.outline, 3.8);
  // 橙色对勾装饰
  ctx.strokeStyle = '#FF9B4A'; ctx.lineWidth = u * 0.14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.34, 0); ctx.lineTo(-u * 0.08, u * 0.16); ctx.lineTo(u * 0.42, -u * 0.1); ctx.stroke();
  ctx.restore();
  if (dash) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-u * 1.3, -u * 0.36 + i * u * 0.36); ctx.lineTo(-u * 2.0, -u * 0.36 + i * u * 0.36); ctx.stroke(); }
  }
  ctx.restore();
}

function drawHunter(ctx, e, u, flash, t) {
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash';
  drawGroundShadow(ctx, e.x, e.y + u * 1.0, u * 0.9, u * 0.3);
  // 追猎者红色怒气光环
  circlePath(ctx, e.x, e.y + u * 0.2, u * (1.25 + Math.sin(t * 8) * 0.08));
  ctx.strokeStyle = 'rgba(255,92,92,0.55)'; ctx.lineWidth = 5; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(e.anim * 6) * u * 0.06);
  ctx.scale(dir, 1);
  if (dash) ctx.rotate(-0.25);
  // 飘动的红围巾/披风
  ctx.beginPath();
  ctx.moveTo(-u * 0.3, -u * 0.2);
  ctx.quadraticCurveTo(-u * 1.25, -u * 0.45 + Math.sin(e.anim * 9) * u * 0.2, -u * 1.45, u * 0.2);
  ctx.quadraticCurveTo(-u * 0.85, u * 0.08, -u * 0.3, u * 0.35);
  ctx.closePath();
  paint(ctx, '#E8505E', C.outline, 5.5);
  // 小身体
  ellipsePath(ctx, 0, u * 0.5, u * 0.5, u * 0.5);
  paint(ctx, lit('#3FBF9F', flash), C.outline, 5.5);
  // 伸出的爪子
  ctx.strokeStyle = C.outline; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(u * 0.28, u * 0.3); ctx.lineTo(u * 0.98, u * 0.02 + Math.sin(e.anim * 10) * u * 0.1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.28, u * 0.55); ctx.lineTo(u * 0.86, u * 0.5 - Math.sin(e.anim * 10) * u * 0.08); ctx.stroke();
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(u * (0.96 + i * 0.02), u * (0.0 + i * 0.02)); ctx.lineTo(u * 1.16, u * (-0.12 + i * 0.1)); ctx.stroke();
  }
  // 大脑袋（绿色 + 红色怒眉 + 暴哭）
  ellipsePath(ctx, 0, -u * 0.26, u * 0.86, u * 0.8);
  paint(ctx, lit('#4FD6B0', flash), C.outline, 6.5);
  // 猎手头带
  ctx.fillStyle = '#E8505E';
  rr(ctx, -u * 0.84, -u * 0.62, u * 1.68, u * 0.24, u * 0.1); ctx.fill();
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.strokeRect(-u * 0.84, -u * 0.62, u * 1.68, u * 0.24);
  // 暴哭双眼（红血丝 + 泪瀑）
  for (const sx of [-1, 1]) {
    ellipsePath(ctx, sx * u * 0.32, -u * 0.2, u * 0.28, u * 0.33);
    paint(ctx, '#FFFFFF', C.outline, 4.8);
    circlePath(ctx, sx * u * 0.3, -u * 0.14, u * 0.12); ctx.fillStyle = '#FF4D5E'; ctx.fill();
    circlePath(ctx, sx * u * 0.34, -u * 0.2, u * 0.05); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.fillStyle = 'rgba(126,219,255,0.95)';
    rr(ctx, sx * u * 0.32 - u * 0.08, u * 0.02, u * 0.16, u * 0.62, u * 0.08); ctx.fill();
  }
  // 怒眉
  ctx.strokeStyle = C.outline; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.56, -u * 0.54); ctx.lineTo(-u * 0.12, -u * 0.38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.56, -u * 0.54); ctx.lineTo(u * 0.12, -u * 0.38); ctx.stroke();
  // 大张的哭嘴
  ellipsePath(ctx, 0, u * 0.32, u * 0.34, u * 0.24);
  paint(ctx, '#5A2138', C.outline, 4.8);
  ellipsePath(ctx, 0, u * 0.38, u * 0.18, u * 0.1);
  ctx.fillStyle = '#FF7C93'; ctx.fill();
  // 泪滴飞溅
  ctx.fillStyle = 'rgba(126,219,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const k = (t * 2.6 + i * 0.33) % 1;
    circlePath(ctx, (i - 1) * u * (0.7 + k * 0.7), u * (0.2 - k * 0.6), u * 0.11 * (1 - k * 0.5)); ctx.fill();
  }
  if (wind) {
    ctx.fillStyle = '#FF4D5E'; ctx.strokeStyle = C.outline; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -u * 1.32, u * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawText(ctx, '!', 0, -u * 1.3, u * 0.34, 'bold', '#FFFFFF', C.outline, 0);
  }
  ctx.restore();
}

// ---------------- 奶氏家族 Boss（参考 milkyfrog.com 官方形象） ----------------
// 官方设定：奶蛋=黄色蛋形+绿眼微笑；奶天使=黄色身体+奶油色肚皮+白色羽翼+灰褐手脚；奶格玛=黄色肌肉蛙+米色腹肌+灰褐手掌
function drawFamilyEyes(ctx, x, y, u, gap, size, lookX, flash) {
  for (const sx of [-1, 1]) {
    const ex = x + sx * gap, ey = y;
    ellipsePath(ctx, ex, ey, size * 0.95, size * 1.08);
    paint(ctx, '#FFFFFF', C.outline, 5.5);
    circlePath(ctx, ex + lookX * size * 0.32, ey + size * 0.08, size * 0.66);
    paint(ctx, '#65D66E', C.outline, 3.5);
    circlePath(ctx, ex + lookX * size * 0.42, ey + size * 0.1, size * 0.36);
    ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, ex + lookX * size * 0.42 - size * 0.1, ey - size * 0.04, size * 0.14);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
  }
}

function drawNaidan(ctx, e, u, flash, t) {
  const isClone = !!e.clone;
  const lookX = clamp((e.faceX || 0), -1, 1);
  const bob = Math.sin(t * 2.8 + e.phase) * u * 0.05;
  const act = e.act;
  drawGroundShadow(ctx, e.x, e.y + u * 1.02, u * (isClone ? 0.7 : 0.92), u * 0.32);
  ctx.save();
  ctx.globalAlpha = isClone ? 0.52 : 1;
  ctx.translate(e.x, e.y + bob);
  let sx = 1, sy = 1;
  if (act && act.kind === 'shock' && act.phase === 'cast') { const k = 1 - clamp(act.t / act.dur, 0, 1); sx = 1 + 0.16 * k + Math.sin(t * 24) * 0.03; sy = 1 - 0.14 * k; }
  if (act && act.kind === 'chaos' && act.phase === 'cast') { sx = 1.06; sy = 1.06; }
  if (act && act.kind === 'dash' && act.phase === 'run') { sx = 1.18; sy = 0.86; }
  if (e.entranceT > 0) { const k = clamp(1 - e.entranceT / 1.6, 0, 1); sx *= 0.4 + k * 0.6 + Math.sin(k * Math.PI) * 0.14; sy *= 0.4 + k * 0.6; }
  ctx.scale(sx, sy);
  // 黄色蛋形身体（官方：无盔甲无帽子）
  ctx.beginPath();
  ctx.moveTo(0, -u * 1.12);
  ctx.bezierCurveTo(u * 0.62, -u * 1.1, u * 0.94, -u * 0.35, u * 0.9, u * 0.32);
  ctx.bezierCurveTo(u * 0.86, u * 0.92, u * 0.46, u * 1.08, 0, u * 1.08);
  ctx.bezierCurveTo(-u * 0.46, u * 1.08, -u * 0.86, u * 0.92, -u * 0.9, u * 0.32);
  ctx.bezierCurveTo(-u * 0.94, -u * 0.35, -u * 0.62, -u * 1.1, 0, -u * 1.12);
  ctx.closePath();
  paint(ctx, lit(isClone ? '#FFE27A' : '#FFD43B', flash), C.outline, 7);
  // 高光与肚皮
  ellipsePath(ctx, -u * 0.36, -u * 0.56, u * 0.22, u * 0.34, 0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  ellipsePath(ctx, 0, u * 0.42, u * 0.56, u * 0.48);
  ctx.fillStyle = 'rgba(255,247,214,0.65)'; ctx.fill();
  // 绿色大眼睛（官方：绿眼圈黑瞳）
  drawFamilyEyes(ctx, 0, -u * 0.12, u, u * 0.34, u * 0.25, lookX, flash);
  // 搞怪微笑
  ctx.strokeStyle = C.outline; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.22, u * 0.3);
  ctx.quadraticCurveTo(0, u * 0.5 + (act && act.kind === 'chaos' ? u * 0.08 : 0), u * 0.22, u * 0.3);
  ctx.stroke();
  // 小短手
  ellipsePath(ctx, -u * 0.86, u * 0.18, u * 0.16, u * 0.26, -0.2); paint(ctx, '#FFD43B', C.outline, 5);
  ellipsePath(ctx, u * 0.86, u * 0.18, u * 0.16, u * 0.26, 0.2); paint(ctx, '#FFD43B', C.outline, 5);
  // 施法提示：蓄力光晕
  if (act && act.phase === 'cast') {
    const k = 1 - clamp(act.t / act.dur, 0, 1);
    circlePath(ctx, 0, 0, u * (1.05 + k * 0.25));
    ctx.strokeStyle = act.kind === 'dash' ? 'rgba(255,92,92,0.85)' : 'rgba(255,212,59,0.85)';
    ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  // 本体识别标记：金色皇冠星标 + “本体”（分身没有）
  if (e.boss && !isClone) {
    const my = e.y - u * 1.42 + Math.sin(t * 5) * 5;
    starPath(ctx, e.x, my, 15, 7, 5, t * 1.5);
    paint(ctx, '#FFF3A8', C.outline, 4);
    ctx.beginPath();
    ctx.moveTo(e.x - 10, my + 20); ctx.lineTo(e.x + 10, my + 20); ctx.lineTo(e.x, my + 34); ctx.closePath();
    paint(ctx, '#FFD43B', C.outline, 3.5);
    drawText(ctx, '本体', e.x, my - 24, 20, 'bold', '#FFF7E3', C.outline, 5);
  }
}

function drawNaiTianshi(ctx, e, u, flash, t) {
  const lookX = clamp((e.faceX || 0), -1, 1);
  const bob = Math.sin(t * 2.5 + e.phase) * u * 0.06;
  const act = e.act;
  const wingSpread = (act && act.kind === 'wing' && act.phase === 'cast') ? 1.35 : (act && act.kind === 'bless' ? 1.15 : 1);
  const flap = Math.sin(t * 5.2 + e.phase) * 0.16;
  drawGroundShadow(ctx, e.x, e.y + u * 1.04, u * 0.86, u * 0.3);
  // 圣光柔光（非配饰，仅氛围）
  const glow = ctx.createRadialGradient ? null : null;
  circlePath(ctx, e.x, e.y - u * 0.1, u * 1.55);
  ctx.fillStyle = 'rgba(255,247,214,0.16)'; ctx.fill();
  ctx.save();
  ctx.translate(e.x, e.y + bob);
  if (e.entranceT > 0) { const k = clamp(1 - e.entranceT / 1.6, 0, 1); ctx.scale(0.4 + k * 0.6, 0.4 + k * 0.6); }
  // 白色羽翼（左右各三层羽毛，独立扇动）
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.46, -u * 0.08);
    ctx.rotate(sx * (-0.35 + flap + (wingSpread - 1) * 1.1));
    ctx.scale(sx * wingSpread, 1);
    const feathers = [
      { len: u * 1.35, w: u * 0.34, ang: -0.48, col: '#F4F8FF' },
      { len: u * 1.55, w: u * 0.38, ang: -0.16, col: '#FFFFFF' },
      { len: u * 1.35, w: u * 0.34, ang: 0.16, col: '#EAF2FF' },
      { len: u * 1.05, w: u * 0.3, ang: 0.44, col: '#FFFFFF' },
    ];
    for (const f of feathers) {
      ctx.save();
      ctx.rotate(f.ang);
      ellipsePath(ctx, f.len * 0.52, 0, f.len * 0.56, f.w * 0.62);
      paint(ctx, f.col, C.outline, 6);
      ctx.strokeStyle = 'rgba(160,180,215,0.55)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.len * 0.24, 0); ctx.lineTo(f.len * 0.82, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  // 黄色身体（官方：黄色梨形 + 大奶油肚皮）
  ellipsePath(ctx, 0, u * 0.12, u * 0.68, u * 0.86);
  paint(ctx, lit('#FFD43B', flash), C.outline, 6.5);
  ellipsePath(ctx, 0, u * 0.38, u * 0.5, u * 0.52);
  paint(ctx, '#FFF1D0', C.outline, 4.5);
  // 小尾巴
  ctx.beginPath(); ctx.moveTo(-u * 0.5, u * 0.72); ctx.quadraticCurveTo(-u * 0.86, u * 0.98, -u * 0.3, u * 0.94); ctx.closePath();
  paint(ctx, '#FFD43B', C.outline, 5);
  // 灰褐色手脚（官方配色）
  ellipsePath(ctx, -u * 0.26, u * 0.98, u * 0.24, u * 0.14); paint(ctx, '#8C7A6B', C.outline, 5);
  ellipsePath(ctx, u * 0.26, u * 0.98, u * 0.24, u * 0.14); paint(ctx, '#8C7A6B', C.outline, 5);
  // 左手抬起（搞怪招手/祝福）
  ctx.save();
  ctx.translate(-u * 0.68, -u * 0.1);
  ctx.rotate(-0.75 + Math.sin(t * 4) * 0.14 + (act && act.kind === 'bless' ? -0.4 : 0));
  rr(ctx, -u * 0.14, -u * 0.08, u * 0.28, u * 0.62, u * 0.14); paint(ctx, '#FFD43B', C.outline, 5);
  circlePath(ctx, 0, -u * 0.16, u * 0.2); paint(ctx, '#8C7A6B', C.outline, 5);
  ctx.restore();
  // 右手
  ctx.save();
  ctx.translate(u * 0.68, u * 0.06);
  ctx.rotate(0.55);
  rr(ctx, -u * 0.14, -u * 0.08, u * 0.28, u * 0.56, u * 0.14); paint(ctx, '#FFD43B', C.outline, 5);
  circlePath(ctx, 0, u * 0.52, u * 0.18); paint(ctx, '#8C7A6B', C.outline, 5);
  ctx.restore();
  // 头与五官
  ellipsePath(ctx, 0, -u * 0.42, u * 0.6, u * 0.52);
  paint(ctx, lit('#FFD43B', flash), C.outline, 6.5);
  drawFamilyEyes(ctx, 0, -u * 0.48, u, u * 0.27, u * 0.2, lookX, flash);
  ctx.strokeStyle = C.outline; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.16, -u * 0.12); ctx.quadraticCurveTo(0, u * 0.02, u * 0.16, -u * 0.12); ctx.stroke();
  // 圣光祝福：头顶光环（技能状态提示）
  if (act && (act.kind === 'bless' || act.kind === 'summon' || act.kind === 'light')) {
    const k = 1 - clamp(act.t / act.dur, 0, 1);
    ellipsePath(ctx, 0, -u * 1.18, u * 0.44, u * 0.14);
    ctx.strokeStyle = 'rgba(255,243,168,' + (0.55 + k * 0.45).toFixed(2) + ')'; ctx.lineWidth = 7; ctx.stroke();
  }
  if (act && act.kind === 'wing' && act.phase === 'cast') {
    const k = 1 - clamp(act.t / act.dur, 0, 1);
    circlePath(ctx, 0, 0, u * (1.1 + k * 0.5));
    ctx.strokeStyle = 'rgba(255,243,168,0.8)'; ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawNaiGema(ctx, e, u, flash, t) {
  const lookX = clamp((e.faceX || 0), -1, 1);
  const act = e.act;
  const bob = Math.sin(t * 2.4 + e.phase) * u * 0.035;
  const step = Math.sin(e.anim * 3.2) * u * 0.06;
  drawGroundShadow(ctx, e.x, e.y + u * 1.05, u * 1.0, u * 0.34);
  // 猛男爆发光环
  if (e.enraged) {
    circlePath(ctx, e.x, e.y + u * 0.1, u * (1.35 + Math.sin(t * 9) * 0.08));
    ctx.strokeStyle = 'rgba(255,92,92,0.7)'; ctx.lineWidth = 8; ctx.setLineDash([20, 12]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,92,92,0.10)'; circlePath(ctx, e.x, e.y, u * 1.4); ctx.fill();
  }
  ctx.save();
  ctx.translate(e.x, e.y + bob);
  if (e.entranceT > 0) { const k = clamp(1 - e.entranceT / 1.6, 0, 1); ctx.scale(0.4 + k * 0.6, 0.4 + k * 0.6); }
  if (act && act.kind === 'charge' && act.phase === 'run') ctx.rotate(Math.cos(act.aim || 0) < 0 ? -0.12 : 0.12);
  // 双腿 + 灰褐色脚
  rr(ctx, -u * 0.46, u * 0.5, u * 0.36, u * 0.44, u * 0.14); paint(ctx, '#FFD43B', C.outline, 6);
  rr(ctx, u * 0.1, u * 0.5, u * 0.36, u * 0.44, u * 0.14); paint(ctx, '#FFD43B', C.outline, 6);
  ellipsePath(ctx, -u * 0.32, u * 0.98, u * 0.3, u * 0.15); paint(ctx, '#8C7A6B', C.outline, 5.5);
  ellipsePath(ctx, u * 0.32, u * 0.98, u * 0.3, u * 0.15); paint(ctx, '#8C7A6B', C.outline, 5.5);
  // 黄色宽肩躯干
  ctx.beginPath();
  ctx.moveTo(-u * 0.78, -u * 0.36);
  ctx.quadraticCurveTo(-u * 0.95, u * 0.2, -u * 0.56, u * 0.62);
  ctx.lineTo(u * 0.56, u * 0.62);
  ctx.quadraticCurveTo(u * 0.95, u * 0.2, u * 0.78, -u * 0.36);
  ctx.quadraticCurveTo(0, -u * 0.58, -u * 0.78, -u * 0.36);
  ctx.closePath();
  paint(ctx, lit('#FFD43B', flash), C.outline, 7);
  // 米色胸肌 + 腹肌（官方肌肉造型，不穿盔甲）
  ctx.beginPath();
  ctx.moveTo(-u * 0.56, -u * 0.26);
  ctx.quadraticCurveTo(0, -u * 0.44, u * 0.56, -u * 0.26);
  ctx.quadraticCurveTo(u * 0.6, u * 0.16, u * 0.34, u * 0.56);
  ctx.lineTo(-u * 0.34, u * 0.56);
  ctx.quadraticCurveTo(-u * 0.6, u * 0.16, -u * 0.56, -u * 0.26);
  ctx.closePath();
  paint(ctx, '#FFE9B8', C.outline, 5);
  ctx.strokeStyle = 'rgba(140,122,107,0.8)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  // 胸肌中缝与腹肌分块
  ctx.beginPath(); ctx.moveTo(0, -u * 0.26); ctx.lineTo(0, u * 0.04); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-u * 0.42, -u * 0.06); ctx.quadraticCurveTo(0, u * 0.04, u * 0.42, -u * 0.06); ctx.stroke();
  for (let i = 0; i < 2; i++) {
    const ay = u * (0.14 + i * 0.17);
    ctx.beginPath(); ctx.moveTo(-u * 0.3, ay); ctx.quadraticCurveTo(0, ay + u * 0.05, u * 0.3, ay); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, u * 0.06); ctx.lineTo(0, u * 0.5); ctx.stroke();
  // 粗壮黄色手臂 + 灰褐色大拳头
  const punchK = (act && act.kind === 'punch' && act.phase === 'cast') ? clamp(1 - act.t / act.dur, 0, 1) : 0;
  const comboK = (act && act.kind === 'combo') ? 0.6 : 0;
  const drawArm = (sx, raised) => {
    ctx.save();
    ctx.translate(sx * u * 0.82, -u * 0.16);
    ctx.rotate(sx * (-0.35 + (raised ? -1.3 : 0.35) + Math.sin(t * 2.2 + sx) * 0.05));
    rr(ctx, -u * 0.24, -u * 0.06, u * 0.48, u * 0.78, u * 0.2); paint(ctx, lit('#FFD43B', flash), C.outline, 6.5);
    circlePath(ctx, 0, u * 0.76, u * 0.32); paint(ctx, '#8C7A6B', C.outline, 6);
    ctx.strokeStyle = 'rgba(43,33,64,0.5)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, u * 0.74, u * 0.2, -0.4, 0.6); ctx.stroke();
    ctx.restore();
  };
  drawArm(-1, punchK > 0.35 || comboK > 0);
  drawArm(1, comboK > 0 && Math.sin(t * 14) > 0);
  // 蛙头（黄色 + 绿眼 + 严肃嘴）
  ellipsePath(ctx, 0, -u * 0.62, u * 0.48, u * 0.4);
  paint(ctx, lit('#FFD43B', flash), C.outline, 6.5);
  drawFamilyEyes(ctx, 0, -u * 0.66, u, u * 0.22, u * 0.155, lookX, flash);
  ctx.strokeStyle = C.outline; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.14, -u * 0.4); ctx.quadraticCurveTo(0, -u * 0.33, u * 0.14, -u * 0.4); ctx.stroke();
  // 蓄力/硬直提示
  if (act && act.phase === 'cast' && (act.kind === 'punch' || act.kind === 'combo')) {
    const k = 1 - clamp(act.t / act.dur, 0, 1);
    circlePath(ctx, 0, 0, u * (1.1 + k * 0.22));
    ctx.strokeStyle = 'rgba(255,155,74,0.85)'; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (e.vulnerableT > 0) {
    drawText(ctx, '硬直', 0, -u * 1.3, 24, 'bold', '#FFF3A8', C.outline, 6);
  }
  ctx.restore();
}

// 精英词缀光环与护盾 / 祝福标记
const AFFIX_COL = { rage: '#FF5C5C', armor: '#B8C4D6', split: '#7BE07B', blink: '#B08CFF', vamp: '#FF8FB1', boom: '#FF9B4A', haste: '#FFE066' };

export function drawEnemyAuras(ctx, e, t) {
  const u = e.r;
  if (e.blessed) {
    ctx.save();
    ellipsePath(ctx, e.x, e.y - u * 1.28, u * 0.52, u * 0.16);
    ctx.strokeStyle = 'rgba(255,243,168,0.95)'; ctx.lineWidth = 6; ctx.stroke();
    circlePath(ctx, e.x, e.y + u * 0.9, u * 1.12);
    ctx.strokeStyle = 'rgba(255,243,168,0.6)'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.elite && e.affixes && e.affixes.length) {
    ctx.save();
    for (let i = 0; i < e.affixes.length; i++) {
      const col = AFFIX_COL[e.affixes[i]] || '#FFD43B';
      ctx.beginPath();
      ctx.arc(e.x, e.y + u * 0.86, u * (1.08 + i * 0.16), t * 1.4 + i, t * 1.4 + i + 4.4);
      ctx.strokeStyle = col; ctx.globalAlpha = 0.85; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 精英小皇冠（词缀颜色）
    const cy = e.y - u * 1.36;
    ctx.beginPath();
    ctx.moveTo(e.x - 13, cy + 8); ctx.lineTo(e.x - 15, cy - 8); ctx.lineTo(e.x - 5, cy); ctx.lineTo(e.x, cy - 11);
    ctx.lineTo(e.x + 5, cy); ctx.lineTo(e.x + 15, cy - 8); ctx.lineTo(e.x + 13, cy + 8); ctx.closePath();
    paint(ctx, AFFIX_COL[e.affixes[0]] || '#FFD43B', C.outline, 3.5);
    ctx.restore();
  }
  if (e.shield > 0) {
    ctx.save();
    const k = clamp(e.shield / Math.max(1, e.shieldMax || e.shield), 0, 1);
    circlePath(ctx, e.x, e.y, u * 1.2 + 4);
    ctx.strokeStyle = e.shieldFlash > 0 ? 'rgba(255,255,255,0.95)' : 'rgba(150,220,255,' + (0.4 + k * 0.45).toFixed(2) + ')';
    ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
}

export function drawEnemy(ctx, e, t) {
  const u = e.r;
  const flash = e.hitFlash || 0;
  // 精英光环 / 祝福 / 护盾先画在脚下
  if (e.elite || e.blessed) drawEnemyAuras(ctx, e, t);
  ctx.save();
  // 受击压扁：从脚底往上弹一下（跳跃中的袋鼠不压扁）
  if (e.squashT > 0 && e.mode !== 'jump') {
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
  // 护盾环画在身体上方
  if (e.shield > 0) drawEnemyAuras(ctx, Object.assign({}, e, { elite: false, blessed: false }), t);
}

function drawEnemyBody(ctx, e, u, flash, t) {
  if (e.type === 'bigfish') drawBigFish(ctx, e, u, flash, t);
  else if (e.type === 'bananacat') drawBananaCat(ctx, e, u, flash, t);
  else if (e.type === 'kangaroo') drawKangaroo(ctx, e, u, flash, t);
  else if (e.type === 'alien') drawAlien(ctx, e, u, flash, t);
  else if (e.type === 'stickman') drawStickman(ctx, e, u, flash, t);
  else if (e.type === 'shielddog') drawShieldDog(ctx, e, u, flash, t);
  else if (e.type === 'sharkshoe') drawSharkShoe(ctx, e, u, flash, t);
  else if (e.type === 'hunter') drawHunter(ctx, e, u, flash, t);
  else if (e.type === 'mini') {
    drawGroundShadow(ctx, e.x, e.y + u * 0.9, u * 0.8, u * 0.28);
    circlePath(ctx, e.x, e.y, u * 0.95);
    paint(ctx, lit('#FFB86B', flash), C.outline, 5);
    circlePath(ctx, e.x - u * 0.3, e.y - u * 0.14, u * 0.16); paint(ctx, '#FFFFFF', C.outline, 3);
    circlePath(ctx, e.x + u * 0.3, e.y - u * 0.14, u * 0.16); paint(ctx, '#FFFFFF', C.outline, 3);
    circlePath(ctx, e.x - u * 0.28, e.y - u * 0.12, u * 0.07); ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, e.x + u * 0.32, e.y - u * 0.12, u * 0.07); ctx.fillStyle = C.outline; ctx.fill();
  }
  else if (e.type === 'naidan' || e.type === 'naidan_clone') drawNaidan(ctx, e, u, flash, t);
  else if (e.type === 'naitianshi') drawNaiTianshi(ctx, e, u, flash, t);
  else if (e.type === 'naigema') drawNaiGema(ctx, e, u, flash, t);
  else if (e.type === 'sour') drawSour(ctx, e, u, flash, t);
  else if (e.type === 'shroom') drawShroom(ctx, e, u, flash, t);
  else if (e.type === 'pig') drawPig(ctx, e, u, flash, t);
  else if (e.type === 'bee') drawBee(ctx, e, u, flash, t);
  else if (e.type === 'bomber') drawBomber(ctx, e, u, flash, t);
  else if (e.type === 'splitter') drawSplitter(ctx, e, u, flash, t);
  else if (e.type === 'sniper') drawSniper(ctx, e, u, flash, t);
  else if (e.type === 'priest') drawPriest(ctx, e, u, flash, t);
  else if (e.type === 'puffer') drawPuffer(ctx, e, u, flash, t);
  else if (e.type === 'king') drawKing(ctx, e, t);
}

// 地面预警（Boss 跳震 / 蓄力环 / 河豚鼓气）
function drawTelegraphLegacy(ctx, e, t) {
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
  } else if (e.type === 'bomber' && e.fuseT > 0) {
    const prog = clamp(1 - e.fuseT / Math.max(0.01, e.fuseMax || 0.75), 0, 1);
    circlePath(ctx, e.x, e.y, 128);
    ctx.fillStyle = 'rgba(255,92,92,' + (0.06 + prog * 0.16).toFixed(3) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,92,92,' + (0.55 + prog * 0.4).toFixed(3) + ')';
    ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.stroke(); ctx.setLineDash([]);
    circlePath(ctx, e.x, e.y, 128 * prog);
    ctx.strokeStyle = 'rgba(255,247,227,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  } else if (e.type === 'sniper' && e.aiming) {
    const prog = clamp(1 - e.aimT / Math.max(0.01, e.aimDur || 0.85), 0, 1);
    const ang = e.aimAngle || 0;
    const len = 640;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(ang);
    ctx.strokeStyle = 'rgba(255,92,92,' + (0.35 + prog * 0.55).toFixed(3) + ')';
    ctx.lineWidth = 4 + prog * 5;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.moveTo(u * 0.6, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    starPath(ctx, e.x + Math.cos(ang) * len * prog, e.y + Math.sin(ang) * len * prog, 11, 4.5, 4, ang);
    paint(ctx, 'rgba(255,243,168,0.9)', C.outline, 3.2);
  }
}

// ---------------- V2.2 敌人与 Boss 攻击预警（地面预警必须清晰可躲） ----------------
function drawWarnLine(ctx, x, y, angle, length, width, prog, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const w = width;
  rr(ctx, 0, -w / 2, length, w, w * 0.3);
  ctx.fillStyle = color.replace('ALPHA', (0.10 + prog * 0.16).toFixed(3));
  ctx.fill();
  ctx.strokeStyle = color.replace('ALPHA', (0.55 + prog * 0.4).toFixed(3));
  ctx.lineWidth = 5; ctx.setLineDash([22, 14]); ctx.stroke(); ctx.setLineDash([]);
  rr(ctx, 0, -w / 2, Math.max(8, length * prog), w, w * 0.3);
  ctx.fillStyle = color.replace('ALPHA', (0.26 + prog * 0.2).toFixed(3));
  ctx.fill();
  // 箭头
  ctx.beginPath();
  ctx.moveTo(length, 0); ctx.lineTo(length - 26, -w * 0.42); ctx.lineTo(length - 26, w * 0.42); ctx.closePath();
  ctx.fillStyle = color.replace('ALPHA', '0.85'); ctx.fill();
  ctx.restore();
}

function drawWarnCircle(ctx, x, y, radius, prog, color, fillAlpha) {
  circlePath(ctx, x, y, radius);
  ctx.fillStyle = color.replace('ALPHA', (fillAlpha === undefined ? 0.10 : fillAlpha).toFixed(3));
  ctx.fill();
  ctx.strokeStyle = color.replace('ALPHA', (0.6 + prog * 0.35).toFixed(3));
  ctx.lineWidth = 7; ctx.setLineDash([20, 14]); ctx.stroke(); ctx.setLineDash([]);
  circlePath(ctx, x, y, Math.max(2, radius * prog));
  ctx.fillStyle = color.replace('ALPHA', (0.16 + prog * 0.16).toFixed(3));
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,247,227,0.9)'; ctx.lineWidth = 5; ctx.stroke();
}

export function drawTelegraph(ctx, e, t) {
  const RED = 'rgba(255,92,92,ALPHA)';
  const GOLD = 'rgba(255,212,59,ALPHA)';
  const PINK = 'rgba(255,92,138,ALPHA)';
  // Boss 技能前摇（世界坐标落点由 hazards 单独绘制）
  if (e.boss && e.act) {
    const a = e.act;
    const prog = clamp(1 - Math.max(0, a.t) / Math.max(0.01, a.dur), 0, 1);
    if (a.phase === 'cast') {
      if (a.kind === 'shock') {
        drawWarnCircle(ctx, e.x, e.y, a.radius, prog, GOLD, 0.08);
        circlePath(ctx, e.x, e.y, a.radius + 12);
        ctx.strokeStyle = 'rgba(255,155,74,' + (0.35 + prog * 0.4).toFixed(2) + ')'; ctx.lineWidth = 4; ctx.stroke();
      } else if (a.kind === 'dash') {
        drawWarnLine(ctx, e.x, e.y, a.aim, a.length, a.width, prog, RED);
        drawWarnCircle(ctx, e.x, e.y, e.r * 1.3, prog, RED, 0.06);
      } else if (a.kind === 'chaos') {
        circlePath(ctx, e.x, e.y, e.r * (1.25 + Math.sin(t * 22) * 0.06));
        ctx.strokeStyle = 'rgba(255,92,138,' + (0.5 + prog * 0.4).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.stroke();
      } else if (a.kind === 'clones') {
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2 + t * 2.2;
          circlePath(ctx, e.x + Math.cos(ang) * 165, e.y + Math.sin(ang) * 165, 34);
          ctx.strokeStyle = 'rgba(255,243,168,' + (0.4 + prog * 0.5).toFixed(2) + ')'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
        }
      } else if (a.kind === 'bless') {
        drawWarnCircle(ctx, e.x, e.y, 480, prog, GOLD, 0.03);
      } else if (a.kind === 'summon') {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + t;
          starPath(ctx, e.x + Math.cos(ang) * 150, e.y + Math.sin(ang) * 150, 13, 6, 4, ang);
          paint(ctx, 'rgba(255,243,168,' + (0.45 + prog * 0.4).toFixed(2) + ')', C.outline, 3);
        }
      } else if (a.kind === 'light') {
        circlePath(ctx, e.x, e.y, e.r * (1.2 + prog * 0.3));
        ctx.strokeStyle = 'rgba(255,243,168,' + (0.45 + prog * 0.45).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.stroke();
      } else if (a.kind === 'wing') {
        drawWarnCircle(ctx, e.x, e.y, a.radius, prog, GOLD, 0.07);
      } else if (a.kind === 'punch') {
        // 落点由 hazard 绘制，这里只画 Boss 身前蓄力圈
        circlePath(ctx, e.x, e.y, e.r * 1.2);
        ctx.strokeStyle = 'rgba(255,155,74,' + (0.5 + prog * 0.4).toFixed(2) + ')'; ctx.lineWidth = 6; ctx.stroke();
      } else if (a.kind === 'combo') {
        circlePath(ctx, e.x, e.y, e.r * 1.15);
        ctx.strokeStyle = 'rgba(255,155,74,' + (0.4 + prog * 0.4).toFixed(2) + ')'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
      } else if (a.kind === 'charge') {
        drawWarnLine(ctx, e.x, e.y, a.aim, a.length, a.width, prog, RED);
      }
    } else if (a.phase === 'run' && (a.kind === 'dash' || a.kind === 'charge')) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        const off = (t * 900 + i * 70) % 220;
        ctx.beginPath();
        ctx.moveTo(e.x - Math.cos(a.aim) * (30 + off), e.y - Math.sin(a.aim) * (30 + off));
        ctx.lineTo(e.x - Math.cos(a.aim) * (100 + off), e.y - Math.sin(a.aim) * (100 + off));
        ctx.stroke();
      }
    }
    return;
  }
  // 普通热梗怪前摇
  if (e.mode === 'windup') {
    const prog = clamp(1 - Math.max(0, e.modeT) / Math.max(0.01, e.modeDur || 0.5), 0, 1);
    if (e.type === 'bigfish') {
      drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 240, 62, prog, RED);
    } else if (e.type === 'bananacat') {
      drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 310, 46, prog, PINK);
    } else if (e.type === 'stickman') {
      drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 440, 38, prog, RED);
    } else if (e.type === 'sharkshoe') {
      drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 720, 54, prog, RED);
      drawWarnCircle(ctx, e.x, e.y, e.r * 1.25, prog, RED, 0.05);
    } else if (e.type === 'hunter') {
      drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 320, 78, prog, RED);
      drawWarnCircle(ctx, e.x, e.y, e.r * 1.35, prog, RED, 0.08);
    } else if (e.type === 'shielddog') {
      const ang = e.aimAngle || 0;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.arc(e.x, e.y, 120, ang - 0.9, ang + 0.9);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,92,92,' + (0.08 + prog * 0.18).toFixed(3) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,92,92,' + (0.55 + prog * 0.4).toFixed(3) + ')'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.arc(e.x, e.y, 120, ang - 0.9, ang - 0.9 + 1.8 * prog);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,155,74,0.22)'; ctx.fill();
    }
  } else if (e.mode === 'crouch' && e.type === 'kangaroo') {
    const prog = clamp(1 - Math.max(0, e.modeT) / Math.max(0.01, e.modeDur || 0.68), 0, 1);
    drawWarnCircle(ctx, e.tx, e.ty, 125, prog, PINK, 0.12);
    ctx.strokeStyle = 'rgba(255,92,138,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.tx, e.ty); ctx.stroke(); ctx.setLineDash([]);
  } else if (e.type === 'naidan' && e.cloneT > 0 && !e.clone) {
    circlePath(ctx, e.x, e.y, e.r * 1.35);
    ctx.strokeStyle = 'rgba(255,243,168,0.45)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
  }
}

// ---------------- 子弹 / 掉落物 / 粒子 ----------------

function drawPlayerBulletLegacy(ctx, b, t) {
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

function drawEnemyBulletLegacy(ctx, b, t) {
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

// ---------------- V2.2 五种武器弹道 / 敌方弹幕 ----------------
export function drawPlayerBullet(ctx, b, t) {
  const sp = Math.hypot(b.vx, b.vy) || 1;
  const ux = b.vx / sp, uy = b.vy / sp;
  const vr = b.r * 1.12;
  const kind = b.kind || 'pistol';
  if (kind === 'boomerang') {
    // 回旋奶泡：紫色弯月，回程带亮边
    const wob = Math.sin(t * 18 + (b.wobble || 0)) * 0.12;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(t * 9 + (b.spin || 0) + wob);
    if (b.returning) {
      ctx.strokeStyle = 'rgba(176,140,255,0.35)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, b.r * 1.45, 0.3, 2.2); ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, b.r * 1.35, 0.35, Math.PI * 1.62);
    ctx.arc(0, 0, b.r * 0.72, Math.PI * 1.62, 0.35, true);
    ctx.closePath();
    paint(ctx, b.returning ? '#D6C8FF' : '#B08CFF', C.outline, 5);
    circlePath(ctx, -b.r * 0.1, b.r * 0.05, b.r * 0.28);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
    ctx.restore();
    return;
  }
  if (kind === 'spray') {
    // 粘液喷罐：不规则绿色粘液团
    ctx.fillStyle = 'rgba(143,227,107,0.26)';
    circlePath(ctx, b.x - ux * vr * 0.8, b.y - uy * vr * 0.8, vr * 0.9); ctx.fill();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate((b.spin || 0) * 0.4);
    circlePath(ctx, 0, 0, vr * 0.92); paint(ctx, '#8FE36B', C.outline, 4.2);
    circlePath(ctx, vr * 0.42, vr * 0.3, vr * 0.5); paint(ctx, '#A8F08A', C.outline, 3.6);
    circlePath(ctx, -vr * 0.36, -vr * 0.3, vr * 0.34); paint(ctx, '#6ED05A', C.outline, 3.2);
    circlePath(ctx, -vr * 0.25, -vr * 0.32, vr * 0.16); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    ctx.restore();
    return;
  }
  // 奶泡类拖尾
  ctx.fillStyle = 'rgba(255,250,236,0.30)';
  circlePath(ctx, b.x - ux * vr * 1.25, b.y - uy * vr * 1.25, vr * 0.78); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,236,0.14)';
  circlePath(ctx, b.x - ux * vr * 2.4, b.y - uy * vr * 2.4, vr * 0.54); ctx.fill();
  const pulse = 1 + Math.sin(t * 22 + (b.wobble || 0)) * 0.07;
  const wob = Math.sin(t * 17 + (b.wobble || b.spin * 2)) * vr * 0.16;
  const x = b.x - uy * wob, y = b.y + ux * wob;
  const r0 = vr * pulse;
  const mainCol = kind === 'triple' ? '#DFF4FF' : kind === 'bounce' ? '#FFE4EE' : '#FFFDF4';
  const coreCol = kind === 'triple' ? '#4FB6FF' : kind === 'bounce' ? '#FF5C8A' : '#FF9B4A';
  circlePath(ctx, x, y, r0);
  paint(ctx, b.explode > 0 ? '#FFE6B8' : mainCol, C.outline, 4.2);
  circlePath(ctx, x, y, r0 * 0.64);
  ctx.fillStyle = coreCol; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1;
  ellipsePath(ctx, x - r0 * 0.34, y - r0 * 0.38, r0 * 0.3, r0 * 0.18, -0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
  if (kind === 'triple') {
    // 三角标记
    ctx.beginPath();
    ctx.moveTo(x, y - r0 * 0.42); ctx.lineTo(x + r0 * 0.4, y + r0 * 0.3); ctx.lineTo(x - r0 * 0.4, y + r0 * 0.3); ctx.closePath();
    ctx.fillStyle = '#4FB6FF'; ctx.fill();
  } else if (kind === 'bounce') {
    // 闪电标记
    ctx.beginPath();
    ctx.moveTo(x + r0 * 0.1, y - r0 * 0.5); ctx.lineTo(x - r0 * 0.28, y + r0 * 0.06); ctx.lineTo(x + r0 * 0.04, y + r0 * 0.06);
    ctx.lineTo(x - r0 * 0.12, y + r0 * 0.52); ctx.lineTo(x + r0 * 0.32, y - r0 * 0.12); ctx.lineTo(x, y - r0 * 0.12); ctx.closePath();
    ctx.fillStyle = '#FF5C8A'; ctx.fill();
  } else {
    starPath(ctx, x, y, r0 * 0.46, r0 * 0.2, 4, b.spin || 0);
    ctx.fillStyle = b.auto ? '#FFC83D' : '#FF9B4A';
    ctx.fill();
  }
  if (b.pierce > 0 || b.evo) {
    circlePath(ctx, x, y, r0 + 2.5);
    ctx.strokeStyle = b.evo ? 'rgba(255,212,59,0.95)' : 'rgba(127,227,196,0.9)';
    ctx.lineWidth = 2.8; ctx.stroke();
  }
}

export function drawEnemyBullet(ctx, b, t) {
  const sp = Math.hypot(b.vx, b.vy) || 1;
  const ux = b.vx / sp, uy = b.vy / sp;
  let fill = b.color || '#8A5CF6';
  if (fill === 'green') fill = '#6B3FA0';
  else if (fill === 'teal') fill = '#FF7A4D';
  else if (fill === 'yellow') fill = '#FFD43B';
  const isHoming = b.homing > 0;
  const isChaos = b.kind === 'chaos';
  // 追踪弹：水滴形拖尾 + 警示环
  if (isHoming) {
    ctx.fillStyle = 'rgba(143,227,107,0.28)';
    ellipsePath(ctx, b.x - ux * b.r * 1.5, b.y - uy * b.r * 1.5, b.r * 1.2, b.r * 0.7, Math.atan2(b.vy, b.vx));
    ctx.fill();
    circlePath(ctx, b.x, b.y, b.r * (1.25 + Math.sin(t * 9 + b.spin) * 0.1));
    ctx.strokeStyle = 'rgba(143,227,107,0.65)'; ctx.lineWidth = 3.5; ctx.stroke();
  } else if (isChaos) {
    ctx.fillStyle = 'rgba(255,243,168,0.2)';
    circlePath(ctx, b.x - ux * b.r * 0.9, b.y - uy * b.r * 0.9, b.r * 0.85); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(43,33,64,0.16)';
    circlePath(ctx, b.x - ux * b.r * 1.1, b.y - uy * b.r * 1.1, b.r * 0.8); ctx.fill();
  }
  if (isChaos) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(t * 4 + b.spin);
    starPath(ctx, 0, 0, b.r * 1.12, b.r * 0.58, 4, 0);
    paint(ctx, fill, C.outline, 3.8);
    circlePath(ctx, 0, 0, b.r * 0.32); ctx.fillStyle = '#FFF7E3'; ctx.fill();
    ctx.restore();
  } else {
    circlePath(ctx, b.x, b.y, b.r);
    paint(ctx, fill, C.outline, 3.6);
    circlePath(ctx, b.x - b.r * 0.18, b.y - b.r * 0.2, b.r * 0.44);
    ctx.fillStyle = isHoming ? '#DFFFD0' : '#FFF3D0'; ctx.fill();
    ellipsePath(ctx, b.x - b.r * 0.34, b.y - b.r * 0.38, b.r * 0.26, b.r * 0.15, -0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  }
}

export function drawPickup(ctx, pk, t) {
  const bob = Math.sin(pk.bob) * 4;
  if (pk.type === 'relic') {
    // 隐藏强化：金色星辉宝盒
    const pulse = 1 + Math.sin(pk.bob * 2.4) * 0.08;
    circlePath(ctx, pk.x, pk.y + 14, 42 + Math.sin(t * 5 + pk.bob) * 5);
    ctx.fillStyle = 'rgba(255,212,59,0.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,212,59,0.75)'; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,243,168,0.16)';
    rr(ctx, pk.x - 30, pk.y - 200, 60, 214, 24); ctx.fill();
    drawGroundShadow(ctx, pk.x, pk.y + 24, 24, 8);
    starPath(ctx, pk.x, pk.y + bob, 28 * pulse, 13 * pulse, 5, -Math.PI / 2 + Math.sin(t * 2) * 0.15);
    paint(ctx, '#FFD43B', C.outline, 5.5);
    starPath(ctx, pk.x, pk.y + bob, 15 * pulse, 7 * pulse, 5, -Math.PI / 2 + Math.sin(t * 2) * 0.15);
    paint(ctx, '#FFF7E3', C.outline, 3.2);
    // 环绕小星星
    for (let i = 0; i < 3; i++) {
      const a = t * 2.4 + i * 2.1;
      starPath(ctx, pk.x + Math.cos(a) * 40, pk.y + bob + Math.sin(a) * 20, 7, 3.2, 4, a);
      paint(ctx, '#FFF3A8', C.outline, 2.4);
    }
    return;
  }
  if (pk.type === 'heart') {
    const pulse = 1 + Math.sin(pk.bob * 1.5) * 0.08;
    drawGroundShadow(ctx, pk.x, pk.y + 18, 12, 4);
    heartPath(ctx, pk.x, pk.y + bob, 13 * pulse);
    paint(ctx, '#FF6B7A', C.outline, 4.5);
    ellipsePath(ctx, pk.x - 5, pk.y + bob - 6, 3.6, 2.2, -0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    return;
  }
  if (pk.type === 'buff') {
    const pulse = 1 + Math.sin(pk.bob * 1.8) * 0.08;
    ctx.fillStyle = 'rgba(255,143,177,0.22)';
    circlePath(ctx, pk.x, pk.y + bob, 24 * pulse); ctx.fill();
    drawGroundShadow(ctx, pk.x, pk.y + 18, 13, 4);
    circlePath(ctx, pk.x, pk.y + bob, 14 * pulse);
    paint(ctx, '#FF8FB1', C.outline, 4.5);
    starPath(ctx, pk.x, pk.y + bob, 8.5 * pulse, 4, 5, -Math.PI / 2 + t * 2);
    paint(ctx, '#FFF3A8', C.outline, 2.6);
    circlePath(ctx, pk.x - 5, pk.y + bob - 6, 2.8);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    return;
  }
  if (pk.type === 'supply') {
    const pulse = 1 + Math.sin(pk.bob * 2.2) * 0.05;
    // 地面光圈 + 空投光柱
    circlePath(ctx, pk.x, pk.y + 16, 34 + Math.sin(t * 4 + pk.bob) * 4);
    ctx.strokeStyle = 'rgba(255,212,59,0.65)'; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,212,59,0.12)';
    rr(ctx, pk.x - 26, pk.y - 180, 52, 196, 20); ctx.fill();
    drawGroundShadow(ctx, pk.x, pk.y + 22, 22, 7);
    // 小降落伞
    ctx.beginPath();
    ctx.arc(pk.x, pk.y - 44, 26, Math.PI, 0);
    ctx.closePath();
    paint(ctx, '#FF8FB1', C.outline, 4.5);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(pk.x - 20, pk.y - 44); ctx.lineTo(pk.x - 10, pk.y - 22); ctx.moveTo(pk.x + 20, pk.y - 44); ctx.lineTo(pk.x + 10, pk.y - 22); ctx.stroke();
    // 补给箱
    rr(ctx, pk.x - 22 * pulse, pk.y - 22 + bob * 0.4, 44 * pulse, 42 * pulse, 10);
    paint(ctx, '#FFD43B', C.outline, 5);
    ctx.fillStyle = C.cream;
    rr(ctx, pk.x - 5, pk.y - 22 + bob * 0.4, 10, 42, 4); ctx.fill();
    rr(ctx, pk.x - 22 * pulse, pk.y - 6 + bob * 0.4, 44 * pulse, 10, 4); ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 3;
    ctx.strokeRect(pk.x - 22 * pulse, pk.y - 22 + bob * 0.4, 44 * pulse, 42 * pulse);
    starPath(ctx, pk.x, pk.y - 1 + bob * 0.4, 8, 3.6, 5, t * 1.6);
    paint(ctx, '#FF8FB1', C.outline, 2.4);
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
    grass: [
      [44, 60, 'clover'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'clover'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'clover'],
    ],
    forest: [
      [44, 60, 'clover'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'clover'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'clover'],
    ],
    desert: [
      [44, 60, 'shell'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'shell'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'wave'], [336, 338, 'shell'],
    ],
    snow: [
      [44, 60, 'star'], [274, 42, 'dot'], [310, 208, 'star'], [112, 250, 'dot'],
      [206, 118, 'star'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'star'],
    ],
    lava: [
      [44, 60, 'star'], [274, 42, 'dot'], [310, 208, 'star'], [112, 250, 'dot'],
      [206, 118, 'star'], [86, 152, 'dot'], [236, 320, 'dot'], [336, 338, 'star'],
    ],
    ruins: [
      [44, 60, 'clover'], [274, 42, 'dot'], [310, 208, 'wave'], [112, 250, 'shell'],
      [206, 118, 'dot'], [86, 152, 'dot'], [236, 320, 'wave'], [336, 338, 'clover'],
    ],
  };
  const marks = markSets[th.id] || markSets.grass;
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

export function createDecor(seed = 12345, theme, world) {
  const th = theme || ARENA_THEMES[0];
  const W = (world && world.w) || 3600;
  const H = (world && world.h) || 3600;
  const kinds = th.props;
  const overKinds = th.overKinds || ['tree', 'bigleaf'];
  let s = (seed + th.id.length * 7919) >>> 0;
  const rnd = function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const props = [];
  const cx = W / 2, cy = H / 2;
  // 8 个区域簇，围绕它们成簇生长，让大地图有“地区感”
  const hubs = [
    [-1040, -920], [1020, -980], [-1080, 920], [1080, 900],
    [-60, -1280], [60, 1280], [-1280, 30], [1280, -30],
  ];
  const target = 90;
  let guard = 0;
  while (props.length < target && guard < 2200) {
    guard++;
    const hub = hubs[(props.length + guard) % hubs.length];
    const x = clamp(cx + hub[0] + (rnd() - 0.5) * 860, 90, W - 90);
    const y = clamp(cy + hub[1] + (rnd() - 0.5) * 830, 90, H - 90);
    if (Math.hypot(x - cx, y - cy) < 300) continue;
    let ok = true;
    for (const p of props) { if (Math.hypot(p.x - x, p.y - y) < 78) { ok = false; break; } }
    if (!ok) continue;
    const idx = props.length;
    const over = idx > 0 && idx % 9 === 0;
    const kind = over
      ? overKinds[Math.floor(rnd() * overKinds.length)]
      : kinds[Math.floor(rnd() * kinds.length)];
    props.push({
      x: x, y: y, kind: kind,
      s: over ? 1.0 + rnd() * 0.28 : 0.84 + rnd() * 0.42,
      flip: rnd() < 0.5 ? -1 : 1, phase: rnd() * 6.28,
      layer: over ? 'over' : 'ground',
    });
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
  } else if (p.kind === 'tree') {
    // 遮挡层：圆滚滚的大树冠
    drawGroundShadow(ctx, 5, 30, 56, 15);
    rr(ctx, -13, -34, 26, 66, 11); paint(ctx, '#9A6A45', C.outline, 5.5);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, -5, -24, 7, 36, 3); ctx.fill();
    circlePath(ctx, -26, -52, 38); paint(ctx, '#5FCB7A', C.outline, 6);
    circlePath(ctx, 26, -50, 36); paint(ctx, '#65D66E', C.outline, 6);
    circlePath(ctx, 0, -76, 40); paint(ctx, '#7FE08A', C.outline, 6);
    ellipsePath(ctx, -16, -88, 13, 7, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.38)'; ctx.fill();
    circlePath(ctx, 18, -62, 6); paint(ctx, '#FF8FA8', C.outline, 3.2);
    circlePath(ctx, -22, -44, 5); paint(ctx, '#FFD43B', C.outline, 3);
  } else if (p.kind === 'bigleaf') {
    // 遮挡层：芭蕉大叶
    drawGroundShadow(ctx, 4, 26, 50, 13);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 24); ctx.quadraticCurveTo(0, -24, 0, -66); ctx.stroke();
    ctx.strokeStyle = '#4FB986'; ctx.lineWidth = 9; ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(0, -42);
      ctx.rotate(side * (0.62 + Math.sin(t * 1.6 + p.phase + side) * 0.05));
      ellipsePath(ctx, side * 36, -6, 44, 23, side * 0.28);
      paint(ctx, side < 0 ? '#6FD3A0' : '#86DEB2', C.outline, 5.5);
      ctx.beginPath();
      ctx.moveTo(side * 4, -4); ctx.lineTo(side * 74, -8);
      ctx.strokeStyle = '#3E9E7A'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
    }
    ellipsePath(ctx, 0, -76, 22, 34);
    paint(ctx, '#7FE0B6', C.outline, 5.5);
    ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(0, -50);
    ctx.strokeStyle = '#3E9E7A'; ctx.lineWidth = 3.2; ctx.stroke();
  } else if (p.kind === 'flag') {
    // 遮挡层：旗幡
    drawGroundShadow(ctx, 4, 28, 28, 9);
    rr(ctx, -4, -118, 8, 148, 4); paint(ctx, '#8A5A38', C.outline, 4.8);
    circlePath(ctx, 0, -120, 7); paint(ctx, C.gold, C.outline, 3.6);
    const sway = Math.sin(t * 2.4 + p.phase) * 5;
    ctx.beginPath();
    ctx.moveTo(4, -108);
    ctx.quadraticCurveTo(46 + sway, -104, 70 + sway, -88);
    ctx.lineTo(60 + sway * 0.6, -58);
    ctx.quadraticCurveTo(36 + sway * 0.4, -64, 4, -52);
    ctx.closePath();
    paint(ctx, '#FF7A5C', C.outline, 5);
    ctx.beginPath();
    ctx.moveTo(16, -92); ctx.lineTo(52 + sway, -84);
    ctx.moveTo(14, -72); ctx.lineTo(46 + sway * 0.7, -68);
    ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    rr(ctx, 40 + sway * 0.5, -108, 22, 18, 5); paint(ctx, '#FFF7E3', C.outline, 3.4);
  } else if (p.kind === 'bush') {
    drawGroundShadow(ctx, 3, 22, 38, 11);
    circlePath(ctx, -22, 2, 24); paint(ctx, '#5FBF74', C.outline, 5);
    circlePath(ctx, 20, 4, 22); paint(ctx, '#6CCB7C', C.outline, 5);
    circlePath(ctx, 0, -16, 26); paint(ctx, '#7EDC8A', C.outline, 5);
    ellipsePath(ctx, -10, -26, 10, 5, -0.4); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    circlePath(ctx, 14, -6, 5); paint(ctx, '#FF7E93', C.outline, 2.8);
    circlePath(ctx, -14, 6, 4.5); paint(ctx, '#FFD43B', C.outline, 2.8);
  } else if (p.kind === 'cactus') {
    drawGroundShadow(ctx, 4, 26, 30, 9);
    rr(ctx, -15, -52, 30, 78, 15); paint(ctx, '#5FBF7A', C.outline, 5.5);
    rr(ctx, -42, -22, 28, 16, 8); paint(ctx, '#5FBF7A', C.outline, 5);
    rr(ctx, -44, -40, 16, 26, 8); paint(ctx, '#5FBF7A', C.outline, 5);
    rr(ctx, 14, -8, 30, 16, 8); paint(ctx, '#6BCB86', C.outline, 5);
    rr(ctx, 28, -26, 16, 26, 8); paint(ctx, '#6BCB86', C.outline, 5);
    ctx.strokeStyle = 'rgba(30,80,48,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-5, -38 + i * 18); ctx.lineTo(-5, -28 + i * 18); ctx.stroke(); }
    circlePath(ctx, 0, -54, 9); paint(ctx, '#FF8FB1', C.outline, 4);
    circlePath(ctx, 0, -54, 4); paint(ctx, '#FFE27A', C.outline, 2.4);
  } else if (p.kind === 'icecrystal') {
    drawGroundShadow(ctx, 4, 24, 34, 10);
    ctx.beginPath(); ctx.moveTo(-28, 20); ctx.lineTo(-22, -28); ctx.lineTo(-8, -50); ctx.lineTo(2, -18); ctx.lineTo(10, 20); ctx.closePath();
    paint(ctx, '#BFF3FF', C.outline, 5);
    ctx.beginPath(); ctx.moveTo(2, 20); ctx.lineTo(8, -44); ctx.lineTo(22, -62); ctx.lineTo(30, -22); ctx.lineTo(34, 20); ctx.closePath();
    paint(ctx, '#8FD9F2', C.outline, 5);
    ctx.beginPath(); ctx.moveTo(-8, 20); ctx.lineTo(-4, -10); ctx.lineTo(6, 20); ctx.closePath();
    paint(ctx, '#E8FBFF', C.outline, 3.6);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(16, -46); ctx.lineTo(18, -14); ctx.stroke();
  } else if (p.kind === 'pillar') {
    drawGroundShadow(ctx, 5, 28, 34, 11);
    rr(ctx, -26, 14, 52, 18, 6); paint(ctx, '#9A94AE', C.outline, 5);
    rr(ctx, -20, -42, 40, 60, 8); paint(ctx, '#B4AEC6', C.outline, 5.5);
    ctx.beginPath(); ctx.moveTo(-20, -42); ctx.lineTo(-12, -56); ctx.lineTo(8, -50); ctx.lineTo(20, -40); ctx.lineTo(20, -32); ctx.lineTo(-20, -32); ctx.closePath();
    paint(ctx, '#C9C3DA', C.outline, 5);
    ctx.strokeStyle = 'rgba(70,62,92,0.5)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -22); ctx.lineTo(2, -8); ctx.lineTo(-4, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(14, 12); ctx.stroke();
    ctx.fillStyle = 'rgba(110,190,140,0.8)';
    ctx.beginPath(); ctx.ellipse(-14, 16, 12, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === 'lavarock') {
    drawGroundShadow(ctx, 4, 24, 40, 12);
    ctx.beginPath();
    ctx.moveTo(-38, 20); ctx.quadraticCurveTo(-44, -10, -20, -28);
    ctx.quadraticCurveTo(4, -42, 28, -24); ctx.quadraticCurveTo(46, -6, 36, 20);
    ctx.quadraticCurveTo(0, 30, -38, 20); ctx.closePath();
    paint(ctx, '#4B3B46', C.outline, 5.5);
    ctx.strokeStyle = '#FF8A3D'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(-6, -2); ctx.lineTo(-12, -14); ctx.lineTo(2, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 14); ctx.lineTo(18, 2); ctx.lineTo(12, -8); ctx.stroke();
    ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-7, -2); ctx.stroke();
  } else if (p.kind === 'bones') {
    drawGroundShadow(ctx, 2, 18, 34, 9);
    ellipsePath(ctx, 0, 2, 30, 14, 0.1); paint(ctx, '#F4EFE2', C.outline, 4.5);
    for (let i = 0; i < 4; i++) {
      const bx = -20 + i * 13;
      ctx.strokeStyle = C.outline; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, 10); ctx.quadraticCurveTo(bx + 4, -12, bx + 10, 4); ctx.stroke();
      ctx.strokeStyle = '#FFFDF4'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(bx, 10); ctx.quadraticCurveTo(bx + 4, -12, bx + 10, 4); ctx.stroke();
    }
    circlePath(ctx, 26, -8, 13); paint(ctx, '#FFFDF4', C.outline, 4.2);
    circlePath(ctx, 21, -10, 3.6); ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, 30, -9, 3.6); ctx.fillStyle = C.outline; ctx.fill();
  }
  ctx.restore();
}

export function drawArena(ctx, camX, camY, viewW, viewH, decor, t, theme, world) {
  const th = theme || ARENA_THEMES[0];
  const WW = (world && world.w) || 3600;
  const HH = (world && world.h) || 3600;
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
      if (gx > 20 && gx < WW - 20 && gy > 20 && gy < HH - 20) continue;
      circlePath(ctx, gx + 40, gy + 40, 9); ctx.fill();
    }
  }
  const tile = createArenaTile(th);
  const ts = 360;
  const ix0 = Math.max(0, Math.floor(left / ts) * ts);
  const ix1 = Math.min(WW, Math.ceil(right / ts) * ts);
  const iy0 = Math.max(0, Math.floor(top / ts) * ts);
  const iy1 = Math.min(HH, Math.ceil(bottom / ts) * ts);
  for (let y = iy0; y < iy1; y += ts) {
    for (let x = ix0; x < ix1; x += ts) {
      const tw = Math.min(ts, WW - x), thh = Math.min(ts, HH - y);
      ctx.drawImage(tile, 0, 0, ts, ts, x, y, tw, thh);
    }
  }
  rr(ctx, 0, 0, WW, HH, 64);
  ctx.strokeStyle = th.dark ? '#0F142C' : C.outline;
  ctx.lineWidth = 26; ctx.stroke();
  rr(ctx, 13, 13, WW - 26, HH - 26, 54);
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 8; ctx.setLineDash([36, 24]); ctx.stroke();
  ctx.setLineDash([]);
  if (decor) {
    for (const p of decor) {
      if (p.layer === 'over') continue;
      if (p.x < left - 130 || p.x > right + 130 || p.y < top - 130 || p.y > bottom + 130) continue;
      drawProp(ctx, p, t);
    }
  }
}

// 遮挡层装饰：在角色/子弹之后绘制，少量半透明树冠、旗幡、大叶制造前后层次
export function drawArenaOver(ctx, camX, camY, viewW, viewH, decor, t) {
  if (!decor) return;
  const left = camX - viewW / 2, top = camY - viewH / 2;
  const right = camX + viewW / 2, bottom = camY + viewH / 2;
  ctx.save();
  ctx.globalAlpha = 0.88;
  for (const p of decor) {
    if (p.layer !== 'over') continue;
    if (p.x < left - 170 || p.x > right + 170 || p.y < top - 190 || p.y > bottom + 170) continue;
    drawProp(ctx, p, t);
  }
  ctx.restore();
}

// ---------------- 无限世界：分块地面 / 地形斑块 / 区块装饰 ----------------
function chunkHash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function drawChunkGround(ctx, chunk, t, camX, camY, viewW, viewH) {
  const th = ARENA_THEMES[chunk.themeIndex] || ARENA_THEMES[0];
  const CH = 640;
  const left = Math.max(chunk.x, camX - viewW / 2 - 40);
  const right = Math.min(chunk.x + CH, camX + viewW / 2 + 40);
  const top = Math.max(chunk.y, camY - viewH / 2 - 40);
  const bottom = Math.min(chunk.y + CH, camY + viewH / 2 + 40);
  if (right <= left || bottom <= top) return;
  ctx.fillStyle = th.tile;
  ctx.fillRect(left, top, right - left, bottom - top);
  const TS = 80;
  const x0 = Math.floor(left / TS) * TS;
  const y0 = Math.floor(top / TS) * TS;
  const seed = chunk.themeIndex * 9973 + 17;
  for (let ty = y0; ty < bottom; ty += TS) {
    for (let tx = x0; tx < right; tx += TS) {
      const ix = Math.floor(tx / TS), iy = Math.floor(ty / TS);
      const h = chunkHash(ix, iy, seed);
      const sx = Math.max(tx, left), sy = Math.max(ty, top);
      const ex = Math.min(tx + TS, right), ey = Math.min(ty + TS, bottom);
      if (h < 0.42) {
        ctx.fillStyle = th.tileAlt;
        ctx.fillRect(sx, sy, ex - sx, ey - sy);
      }
      // 地面细节纹理
      const cx0 = tx + 18 + (h * 44) % 44;
      const cy0 = ty + 18 + ((h * 977) % 44);
      if (cx0 > left && cx0 < right && cy0 > top && cy0 < bottom) {
        if (chunk.biome === 4) {
          // 熔岩裂纹
          if (h > 0.62) {
            ctx.strokeStyle = 'rgba(255,138,61,' + (0.35 + Math.sin(t * 2 + ix + iy) * 0.12).toFixed(3) + ')';
            ctx.lineWidth = 3.4; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx0 - 14, cy0 - 6); ctx.lineTo(cx0, cy0 + 2); ctx.lineTo(cx0 + 16, cy0 - 8);
            ctx.stroke();
          }
        } else if (chunk.biome === 3) {
          // 雪地闪光
          if (h > 0.5) {
            ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + Math.sin(t * 3 + ix * 2 + iy) * 0.25).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(cx0, cy0, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(cx0 - 1, cy0 - 7, 2, 14); ctx.fillRect(cx0 - 7, cy0 - 1, 14, 2);
          }
        } else if (chunk.biome === 2) {
          // 沙纹
          if (h > 0.55) {
            ctx.strokeStyle = th.tileDeco; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx0 - 18, cy0); ctx.quadraticCurveTo(cx0 - 8, cy0 - 7, cx0 + 2, cy0);
            ctx.quadraticCurveTo(cx0 + 10, cy0 + 6, cx0 + 20, cy0); ctx.stroke();
          }
        } else if (chunk.biome === 5) {
          // 石砖接缝
          if (h > 0.55) {
            ctx.strokeStyle = 'rgba(60,54,80,0.35)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx0 - 22, cy0); ctx.lineTo(cx0 + 22, cy0); ctx.moveTo(cx0, cy0 - 18); ctx.lineTo(cx0, cy0 + 18); ctx.stroke();
          }
        } else {
          // 草地/森林：小草丛或小花点
          if (h > 0.68) {
            ctx.fillStyle = chunk.biome === 1 ? 'rgba(210,255,220,0.35)' : 'rgba(255,255,255,0.42)';
            ctx.beginPath(); ctx.arc(cx0, cy0, 3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx0 + 10, cy0 + 8, 2.2, 0, Math.PI * 2); ctx.fill();
          } else if (h > 0.3) {
            ctx.strokeStyle = th.tileDeco; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx0, cy0 + 8); ctx.lineTo(cx0 - 5, cy0 - 6);
            ctx.moveTo(cx0, cy0 + 8); ctx.lineTo(cx0 + 2, cy0 - 8);
            ctx.moveTo(cx0, cy0 + 8); ctx.lineTo(cx0 + 8, cy0 - 4); ctx.stroke();
          }
        }
      }
    }
  }
  // 与相邻生态区域交界处的柔和过渡色块
  const nb = chunk.nb || [];
  const sides = [
    { b: nb[0], x0: chunk.x, y0: chunk.y, x1: chunk.x + CH, y1: chunk.y, vert: false },
    { b: nb[1], x0: chunk.x + CH, y0: chunk.y, x1: chunk.x + CH, y1: chunk.y + CH, vert: true },
    { b: nb[2], x0: chunk.x, y0: chunk.y + CH, x1: chunk.x + CH, y1: chunk.y + CH, vert: false },
    { b: nb[3], x0: chunk.x, y0: chunk.y, x1: chunk.x, y1: chunk.y + CH, vert: true },
  ];
  for (let s = 0; s < 4; s++) {
    const sd = sides[s];
    if (sd.b === undefined || sd.b === chunk.biome) continue;
    const nth = ARENA_THEMES[sd.b] || th;
    ctx.fillStyle = nth.tile;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 8; i++) {
      const k = (i + 0.5) / 8;
      const bx = sd.x0 + (sd.x1 - sd.x0) * k;
      const by = sd.y0 + (sd.y1 - sd.y0) * k;
      const inX = sd.vert ? (s === 1 ? -26 : 26) : 0;
      const inY = sd.vert ? 0 : (s === 0 ? 26 : -26);
      const rr0 = 34 + chunkHash(i, s, seed + 31) * 28;
      ctx.beginPath();
      ctx.ellipse(bx + inX, by + inY, rr0, rr0 * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawChunkPatches(ctx, chunk, t) {
  for (const pt of chunk.patches) {
    const r = pt.r;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    if (pt.kind === 'tallgrass') {
      ctx.fillStyle = 'rgba(58,132,72,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(52,120,66,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + pt.seed;
        const d = r * (0.28 + ((i * 7) % 5) / 9);
        const gx = Math.cos(a) * d, gy = Math.sin(a) * d * 0.68;
        const sway = Math.sin(t * 2 + i + pt.seed) * 6;
        ctx.beginPath(); ctx.moveTo(gx, gy + 10); ctx.quadraticCurveTo(gx + sway, gy - 8, gx + sway * 1.4, gy - 22); ctx.stroke();
      }
    } else if (pt.kind === 'water') {
      ctx.fillStyle = 'rgba(94,190,226,0.62)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const rx = -r * 0.4 + i * r * 0.34;
        const ry = -r * 0.16 + (i % 2) * r * 0.26;
        const off = Math.sin(t * 2 + i) * 8;
        ctx.beginPath(); ctx.moveTo(rx + off, ry); ctx.quadraticCurveTo(rx + 18 + off, ry - 8, rx + 36 + off, ry); ctx.stroke();
      }
    } else if (pt.kind === 'quicksand') {
      ctx.fillStyle = 'rgba(196,160,96,0.42)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(128,94,48,0.6)'; ctx.lineWidth = 5; ctx.setLineDash([18, 12]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(120,88,44,0.55)'; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(Math.sin(t * 1.3 + i) * 10, Math.cos(t * 1.1 + i) * 6, r * (0.28 + i * 0.2), r * (0.18 + i * 0.14), t * 0.4 + i, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (pt.kind === 'ice') {
      ctx.fillStyle = 'rgba(200,242,255,0.6)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = 'rgba(126,219,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.1); ctx.lineTo(-r * 0.08, r * 0.14); ctx.lineTo(r * 0.2, -r * 0.12); ctx.lineTo(r * 0.46, r * 0.1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.28, r * 0.2, r * 0.08, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (pt.kind === 'lava') {
      const glow = 0.55 + Math.sin(t * 3 + pt.seed) * 0.15;
      ctx.fillStyle = 'rgba(38,18,22,0.75)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,138,61,' + (glow * 0.8).toFixed(3) + ')'; ctx.lineWidth = 7; ctx.stroke();
      ctx.fillStyle = 'rgba(255,110,40,' + (glow * 0.8).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.68, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,226,122,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.quadraticCurveTo(-r * 0.15, -r * 0.22, r * 0.05, r * 0.04); ctx.quadraticCurveTo(r * 0.25, r * 0.24, r * 0.46, -r * 0.04); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = t * 1.8 + i * 2.1;
        const bx = Math.cos(a) * r * 0.34, by = Math.sin(a) * r * 0.2;
        ctx.fillStyle = 'rgba(255,214,120,0.9)';
        ctx.beginPath(); ctx.arc(bx, by, 5 + Math.sin(t * 4 + i) * 2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (pt.kind === 'rubble') {
      ctx.fillStyle = 'rgba(80,74,102,0.36)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(58,52,78,0.5)'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(140,132,168,0.85)';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + pt.seed;
        const d = r * (0.25 + (i % 3) * 0.16);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.7, 16 + (i % 2) * 6, 10 + (i % 3) * 3, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(58,52,78,0.6)'; ctx.lineWidth = 3; ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawChunkDecor(ctx, chunk, t, layer, camX, camY, viewW, viewH, focus) {
  const left = camX - viewW / 2 - 150, right = camX + viewW / 2 + 150;
  const top = camY - viewH / 2 - 190, bottom = camY + viewH / 2 + 160;
  const overObs = { tree: true, pillar: true, cactus: true, icecrystal: true };
  // 角色走到树冠下时，遮挡层树木变半透明，避免挡住玩家
  const treeAlpha = function (kind, x, y, s) {
    if (layer !== 'over' || !focus) return 1;
    if (kind !== 'tree' && kind !== 'bigleaf') return 1;
    if (Math.abs(focus.x - x) > 66 * s) return 1;
    const dy = focus.y - y;
    if (dy < -132 * s || dy > 42 * s) return 1;
    return 0.34;
  };
  for (const o of chunk.obstacles) {
    if (o.x < left || o.x > right || o.y < top || o.y > bottom) continue;
    const isOver = !!overObs[o.kind];
    if ((layer === 'over') !== isOver) continue;
    const s = o.s * 1.14;
    const a = treeAlpha(o.kind, o.x, o.y, s);
    if (a < 1) { ctx.save(); ctx.globalAlpha *= a; }
    drawProp(ctx, { x: o.x, y: o.y, kind: o.kind, s: s, flip: o.flip, phase: o.phase, layer: layer }, t);
    if (a < 1) ctx.restore();
  }
  for (const p of chunk.props) {
    if (p.layer !== layer) continue;
    if (p.x < left || p.x > right || p.y < top || p.y > bottom) continue;
    const a = treeAlpha(p.kind, p.x, p.y, p.s || 1);
    if (a < 1) { ctx.save(); ctx.globalAlpha *= a; }
    drawProp(ctx, p, t);
    if (a < 1) ctx.restore();
  }
}

export function drawMechanism(ctx, m, t, theme) {
  const x = m.x, y = m.y, r = m.r;
  ctx.save();
  ctx.translate(x, y);
  const cdRatio = m.cdMax > 0 ? clamp(m.cd / m.cdMax, 0, 1) : 0;
  const pulse = m.pulse > 0 ? Math.sin((m.pulse / 0.6) * Math.PI) : 0;
  if (m.kind === 'mud') {
    drawGroundShadow(ctx, 2, 10, r * 0.96, r * 0.62);
    ellipsePath(ctx, 0, 0, r, r * 0.72);
    paint(ctx, m.wasIn ? 'rgba(88,108,70,0.56)' : 'rgba(110,138,88,0.46)', '#4E6B3F', 6);
    ellipsePath(ctx, -r * 0.28, -r * 0.2, r * 0.36, r * 0.18, -0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill();
    for (let i = 0; i < 5; i++) {
      const bx = Math.cos(i * 1.7 + 0.5) * r * 0.55;
      const by = Math.sin(i * 2.1 + 0.2) * r * 0.34;
      const br = 7 + Math.sin(t * 2 + i) * 2.5;
      circlePath(ctx, bx, by, br);
      paint(ctx, 'rgba(164,196,124,0.75)', '#4E6B3F', 3.2);
    }
    ellipsePath(ctx, r * 0.42, r * 0.24, r * 0.18, r * 0.1);
    ctx.fillStyle = 'rgba(80,110,70,0.5)'; ctx.fill();
  } else if (m.kind === 'syrup') {
    drawGroundShadow(ctx, 2, 10, r * 0.96, r * 0.62);
    ellipsePath(ctx, 0, 0, r, r * 0.74);
    paint(ctx, m.wasIn ? 'rgba(224,146,42,0.62)' : 'rgba(246,176,74,0.5)', '#B8741E', 6);
    ellipsePath(ctx, -r * 0.3, -r * 0.22, r * 0.32, r * 0.15, -0.25);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,238,180,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.42 + i * 0.24), t * 0.6 + i * 2.4, t * 0.6 + i * 2.4 + 1.5);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const sx = -r * 0.45 + i * r * 0.4;
      ellipsePath(ctx, sx, r * 0.32 + Math.sin(t * 2 + i) * 3, 8, 11);
      paint(ctx, '#FFD27A', '#B8741E', 3.2);
    }
  } else if (m.kind === 'lily' || m.kind === 'soda') {
    drawGroundShadow(ctx, 2, 14, r * 0.95, r * 0.35);
    if (m.kind === 'lily') {
      ellipsePath(ctx, 0, 0, r * 1.18, r * 0.86);
      paint(ctx, m.cd > 0 ? '#5EAF86' : '#6FD3A0', C.outline, 6);
      ellipsePath(ctx, 4, -2, r * 0.98, r * 0.66);
      ctx.fillStyle = 'rgba(134,222,178,0.75)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.9, r * 0.3);
      ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
      circlePath(ctx, 0, -r * 0.1, r * 0.34 + pulse * 6);
      paint(ctx, '#FFF7E3', C.outline, 4.5);
      starPath(ctx, 0, -r * 0.1, r * 0.28, r * 0.13, 5, t * 0.8 + pulse * 3);
      paint(ctx, '#FF9FC4', C.outline, 3.2);
    } else {
      circlePath(ctx, 0, 0, r);
      paint(ctx, m.cd > 0 ? '#C98B99' : '#FF8FA8', C.outline, 6);
      circlePath(ctx, 0, 0, r * 0.72);
      paint(ctx, m.cd > 0 ? '#E7C48A' : '#FFE27A', C.outline, 4.5);
      starPath(ctx, 0, 0, r * 0.46, r * 0.22, 4, Math.PI / 4);
      ctx.fillStyle = '#FFF7E3'; ctx.fill();
      // 向上双箭头
      ctx.strokeStyle = C.outline; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.28, r * 0.05 + i * 0.26 * r - Math.sin(t * 4 + i) * 3);
        ctx.lineTo(0, -r * 0.2 + i * 0.26 * r - Math.sin(t * 4 + i) * 3);
        ctx.lineTo(r * 0.28, r * 0.05 + i * 0.26 * r - Math.sin(t * 4 + i) * 3);
        ctx.stroke();
      }
    }
    // 冷却圈
    if (cdRatio > 0) {
      circlePath(ctx, 0, 0, r + 9);
      ctx.strokeStyle = 'rgba(43,33,64,0.35)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cdRatio));
      ctx.strokeStyle = C.cream; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
    if (pulse > 0.05) {
      circlePath(ctx, 0, 0, r + 16 + pulse * 26);
      ctx.strokeStyle = 'rgba(255,247,227,' + (0.75 * pulse).toFixed(3) + ')'; ctx.lineWidth = 8; ctx.stroke();
    }
  } else if (m.kind === 'firecracker') {
    // 灯会爆竹：一挂红炮仗 + 火花
    if (m.cd <= 0) {
      ctx.fillStyle = 'rgba(255,180,80,0.14)';
      circlePath(ctx, 0, 0, r * 1.4 + Math.sin(t * 4) * 5); ctx.fill();
    }
    drawGroundShadow(ctx, 2, 26, r * 0.9, r * 0.34);
    const dark = m.cd > 0;
    for (let i = -1; i <= 1; i++) {
      rr(ctx, i * 18 - 10, -40 + Math.abs(i) * 8, 20, 60 - Math.abs(i) * 8, 9);
      paint(ctx, dark ? '#9E6B6B' : '#FF5C5C', C.outline, 5);
      rr(ctx, i * 18 - 10, -8 + Math.abs(i) * 8, 20, 7, 4);
      ctx.fillStyle = C.gold; ctx.fill();
    }
    // 引线
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.quadraticCurveTo(16, -62, 26, -58);
    ctx.strokeStyle = C.outline; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    if (m.cd <= 0) {
      const sp = 6 + Math.sin(t * 18) * 2;
      starPath(ctx, 28, -60, sp + 4, sp * 0.45, 6, t * 4);
      paint(ctx, '#FFE27A', C.outline, 3.2);
    }
    rr(ctx, -18, -28, 36, 30, 8);
    paint(ctx, dark ? '#C9B08A' : '#FFF1C9', C.outline, 4);
    drawText(ctx, '爆', 0, -12, 22, 'sans-serif', dark ? '#8A6B58' : '#D93A48', null, 0);
    if (cdRatio > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - cdRatio));
      ctx.strokeStyle = 'rgba(255,247,227,0.78)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
    if (pulse > 0.05) {
      circlePath(ctx, 0, 0, 20 + pulse * 150);
      ctx.strokeStyle = 'rgba(255,180,80,' + (0.85 * pulse).toFixed(3) + ')'; ctx.lineWidth = 12; ctx.stroke();
    }
  } else if (m.kind === 'wind') {
    drawGroundShadow(ctx, 0, 8, r * 0.92, r * 0.5);
    circlePath(ctx, 0, 0, r);
    paint(ctx, m.wasIn ? 'rgba(99,217,226,0.34)' : 'rgba(99,217,226,0.22)', 'rgba(47,158,174,0.9)', 6);
    circlePath(ctx, 0, 0, r * 0.68);
    ctx.strokeStyle = 'rgba(255,247,227,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([12, 12]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,247,227,0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = t * 1.8 + i * (Math.PI * 2 / 3);
      const rad = r * (0.42 + 0.12 * Math.sin(t * 3 + i));
      ctx.beginPath();
      ctx.arc(0, 0, rad, a, a + 1.15);
      ctx.stroke();
      const ex = Math.cos(a + 1.15) * rad, ey = Math.sin(a + 1.15) * rad;
      ctx.beginPath();
      ctx.moveTo(ex - 12, ey - 5); ctx.lineTo(ex + 2, ey); ctx.lineTo(ex - 10, ey + 10);
      ctx.stroke();
    }
    dropletPath(ctx, 0, -r * 0.08, 13);
    paint(ctx, '#C8F8FF', C.outline, 3.6);
  }
  ctx.restore();
}

export function drawBreakable(ctx, bk, t) {
  if (!bk || bk.dead) return;
  const shake = bk.shakeT > 0 ? Math.sin(t * 80) * 3.2 * (bk.shakeT / 0.2) : 0;
  const flash = bk.hitFlash > 0 ? clamp(bk.hitFlash / 0.14, 0, 1) : 0;
  ctx.save();
  ctx.translate(bk.x + shake, bk.y);
  drawGroundShadow(ctx, 3, bk.r * 0.72, bk.r * 0.85, bk.r * 0.3);
  if (bk.kind === 'jar') {
    // 糖果罐：玻璃罐 + 彩色糖果
    rr(ctx, -22, -14, 44, 44, 12);
    paint(ctx, flash > 0.4 ? '#FFF7E3' : 'rgba(210,245,255,0.88)', C.outline, 5);
    for (let i = 0; i < 5; i++) {
      const cx = -13 + (i % 3) * 13 + Math.sin(t * 3 + i) * 1.5;
      const cy = 12 - Math.floor(i / 3) * 13 + Math.cos(t * 3 + i) * 1.2;
      circlePath(ctx, cx, cy, 6.4);
      paint(ctx, ['#FF8FB1', '#FFD43B', '#7FE3C4', '#B08CFF', '#FF9B4A'][i], C.outline, 3);
    }
    rr(ctx, -26, -26, 52, 16, 7);
    paint(ctx, '#FF7E93', C.outline, 5);
    rr(ctx, -17, -35, 34, 12, 5);
    paint(ctx, '#FFF1D0', C.outline, 4.2);
    ellipsePath(ctx, -12, 2, 4, 13, 0.15);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    if (bk.hp < bk.maxHp) {
      ctx.strokeStyle = '#C93A56'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, -8); ctx.lineTo(4, 4); ctx.lineTo(12, 12); ctx.lineTo(6, 24);
      ctx.stroke();
    }
  } else {
    // 奶箱：木箱 + 奶瓶标记
    rr(ctx, -28, -30, 56, 56, 9);
    paint(ctx, flash > 0.4 ? '#F5DDB8' : '#C08A58', C.outline, 5.5);
    rr(ctx, -22, -24, 44, 44, 6);
    ctx.strokeStyle = '#8A5F38'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, 18); ctx.lineTo(18, -18);
    ctx.strokeStyle = '#A9774B'; ctx.lineWidth = 7; ctx.stroke();
    // 奶瓶图标
    rr(ctx, -7, -12, 14, 24, 6);
    paint(ctx, C.cream, C.outline, 3.4);
    rr(ctx, -4, -18, 8, 7, 2.5);
    paint(ctx, C.sky, C.outline, 3);
    if (bk.hp < bk.maxHp) {
      ctx.strokeStyle = '#7A4E2A'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -22); ctx.lineTo(-8, -8); ctx.lineTo(-15, 2);
      ctx.stroke();
    }
  }
  if (flash > 0) {
    rr(ctx, -30, -34, 60, 62, 12);
    ctx.fillStyle = 'rgba(255,255,255,' + (flash * 0.45).toFixed(3) + ')';
    ctx.fill();
  }
  // 受损小血条
  if (bk.hp < bk.maxHp) {
    const w = 46, r0 = clamp(bk.hp / bk.maxHp, 0, 1);
    rr(ctx, -w / 2, -50, w, 8, 4);
    paint(ctx, '#4A3568', C.outline, 2.6);
    if (r0 > 0.02) {
      rr(ctx, -w / 2 + 2, -48, (w - 4) * r0, 4, 2);
      ctx.fillStyle = '#FF9B4A'; ctx.fill();
    }
  }
  ctx.restore();
}
