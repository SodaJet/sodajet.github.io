// 奶氏图鉴 / 词缀 / 成就 / 皮肤解锁：纯数据与判定，主程序存档与详情页图鉴共用。

export const SKINS = [
  {
    id: 'classic', name: '原味奶蛙', tag: '经典款',
    desc: '黄色梨形身体、绿眼圈黑瞳，奶氏家族的门面担当。',
    unlockText: '默认拥有',
    color: '#FFD43B', accent: '#FF9B4A',
    cond: function () { return true; },
  },
  {
    id: 'ear', name: '尖耳奶蛙', tag: '灵敏款',
    desc: '竖起一对尖尖的奶蛙耳，隔着半张地图都能听见笑声。',
    unlockText: '单局坚持 60 秒',
    color: '#FFE27A', accent: '#FF8A5C',
    cond: function (s, r) { return s.bestTime >= 60 || s.wins >= 1 || (r && r.time >= 60); },
  },
  {
    id: 'wing', name: '翅膀奶蛙', tag: '飞行款',
    desc: '背后扑棱着小翅膀，笑到起飞也绝不落地。',
    unlockText: '单局击败 50 只怪物，或最长生存达到 150 秒',
    color: '#B9E9FF', accent: '#58B7FF',
    cond: function (s, r) { return (r && r.kills >= 50) || s.bestTime >= 150; },
  },
  {
    id: 'rooster', name: '公鸡奶蛙', tag: '报晓款',
    desc: '顶着红鸡冠和翘尾巴，每天清晨准时打鸣式狂笑。',
    unlockText: '单局击败 1 个 Boss，或最长生存达到 240 秒',
    color: '#FFC2C8', accent: '#FF5C7A',
    cond: function (s, r) { return (r && r.bossKills >= 1) || s.bestTime >= 240; },
  },
  {
    id: 'muscle', name: '肌肉奶蛙', tag: '奶格玛同款',
    desc: '偷偷练出了奶格玛同款肱二头肌，笑得更有分量。',
    unlockText: '单局击败 2 个 Boss，或最长生存达到 420 秒',
    color: '#FFB07A', accent: '#FF6B4A',
    cond: function (s, r) { return (r && r.bossKills >= 2) || s.bestTime >= 420; },
  },
];

export const SKIN_IDS = SKINS.map(function (s) { return s.id; });

export function skinById(id) {
  for (const s of SKINS) if (s.id === id) return s;
  return SKINS[0];
}

// 图鉴：七种网络热梗怪 + 风暴追猎者 + 三位奶氏家族 Boss
export const CODEX_ENEMIES = [
  { type: 'bigfish', name: '大肥鱼', desc: '圆滚滚的大鱼，左右摇晃着缓慢逼近；蓄力后用鱼头猛冲，看到红线就侧移。', color: '#7FB7FF', r: 34 },
  { type: 'bananacat', name: '香蕉猫', desc: '披着香蕉皮的猫咪，绕着玩家高速转圈并突然横向扑击；死亡后留下减速香蕉皮。', color: '#FFE066', r: 24 },
  { type: 'kangaroo', name: '粉嘟嘟袋鼠', desc: '粉色袋鼠，蹲下蓄力后跳向锁定位置，落地造成范围伤害；红圈提示落点。', color: '#FF9FC4', r: 34 },
  { type: 'alien', name: '外星人你已急哭', desc: '绿色外星人，与你保持距离并发射缓慢追踪弹；走位绕开或优先击杀。', color: '#8FE36B', r: 26 },
  { type: 'stickman', name: '木棍人', desc: '极简黑色线条人，停顿后用红线提示方向并高速直线冲刺；血少速度快。', color: '#4A4560', r: 22 },
  { type: 'shielddog', name: '刀盾狗', desc: '举着小盾牌和塑料刀的狗狗，正面大幅减伤，绕到侧面或背后伤害更高。', color: '#C99A6B', r: 32 },
  { type: 'sharkshoe', name: '耐克鲨鱼', desc: '穿着运动鞋的鲨鱼，锁定方向后高速直线冲撞；冲刺路径有长条预警。', color: '#5C8FE8', r: 34 },
  { type: 'hunter', name: '你已急哭猎手', desc: '风暴期间出现的追猎者，哭喊着高速追击并蓄力扑击；击败后掉落额外奖励。', color: '#FF7A8A', r: 34 },
  { type: 'naidan', name: '奶蛋', desc: '奶氏家族 Boss · 机制干扰：环形冲击波、混乱弹幕、分身和搞怪冲刺。认准带皇冠标记的「本体」。', color: '#FFD43B', r: 66 },
  { type: 'naitianshi', name: '奶天使', desc: '奶氏家族 Boss · 辅助召唤：给怪物加护盾、召唤帮手、圣光轰炸与翅膀冲击。优先击杀可解除祝福。', color: '#FFF0B8', r: 70 },
  { type: 'naigema', name: '奶格玛', desc: '奶氏家族 Boss · 力量压制：猛男重拳、肌肉冲锋、连续重击，半血后进入猛男爆发。', color: '#FFC83D', r: 78 },
];

