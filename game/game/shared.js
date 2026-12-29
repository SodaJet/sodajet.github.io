// Feed / 详情两个场景共享的会话状态。
// main.js 每次切页都会重新 createScene()，所以进行中的一局必须放在这里才能切页续玩。
export const session = {
  // 详情页状态：null 表示尚未进入；否则为 { phase, run, choices, picked, feedback, ... }
  detail: null,
  lastFeedTapAt: 0,
};

export const FEED_MAX_ENERGY = 3;

export function feedEnergy(store) {
  return Math.max(0, Math.min(FEED_MAX_ENERGY, Math.floor(store.energy || 0)));
}

export function hasFullEnergy(store) {
  return feedEnergy(store) >= FEED_MAX_ENERGY;
}
