// Canvas 2D 离屏静态层缓存与局部恢复辅助：
// 基于标准离屏 <canvas> 缓存静态背景，严格遵循抖音游戏容器 2D 能力边界。

export function createLayerCache() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let logicalW = 1;
  let logicalH = 1;
  let scaleX = 1;
  let scaleY = 1;
  let dirty = true;

  function resize(nextW, nextH, dpr) {
    const w = Math.max(1, +nextW || 1);
    const h = Math.max(1, +nextH || 1);
    const ratio = Math.min(2, Math.max(1, +dpr || 1));
    const pxW = Math.max(1, Math.round(w * ratio));
    const pxH = Math.max(1, Math.round(h * ratio));
    if (w === logicalW && h === logicalH && canvas.width === pxW && canvas.height === pxH) return false;
    logicalW = w;
    logicalH = h;
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;
    scaleX = pxW / w;
    scaleY = pxH / h;
    dirty = true;
    return true;
  }

  function invalidate() {
    dirty = true;
  }

  function restore(screenCtx, bounds) {
    if (!screenCtx || canvas.width <= 0 || canvas.height <= 0) return;
    const left = bounds ? Math.max(0, Math.floor(bounds.left * scaleX)) : 0;
    const top = bounds ? Math.max(0, Math.floor(bounds.top * scaleY)) : 0;
    const right = bounds ? Math.min(canvas.width, Math.ceil(bounds.right * scaleX)) : canvas.width;
    const bottom = bounds ? Math.min(canvas.height, Math.ceil(bounds.bottom * scaleY)) : canvas.height;
    if (right <= left || bottom <= top) return;
    screenCtx.setTransform(1, 0, 0, 1, 0, 0);
    screenCtx.drawImage(canvas, left, top, right - left, bottom - top, left, top, right - left, bottom - top);
  }

  function render(screenCtx, drawBackground, drawDynamic, dirtyBounds) {
    if (!screenCtx || !ctx) return;
    if (dirty) {
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      if (typeof drawBackground === 'function') drawBackground(ctx, logicalW, logicalH);
      dirty = false;
      restore(screenCtx, null);
    } else if (dirtyBounds) {
      restore(screenCtx, dirtyBounds);
    } else {
      return;
    }
    if (typeof drawDynamic === 'function') {
      screenCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      drawDynamic(screenCtx, logicalW, logicalH);
    }
  }

  function dispose() {
    dirty = true;
    canvas.width = 0;
    canvas.height = 0;
  }

  return {
    canvas,
    ctx,
    get dirty() { return dirty; },
    get width() { return logicalW; },
    get height() { return logicalH; },
    get scaleX() { return scaleX; },
    get scaleY() { return scaleY; },
    resize,
    invalidate,
    restore,
    render,
    dispose,
  };
}
