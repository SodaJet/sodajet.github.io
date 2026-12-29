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

// 统一柔化描边：外轮廓整体变细，纯黑紫替换为柔和深紫，配合内部高光/阴影营造轻度立体感
const SOFT_OUTLINE = '#3A2C56';
export function paint(ctx, fill, stroke = C.outline, lw = 6) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke === C.outline ? SOFT_OUTLINE : stroke;
    ctx.lineWidth = Math.max(1.05, lw * 0.56);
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
      ctx.translate(side * 38, 8);
      ctx.rotate(side * (0.2 + flap));
      // 三层羽毛，浅蓝白层次
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(side * (i * 0.2 - 0.12));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(side * 24, -52 + i * 8, side * 78, -70 + i * 14, side * 100, -26 + i * 16);
        ctx.bezierCurveTo(side * 80, -14 + i * 14, side * 72, -4 + i * 12, side * 76, 16 + i * 10);
        ctx.bezierCurveTo(side * 54, 6 + i * 8, side * 40, 18 + i * 6, side * 26, 32 + i * 4);
        ctx.bezierCurveTo(side * 18, 16, side * 8, 8, 0, 0);
        ctx.closePath();
        paint(ctx, lit(i === 1 ? '#FFFFFF' : i === 0 ? '#EAF4FF' : '#F8FBFF', flash), LINE, 4.4);
        ctx.restore();
      }
      ctx.strokeStyle = lit('#8ADFFF', flash); ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(side * 10, 2); ctx.bezierCurveTo(side * 34, -28, side * 64, -42, side * 88, -32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * 12, 10); ctx.bezierCurveTo(side * 34, -8, side * 56, -8, side * 72, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * 14, 16); ctx.bezierCurveTo(side * 32, 6, side * 48, 10, side * 60, 18); ctx.stroke();
      ctx.restore();
    }
  }
  if (skin === 'ear') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 30, -74);
      ctx.rotate(side * 0.22);
      ctx.beginPath();
      ctx.moveTo(-15, 14);
      ctx.quadraticCurveTo(-12, -50, side * 5, -68);
      ctx.quadraticCurveTo(19, -30, 15, 14);
      ctx.closePath();
      paint(ctx, col, LINE, 5.5);
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.quadraticCurveTo(-2, -28, side * 3, -46);
      ctx.quadraticCurveTo(9, -20, 8, 8);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,168,160,0.75)'; ctx.fill();
      ellipsePath(ctx, side * 2, -34, 2.4, 10, side * 0.08);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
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
    // 加宽肩部
    for (const side of [-1, 1]) {
      ellipsePath(ctx, side * 44, -42, 20, 17, side * 0.35);
      paint(ctx, col, LINE, 4.4);
    }
    // 粗壮肱二头肌
    for (const side of [-1, 1]) {
      ellipsePath(ctx, side * 55, 6, 24, 32, side * 0.35);
      paint(ctx, col, LINE, 4.8);
      ellipsePath(ctx, side * 55, 4, 18, 26, side * 0.35);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
      ctx.beginPath();
      ctx.arc(side * 55, 8, 13, side < 0 ? Math.PI * 0.25 : Math.PI * 0.15, side < 0 ? Math.PI * 0.75 : Math.PI * 0.65);
      ctx.strokeStyle = 'rgba(94,79,43,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
      ellipsePath(ctx, side * 55 - 6, -6, 7, 4, -0.4);
      ctx.fillStyle = 'rgba(255,255,255,0.48)'; ctx.fill();
    }
    // 小胸肌与腹肌（保留奶蛙头部与体型，不做成奶格玛复制品）
    ctx.strokeStyle = 'rgba(190,120,40,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.quadraticCurveTo(0, -4, 24, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 18); ctx.quadraticCurveTo(0, 22, 16, 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 30); ctx.quadraticCurveTo(0, 34, 14, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 34); ctx.stroke();
  }
  if (skin === 'rooster') {
    // 红鸡冠（三瓣更醒目）+ 肉垂
    for (let i = -1; i <= 1; i++) {
      ellipsePath(ctx, i * 16, -90 - (i === 0 ? 10 : 0), 12, 19);
      paint(ctx, lit('#FF5C6C', flash), LINE, 4.4);
    }
    ellipsePath(ctx, 0, -76, 10, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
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
  // DeepSeek 鲸鱼娘：蓝色渐变长发 + 呆毛 + 鲸鱼耳鳍 + 鲸鱼尾巴 + 蓝白女仆装 + 白米饭
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const think = e.mode === 'think';
  const slam = e.mode === 'slam';
  const eat = e.mode === 'eat';
  const bob = Math.sin(e.anim * 2.2) * u * 0.07;
  drawGroundShadow(ctx, e.x, e.y + u * 1.05, u * 1.05, u * 0.36);
  ctx.save();
  ctx.translate(e.x, e.y + bob);
  ctx.scale(dir, 1);
  if (slam) ctx.rotate(0.12);
  // 鲸鱼尾巴（拍击时抬起再落下）
  const tailAng = slam ? -0.95 + clamp(e.modeT / 0.34, 0, 1) * 1.6 : Math.sin(e.anim * 3.2) * 0.36 - 0.22;
  ctx.save();
  ctx.translate(-u * 0.7, u * 0.66);
  ctx.rotate(tailAng);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-u * 0.78, -u * 0.18, -u * 1.14, -u * 0.58);
  ctx.quadraticCurveTo(-u * 0.72, -u * 0.26, -u * 0.6, u * 0.14);
  ctx.quadraticCurveTo(-u * 0.94, u * 0.34, -u * 1.18, u * 0.7);
  ctx.quadraticCurveTo(-u * 0.66, u * 0.52, 0, u * 0.3);
  ctx.closePath();
  paint(ctx, lit('#5A8FE8', flash), C.outline, 5.5);
  ctx.beginPath();
  ctx.moveTo(-u * 0.3, u * 0.12);
  ctx.quadraticCurveTo(-u * 0.8, u * 0.05, -u * 1.02, -u * 0.32);
  ctx.strokeStyle = '#8FC8FF'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
  // 后发（蓝色渐变长发）
  ctx.beginPath();
  ctx.moveTo(-u * 0.7, -u * 0.55);
  ctx.quadraticCurveTo(-u * 1.2, u * 0.2, -u * 0.88, u * 0.88);
  ctx.quadraticCurveTo(-u * 0.42, u * 0.62, -u * 0.3, -u * 0.2);
  ctx.closePath();
  paint(ctx, lit('#4A7FE0', flash), C.outline, 5.5);
  ctx.beginPath();
  ctx.moveTo(-u * 0.5, -u * 0.42);
  ctx.quadraticCurveTo(-u * 0.9, u * 0.24, -u * 0.64, u * 0.72);
  ctx.quadraticCurveTo(-u * 0.3, u * 0.46, -u * 0.24, -u * 0.1);
  ctx.closePath();
  paint(ctx, lit('#8FC8FF', flash), C.outline, 4.5);
  // 女仆裙（蓝白）
  ctx.beginPath();
  ctx.moveTo(-u * 0.56, u * 0.12);
  ctx.quadraticCurveTo(-u * 0.98, u * 0.95, -u * 0.44, u * 1.02);
  ctx.lineTo(u * 0.5, u * 1.02);
  ctx.quadraticCurveTo(u * 0.96, u * 0.92, u * 0.56, u * 0.12);
  ctx.closePath();
  paint(ctx, lit('#4A7FE0', flash), C.outline, 6);
  // 白色围裙 + 花边
  ctx.beginPath();
  ctx.moveTo(-u * 0.18, u * 0.2);
  ctx.quadraticCurveTo(-u * 0.52, u * 0.78, -u * 0.28, u * 0.96);
  ctx.lineTo(u * 0.34, u * 0.96);
  ctx.quadraticCurveTo(u * 0.54, u * 0.76, u * 0.22, u * 0.2);
  ctx.closePath();
  paint(ctx, lit('#F4FAFF', flash), C.outline, 4.5);
  ctx.strokeStyle = '#8FC8FF'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.24, u * 0.86); ctx.quadraticCurveTo(0, u * 0.95, u * 0.3, u * 0.86); ctx.stroke();
  // 小脚
  ellipsePath(ctx, -u * 0.26, u * 1.06, u * 0.2, u * 0.1); paint(ctx, '#3A66C8', C.outline, 4);
  ellipsePath(ctx, u * 0.26, u * 1.06, u * 0.2, u * 0.1); paint(ctx, '#3A66C8', C.outline, 4);
  // 手臂
  const bowlX = eat ? u * 0.14 : u * 0.56;
  const bowlY = eat ? -u * 0.14 + Math.sin(e.anim * 6) * u * 0.04 : u * 0.44;
  const arm = (x1, y1, x2, y2) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.25;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#FFE6D2'; ctx.lineWidth = u * 0.17;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  arm(u * 0.46, u * 0.32, bowlX + u * 0.08, bowlY + u * 0.06);
  arm(-u * 0.42, u * 0.34, bowlX - u * 0.16, bowlY + u * 0.1);
  // 白米饭碗（标志性道具）
  ctx.save();
  ctx.translate(bowlX, bowlY);
  ctx.beginPath();
  ctx.moveTo(-u * 0.3, 0);
  ctx.quadraticCurveTo(-u * 0.24, u * 0.34, 0, u * 0.36);
  ctx.quadraticCurveTo(u * 0.24, u * 0.34, u * 0.3, 0);
  ctx.closePath();
  paint(ctx, lit('#FFFDF4', flash), C.outline, 4.5);
  ctx.strokeStyle = '#7FB7FF'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.24, u * 0.04); ctx.lineTo(u * 0.24, u * 0.04); ctx.stroke();
  ellipsePath(ctx, 0, -u * 0.07, u * 0.27, u * 0.15);
  paint(ctx, '#FFFFFF', C.outline, 3.8);
  for (let i = 0; i < 3; i++) {
    ellipsePath(ctx, -u * 0.12 + i * u * 0.12, -u * 0.13 - (i % 2) * u * 0.04, u * 0.045, u * 0.03, i * 0.4);
    ctx.fillStyle = '#EFEFE6'; ctx.fill();
  }
  ctx.restore();
  // 呆毛（头顶一根明显的弯曲呆毛）
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -u * 1.0); ctx.quadraticCurveTo(u * 0.12, -u * 1.52, u * 0.52, -u * 1.38); ctx.stroke();
  ctx.strokeStyle = lit('#6FA8F0', flash); ctx.lineWidth = u * 0.08;
  ctx.beginPath(); ctx.moveTo(0, -u * 1.0); ctx.quadraticCurveTo(u * 0.12, -u * 1.52, u * 0.52, -u * 1.38); ctx.stroke();
  // 鲸鱼耳鳍
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.62, -u * 0.52);
    ctx.rotate(sx * 0.42 + Math.sin(e.anim * 2.6 + sx) * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sx * u * 0.42, -u * 0.34, sx * u * 0.66, u * 0.1);
    ctx.quadraticCurveTo(sx * u * 0.34, u * 0.22, 0, u * 0.22);
    ctx.closePath();
    paint(ctx, lit('#5A8FE8', flash), C.outline, 5);
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.12, u * 0.04);
    ctx.quadraticCurveTo(sx * u * 0.38, -u * 0.14, sx * u * 0.54, u * 0.06);
    ctx.strokeStyle = '#8FC8FF'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.restore();
  }
  // 头部
  circlePath(ctx, 0, -u * 0.38, u * 0.66);
  paint(ctx, lit('#FFE8D6', flash), C.outline, 6);
  // 前发（刘海）
  ctx.beginPath();
  ctx.arc(0, -u * 0.42, u * 0.68, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(u * 0.36, -u * 0.34, u * 0.2, -u * 0.5);
  ctx.quadraticCurveTo(u * 0.08, -u * 0.28, -u * 0.06, -u * 0.5);
  ctx.quadraticCurveTo(-u * 0.2, -u * 0.3, -u * 0.34, -u * 0.48);
  ctx.quadraticCurveTo(-u * 0.5, -u * 0.4, -u * 0.68, -u * 0.42);
  ctx.closePath();
  paint(ctx, lit('#6FA8F0', flash), C.outline, 5);
  // 侧发
  ctx.beginPath();
  ctx.moveTo(-u * 0.58, -u * 0.42); ctx.quadraticCurveTo(-u * 0.82, -u * 0.02, -u * 0.62, u * 0.34);
  ctx.quadraticCurveTo(-u * 0.46, u * 0.06, -u * 0.46, -u * 0.3); ctx.closePath();
  paint(ctx, lit('#5A8FE8', flash), C.outline, 4.5);
  ctx.beginPath();
  ctx.moveTo(u * 0.58, -u * 0.42); ctx.quadraticCurveTo(u * 0.78, -u * 0.04, u * 0.6, u * 0.3);
  ctx.quadraticCurveTo(u * 0.46, u * 0.04, u * 0.46, -u * 0.3); ctx.closePath();
  paint(ctx, lit('#5A8FE8', flash), C.outline, 4.5);
  // 眼睛（思考/拍击/吃饭表情）
  if (slam) {
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * u * 0.3 - u * 0.1, -u * 0.34); ctx.lineTo(sx * u * 0.3, -u * 0.42); ctx.lineTo(sx * u * 0.3 + u * 0.1, -u * 0.34); ctx.stroke();
    }
  } else {
    for (const sx of [-1, 1]) {
      const ey = -u * 0.4;
      ellipsePath(ctx, sx * u * 0.26, ey, u * 0.16, think ? u * 0.19 : u * 0.14);
      paint(ctx, '#FFFFFF', C.outline, 4);
      const lookUp = think ? -u * 0.06 : 0;
      circlePath(ctx, sx * u * 0.26 + (think ? u * 0.03 : 0), ey + lookUp, u * 0.09);
      ctx.fillStyle = '#2E6BD0'; ctx.fill();
      circlePath(ctx, sx * u * 0.26 + u * 0.02, ey + lookUp - u * 0.03, u * 0.035);
      ctx.fillStyle = '#FFFFFF'; ctx.fill();
      if (!think) {
        ctx.strokeStyle = C.outline; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx * u * 0.26 - u * 0.16, ey - u * 0.17); ctx.lineTo(sx * u * 0.26 + u * 0.16, ey - u * 0.17); ctx.stroke();
      }
    }
  }
  // 嘴
  if (eat) {
    ellipsePath(ctx, u * 0.04, -u * 0.16, u * 0.11, u * 0.09);
    paint(ctx, '#FF9FB8', C.outline, 3.6);
    ellipsePath(ctx, u * 0.2, -u * 0.12, u * 0.045, u * 0.035); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  } else if (think) {
    ellipsePath(ctx, 0, -u * 0.14, u * 0.08, u * 0.09);
    paint(ctx, '#FF9FB8', C.outline, 3.6);
  } else {
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-u * 0.1, -u * 0.14); ctx.quadraticCurveTo(0, -u * 0.08, u * 0.1, -u * 0.14); ctx.stroke();
  }
  // 腮红
  ellipsePath(ctx, -u * 0.42, -u * 0.22, u * 0.1, u * 0.06); ctx.fillStyle = 'rgba(255,159,196,0.55)'; ctx.fill();
  ellipsePath(ctx, u * 0.42, -u * 0.22, u * 0.1, u * 0.06); ctx.fillStyle = 'rgba(255,159,196,0.55)'; ctx.fill();
  // 思考气泡
  if (think) {
    const k = clamp(1 - e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    circlePath(ctx, u * 0.62, -u * 1.08, u * 0.12); ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 3.5; ctx.stroke();
    circlePath(ctx, u * 0.86, -u * 1.32, u * 0.28); paint(ctx, '#FFFFFF', C.outline, 4.5);
    for (let i = 0; i < 3; i++) {
      if (k > i * 0.22) {
        circlePath(ctx, u * (0.74 + i * 0.12), -u * 1.32, u * 0.045);
        ctx.fillStyle = '#4A7FE0'; ctx.fill();
      }
    }
  }
  // 拍击水花
  if (slam) {
    for (let i = 0; i < 4; i++) {
      const a = -0.6 + i * 0.4;
      circlePath(ctx, -u * 0.9 + Math.cos(a) * u * 0.8, u * 0.8 - Math.abs(Math.sin(a)) * u * 0.5, u * 0.09);
      ctx.fillStyle = 'rgba(126,219,255,0.85)'; ctx.fill();
    }
  }
  ctx.restore();
}

