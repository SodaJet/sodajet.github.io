// 统一移动端安全区与居中优先布局工具（Canvas 2D / Three.js 模板共用）：
//   1. resolveSafeRegions：解析外层 safeArea 与避让区 avoids，无快照时按 Feed/详情统一对称比例兜底；结果可复用给其他函数避免重复换算
//   2. centeredBand：按自身 Y 区间返回水平居中的最大对称安全带，不被其他高度上的局部避让区连累挤窄
//   3. placeCenteredHitbox：按 Y 区间定位可点击/滑动控件（常规避让：原位居中或对称收窄至 >= hardMinWidth → 中轴被挡或 lockSize 时纵向移出避让带居中 → 最小偏移；极端窄带 badcase 兜底：中轴未挡但对称宽 < hardMinWidth 时原位保持 hardMinWidth 并显式标 collided: true 暴露冲突，不视为合规避让）
//   4. safeBox：为整体居中舞台/固定棋盘计算避开 avoidAreas 的居中优先矩形，回退时优先离屏幕中轴偏移最小
//   5. drawFittedText：按容器宽高无变形绘制文字（优先单行/折行，仍超限时等比缩小字号，禁止 fillText maxWidth 压扁字形）
//   6. isPointInteractive：全屏/自由点击与拖动判定（按原始 safeArea 排除 avoidAreas，不做左右对称裁剪，避免左侧无遮挡区变成点击死区）

function identityRect(r) {
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

function clampRect(r, bounds) {
  return {
    left: Math.max(bounds.left, r.left),
    top: Math.max(bounds.top, r.top),
    right: Math.min(bounds.right, r.right),
    bottom: Math.min(bounds.bottom, r.bottom),
  };
}

function rectArea(r) {
  return Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
}

function fallbackSafeArea(bounds, scene) {
  const w = bounds.right - bounds.left;
  const h = bounds.bottom - bounds.top;
  const isDetail = scene === 'detail';
  const side = isDetail ? 0.12 : 0.2;
  return {
    left: bounds.left + w * side,
    top: bounds.top + h * 0.15,
    right: bounds.right - w * side,
    bottom: bounds.top + h * (isDetail ? 0.9 : 0.75),
  };
}

export function resolveSafeRegions(viewport, snapshot, scene = 'feed', options = {}) {
  if (viewport && viewport.safe && Array.isArray(viewport.avoids)) return viewport;
  const transformRect = options.transformRect || identityRect;
  const fallbackBounds = options.fallbackBounds || viewport;
  const cx = (viewport.left + viewport.right) / 2;
  const cy = (viewport.top + viewport.bottom) / 2;
  if (!snapshot || !snapshot.safeArea) {
    return { viewport, safe: fallbackSafeArea(fallbackBounds, scene), avoids: [], cx, cy };
  }
  const safe = clampRect(transformRect(snapshot.safeArea), viewport);
  const avoids = Array.isArray(snapshot.avoidAreas)
    ? snapshot.avoidAreas
        .map((raw) => clampRect(transformRect(raw), viewport))
        .filter((r) => r.right > r.left && r.bottom > r.top)
    : [];
  return { viewport, safe, avoids, cx, cy };
}

function freeHorizontalSpans(safe, avoids, yTop, yBottom, minWidth, gap = 0) {
  let spans = [[safe.left, safe.right]];
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    if (a.bottom + gap <= yTop || a.top - gap >= yBottom) continue;
    const aL = a.left - gap;
    const aR = a.right + gap;
    const next = [];
    for (let j = 0; j < spans.length; j++) {
      const [sL, sR] = spans[j];
      if (aR <= sL || aL >= sR) {
        next.push([sL, sR]);
        continue;
      }
      if (aL > sL) next.push([sL, aL]);
      if (aR < sR) next.push([aR, sR]);
    }
    spans = next;
  }
  return spans.filter(([sL, sR]) => sR - sL >= minWidth);
}

