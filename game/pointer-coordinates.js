// 返回相对画布显示内容的比例坐标。画布外的点保留原值，供拖动和命中判断使用。
// 统一使用标准 PointerEvent 的 clientX/Y 与 getBoundingClientRect()，避免读取非契约字段 event.canvasX/Y 触发 api.runtime-filtered。
export function pointerToCanvasUV(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0 && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }
  return null;
}