function drawBananaCat(ctx, e, u, flash, t) {
  // 香蕉猫：猫脸 + 黄色香蕉皮连体服 + 棕色香蕉柄 + 夸张蓝色眼泪 + 委屈哭脸
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const cry = e.mode === 'cry';
  const flee = e.mode === 'idle' && e.cd < 99 && e.anim > 0;
  const shake = cry ? Math.sin(e.anim * 26) * u * 0.08 : Math.sin(e.anim * 5) * u * 0.05;
  drawGroundShadow(ctx, e.x, e.y + u * 1.12, u * 0.92, u * 0.34);
  ctx.save();
  ctx.translate(e.x + shake, e.y + Math.sin(e.anim * 4.2) * u * 0.06);
  ctx.scale(dir, 1);
  if (cry) ctx.rotate(Math.sin(e.anim * 12) * 0.06);
  // 香蕉皮连体服：底部三片向外翻卷的香蕉皮
  const flaps = [[-0.62, 0.82, -0.5], [0.62, 0.82, 0.5], [0, 1.02, 0.02]];
  for (const [fx, fy, rot] of flaps) {
    ctx.save();
    ctx.translate(u * fx, u * fy);
    ctx.rotate(rot + Math.sin(e.anim * 4 + fx * 3) * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, -u * 0.12);
    ctx.quadraticCurveTo(u * 0.34, u * 0.04, u * 0.26, u * 0.38);
    ctx.quadraticCurveTo(u * 0.02, u * 0.2, -u * 0.14, u * 0.28);
    ctx.quadraticCurveTo(-u * 0.24, u * 0.04, 0, -u * 0.12);
    ctx.closePath();
    paint(ctx, lit('#FFE066', flash), C.outline, 5);
    ctx.beginPath(); ctx.moveTo(u * 0.02, 0); ctx.quadraticCurveTo(u * 0.14, u * 0.12, u * 0.16, u * 0.26);
    ctx.strokeStyle = '#D9A21E'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
  // 香蕉服主体（上窄下宽的弯月形）
  ctx.beginPath();
  ctx.moveTo(-u * 0.5, -u * 0.32);
  ctx.quadraticCurveTo(-u * 0.86, u * 0.42, -u * 0.38, u * 0.88);
  ctx.quadraticCurveTo(0, u * 1.02, u * 0.38, u * 0.88);
  ctx.quadraticCurveTo(u * 0.86, u * 0.42, u * 0.5, -u * 0.32);
  ctx.closePath();
  paint(ctx, lit('#FFE066', flash), C.outline, 6);
  // 香蕉皮棱线
  ctx.strokeStyle = '#D9A21E'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.38, -u * 0.06); ctx.quadraticCurveTo(-u * 0.52, u * 0.5, -u * 0.26, u * 0.84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.38, -u * 0.06); ctx.quadraticCurveTo(u * 0.52, u * 0.5, u * 0.26, u * 0.84); ctx.stroke();
  // 棕色香蕉柄（头顶）
  ctx.save();
  ctx.translate(0, -u * 0.98);
  ctx.rotate(0.12 + Math.sin(e.anim * 5) * 0.08);
  rr(ctx, -u * 0.1, -u * 0.3, u * 0.2, u * 0.4, u * 0.08);
  paint(ctx, lit('#8A5A2B', flash), C.outline, 4.5);
  ellipsePath(ctx, 0, -u * 0.32, u * 0.11, u * 0.07);
  paint(ctx, '#A9743C', C.outline, 3.5);
  ctx.restore();
  // 猫咪小脚
  ellipsePath(ctx, -u * 0.24, u * 1.0, u * 0.2, u * 0.12); paint(ctx, '#FFF1C9', C.outline, 4);
  ellipsePath(ctx, u * 0.24, u * 1.0, u * 0.2, u * 0.12); paint(ctx, '#FFF1C9', C.outline, 4);
  // 猫头（从香蕉服领口探出）
  const hy = -u * 0.34;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.24, hy - u * 0.44);
    ctx.lineTo(sx * u * 0.5, hy - u * 0.86 - (cry ? u * 0.04 : 0));
    ctx.lineTo(sx * u * 0.6, hy - u * 0.28);
    ctx.closePath();
    paint(ctx, lit('#FFF1C9', flash), C.outline, 5);
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.34, hy - u * 0.48); ctx.lineTo(sx * u * 0.48, hy - u * 0.72); ctx.lineTo(sx * u * 0.52, hy - u * 0.38); ctx.closePath();
    ctx.fillStyle = '#FF9FC4'; ctx.fill();
  }
  circlePath(ctx, 0, hy, u * 0.66);
  paint(ctx, lit('#FFF1C9', flash), C.outline, 6);
  // 猫脸花纹（额头小橘斑）
  ellipsePath(ctx, 0, hy - u * 0.46, u * 0.16, u * 0.1); ctx.fillStyle = '#FFD43B'; ctx.fill();
  // 委屈眉毛
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.42, hy - u * 0.24);
    ctx.lineTo(sx * u * 0.14, hy - u * 0.14);
    ctx.stroke();
  }
  // 大眼睛 + 夸张蓝色泪流
  for (const sx of [-1, 1]) {
    const ex = sx * u * 0.26;
    ellipsePath(ctx, ex, hy - u * 0.02, u * 0.17, u * 0.19);
    paint(ctx, '#FFFFFF', C.outline, 4);
    circlePath(ctx, ex + (cry ? 0 : sx * u * 0.02), hy - u * 0.02, u * 0.1);
    ctx.fillStyle = C.outline; ctx.fill();
    circlePath(ctx, ex + u * 0.03, hy - u * 0.07, u * 0.035); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    // 泪流：从眼角一路流到脸颊下方
    const streamLen = cry ? u * 0.85 : u * 0.62;
    const wob = Math.sin(e.anim * 8 + sx) * u * 0.05;
    ctx.beginPath();
    ctx.moveTo(ex + sx * u * 0.04, hy + u * 0.14);
    ctx.quadraticCurveTo(ex + sx * u * 0.2 + wob, hy + u * 0.34, ex + sx * u * 0.12 + wob, hy + streamLen);
    ctx.strokeStyle = '#7EDBFF'; ctx.lineWidth = u * 0.17; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#DFF6FF'; ctx.lineWidth = u * 0.05; ctx.lineCap = 'round'; ctx.stroke();
    // 飞溅泪滴
    const dk = (t * 2.6 + (sx > 0 ? 0.5 : 0)) % 1;
    dropletPath(ctx, ex + sx * u * (0.22 + dk * 0.28), hy + u * (0.5 + dk * 0.3), u * 0.1 * (1 - dk * 0.4));
    paint(ctx, '#7EDBFF', C.outline, 3);
  }
  // 哭张的嘴
  if (cry) {
    ellipsePath(ctx, 0, hy + u * 0.34, u * 0.24, u * 0.21);
    paint(ctx, '#6B2A44', C.outline, 4.5);
    ellipsePath(ctx, 0, hy + u * 0.42, u * 0.13, u * 0.09); ctx.fillStyle = '#FF8FB1'; ctx.fill();
  } else {
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-u * 0.16, hy + u * 0.32);
    ctx.quadraticCurveTo(-u * 0.06, hy + u * 0.44, 0, hy + u * 0.3);
    ctx.quadraticCurveTo(u * 0.06, hy + u * 0.44, u * 0.16, hy + u * 0.32);
    ctx.stroke();
  }
  // 粉鼻子 + 胡须
  ellipsePath(ctx, 0, hy + u * 0.18, u * 0.08, u * 0.06); paint(ctx, '#FF8FB1', C.outline, 3);
  ctx.strokeStyle = C.outline; ctx.lineWidth = 2.6;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.42, hy + u * 0.2); ctx.lineTo(sx * u * 0.76, hy + u * 0.14);
    ctx.moveTo(sx * u * 0.42, hy + u * 0.28); ctx.lineTo(sx * u * 0.72, hy + u * 0.34);
    ctx.stroke();
  }
  // 小爪子
  ellipsePath(ctx, -u * 0.58, u * 0.3 + Math.sin(e.anim * 6) * u * 0.06, u * 0.17, u * 0.12, -0.3);
  paint(ctx, '#FFF1C9', C.outline, 4);
  ellipsePath(ctx, u * 0.58, u * 0.3 - Math.sin(e.anim * 6) * u * 0.06, u * 0.17, u * 0.12, 0.3);
  paint(ctx, '#FFF1C9', C.outline, 4);
  if (cry) {
    // 大哭喷出的泪滴
    for (let i = 0; i < 3; i++) {
      const k = (t * 2.4 + i * 0.33) % 1;
      dropletPath(ctx, u * (0.5 + k * 0.7) * (i % 2 ? 1 : -1), -u * 0.2 + k * u * 0.9, u * 0.13 * (1 - k * 0.4));
      paint(ctx, '#7EDBFF', C.outline, 3.2);
    }
  }
  ctx.restore();
}