// 非交互 UI（标题、副标题、提示气泡、任务条、状态卡片）按自身纵向区间取最宽对称居中带，
// 不被其他高度上的局部 avoidAreas（如 Feed 右下互动列）连累挤窄。
export function centeredBand(yTop, yBottom, viewportOrRegions, snapshot, scene = 'feed', options = {}) {
  const { safe, avoids, cx } = resolveSafeRegions(viewportOrRegions, snapshot, scene, options);
  const top = Math.max(safe.top, Math.min(safe.bottom, yTop));
  const bottom = Math.max(top, Math.min(safe.bottom, yBottom));
  const minW = options.minWidth ?? 1;
  const gap = options.gap ?? 0;
  const spans = freeHorizontalSpans(safe, avoids, top, Math.max(top + 1, bottom), minW, gap);
  for (let i = 0; i < spans.length; i++) {
    const [sL, sR] = spans[i];
    if (sL < cx && sR > cx) {
      const half = Math.min(cx - sL, sR - cx);
      if (half * 2 >= minW) {
        return { left: cx - half, top, right: cx + half, bottom, width: half * 2, cx };
      }
    }
  }
  let best = null;
  for (let i = 0; i < spans.length; i++) {
    const [sL, sR] = spans[i];
    const mid = (sL + sR) / 2;
    const dx = Math.abs(mid - cx);
    if (!best || dx < best.dx || (dx === best.dx && sR - sL > best.width)) {
      best = { left: sL, top, right: sR, bottom, width: sR - sL, cx: mid, dx };
    }
  }
  if (best) return { left: best.left, top, right: best.right, bottom, width: best.width, cx: best.cx };
  return { left: safe.left, top, right: safe.right, bottom, width: Math.max(0, safe.right - safe.left), cx: (safe.left + safe.right) / 2 };
}