// 图鉴：精英怪词缀
export const CODEX_AFFIXES = [
  { id: 'rage', name: '狂暴', desc: '移动速度提高 35%，更凶地贴身追击。', color: '#FF5C5C' },
  { id: 'armor', name: '铁皮', desc: '获得 45% 生命的额外护盾，需要先打碎护盾。', color: '#B8C4D6' },
  { id: 'split', name: '分裂', desc: '死亡后分裂成两只缩小版小怪。', color: '#7BE07B' },
  { id: 'blink', name: '闪现', desc: '每隔几秒向前闪现一段距离，难以放风筝。', color: '#B08CFF' },
  { id: 'vamp', name: '吸血', desc: '命中玩家时恢复自身少量生命。', color: '#FF8FB1' },
  { id: 'boom', name: '爆炸', desc: '死亡时产生范围爆炸，靠近击杀要小心。', color: '#FF9B4A' },
  { id: 'haste', name: '加速', desc: '生命降到 40% 以下后大幅提高移动速度。', color: '#FFE066' },
];

// 图鉴里的机关与可破坏物条目
export const CODEX_MECHS = [
  { id: 'mud', name: '泡泡泥沼', desc: '踩进去移速降低，敌人也会被泥巴拖慢。', color: '#7E9B63' },
  { id: 'lily', name: '弹弹荷叶', desc: '踩上去会被弹性弹飞，并震开周围敌人。', color: '#6FD3A0' },
  { id: 'syrup', name: '黏黏糖浆', desc: '糖浆糊脚，敌我双方都会被减速。', color: '#F2A73B' },
  { id: 'soda', name: '汽水弹垫', desc: '踩上去弹射起步，撞开附近敌人。', color: '#FF8FA8' },
  { id: 'firecracker', name: '灯会爆竹', desc: '被奶泡或踩到会引爆，炸伤范围内的敌人并震碎箱子。', color: '#FF7A5C' },
  { id: 'wind', name: '夜市鼓风', desc: '站进鼓风带会获得移速加成，走位更灵活。', color: '#63D9E2' },
  { id: 'crate', name: '可破坏奶箱', desc: '打碎会掉奶滴、爱心或奶糖增益。', color: '#C08A58' },
  { id: 'jar', name: '可破坏糖果罐', desc: '打碎会撒出奶糖和爱心，更容易出增益。', color: '#FF9FC4' },
];