function drawKangaroo(ctx, e, u, flash, t) {
  // 肥嘟嘟袋鼠：黄色美团袋鼠，大耳朵、圆滚滚胖身体、短小四肢、欠揍得意表情
  const crouch = e.mode === 'crouch';
  const jumping = e.mode === 'jump';
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const land = e.landT > 0 ? Math.sin((e.landT / 0.42) * Math.PI) : 0;
  drawGroundShadow(ctx, e.x, e.y + u * 1.04, u * (jumping ? 0.66 : 1.04 - land * 0.1), u * 0.36);
  ctx.save();
  ctx.translate(e.x, e.y - (jumping ? e.jumpH || 0 : 0));
  ctx.scale(dir, 1);
  if (crouch) {
    const k = 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    ctx.translate(0, u * 0.28 * k);
    ctx.scale(1 + 0.24 * k, 1 - 0.3 * k);
  }
  if (jumping) ctx.scale(0.88, 1.18);
  if (land > 0) {
    ctx.translate(0, u * 0.96);
    ctx.scale(1 + 0.3 * land, 1 - 0.36 * land);
    ctx.translate(0, -u * 0.96);
  }
  const bounce = Math.sin(e.anim * 6) * u * 0.05;
  // 粗尾巴
  ctx.beginPath();
  ctx.moveTo(-u * 0.62, u * 0.5);
  ctx.quadraticCurveTo(-u * 1.6, u * 0.66, -u * 1.34, u * 1.0);
  ctx.quadraticCurveTo(-u * 1.04, u * 0.76, -u * 0.5, u * 0.78);
  ctx.closePath();
  paint(ctx, lit('#FFC83D', flash), C.outline, 5.5);
  // 短小脚掌
  ellipsePath(ctx, -u * 0.34, u * 0.94, u * 0.5, u * 0.2, -0.06); paint(ctx, lit('#FFB32E', flash), C.outline, 5);
  ellipsePath(ctx, u * 0.36, u * 0.94, u * 0.5, u * 0.2, 0.06); paint(ctx, lit('#FFB32E', flash), C.outline, 5);
  // 肥嘟嘟圆身体
  ellipsePath(ctx, 0, u * 0.24 + bounce, u * 0.82, u * 0.86);
  paint(ctx, lit('#FFD43B', flash), C.outline, 6);
  // 大肚皮
  ellipsePath(ctx, u * 0.1, u * 0.4 + bounce, u * 0.56, u * 0.58);
  paint(ctx, lit('#FFF0B8', flash), C.outline, 4);
  // 短手臂：平时叉腰，跳跃时举起
  const armAng = jumping ? -1.5 : crouch ? 0.5 : 0.55 + Math.sin(e.anim * 4) * 0.08;
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.66, u * 0.14 + bounce);
    ctx.rotate(sx * armAng);
    rr(ctx, -u * 0.12, -u * 0.08, u * 0.46, u * 0.22, u * 0.11);
    paint(ctx, lit('#FFD43B', flash), C.outline, 4.5);
    ctx.restore();
  }
  // 大耳朵（下蹲时明显抖动）
  const earTwitch = crouch ? Math.sin(e.anim * 32) * 0.22 : Math.sin(e.anim * 4) * 0.06;
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.3, -u * 0.62 + bounce);
    ctx.rotate(sx * (0.22 + earTwitch) + sx * 0.06);
    ellipsePath(ctx, 0, -u * 0.42, u * 0.18, u * 0.5);
    paint(ctx, lit('#FFD43B', flash), C.outline, 5);
    ellipsePath(ctx, 0, -u * 0.4, u * 0.085, u * 0.32);
    ctx.fillStyle = '#FFB0A8'; ctx.fill();
    ctx.restore();
  }
  // 大脑袋
  circlePath(ctx, u * 0.08, -u * 0.42 + bounce, u * 0.56);
  paint(ctx, lit('#FFD43B', flash), C.outline, 6);
  // 口鼻部
  ellipsePath(ctx, u * 0.4, -u * 0.28 + bounce, u * 0.32, u * 0.24, 0.08);
  paint(ctx, lit('#FFF0B8', flash), C.outline, 4.5);
  ellipsePath(ctx, u * 0.62, -u * 0.34 + bounce, u * 0.09, u * 0.07); paint(ctx, '#5A3A22', C.outline, 3);
  // 欠揍得意眼神（半眯眼 + 挑眉）
  for (const [sx, ey] of [[-0.02, -0.5], [0.3, -0.52]]) {
    ellipsePath(ctx, u * sx, u * ey + bounce, u * 0.14, u * 0.11);
    paint(ctx, '#FFFFFF', C.outline, 3.8);
    circlePath(ctx, u * (sx + 0.04), u * ey + bounce, u * 0.065); ctx.fillStyle = C.outline; ctx.fill();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(u * (sx - 0.15), u * (ey - 0.14) + bounce); ctx.lineTo(u * (sx + 0.15), u * (ey - 0.19) + bounce); ctx.stroke();
  }
  // 吐舌/坏笑
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(u * 0.26, -u * 0.2 + bounce);
  ctx.quadraticCurveTo(u * 0.42, -u * 0.08 + bounce, u * 0.58, -u * 0.2 + bounce);
  ctx.stroke();
  if (!jumping && !crouch) {
    ctx.beginPath();
    ctx.moveTo(u * 0.36, -u * 0.15 + bounce);
    ctx.quadraticCurveTo(u * 0.42, u * 0.02 + bounce, u * 0.5, -u * 0.15 + bounce);
    ctx.closePath();
    paint(ctx, '#FF8FB1', C.outline, 3.2);
  }
  // 腮红
  ellipsePath(ctx, u * 0.18, -u * 0.26 + bounce, u * 0.1, u * 0.06); ctx.fillStyle = 'rgba(255,143,177,0.5)'; ctx.fill();
  ctx.restore();
}