// 可点击/滑动控件定位：在 safeArea 内避开 avoidAreas（含 avoidGap），优先在原位居中（可对称收窄至 >= hardMinWidth）；
// 极端窄带 badcase 兜底：当中轴未被避让区遮挡、但对称可用宽已小于 hardMinWidth（连最小触控宽都放不下且未 lockSize）时，
// 为避免静默跳位或推偏遮挡主舞台，保留 hardMinWidth 原位居中并显式返回 collided: true + reason: 'below-min-width' 暴露冲突（不视为合规避让，不做纵向避让，业务侧/验收须据此缩短文案或调整控件尺寸）；
// 中轴本身被挡、整行无空隙或 lockSize: true 时，按最小纵向位移移出局部避让带居中，均不可行时取距中轴最近落点。
// 返回值附 reason：'fit' 原位全宽｜'narrowed' 原位对称收窄｜'below-min-width' 极端窄带不可解 badcase（显式暴露碰撞，需人工介入）｜
// 'row-blocked' 原位整行无可用空隙｜'center-blocked' 中轴落在避让带内｜'size-locked' 锁定尺寸导致不能收窄；
// 另附 collided（badcase 显式冲突标记，true 时不视为合规避让）、clampedY（期望位置被夹回安全区）、clampedHeight（高度被压缩）、fallback（无空隙兜底）。
export function placeCenteredHitbox(spec, viewportOrRegions, snapshot, scene = 'feed', options = {}) {
  const { viewport, safe, avoids, cx, cy } = resolveSafeRegions(viewportOrRegions, snapshot, scene, options);
  const lockSize = spec.lockSize === true;
  const bottomGap = spec.bottomGap ?? 0;
  const avoidGap = spec.avoidGap ?? 8;
  const maxBottom = Math.max(safe.top, safe.bottom - bottomGap);
  const availH = Math.max(1, maxBottom - safe.top);
  const minH = Math.min(availH, lockSize ? spec.height : spec.minHeight ?? Math.min(spec.height, 44));
  const h = Math.min(availH, Math.max(minH, spec.height));
  const minW = lockSize ? spec.width : Math.min(spec.width, spec.hardMinWidth ?? spec.minWidth ?? 44);
  const clampY = (y) => Math.max(safe.top, Math.min(maxBottom - h, y));
  const rawTop = (spec.preferredY ?? cy) - h / 2;
  const preferredTop = clampY(rawTop);
  const meta = { clampedY: Math.abs(preferredTop - rawTop) > 0.5, clampedHeight: h < spec.height - 0.5 };

  function rawCenterSpanAt(y) {
    const rawSpans = freeHorizontalSpans(safe, avoids, y, y + h, 1, avoidGap);
    return rawSpans.find(([sL, sR]) => sL < cx && sR > cx) || null;
  }

  // 原位无法居中放置时的原因，仅用于诊断，不影响落点选择。
  // lockSize 时按未锁定的收窄下限诊断：原位本可收窄居中则归因为 size-locked。
  function causeAt(y) {
    const floorW = lockSize ? Math.min(spec.width, spec.hardMinWidth ?? spec.minWidth ?? 44) : minW;
    const spans = freeHorizontalSpans(safe, avoids, y, y + h, floorW, avoidGap);
    if (!spans.length) return rawCenterSpanAt(y) ? (lockSize ? 'size-locked' : 'below-min-width') : 'row-blocked';
    const center = spans.find(([sL, sR]) => sL < cx && sR > cx);
    if (!center) return rawCenterSpanAt(y) ? (lockSize ? 'size-locked' : 'below-min-width') : 'center-blocked';
    if (lockSize && 2 * Math.min(cx - center[0], center[1] - cx) >= floorW) return 'size-locked';
    return 'below-min-width';
  }

  function evaluateAtY(y) {
    const spans = freeHorizontalSpans(safe, avoids, y, y + h, minW, avoidGap);
    if (!spans.length) return null;
    const dy = Math.abs(y - preferredTop);
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      if (sL <= cx - spec.width / 2 && sR >= cx + spec.width / 2) {
        return { x: cx - spec.width / 2, y, width: spec.width, height: h, cx, cy: y + h / 2, tier: 0, dx: 0, dy };
      }
    }
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      if (sL < cx && sR > cx) {
        const symW = Math.min(spec.width, 2 * Math.min(cx - sL, sR - cx));
        if (symW >= minW) {
          return { x: cx - symW / 2, y, width: symW, height: h, cx, cy: y + h / 2, tier: 1, dx: 0, dy };
        }
      }
    }
    let best = null;
    for (let i = 0; i < spans.length; i++) {
      const [sL, sR] = spans[i];
      const w = Math.min(spec.width, sR - sL);
      const x = Math.max(sL, Math.min(sR - w, cx - w / 2));
      const dx = Math.abs(x + w / 2 - cx);
      if (!best || dx < best.dx || (dx === best.dx && w > best.width)) {
        best = { x, y, width: w, height: h, cx: x + w / 2, cy: y + h / 2, tier: 3, dx, dy };
      }
    }
    return best;
  }

  const atPreferred = evaluateAtY(preferredTop);
  if (atPreferred && atPreferred.tier <= 1) {
    return { ...atPreferred, ...meta, collided: false, reason: atPreferred.tier === 0 ? 'fit' : 'narrowed' };
  }
  const reason = causeAt(preferredTop);
  // 极端窄带 badcase 兜底（几何不可解，未锁定尺寸）：避免静默跳位/推偏遮挡主舞台，保留 hardMinWidth 原位居中并显式标 collided: true 暴露冲突，由业务/验收介入调整。
  if (!lockSize && reason === 'below-min-width') {
    const w = Math.min(minW, Math.max(1, viewport.right - viewport.left));
    const x = Math.max(viewport.left, Math.min(viewport.right - w, cx - w / 2));
    return {
      x,
      y: preferredTop,
      width: w,
      height: h,
      cx: x + w / 2,
      cy: preferredTop + h / 2,
      tier: 1,
      dx: Math.abs(x + w / 2 - cx),
      dy: 0,
      ...meta,
      collided: true,
      reason,
    };
  }

  const yCandidates = [clampY(cy - h / 2)];
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    yCandidates.push(clampY(a.top - h - avoidGap), clampY(a.bottom + avoidGap));
  }
  let bestMovedCentered = null;
  let bestShifted = atPreferred && atPreferred.tier === 3 ? atPreferred : null;
  for (let i = 0; i < yCandidates.length; i++) {
    const res = evaluateAtY(yCandidates[i]);
    if (!res) continue;
    if (res.tier <= 1) {
      if (
        !bestMovedCentered ||
        res.dy < bestMovedCentered.dy - 1 ||
        (Math.abs(res.dy - bestMovedCentered.dy) <= 1 && res.width > bestMovedCentered.width)
      ) {
        bestMovedCentered = { ...res, tier: res.dy > 0.5 ? 2 : res.tier };
      }
    } else if (
      !bestShifted ||
      res.dx < bestShifted.dx - 0.5 ||
      (Math.abs(res.dx - bestShifted.dx) <= 0.5 && res.dy < bestShifted.dy)
    ) {
      bestShifted = res;
    }
  }
  if (bestMovedCentered) {
    return { ...bestMovedCentered, ...meta, collided: false, reason };
  }
  if (bestShifted) return { ...bestShifted, ...meta, collided: false, reason };
  const fallbackW = Math.min(spec.width, Math.max(1, safe.right - safe.left));
  const fallbackX = Math.max(safe.left, Math.min(safe.right - fallbackW, cx - fallbackW / 2));
  return { x: fallbackX, y: preferredTop, width: fallbackW, height: h, cx: fallbackX + fallbackW / 2, cy: preferredTop + h / 2, tier: 3, dx: Math.abs(fallbackX + fallbackW / 2 - cx), dy: 0, ...meta, collided: true, reason, fallback: true };
}