// 成就：cond(store, summary) 返回是否达成
export const ACHIEVEMENTS = [
  { id: 'first_clear', name: '初露锋芒', desc: '单局坚持 60 秒', icon: 'crown', color: '#FFD43B', cond: function (s, r) { return s.bestTime >= 60 || s.wins >= 1 || (r && r.time >= 60); } },
  { id: 'tour', name: '六境旅人', desc: '单局探索 3 种生态区域', icon: 'star', color: '#7EDBFF', cond: function (s, r) { return !!r && r.biomes >= 3; } },
  { id: 'family', name: '奶氏大家族', desc: '解锁全部 5 款奶蛙皮肤', icon: 'heart', color: '#FF8FB1', cond: function (s) { return s.unlockedSkins && s.unlockedSkins.length >= SKINS.length; } },
  { id: 'breaker', name: '拆家小能手', desc: '单局打碎 12 个箱子或糖果罐', icon: 'power', color: '#FFB347', cond: function (s, r) { return !!r && r.breakables >= 12; } },
  { id: 'mechanism', name: '机关大师', desc: '单局触发 8 次地形机关', icon: 'multi', color: '#63D9E2', cond: function (s, r) { return !!r && r.mechTriggers >= 8; } },
  { id: 'combo', name: '连击好手', desc: '单局最高 Combo 达到 25', icon: 'joy', color: '#FFE27A', cond: function (s, r) { return !!r && r.maxCombo >= 25; } },
  { id: 'combo50', name: '连击大师', desc: '单局最高 Combo 达到 50', icon: 'star', color: '#FF9B4A', cond: function (s, r) { return !!r && r.maxCombo >= 50; } },
  { id: 'heat100', name: '热度爆表', desc: '单局 Heat 达到 100', icon: 'rage', color: '#FF6B7A', cond: function (s, r) { return !!r && r.maxHeat >= 100; } },
  { id: 'storm', name: '风暴幸存者', desc: '经历一次完整风暴并存活', icon: 'clock', color: '#B08CFF', cond: function (s, r) { return !!r && r.storms >= 1; } },
  { id: 'explorer', name: '探索达人', desc: '单局探索 12 个以上区域地块', icon: 'belly', color: '#7FE3C4', cond: function (s, r) { return !!r && r.explored >= 12; } },
  { id: 'highscore', name: '高分传说', desc: '历史最高分达到 30000', icon: 'rate', color: '#B08CFF', cond: function (s) { return s.best >= 30000; } },
  { id: 'boss', name: '奶氏克星', desc: '击败任意一位奶氏家族 Boss', icon: 'rage', color: '#FF8A7A', cond: function (s, r) { return !!r && r.bossKills >= 1; } },
  { id: 'family3', name: '奶氏三巨头', desc: '单局击败过奶蛋、奶天使和奶格玛', icon: 'crown', color: '#FFD43B', cond: function (s, r) { return !!r && r.bossTypes && r.bossTypes.indexOf('naidan') !== -1 && r.bossTypes.indexOf('naitianshi') !== -1 && r.bossTypes.indexOf('naigema') !== -1; } },
  { id: 'evolve', name: '终极进化', desc: '单局将任意武器进化到终极形态', icon: 'power', color: '#7EDBFF', cond: function (s, r) { return !!r && r.weaponEvo >= 1; } },
  { id: 'endless', name: '无限挑战者', desc: '单局坚持 300 秒', icon: 'clock', color: '#7EDBFF', cond: function (s, r) { return s.bestTime >= 300 || (r && r.time >= 300); } },
  { id: 'boss_hunter', name: '连战连捷', desc: '单局击败 2 位奶氏家族 Boss', icon: 'crown', color: '#FF8A7A', cond: function (s, r) { return !!r && r.bossKills >= 2; } },
];

export function achievementById(id) {
  for (const a of ACHIEVEMENTS) if (a.id === id) return a;
  return null;
}

// 创建新档字段（兼容旧档）
export function defaultMeta() {
  return {
    skin: 'classic',
    unlockedSkins: ['classic'],
    achievements: {},
    winsByMap: [0, 0, 0, 0, 0, 0],
    killStats: {},
    records: [],
  };
}

// 根据存档与最近一局结算，计算新解锁的皮肤与成就（会直接写回 store）。
export function evaluateUnlocks(store, summary) {
  if (!Array.isArray(store.unlockedSkins)) store.unlockedSkins = ['classic'];
  if (!store.achievements || typeof store.achievements !== 'object') store.achievements = {};
  if (!Array.isArray(store.winsByMap)) store.winsByMap = [0, 0, 0, 0, 0, 0];
  while (store.winsByMap.length < 6) store.winsByMap.push(0);
  const newSkins = [];
  for (const skin of SKINS) {
    if (store.unlockedSkins.indexOf(skin.id) !== -1) continue;
    let ok = false;
    try { ok = !!skin.cond(store, summary || {}); } catch (err) { ok = false; }
    if (ok) {
      store.unlockedSkins.push(skin.id);
      newSkins.push(skin.id);
    }
  }
  if (store.unlockedSkins.indexOf('classic') === -1) store.unlockedSkins.unshift('classic');
  const newAchievements = [];
  for (const ach of ACHIEVEMENTS) {
    if (store.achievements[ach.id]) continue;
    let ok = false;
    try { ok = !!ach.cond(store, summary || {}); } catch (err) { ok = false; }
    if (ok) {
      store.achievements[ach.id] = true;
      newAchievements.push(ach.id);
    }
  }
  return { newSkins: newSkins, newAchievements: newAchievements };
}