function drawAlien(ctx, e, u, flash, t) {
  // 外星人「你已急哭」：灰蓝皮肤、巨大头颅、漆黑椭圆大眼、瘦长身体、细长手指、胸口银河旋涡
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const lock = e.mode === 'lock';
  const floatY = Math.sin(e.anim * 2.4) * u * 0.1;
  drawGroundShadow(ctx, e.x, e.y + u * 1.0, u * 0.78, u * 0.26);
  ctx.save();
  ctx.translate(e.x, e.y + floatY);
  ctx.scale(dir, 1);
  // 瘦长身体
  ctx.beginPath();
  ctx.moveTo(-u * 0.26, u * 0.02);
  ctx.quadraticCurveTo(-u * 0.38, u * 0.62, -u * 0.2, u * 0.94);
  ctx.lineTo(u * 0.2, u * 0.94);
  ctx.quadraticCurveTo(u * 0.38, u * 0.62, u * 0.26, u * 0.02);
  ctx.closePath();
  paint(ctx, lit('#8FA9B8', flash), C.outline, 5.5);
  // 细长手臂 + 细长手指
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.15; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const wave = Math.sin(e.anim * 2.6 + sx) * u * 0.08;
    const hx = sx * u * 0.56, hy = u * 0.5 + wave;
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.16); ctx.quadraticCurveTo(sx * u * 0.56, u * 0.26, hx, hy); ctx.stroke();
    ctx.strokeStyle = lit('#8FA9B8', flash); ctx.lineWidth = u * 0.08;
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.16); ctx.quadraticCurveTo(sx * u * 0.56, u * 0.26, hx, hy); ctx.stroke();
    ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.07;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + sx * u * 0.16, hy + u * (0.14 + i * 0.07));
      ctx.stroke();
    }
  }
  // 细腿
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.12, u * 0.9); ctx.lineTo(-u * 0.16, u * 1.06); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.12, u * 0.9); ctx.lineTo(u * 0.16, u * 1.06); ctx.stroke();
  // 胸口银河旋涡（关键辨识特征）
  const gy = u * 0.4;
  const spin = e.anim * (lock ? 7 : 2.2);
  circlePath(ctx, 0, gy, u * 0.3);
  paint(ctx, '#2B2350', C.outline, 4);
  ctx.save();
  ctx.translate(0, gy);
  ctx.rotate(spin);
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      const a = arm * Math.PI + k * Math.PI * 1.5;
      const rr0 = u * (0.05 + k * 0.2);
      const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = arm === 0 ? '#C7A6FF' : '#7EDBFF'; ctx.lineWidth = u * 0.065; ctx.lineCap = 'round'; ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + spin;
    starPath(ctx, Math.cos(a) * u * 0.16, Math.sin(a) * u * 0.16, u * 0.045, u * 0.02, 4, a);
    ctx.fillStyle = '#FFF3A8'; ctx.fill();
  }
  ctx.restore();
  if (lock) {
    circlePath(ctx, 0, gy, u * 0.34 + Math.sin(t * 18) * u * 0.04);
    ctx.strokeStyle = 'rgba(199,166,255,0.85)'; ctx.lineWidth = 4; ctx.stroke();
  }
  // 巨大头部
  ellipsePath(ctx, 0, -u * 0.34, u * 0.84, u * 0.76);
  paint(ctx, lit('#9FB7C4', flash), C.outline, 6.5);
  // 漆黑椭圆大眼（锁定/蓄力时发光）
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.34, -u * 0.3);
    ctx.rotate(sx * 0.28);
    ellipsePath(ctx, 0, 0, u * 0.27, u * 0.36);
    paint(ctx, '#0E0B1A', C.outline, 4.5);
    if (lock) {
      ellipsePath(ctx, 0, 0, u * 0.2, u * 0.28);
      ctx.fillStyle = 'rgba(199,166,255,' + (0.45 + Math.sin(t * 20) * 0.2).toFixed(2) + ')'; ctx.fill();
    }
    ellipsePath(ctx, -u * 0.08, -u * 0.14, u * 0.07, u * 0.11, -0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    ctx.restore();
  }
  // 平静诡异的嘴
  ctx.strokeStyle = C.outline; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.14, -u * 0.02); ctx.quadraticCurveTo(0, u * 0.02, u * 0.14, -u * 0.02); ctx.stroke();
  // 锁定时的瞄准线
  if (lock) {
    const ang = e.aimAngle || 0;
    ctx.strokeStyle = 'rgba(199,166,255,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(0, -u * 0.3); ctx.lineTo(Math.cos(ang) * u * 2.4, -u * 0.3 + Math.sin(ang) * u * 2.4); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawStickman(ctx, e, u, flash, t) {
  // Tung Tung Tung Sahur：木质鼓状身体、木纹、突出大眼、人形手脚、手持木棒
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const raise = e.mode === 'raise';
  const knock = e.mode === 'knock';
  const recover = e.mode === 'recover';
  drawGroundShadow(ctx, e.x, e.y + u * 1.02, u * 0.74, u * 0.26);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(dir, 1);
  const sway = Math.sin(e.anim * 1.8) * 0.07;
  ctx.rotate(sway + (knock ? Math.sin(e.anim * 12) * 0.03 : 0));
  if (raise) ctx.translate(0, -u * 0.06);
  // 木腿
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const stride = Math.sin(e.anim * 2.6 + sx) * u * 0.1;
    ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.18;
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.72); ctx.lineTo(sx * u * 0.3 + stride, u * 1.0); ctx.stroke();
    ctx.strokeStyle = lit('#B5773C', flash); ctx.lineWidth = u * 0.1;
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.72); ctx.lineTo(sx * u * 0.3 + stride, u * 1.0); ctx.stroke();
  }
  // 木质鼓状身体（圆柱/长木板形）
  rr(ctx, -u * 0.58, -u * 0.86, u * 1.16, u * 1.72, u * 0.28);
  paint(ctx, lit('#C08A58', flash), C.outline, 6);
  // 木纹
  ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const lx = -u * 0.34 + i * u * 0.34;
    ctx.beginPath();
    ctx.moveTo(lx, -u * 0.7);
    ctx.quadraticCurveTo(lx + u * 0.08, -u * 0.2, lx - u * 0.05, u * 0.2);
    ctx.quadraticCurveTo(lx + u * 0.05, u * 0.5, lx, u * 0.72);
    ctx.stroke();
  }
  // 木鼓顶部年轮
  ellipsePath(ctx, 0, -u * 0.82, u * 0.54, u * 0.14);
  paint(ctx, lit('#D9A26B', flash), C.outline, 4.5);
  ellipsePath(ctx, 0, -u * 0.82, u * 0.3, u * 0.07);
  ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 3.5; ctx.stroke();
  // 非常突出的巨大眼睛
  const eyeY = -u * 0.36;
  circlePath(ctx, -u * 0.24, eyeY, u * 0.29); paint(ctx, '#FFFFFF', C.outline, 4.5);
  circlePath(ctx, u * 0.24, eyeY - u * 0.04, u * 0.27); paint(ctx, '#FFFFFF', C.outline, 4.5);
  circlePath(ctx, -u * 0.2, eyeY + (raise ? -u * 0.06 : 0), u * 0.12); ctx.fillStyle = C.outline; ctx.fill();
  circlePath(ctx, u * 0.28, eyeY - u * 0.04 + (raise ? -u * 0.06 : 0), u * 0.11); ctx.fillStyle = C.outline; ctx.fill();
  circlePath(ctx, -u * 0.16, eyeY - u * 0.03, u * 0.04); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  circlePath(ctx, u * 0.31, eyeY - u * 0.08, u * 0.04); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  // 诡异又滑稽的嘴
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.16, u * 0.02); ctx.quadraticCurveTo(0, u * 0.12, u * 0.16, u * 0.0); ctx.stroke();
  // 左臂
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.56, u * 0.06); ctx.lineTo(-u * 0.86, u * 0.3 + Math.sin(e.anim * 3) * u * 0.06); ctx.stroke();
  ctx.strokeStyle = lit('#B5773C', flash); ctx.lineWidth = u * 0.09;
  ctx.beginPath(); ctx.moveTo(-u * 0.56, u * 0.06); ctx.lineTo(-u * 0.86, u * 0.3 + Math.sin(e.anim * 3) * u * 0.06); ctx.stroke();
  // 右臂 + 木棒（举棒 / 敲击节奏）
  let malletAng = -0.6 + Math.sin(e.anim * 3) * 0.1;
  if (raise) {
    const k = 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    malletAng = -0.6 - k * 1.9;
  } else if (knock) {
    const phase = (e.knockTimer || 0) / 0.4;
    malletAng = phase > 0.35 ? -2.1 + (1 - phase) * 4.5 : 0.35 - phase * 1.2;
  } else if (recover) {
    malletAng = 0.3 - clamp(1 - e.modeT / Math.max(0.01, e.modeDur), 0, 1) * 0.8;
  }
  ctx.save();
  ctx.translate(u * 0.56, u * 0.02);
  ctx.rotate(malletAng);
  // 手臂
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 0.28, -u * 0.1); ctx.stroke();
  ctx.strokeStyle = lit('#B5773C', flash); ctx.lineWidth = u * 0.09;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 0.28, -u * 0.1); ctx.stroke();
  // 木棒
  ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(u * 0.28, -u * 0.1); ctx.lineTo(u * 0.78, -u * 0.56); ctx.stroke();
  ctx.strokeStyle = lit('#9A6B3F', flash); ctx.lineWidth = u * 0.13;
  ctx.beginPath(); ctx.moveTo(u * 0.28, -u * 0.1); ctx.lineTo(u * 0.78, -u * 0.56); ctx.stroke();
  ctx.save();
  ctx.translate(u * 0.82, -u * 0.6);
  ctx.rotate(0.6);
  rr(ctx, -u * 0.1, -u * 0.34, u * 0.34, u * 0.68, u * 0.12);
  paint(ctx, lit('#8A5A2B', flash), C.outline, 4.5);
  ctx.restore();
  ctx.restore();
  // 敲击尘土与音波反馈
  if (knock && (e.knockTimer || 0) < 0.14) {
    const k = 1 - (e.knockTimer || 0) / 0.14;
    ctx.strokeStyle = 'rgba(255,212,59,' + (0.85 * (1 - k)).toFixed(2) + ')';
    ctx.lineWidth = 5;
    circlePath(ctx, 0, u * 0.98, u * (0.5 + k * 0.9)); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      circlePath(ctx, (i - 1) * u * 0.4 * (0.5 + k), u * 0.95, u * 0.09);
      ctx.fillStyle = 'rgba(214,178,130,' + (0.7 * (1 - k)).toFixed(2) + ')'; ctx.fill();
    }
  }
  ctx.restore();
}