function pruneDominated(rects) {
  const out = [];
  for (let i = 0; i < rects.length; i++) {
    const a = rects[i];
    let dominated = false;
    for (let j = 0; j < rects.length; j++) {
      if (i === j) continue;
      const b = rects[j];
      if (b.left <= a.left && b.top <= a.top && b.right >= a.right && b.bottom >= a.bottom) {
        if (b.left < a.left || b.top < a.top || b.right > a.right || b.bottom > a.bottom || j < i) {
          dominated = true;
          break;
        }
      }
    }
    if (!dominated) out.push(a);
  }
  return out;
}

// 整体安全区矩形：优先以屏幕水平中轴对称的最大矩形；无法对称居中时，按距中轴偏移最小（再按面积最大）回退。
export function safeBox(viewportOrRegions, snapshot, scene = 'feed', options = {}) {
  const { safe, avoids, cx, cy } = resolveSafeRegions(viewportOrRegions, snapshot, scene, options);
  const minW = options.minWidth ?? 0;
  const minH = options.minHeight ?? 0;
  const usable = (r) => r.right - r.left >= minW && r.bottom - r.top >= minH;

  let candidates = usable(safe) ? [safe] : [];
  for (let i = 0; i < avoids.length; i++) {
    const avoid = avoids[i];
    const next = [];
    for (let j = 0; j < candidates.length; j++) {
      const r = candidates[j];
      const left = Math.max(r.left, avoid.left);
      const top = Math.max(r.top, avoid.top);
      const right = Math.min(r.right, avoid.right);
      const bottom = Math.min(r.bottom, avoid.bottom);
      if (left >= right || top >= bottom) {
        next.push(r);
        continue;
      }
      const splits = [
        { left: r.left, top: r.top, right: left, bottom: r.bottom },
        { left: right, top: r.top, right: r.right, bottom: r.bottom },
        { left: r.left, top: r.top, right: r.right, bottom: top },
        { left: r.left, top: bottom, right: r.right, bottom: r.bottom },
      ];
      for (let k = 0; k < splits.length; k++) {
        if (usable(splits[k])) next.push(splits[k]);
      }
    }
    candidates = next.length > 16 ? pruneDominated(next) : next;
  }

  const centered = [];
  for (let i = 0; i < candidates.length; i++) {
    const r = candidates[i];
    if (r.left < cx && r.right > cx) {
      const half = Math.min(cx - r.left, r.right - cx);
      const sym = { left: cx - half, top: r.top, right: cx + half, bottom: r.bottom };
      if (usable(sym)) centered.push(sym);
    }
  }
  if (centered.length) {
    centered.sort((a, b) => {
      const areaDiff = rectArea(b) - rectArea(a);
      if (Math.abs(areaDiff) > 1) return areaDiff;
      return Math.abs((a.top + a.bottom) / 2 - cy) - Math.abs((b.top + b.bottom) / 2 - cy);
    });
    return centered[0];
  }
  if (!candidates.length) return options.fallbackToSafe ? safe : null;
  candidates.sort((a, b) => {
    const dxDiff = Math.abs((a.left + a.right) / 2 - cx) - Math.abs((b.left + b.right) / 2 - cx);
    if (Math.abs(dxDiff) > 1) return dxDiff;
    const areaDiff = rectArea(b) - rectArea(a);
    if (Math.abs(areaDiff) > 1) return areaDiff;
    return Math.abs((a.top + a.bottom) / 2 - cy) - Math.abs((b.top + b.bottom) / 2 - cy);
  });
  return candidates[0];
}