function drawShieldDog(ctx, e, u, flash, t) {
  // 刀盾狗：柴犬头 + 青蛙圆润身体 + 一手刀一手盾（刀盾同时清晰可见）
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const bashWind = e.mode === 'bashWindup';
  const bash = e.mode === 'bash';
  const swing = e.mode === 'swing';
  const bob = Math.sin(e.anim * 4) * u * 0.05;
  drawGroundShadow(ctx, e.x, e.y + u * 1.0, u * 1.02, u * 0.36);
  ctx.save();
  ctx.translate(e.x, e.y + bob);
  ctx.scale(dir, 1);
  if (bash) ctx.translate(u * 0.14, 0);
  // 青蛙圆润身体（矮胖）
  ellipsePath(ctx, 0, u * 0.34, u * 0.98, u * 0.72);
  paint(ctx, lit('#7FCB7A', flash), C.outline, 6);
  ellipsePath(ctx, u * 0.04, u * 0.5, u * 0.62, u * 0.46);
  paint(ctx, lit('#E8F7C8', flash), C.outline, 4);
  // 小青蛙脚
  ellipsePath(ctx, -u * 0.56, u * 0.94, u * 0.28, u * 0.14); paint(ctx, lit('#6DBB68', flash), C.outline, 4.5);
  ellipsePath(ctx, u * 0.56, u * 0.94, u * 0.28, u * 0.14); paint(ctx, lit('#6DBB68', flash), C.outline, 4.5);
  // 柴犬头（顶部）
  const hy = -u * 0.34;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.22, hy - u * 0.4);
    ctx.lineTo(sx * u * 0.44, hy - u * 0.88);
    ctx.lineTo(sx * u * 0.58, hy - u * 0.24);
    ctx.closePath();
    paint(ctx, lit('#E8A85C', flash), C.outline, 5);
    ctx.beginPath();
    ctx.moveTo(sx * u * 0.32, hy - u * 0.46); ctx.lineTo(sx * u * 0.43, hy - u * 0.74); ctx.lineTo(sx * u * 0.5, hy - u * 0.36); ctx.closePath();
    ctx.fillStyle = '#FFD6B0'; ctx.fill();
  }
  circlePath(ctx, 0, hy, u * 0.64);
  paint(ctx, lit('#E8A85C', flash), C.outline, 6);
  // 白色脸颊与口鼻
  ellipsePath(ctx, u * 0.06, hy + u * 0.24, u * 0.46, u * 0.32);
  paint(ctx, lit('#FFF6E6', flash), C.outline, 4);
  ellipsePath(ctx, u * 0.34, hy + u * 0.14, u * 0.1, u * 0.075); paint(ctx, '#3A2A22', C.outline, 3);
  // 迷惑呆滞但略带桀骜的眼睛
  for (const [ex, er] of [[-0.16, 0.11], [0.24, 0.11]]) {
    ellipsePath(ctx, u * ex, hy - u * 0.12, u * er, u * er * 1.15);
    paint(ctx, '#FFFFFF', C.outline, 3.6);
    circlePath(ctx, u * (ex + 0.03), hy - u * 0.1, u * 0.055); ctx.fillStyle = C.outline; ctx.fill();
  }
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.3, hy - u * 0.26); ctx.lineTo(-u * 0.02, hy - u * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.12, hy - u * 0.22); ctx.lineTo(u * 0.4, hy - u * 0.28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.02, hy + u * 0.3); ctx.quadraticCurveTo(u * 0.16, hy + u * 0.38, u * 0.3, hy + u * 0.28); ctx.stroke();
  // 盾牌（前手，正面朝玩家）
  const shieldX = bashWind || bash ? u * 0.96 : u * 0.74;
  const shieldY = u * 0.26;
  const sr = u * 0.62;
  circlePath(ctx, shieldX, shieldY, sr);
  paint(ctx, e.guardFlash > 0 ? '#FFFFFF' : '#B8C8DC', C.outline, 6.5);
  circlePath(ctx, shieldX, shieldY, sr * 0.7);
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5; ctx.stroke();
  starPath(ctx, shieldX, shieldY, sr * 0.36, sr * 0.17, 5, Math.PI / 2);
  paint(ctx, '#FF8FB1', C.outline, 3.6);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(shieldX, shieldY, sr * 0.8, -2.2, -1.2); ctx.stroke();
  if (e.guardFlash > 0 || bashWind) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(shieldX + Math.cos(a) * sr, shieldY + Math.sin(a) * sr);
      ctx.lineTo(shieldX + Math.cos(a) * sr * 1.3, shieldY + Math.sin(a) * sr * 1.3); ctx.stroke();
    }
  }
  // 持刀手 + 大菜刀（另一只手，始终可见）
  let knifeAng = -1.95 + Math.sin(e.anim * 3) * 0.08;
  if (swing) {
    const k = 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    knifeAng = -2.5 + k * 3.1;
  } else if (bashWind) knifeAng = -2.2;
  else if (bash) knifeAng = -1.3;
  ctx.save();
  ctx.translate(-u * 0.36, u * 0.02);
  ctx.rotate(knifeAng);
  // 握刀的手
  circlePath(ctx, 0, 0, u * 0.18); paint(ctx, lit('#7FCB7A', flash), C.outline, 4.5);
  // 刀柄
  rr(ctx, -u * 0.09, -u * 0.12, u * 0.2, u * 0.44, u * 0.06);
  paint(ctx, '#8A5A2B', C.outline, 4);
  // 刀身
  ctx.beginPath();
  ctx.moveTo(-u * 0.04, -u * 0.12);
  ctx.lineTo(u * 0.3, -u * 0.5);
  ctx.quadraticCurveTo(u * 0.72, -u * 0.62, u * 0.96, -u * 0.24);
  ctx.quadraticCurveTo(u * 0.66, -u * 0.14, u * 0.3, -u * 0.06);
  ctx.lineTo(-u * 0.04, -u * 0.06);
  ctx.closePath();
  paint(ctx, lit('#E8EEF5', flash), C.outline, 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(u * 0.24, -u * 0.36); ctx.quadraticCurveTo(u * 0.54, -u * 0.48, u * 0.78, -u * 0.28); ctx.stroke();
  ctx.restore();
  // 挥刀弧光
  if (swing) {
    const k = 1 - clamp(e.modeT / Math.max(0.01, e.modeDur), 0, 1);
    ctx.strokeStyle = 'rgba(255,226,122,' + (0.75 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, u * 0.2, u * 1.2, -1.9 + k * 1.4, -0.9 + k * 1.4); ctx.stroke();
  }
  ctx.restore();
}

function drawSharkShoe(ctx, e, u, flash, t) {
  // 耐克鲨鱼 Tralalero Tralala：鲨鱼头 + 灰蓝背白腹 + 背鳍尾巴 + 三条拟人腿穿蓝色运动鞋
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash' || e.mode === 'brake';
  const recover = e.mode === 'recover';
  const run = e.mode === 'idle';
  drawGroundShadow(ctx, e.x, e.y + u * 1.02, u * 1.18, u * 0.34);
  ctx.save();
  ctx.translate(e.x, e.y + Math.sin(e.anim * 5) * (wind || dash ? u * 0.02 : u * 0.07));
  ctx.scale(dir, 1);
  if (wind) { ctx.translate(0, u * 0.12); ctx.scale(0.94, 0.88); }
  if (dash) { ctx.rotate(-0.12); ctx.scale(1.1, 0.94); }
  if (recover) { ctx.rotate(0.08); }
  // 三条腿 + 蓝色运动鞋（鞋真正参与跑步/跳舞动画）
  const legBase = [-u * 0.5, u * 0.02, u * 0.5];
  for (let i = 0; i < 3; i++) {
    const lx = legBase[i];
    let swing = 0, lift = 0;
    if (dash) { swing = 0.75 + i * 0.12; lift = u * 0.06; }
    else if (recover) { swing = -0.55; lift = u * 0.04; }
    else if (wind) { swing = -0.2; lift = 0; }
    else { swing = Math.sin(e.anim * 7.5 + i * 2.1) * 0.62; lift = Math.max(0, Math.cos(e.anim * 7.5 + i * 2.1)) * u * 0.14; }
    ctx.save();
    ctx.translate(lx, u * 0.36);
    ctx.rotate(swing * 0.55);
    // 细腿
    ctx.strokeStyle = C.outline; ctx.lineWidth = u * 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, u * 0.38 - lift); ctx.stroke();
    ctx.strokeStyle = lit('#C9D8E8', flash); ctx.lineWidth = u * 0.11;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, u * 0.38 - lift); ctx.stroke();
    // 蓝色运动鞋
    ctx.save();
    ctx.translate(0, u * 0.42 - lift);
    ctx.rotate(swing * 0.25);
    rr(ctx, -u * 0.26, -u * 0.12, u * 0.62, u * 0.32, u * 0.13);
    paint(ctx, lit('#3B7BE8', flash), C.outline, 5);
    rr(ctx, -u * 0.28, u * 0.1, u * 0.68, u * 0.12, u * 0.05);
    paint(ctx, '#FFFFFF', C.outline, 3.6);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = u * 0.075; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-u * 0.08, u * 0.02); ctx.lineTo(u * 0.12, u * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(u * 0.02, -u * 0.04); ctx.lineTo(u * 0.22, u * 0.02); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  // 尾巴
  ctx.beginPath();
  ctx.moveTo(-u * 1.0, -u * 0.24);
  ctx.lineTo(-u * 1.62, -u * 0.72);
  ctx.lineTo(-u * 1.42, -u * 0.16);
  ctx.lineTo(-u * 1.66, u * 0.3);
  ctx.lineTo(-u * 1.0, u * 0.06);
  ctx.closePath();
  paint(ctx, lit('#4A6E96', flash), C.outline, 5.5);
  // 背鳍
  ctx.beginPath();
  ctx.moveTo(-u * 0.3, -u * 0.62);
  ctx.quadraticCurveTo(-u * 0.06, -u * 1.28, u * 0.24, -u * 0.6);
  ctx.closePath();
  paint(ctx, lit('#4A6E96', flash), C.outline, 5.5);
  // 鲨鱼身体（灰蓝背 + 白腹）
  ctx.beginPath();
  ctx.moveTo(u * 1.14, -u * 0.16);
  ctx.quadraticCurveTo(u * 0.76, -u * 0.82, -u * 0.1, -u * 0.68);
  ctx.quadraticCurveTo(-u * 0.94, -u * 0.48, -u * 1.06, -u * 0.04);
  ctx.quadraticCurveTo(-u * 0.9, u * 0.46, -u * 0.1, u * 0.52);
  ctx.quadraticCurveTo(u * 0.62, u * 0.56, u * 1.14, -u * 0.16);
  ctx.closePath();
  paint(ctx, lit('#6F8FB8', flash), C.outline, 6.5);
  // 白色腹部
  ctx.beginPath();
  ctx.moveTo(u * 0.98, -u * 0.04);
  ctx.quadraticCurveTo(u * 0.4, u * 0.54, -u * 0.5, u * 0.42);
  ctx.quadraticCurveTo(u * 0.02, u * 0.26, u * 0.56, -u * 0.08);
  ctx.closePath();
  ctx.fillStyle = '#F2F8FF'; ctx.fill();
  // 鳃裂
  ctx.strokeStyle = '#3A5A80'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    ctx.beginPath(); ctx.moveTo(u * (0.16 + i * 0.16), -u * 0.26); ctx.lineTo(u * (0.1 + i * 0.16), u * 0.04); ctx.stroke();
  }
  // 眼睛
  circlePath(ctx, u * 0.62, -u * 0.26, u * 0.15); paint(ctx, '#FFFFFF', C.outline, 4);
  circlePath(ctx, u * 0.67, -u * 0.26, u * 0.075); ctx.fillStyle = C.outline; ctx.fill();
  if (wind || dash) {
    ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(u * 0.46, -u * 0.42); ctx.lineTo(u * 0.78, -u * 0.34); ctx.stroke();
  }
  // 鲨鱼嘴 + 锯齿牙
  ctx.strokeStyle = C.outline; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(u * 0.58, u * 0.02); ctx.quadraticCurveTo(u * 0.82, u * 0.14, u * 1.04, -u * 0.06); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 4; i++) {
    const tx = u * (0.64 + i * 0.1), ty = u * (0.05 + Math.sin(i * 1.1) * 0.025);
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + u * 0.05, ty + u * 0.12); ctx.lineTo(tx + u * 0.1, ty + 1); ctx.closePath(); ctx.fill();
  }
  // 高速残影线
  if (dash) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-u * 1.3, -u * 0.4 + i * u * 0.34); ctx.lineTo(-u * 2.0, -u * 0.4 + i * u * 0.34); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHunter(ctx, e, u, flash, t) {
  // 你已急哭猎手：外星人原型的精英化风暴追猎者
  // 灰蓝/青绿皮肤 + 巨大头颅 + 漆黑椭圆巨眼 + 红色发光瞳孔 + 红色锁定光环
  const dir = (e.faceX || 0) < 0 ? -1 : 1;
  const wind = e.mode === 'windup';
  const dash = e.mode === 'dash';
  const floatY = Math.sin(e.anim * 5) * u * 0.09;
  drawGroundShadow(ctx, e.x, e.y + u * 1.04, u * 0.82, u * 0.26);
  // 红色锁定光环
  ctx.save();
  ctx.translate(e.x, e.y + u * 0.2);
  ctx.rotate(t * 1.6);
  ctx.strokeStyle = wind ? 'rgba(255,77,94,0.9)' : 'rgba(255,77,94,0.55)';
  ctx.lineWidth = wind ? 4.5 : 3;
  ctx.setLineDash([14, 10]);
  circlePath(ctx, 0, 0, u * (1.18 + Math.sin(t * 8) * 0.06));
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + t * 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * u * 1.05, Math.sin(a) * u * 1.05);
    ctx.lineTo(Math.cos(a) * u * 1.32, Math.sin(a) * u * 1.32);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.translate(e.x, e.y + floatY);
  ctx.scale(dir, 1);
  if (dash) { ctx.rotate(-0.16); ctx.scale(1.08, 0.94); }
  // 青绿色能量触须（精英化二次设计，保持外星人原型）
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const baseX = -u * (0.1 + i * 0.12);
    ctx.moveTo(baseX, u * 0.34);
    ctx.quadraticCurveTo(baseX - u * 0.4, u * (0.72 + Math.sin(t * 5 + i) * 0.08), baseX - u * (0.62 + i * 0.08), u * (1.0 + i * 0.05));
    ctx.strokeStyle = 'rgba(69,200,216,0.75)';
    ctx.lineWidth = u * 0.1;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(185,242,168,0.65)';
    ctx.lineWidth = u * 0.04;
    ctx.stroke();
  }
  // 瘦长身体（灰蓝 + 青绿胸饰）
  ctx.beginPath();
  ctx.moveTo(-u * 0.26, u * 0.04);
  ctx.quadraticCurveTo(-u * 0.4, u * 0.62, -u * 0.2, u * 0.94);
  ctx.lineTo(u * 0.2, u * 0.94);
  ctx.quadraticCurveTo(u * 0.4, u * 0.62, u * 0.26, u * 0.04);
  ctx.closePath();
  paint(ctx, lit('#7FA8B8', flash), C.outline, 5.5);
  ellipsePath(ctx, 0, u * 0.3, u * 0.2, u * 0.3);
  ctx.fillStyle = 'rgba(69,200,216,0.22)'; ctx.fill();
  // 胸口青绿能量旋涡 + 红核
  const gy = u * 0.42;
  const spin = e.anim * (wind ? 7 : 3);
  ctx.save();
  ctx.translate(0, gy);
  ctx.rotate(spin);
  circlePath(ctx, 0, 0, u * 0.24);
  paint(ctx, '#22343E', C.outline, 3.4);
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const a = arm * Math.PI + k * Math.PI * 1.5;
      const rr0 = u * (0.05 + k * 0.18);
      const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = arm === 0 ? '#7FE3C4' : '#45C8D8'; ctx.lineWidth = u * 0.055; ctx.lineCap = 'round'; ctx.stroke();
  }
  circlePath(ctx, 0, 0, u * 0.075);
  ctx.fillStyle = wind ? '#FF6B7A' : '#FF4D5E'; ctx.fill();
  ctx.restore();
  // 细长手臂 + 细长手指（带青绿指尖）
  for (const sx of [-1, 1]) {
    const wave = Math.sin(e.anim * 6 + sx) * u * 0.08;
    const hx = sx * u * 0.62 + (dash ? sx * u * 0.2 : 0), hy = u * 0.42 + wave;
    ctx.strokeStyle = SOFT_OUTLINE; ctx.lineWidth = u * 0.17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.16); ctx.quadraticCurveTo(sx * u * 0.6, u * 0.2, hx, hy); ctx.stroke();
    ctx.strokeStyle = lit('#7FA8B8', flash); ctx.lineWidth = u * 0.09;
    ctx.beginPath(); ctx.moveTo(sx * u * 0.24, u * 0.16); ctx.quadraticCurveTo(sx * u * 0.6, u * 0.2, hx, hy); ctx.stroke();
    ctx.strokeStyle = SOFT_OUTLINE; ctx.lineWidth = u * 0.06;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + sx * u * 0.2, hy + u * (0.16 + i * 0.08));
      ctx.stroke();
    }
    for (let i = -1; i <= 1; i++) {
      circlePath(ctx, hx + sx * u * 0.2, hy + u * (0.16 + i * 0.08), u * 0.035);
      ctx.fillStyle = '#7FE3C4'; ctx.fill();
    }
  }
  // 细腿
  ctx.strokeStyle = SOFT_OUTLINE; ctx.lineWidth = u * 0.12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.12, u * 0.9); ctx.lineTo(-u * 0.18, u * 1.06); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.12, u * 0.9); ctx.lineTo(u * 0.18, u * 1.06); ctx.stroke();
  // 巨大头部（灰蓝 + 青绿头顶花纹）
  ellipsePath(ctx, 0, -u * 0.34, u * 0.86, u * 0.78);
  paint(ctx, lit('#86B0BF', flash), C.outline, 6);
  // 头顶青绿纹路
  ctx.beginPath();
  ctx.moveTo(-u * 0.36, -u * 0.9);
  ctx.quadraticCurveTo(0, -u * 1.04, u * 0.36, -u * 0.9);
  ctx.strokeStyle = 'rgba(69,200,216,0.8)'; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round'; ctx.stroke();
  ellipsePath(ctx, -u * 0.42, -u * 0.76, u * 0.14, u * 0.08, -0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  // 漆黑椭圆巨眼 + 红色发光瞳孔
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * u * 0.35, -u * 0.3);
    ctx.rotate(sx * 0.26);
    ellipsePath(ctx, 0, 0, u * 0.28, u * 0.37);
    paint(ctx, '#0E0B1A', C.outline, 4);
    // 红色瞳孔光晕
    circlePath(ctx, 0, 0, u * (0.15 + (wind ? Math.sin(t * 20) * 0.03 : 0)));
    ctx.fillStyle = 'rgba(255,77,94,0.45)'; ctx.fill();
    circlePath(ctx, 0, 0, u * 0.09);
    ctx.fillStyle = '#FF4D5E'; ctx.fill();
    circlePath(ctx, -u * 0.03, -u * 0.04, u * 0.03);
    ctx.fillStyle = '#FFD6DA'; ctx.fill();
    ellipsePath(ctx, -u * 0.1, -u * 0.17, u * 0.06, u * 0.1, -0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
    ctx.restore();
  }
  // 怒眉（红色能量纹）
  ctx.strokeStyle = '#FF4D5E'; ctx.lineWidth = u * 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.64, -u * 0.7); ctx.lineTo(-u * 0.14, -u * 0.58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(u * 0.64, -u * 0.7); ctx.lineTo(u * 0.14, -u * 0.58); ctx.stroke();
  // 冷静诡异的嘴
  ctx.strokeStyle = SOFT_OUTLINE; ctx.lineWidth = u * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-u * 0.14, -u * 0.02); ctx.quadraticCurveTo(0, u * 0.04, u * 0.14, -u * 0.02); ctx.stroke();
  // 蓄力标记
  if (wind) {
    const pulse = 1 + Math.sin(t * 16) * 0.1;
    circlePath(ctx, 0, -u * 0.32, u * 0.62 * pulse);
    ctx.strokeStyle = 'rgba(255,77,94,0.75)'; ctx.lineWidth = 3.5; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    drawText(ctx, '!', u * 0.1, -u * 1.36, u * 0.42, 'bold', '#FF6B7A', SOFT_OUTLINE, 0);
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
  // 分身：淡黄色残影（与本体同形同色）
  if (isClone) {
    ellipsePath(ctx, -u * (0.32 + Math.sin(t * 4) * 0.12), u * 0.02, u * 0.82, u * 1.02);
    ctx.fillStyle = 'rgba(255,226,122,0.38)'; ctx.fill();
  }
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
  // 底部柔和暗部，增加蛋形体积感
  ellipsePath(ctx, 0, u * 0.86, u * 0.66, u * 0.26);
  ctx.fillStyle = 'rgba(217,139,18,0.2)'; ctx.fill();
  ellipsePath(ctx, u * 0.5, -u * 0.28, u * 0.12, u * 0.26, 0.35);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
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
}