function wrapTextLines(ctx, text, maxWidth, maxLines) {
  const str = String(text ?? '');
  if (!str || maxLines <= 1 || typeof ctx.measureText !== 'function') return [str];
  if (ctx.measureText(str).width <= maxWidth) return [str];
  const lines = [];
  let rest = str;
  const breakChars = ' ·、，,；;：:|-/!！?？';
  while (rest.length > 0 && lines.length < maxLines - 1) {
    if (ctx.measureText(rest).width <= maxWidth) break;
    let cut = 1;
    let lastBreak = -1;
    for (let i = 1; i <= rest.length; i++) {
      const slice = rest.slice(0, i);
      if (ctx.measureText(slice).width > maxWidth) break;
      cut = i;
      if (breakChars.includes(rest[i - 1])) lastBreak = i;
    }
    const splitAt = lastBreak > 0 && lastBreak >= Math.ceil(cut * 0.45) ? lastBreak : cut;
    lines.push(rest.slice(0, splitAt).trimEnd());
    rest = rest.slice(splitAt).trimStart();
  }
  if (rest) lines.push(rest);
  return lines;
}

// 无变形文字绘制：优先原字号单行或折行排布，仍超宽/超高时等比缩小字号至 minFontSize；
// 不向 fillText 传 maxWidth，避免字形被横向压缩变形。
// 默认按传入的中心点 (cx, cy) 居中对齐绘制（可通过 options.textAlign / options.textBaseline 覆盖），
// 并在绘制结束后恢复原有对齐状态，避免 canvas 尺寸重置上下文或跨场景切换时文字偏移。
export function drawFittedText(ctx, text, cx, cy, maxWidth, maxHeight, options = {}) {
  const fontSize = options.fontSize ?? 16;
  const minFontSize = Math.min(fontSize, options.minFontSize ?? Math.max(10, Math.floor(fontSize * 0.7)));
  const fontWeight = options.fontWeight ? `${options.fontWeight} ` : '';
  const fontFamily = options.fontFamily || 'sans-serif';
  const lineHeightRatio = options.lineHeight ?? 1.2;
  const maxLines = Math.max(1, options.maxLines ?? 2);
  const availW = Math.max(1, maxWidth);
  const availH = Math.max(1, maxHeight);
  const str = String(text ?? '');
  const prevAlign = ctx.textAlign;
  const prevBaseline = ctx.textBaseline;
  ctx.textAlign = options.textAlign ?? 'center';
  ctx.textBaseline = options.textBaseline ?? 'middle';

  try {
    if (typeof ctx.measureText !== 'function') {
      ctx.font = `${fontWeight}${fontSize}px ${fontFamily}`;
      ctx.fillText(str, cx, cy);
      return { fontSize, lines: [str] };
    }

    let chosenSize = fontSize;
    let chosenLines = [str];
    for (let size = fontSize; size >= minFontSize; size -= 1) {
      ctx.font = `${fontWeight}${size}px ${fontFamily}`;
      const lines = wrapTextLines(ctx, str, availW, maxLines);
      const totalH = lines.length * size * lineHeightRatio;
      let widest = 0;
      for (let i = 0; i < lines.length; i++) {
        widest = Math.max(widest, ctx.measureText(lines[i]).width);
      }
      chosenSize = size;
      chosenLines = lines;
      if (widest <= availW + 0.5 && totalH <= availH + 0.5) break;
    }

    ctx.font = `${fontWeight}${chosenSize}px ${fontFamily}`;
    const step = chosenSize * lineHeightRatio;
    const startY = cy - ((chosenLines.length - 1) * step) / 2;
    for (let i = 0; i < chosenLines.length; i++) {
      ctx.fillText(chosenLines[i], cx, startY + i * step);
    }
    return { fontSize: chosenSize, lines: chosenLines };
  } finally {
    if (prevAlign !== undefined) ctx.textAlign = prevAlign;
    if (prevBaseline !== undefined) ctx.textBaseline = prevBaseline;
  }
}

// 全屏/自由点击与拖动判定：点落在原始 safeArea 内且不落在任何 avoidAreas 内即有效；
// 仅 UI 布局与按钮控件做左右对称居中，全屏交互不做左右对称裁剪，避免左侧无遮挡区成为点击死区。
export function isPointInteractive(point, viewportOrRegions, snapshot, scene = 'feed', options = {}) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
  const { safe, avoids } = resolveSafeRegions(viewportOrRegions, snapshot, scene, options);
  const { x, y } = point;
  if (x < safe.left || x > safe.right || y < safe.top || y > safe.bottom) return false;
  const gap = options.avoidGap ?? 0;
  for (let i = 0; i < avoids.length; i++) {
    const a = avoids[i];
    if (x >= a.left - gap && x <= a.right + gap && y >= a.top - gap && y <= a.bottom + gap) {
      return false;
    }
  }
  return true;
}