// 奶蛋「本体」识别标记：独立 UI 图层，不画在角色原画内部
export function drawBossMarker(ctx, e, t) {
  if (!e || e.type !== 'naidan' || !e.boss || e.clone) return;
  const u = e.r || 54;
  const my = e.y - u * 1.42 + Math.sin(t * 5) * 5;
  starPath(ctx, e.x, my, 15, 7, 5, t * 1.5);
  paint(ctx, '#FFF3A8', C.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(e.x - 9, my + 19); ctx.lineTo(e.x + 9, my + 19); ctx.lineTo(e.x, my + 32); ctx.closePath();
  paint(ctx, '#FFD43B', C.outline, 3);
  drawText(ctx, '本体', e.x, my - 24, 20, 'bold', '#FFF7E3', C.outline, 4);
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
  const progOf = () => clamp(1 - Math.max(0, e.modeT) / Math.max(0.01, e.modeDur || 0.5), 0, 1);
  if (e.type === 'bigfish' && e.mode === 'think') {
    // 鲸尾拍击：圆形范围预警
    drawWarnCircle(ctx, e.x, e.y, 160, progOf(), 'rgba(127,183,255,ALPHA)', 0.1);
  } else if (e.type === 'bananacat' && e.mode === 'cry') {
    // 泪水连发：朝向提示
    drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 360, 70, progOf(), 'rgba(126,219,255,ALPHA)');
  } else if (e.type === 'stickman' && e.mode === 'raise') {
    // 三连敲击：最大范围预警
    drawWarnCircle(ctx, e.x, e.y, 162, progOf(), 'rgba(255,212,59,ALPHA)', 0.08);
    circlePath(ctx, e.x, e.y, 108);
    ctx.strokeStyle = 'rgba(255,212,59,0.45)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
  } else if (e.type === 'shielddog' && e.mode === 'bashWindup') {
    drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 150, 84, progOf(), RED);
    drawWarnCircle(ctx, e.x, e.y, e.r * 1.35, progOf(), RED, 0.06);
  } else if (e.type === 'shielddog' && e.mode === 'swing') {
    const ang = e.aimAngle || 0;
    const prog = progOf();
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.arc(e.x, e.y, 126, ang - 0.95, ang + 0.95);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,92,92,' + (0.08 + prog * 0.18).toFixed(3) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,92,92,' + (0.55 + prog * 0.4).toFixed(3) + ')'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.arc(e.x, e.y, 126, ang - 0.95, ang - 0.95 + 1.9 * prog);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,155,74,0.24)'; ctx.fill();
  } else if (e.type === 'alien' && e.mode === 'lock') {
    drawWarnCircle(ctx, e.x, e.y, e.r * 1.9, progOf(), 'rgba(155,140,255,ALPHA)', 0.08);
    drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 420, 44, progOf(), 'rgba(155,140,255,ALPHA)');
  } else if (e.type === 'sharkshoe' && e.mode === 'windup') {
    drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 340, 58, progOf(), RED);
    drawWarnCircle(ctx, e.x, e.y, e.r * 1.25, progOf(), RED, 0.05);
  } else if (e.type === 'hunter' && e.mode === 'windup') {
    drawWarnLine(ctx, e.x, e.y, e.aimAngle || 0, 320, 78, progOf(), RED);
    drawWarnCircle(ctx, e.x, e.y, e.r * 1.35, progOf(), RED, 0.08);
  } else if (e.mode === 'crouch' && e.type === 'kangaroo') {
    const prog = progOf();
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
  // 香蕉猫的抛物线大泪滴（带地面投影与尾迹）
  if (b.kind === 'tear') {
    const z = b.z || 0;
    const k = clamp(b.t / (b.dur || 0.6), 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ellipsePath(ctx, b.x, b.y, b.r * (0.9 - k * 0.25), b.r * 0.34);
    ctx.fillStyle = '#2B2140'; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(b.x, b.y - z - b.r * 0.2);
    ctx.beginPath();
    ctx.moveTo(0, -b.r * 1.5);
    ctx.quadraticCurveTo(b.r * 1.05, -b.r * 0.1, b.r * 0.85, b.r * 0.45);
    ctx.arc(0, b.r * 0.2, b.r * 0.85, 0.15, Math.PI - 0.15);
    ctx.quadraticCurveTo(-b.r * 1.05, -b.r * 0.1, 0, -b.r * 1.5);
    ctx.closePath();
    paint(ctx, '#7EDBFF', C.outline, 4);
    ellipsePath(ctx, -b.r * 0.28, b.r * 0.12, b.r * 0.2, b.r * 0.34, 0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(126,219,255,0.55)';
    for (let i = 1; i <= 2; i++) {
      const kk = Math.max(0, k - i * 0.06);
      const px = b.sx + (b.tx - b.sx) * kk;
      const py = b.sy + (b.ty - b.sy) * kk - Math.sin(kk * Math.PI) * 150 - b.r * 0.2;
      circlePath(ctx, px, py, b.r * (0.35 - i * 0.07)); ctx.fill();
    }
    return;
  }
  // 外星人的星系能量弹（旋涡核心 + 星尘轨迹）
  if (b.kind === 'galaxy') {
    const sp0 = Math.hypot(b.vx, b.vy) || 1;
    const ux0 = b.vx / sp0, uy0 = b.vy / sp0;
    for (let i = 1; i <= 5; i++) {
      const d = i * b.r * 0.95;
      const sx = b.x - ux0 * d + Math.sin(t * 8 + i * 2.1) * 6;
      const sy = b.y - uy0 * d + Math.cos(t * 7 + i * 1.7) * 6;
      starPath(ctx, sx, sy, b.r * (0.55 - i * 0.07), b.r * (0.24 - i * 0.03), 4, t * 3 + i);
      ctx.fillStyle = 'rgba(199,166,255,' + (0.75 - i * 0.12).toFixed(2) + ')'; ctx.fill();
    }
    circlePath(ctx, b.x, b.y, b.r * (1.35 + Math.sin(t * 10 + b.spin) * 0.12));
    ctx.strokeStyle = 'rgba(199,166,255,0.6)'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(t * 5 + b.spin);
    circlePath(ctx, 0, 0, b.r);
    paint(ctx, '#4A3A8C', C.outline, 4);
    for (let arm = 0; arm < 2; arm++) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const kk = i / 10;
        const a = arm * Math.PI + kk * Math.PI * 1.4;
        const rr0 = b.r * (0.18 + kk * 0.7);
        const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = arm === 0 ? '#C7A6FF' : '#7EDBFF'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
    }
    circlePath(ctx, 0, 0, b.r * 0.28); ctx.fillStyle = '#FFF3A8'; ctx.fill();
    ctx.restore();
    return;
  }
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
  } else if (p.type === 'footprint') {
    // 耐克鲨鱼蓝色运动鞋印
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    ctx.fillStyle = p.color || 'rgba(59,123,232,0.75)';
    rr(ctx, -p.size * 0.55, -p.size * 0.35, p.size * 1.1, p.size * 0.95, p.size * 0.32); ctx.fill();
    ellipsePath(ctx, 0, p.size * 0.62, p.size * 0.42, p.size * 0.26); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    rr(ctx, -p.size * 0.55, p.size * 0.38, p.size * 1.1, p.size * 0.14, p.size * 0.06); ctx.fill();
    ctx.restore();
  } else if (p.type === 'knife') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    rr(ctx, -p.size * 0.15, -p.size * 0.1, p.size * 0.4, p.size * 0.7, p.size * 0.1);
    paint(ctx, '#8A5A2B', C.outline, 2.5);
    ctx.beginPath();
    ctx.moveTo(-p.size * 0.15, -p.size * 0.1);
    ctx.lineTo(p.size * 0.2, -p.size * 0.9);
    ctx.quadraticCurveTo(p.size * 0.85, -p.size * 1.0, p.size * 1.05, -p.size * 0.4);
    ctx.quadraticCurveTo(p.size * 0.6, -p.size * 0.2, p.size * 0.25, -p.size * 0.1);
    ctx.closePath();
    paint(ctx, '#E8EEF5', C.outline, 2.8);
    ctx.restore();
  } else if (p.type === 'shield') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    circlePath(ctx, 0, 0, p.size);
    paint(ctx, '#B8C8DC', C.outline, 3);
    circlePath(ctx, 0, 0, p.size * 0.68);
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 3; ctx.stroke();
    starPath(ctx, 0, 0, p.size * 0.36, p.size * 0.17, 5, Math.PI / 2);
    paint(ctx, '#FF8FB1', C.outline, 2.4);
    ctx.restore();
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
