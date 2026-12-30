// 《奶蛙特攻队》V2.2 纯逻辑战斗核心：不碰画布、不读全局，Feed / 详情 / 离线数值测试共用。
// 坐标单位为 720×1560 设计像素；无限世界按 640 区块确定性生成，摄像机与渲染在场景层。
//
// V2.2 战斗体系：
//   - 开局自带基础武器「奶泡手枪」，攻击键直接可用；第一次升级必出武器强化/副武器三选一
//   - 自动攻击仅作为升级强化「自动攻击模块」获得，不是默认能力
//   - 最多主副两把武器，各自升级并在 4 级后可进化；按住开火、松开立即停火
//   - 三个主动技能：奶泡弹射（初始）/ 笑到打滚（升级解锁）/ 大笑震波（升级解锁）
//   - Combo（手动命中连击）与 Heat（连续击杀热度）完全独立；世界坐标风暴、热梗怪、精英词缀、三奶氏 Boss

export const VERSION = '2.2';
export const WORLD = { w: 3600, h: 3600, margin: 56 };
export const BOSS_FIRST_AT = 90;
export const BOSS_SECOND_AT = 210;
export const BOSS_THIRD_AT = 360;
export const BOSS_INTERVAL = 132;
export const STORM_FIRST_AT = 58;
export const STORM_INTERVAL = 62;
export const STORM_WARN = 5;
export const STORM_DUR = 22;
export const MAX_ENEMIES = 64;
export const MAX_ENEMY_BULLETS = 180;
export const MAX_PLAYER_BULLETS = 160;
export const MAX_PICKUPS = 120;

// 四幕只用于难度/氛围提示，不是关卡，不切换场景
export const ACTS = [
  { index: 0, name: '第一幕 · 暖场', short: '暖场', sub: '手动开火，先热热手' },
  { index: 1, name: '第二幕 · 升温', short: '升温', sub: '新热梗怪加入，注意走位' },
  { index: 2, name: '第三幕 · 精英来袭', short: '精英', sub: '精英词缀与 Boss 轮番登场' },
  { index: 3, name: '第四幕 · 疯狂', short: '疯狂', sub: '全部怪物混编，撑住就是纪录' },
];

export const MAP_MECHS = [
  [
    { kind: 'mud', name: '泡泡泥沼', desc: '踩进去移速降低，敌人也会被拖慢' },
    { kind: 'lily', name: '弹弹荷叶', desc: '踩上去会被弹飞并震开周围敌人' },
  ],
  [
    { kind: 'syrup', name: '黏黏糖浆', desc: '糖浆糊脚，敌我双方都会被减速' },
    { kind: 'soda', name: '汽水弹垫', desc: '踩上去弹射起步，撞开附近敌人' },
  ],
  [
    { kind: 'firecracker', name: '灯会爆竹', desc: '被奶泡或踩到会引爆，炸伤一片敌人' },
    { kind: 'wind', name: '夜市鼓风', desc: '站进鼓风带会获得移速加成' },
  ],
  [
    { kind: 'wind', name: '街风加速带', desc: '站进加速带会获得移速加成' },
    { kind: 'lily', name: '霓虹弹垫', desc: '踩上去会被弹飞并震开周围敌人' },
  ],
  [
    { kind: 'soda', name: '实验弹射舱', desc: '踩上去弹射起步，撞开周围敌人' },
    { kind: 'firecracker', name: '泄露爆炸罐', desc: '被奶泡或踩到会引爆，炸伤一片敌人' },
  ],
  [
    { kind: 'mud', name: '午夜泥潭', desc: '踩进去移速降低，敌人也会被拖慢' },
    { kind: 'syrup', name: '焦糖残渣', desc: '糖浆糊脚，敌我双方都会被减速' },
  ],
];

// ---------------- 无限世界：分块生成 + 六种生态 ----------------
export const CHUNK = 640;

export const BIOMES = [
  { id: 'grass', name: '青草平原', sub: '开阔好跑，先热热身', enemy: 'bigfish' },
  { id: 'forest', name: '迷雾森林', sub: '香蕉猫和袋鼠在林间出没', enemy: 'bananacat' },
  { id: 'desert', name: '黄沙戈壁', sub: '木棍人和耐克鲨鱼会突然冲刺', enemy: 'stickman' },
  { id: 'snow', name: '霜雪冰原', sub: '冰面打滑，外星人远程骚扰', enemy: 'alien' },
  { id: 'lava', name: '熔岩裂谷', sub: '岩浆会烫脚，别久留', enemy: 'kangaroo' },
  { id: 'ruins', name: '失落废墟', sub: '断壁残垣间藏着补给与刀盾狗', enemy: 'shielddog' },
];

const MECH_NAMES = {
  mud: '泡泡泥沼', lily: '弹弹荷叶', syrup: '黏黏糖浆',
  soda: '汽水弹垫', firecracker: '灯会爆竹', wind: '夜市鼓风',
};
const BIOME_MECHS = [
  ['lily', 'wind'],
  ['mud', 'lily'],
  ['wind', 'syrup'],
  ['soda', 'lily'],
  ['firecracker', 'soda'],
  ['firecracker', 'wind'],
];
const BIOME_PROPS = [
  ['flowers', 'bush', 'flowers', 'rock', 'tree', 'flag'],
  ['mushroom', 'bush', 'bigleaf', 'tree', 'glowshroom', 'rock'],
  ['cactus', 'rock', 'bones', 'sandcastle', 'shell'],
  ['icecrystal', 'bush', 'rock', 'tree', 'flowers'],
  ['lavarock', 'bones', 'glowshroom', 'rock', 'flag'],
  ['pillar', 'rock', 'bones', 'crate', 'bush'],
];
const BIOME_OVER = [
  ['tree', 'flag'],
  ['tree', 'bigleaf'],
  ['flag', 'cactus'],
  ['tree', 'icecrystal'],
  ['flag', 'lavarock'],
  ['pillar', 'flag'],
];
const BIOME_OBSTACLES = [
  ['tree', 'rock'],
  ['tree', 'rock'],
  ['cactus', 'rock'],
  ['icecrystal', 'rock', 'tree'],
  ['lavarock', 'rock'],
  ['pillar', 'rock'],
];
const BIOME_PATCHES = [
  ['tallgrass'],
  ['tallgrass', 'water'],
  ['quicksand'],
  ['ice'],
  ['lava'],
  ['rubble'],
];
const OBSTACLE_R = { tree: 26, rock: 30, cactus: 20, icecrystal: 24, lavarock: 30, pillar: 26 };

// ---------------- 主动技能（精简为 3 个） ----------------
export const SKILL_INFO = {
  dash: { name: '奶泡弹射', short: '弹射', desc: '向瞄准/移动方向快速弹射，途中无敌并撞开敌人' },
  roll: { name: '笑到打滚', short: '打滚', desc: '向前翻滚并释放多圈笑声波纹，清除弹幕' },
  ult: { name: '大笑震波', short: '震波', desc: '短暂蓄力后释放大范围冲击波，清场并重创 Boss' },
};

// ---------------- 五种手动武器 ----------------
export const WEAPON_ORDER = ['pistol', 'triple', 'boomerang', 'spray', 'bounce'];
export const WEAPONS = {
  pistol: {
    id: 'pistol', name: '奶泡手枪', short: '手枪', color: '#FFD43B', accent: '#FF9F43', icon: 'rate',
    desc: '精准单发 · 射速中等 · 单发高伤，适合精准点杀',
    evoName: '双管奶泡炮', evoDesc: '双发平行齐射并额外穿透 1 个敌人',
    dmg: 20, interval: 0.40, speed: 820, r: 11, pierce: 0,
  },
  triple: {
    id: 'triple', name: '三连奶泡', short: '三连', color: '#7EDBFF', accent: '#4FB6FF', icon: 'multi',
    desc: '一次三颗扇形扩散，近距离成片命中，适合清群',
    evoName: '扇形奶泡风暴', evoDesc: '五发大扇面齐射，命中后爆浆小范围爆炸',
    dmg: 13, interval: 0.48, speed: 720, r: 9, pierce: 0, count: 3, spread: 0.17,
  },
  boomerang: {
    id: 'boomerang', name: '回旋奶泡', short: '回旋', color: '#B08CFF', accent: '#8663F5', icon: 'orbit',
    desc: '奶泡飞出后折返，去程回程都能伤敌，适合边跑边打',
    evoName: '巨型回旋镖', evoDesc: '三枚巨型回旋奶泡，范围更大且往返穿透',
    dmg: 20, interval: 0.72, speed: 560, r: 18, pierce: 99,
  },
  spray: {
    id: 'spray', name: '粘液喷罐', short: '喷罐', color: '#8FE36B', accent: '#38A85A', icon: 'infect',
    desc: '向前方扇形喷出粘液，持续伤害并减速，适合近身防守',
    evoName: '超强粘液风暴', evoDesc: '扇面更宽，喷出的粘液会在地面留下减速粘液潭',
    dmg: 5.5, interval: 0.15, speed: 500, r: 15, pierce: 0,
  },
  bounce: {
    id: 'bounce', name: '弹射奶泡', short: '弹射', color: '#FF9FC4', accent: '#FF5C8A', icon: 'shock',
    desc: '命中后在附近敌人之间连续弹射，怪越密越强',
    evoName: '连锁弹射炮', evoDesc: '弹射次数 +3，弹射距离更远且衰减更低',
    dmg: 17, interval: 0.5, speed: 680, r: 11, pierce: 0, bounces: 2, bounceRange: 220,
  },
};

export function weaponById(id) { return WEAPONS[id] || null; }

// ---------------- 精英词缀 ----------------
export const AFFIXES = [
  { id: 'rage', name: '狂暴', color: '#FF5C5C', desc: '移动速度提高 35%，更凶地贴身追击' },
  { id: 'armor', name: '铁皮', color: '#B8C4D6', desc: '获得 45% 生命的额外护盾，先破盾再掉血' },
  { id: 'split', name: '分裂', color: '#7BE07B', desc: '死亡后分裂成两只缩小版小怪' },
  { id: 'blink', name: '闪现', color: '#B08CFF', desc: '每隔几秒向前闪现一段距离，难以放风筝' },
  { id: 'vamp', name: '吸血', color: '#FF8FB1', desc: '命中玩家时恢复自身少量生命' },
  { id: 'boom', name: '爆炸', color: '#FF9B4A', desc: '死亡时产生范围爆炸，靠近击杀要小心' },
  { id: 'haste', name: '加速', color: '#FFE066', desc: '生命降到 40% 以下后大幅加速' },
];
export function affixById(id) { for (const a of AFFIXES) if (a.id === id) return a; return null; }

// ---------------- 局内随机规则（每局 1~2 条，真正改变策略） ----------------
export const RULES = [
  { id: 'milkParty', name: '奶泡狂欢', color: '#FFD43B', desc: '所有奶泡武器额外多 1 发弹道，射速 +15%' },
  { id: 'monsterRage', name: '怪物暴走', color: '#FF6B7A', desc: '怪物密度 +25%，但击杀得分 +30%' },
  { id: 'luckySupply', name: '幸运补给', color: '#7FE3C4', desc: '补给箱、糖果罐与掉落补给出现概率提高' },
  { id: 'comboFrenzy', name: 'Combo 狂热', color: '#FF9B4A', desc: '连击保持时间 +0.4 秒，连击节点奖励 +50%' },
  { id: 'glassCannon', name: '玻璃大炮', color: '#B08CFF', desc: '武器伤害 +30%，但生命上限 -25%' },
];

// ---------------- 通用被动强化 ----------------
export const UPGRADES = [
  {
    id: 'power', name: '奶泡强化', color: '#FF9B4A', accent: '#FFD43B', icon: 'power', max: 5, tag: 'power',
    desc: (lv) => '所有武器伤害 +' + (lv * 12) + '%',
    apply(p) { p.weaponDmg *= 1.12; },
  },
  {
    id: 'rate', name: '手速训练', color: '#FFD43B', accent: '#FF9F43', icon: 'rate', max: 4, tag: 'rate',
    desc: (lv) => '所有武器射速 +' + (lv * 10) + '%',
    apply(p) { p.weaponRate *= 1.10; },
  },
  {
    id: 'multi', name: '奶泡开会', color: '#7EDBFF', accent: '#4FB6FF', icon: 'multi', max: 2, tag: 'multi',
    desc: '需要多发弹道的武器额外 +1 发',
    apply(p) { p.extraShot += 1; },
  },
  {
    id: 'pierce', name: '弹性十足', color: '#B08CFF', accent: '#8663F5', icon: 'pierce', max: 3, tag: 'pierce',
    desc: '所有武器弹道额外穿透 1 个敌人',
    apply(p) { p.pierceAdd += 1; },
  },
  {
    id: 'crit', name: '暴击奶泡', color: '#FFE66B', accent: '#FF9B4A', icon: 'rate', max: 5, tag: 'crit',
    desc: (lv) => '暴击率 +' + (lv * 8) + '%，暴击伤害 +' + (lv * 25) + '%',
    apply(p) { p.crit = Math.min(0.7, p.crit + 0.08); p.critMul += 0.25; },
  },
  {
    id: 'blast', name: '爆浆奶泡', color: '#FF9B4A', accent: '#FF5C5C', icon: 'power', max: 3, tag: 'blast',
    desc: (lv) => '弹道命中时小范围爆炸（当前 ' + lv + ' 级）',
    apply(p) { p.explode += 1; },
  },
  {
    id: 'shock', name: '闪电奶泡', color: '#7EDBFF', accent: '#4FB6FF', icon: 'multi', max: 3, tag: 'shock',
    desc: (lv) => '命中时向附近 ' + lv + ' 个敌人弹射闪电（55% 伤害）',
    apply(p) { p.chain += 1; },
  },
  {
    id: 'orbit', name: '环绕奶滴', color: '#7FE3C4', accent: '#2FB894', icon: 'guard', max: 3, tag: 'orbit',
    desc: (lv) => '环绕 ' + (1 + lv) + ' 颗伤害奶滴，持续撞击附近敌人',
    apply(p) { p.orbitLevel += 1; },
  },
  {
    id: 'frost', name: '冰镇奶泡', color: '#BFF3FF', accent: '#58B7FF', icon: 'rate', max: 3, tag: 'frost',
    desc: (lv) => '命中减速敌人 ' + (25 + lv * 8) + '%，持续 ' + (1.2 + lv * 0.35).toFixed(1) + ' 秒',
    apply(p) { p.slowLevel += 1; },
  },
  {
    id: 'burn', name: '热辣奶泡', color: '#FF8A7A', accent: '#FF4F5E', icon: 'rage', max: 3, tag: 'burn',
    desc: (lv) => '命中点燃敌人，每秒 ' + (4 + lv * 4) + ' 点伤害，持续 4 秒',
    apply(p) { p.burnLevel += 1; },
  },
  {
    id: 'infect', name: '笑声感染', color: '#FFE27A', accent: '#FF8A5C', icon: 'infect', max: 3, tag: 'infect',
    desc: (lv) => '击杀时 ' + [18, 28, 38][Math.min(3, lv) - 1] + '% 概率笑爆周围敌人',
    apply(p) { p.infectLevel += 1; },
  },
  {
    id: 'thick', name: '厚脸皮', color: '#FFA0B4', accent: '#FF5C7A', icon: 'thick', max: 4, tag: 'thick',
    desc: (lv) => '生命上限 +20 并回血；受到的伤害 -' + (lv * 6) + '%',
    apply(p) {
      p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 20);
      p.dmgReduce = Math.min(0.45, p.dmgReduce + 0.06);
    },
  },
  {
    id: 'belly', name: '肚皮弹弹', color: '#7FE3C4', accent: '#2FB894', icon: 'belly', max: 3, tag: 'belly',
    desc: (lv) => '移速 +8%；奶泡弹射结束震开周围（' + (20 + lv * 14) + ' 伤害）',
    apply(p) { p.speed *= 1.08; p.bellyLevel += 1; },
  },
  {
    id: 'joy', name: '越打越乐', color: '#FFB347', accent: '#FF7A3D', icon: 'joy', max: 3, tag: 'joy',
    desc: (lv) => '连击保持时间 +0.25 秒，高连击时伤害 +' + (lv * 4) + '%',
    apply(p) { p.joyLevel += 1; },
  },
  {
    id: 'lazy', name: '躺平回血', color: '#B8F2A8', accent: '#58C97A', icon: 'lazy', max: 3, tag: 'lazy',
    desc: (lv) => '3 秒没挨打后，每秒回复 ' + (0.7 + lv * 0.7).toFixed(1) + ' 生命',
    apply(p) { p.lazyLevel += 1; p.regenFxT = 0; },
  },
  {
    id: 'guard', name: '奶泡护体', color: '#BFF3FF', accent: '#58B7FF', icon: 'guard', max: 3, tag: 'guard',
    desc: (lv) => '环绕 ' + lv + ' 颗护体奶泡，每颗挡 1 次伤害，6 秒再生',
    apply(p) {
      p.bubbleMax += 1;
      p.bubbleCount = p.bubbleMax;
      p.bubbleRegenT = 0;
    },
  },
  {
    id: 'resonance', name: '笑声共振', color: '#FFD43B', accent: '#FF8A5C', icon: 'resonance', max: 4, tag: 'resonance',
    desc: (lv) => '打滚/大笑震波伤害 +20%、范围 +10%' + (lv >= 2 ? '，打滚多 ' + Math.floor(lv / 2) + ' 圈波纹' : '；2级起多波纹'),
    apply(p) { p.resonanceLevel += 1; },
  },
  {
    id: 'bouncy', name: '弹簧鞋', color: '#8ADFFF', accent: '#4FB6FF', icon: 'belly', max: 3, tag: 'bouncy',
    desc: '移速 +10%，奶泡弹射冷却 -18%，走位更灵活',
    apply(p) { p.speed *= 1.10; p.dashCdMul *= 0.82; },
  },
  {
    id: 'lucky', name: '幸运星', color: '#FFE66B', accent: '#FF9B4A', icon: 'magnet', max: 3, tag: 'lucky',
    desc: (lv) => '击杀有 ' + (lv * 18) + '% 概率额外掉落经验糖',
    apply(p) { p.luckyLevel += 1; },
  },
  {
    id: 'thunder', name: '连锁闪电', color: '#8ADFFF', accent: '#4FB6FF', icon: 'rate', max: 3, tag: 'thunder',
    desc: (lv) => '每 ' + Math.max(1.2, 2.7 - lv * 0.25).toFixed(1) + ' 秒自动降下连锁闪电，弹跳 ' + lv + ' 次（' + (20 + lv * 14) + ' 伤害）',
    apply(p) { p.thunderLevel += 1; p.thunderCd = Math.min(p.thunderCd || 1.2, 1.0); },
  },
  {
    id: 'nova', name: '冰冻新星', color: '#BFF3FF', accent: '#58B7FF', icon: 'zen', max: 3, tag: 'nova',
    desc: (lv) => '每 ' + (7.5 - lv).toFixed(1) + ' 秒释放冰冻新星：范围 ' + (150 + lv * 28) + '，伤害 ' + (16 + lv * 12) + ' 并减速',
    apply(p) { p.novaLevel += 1; p.novaCd = Math.min(p.novaCd || 1.5, 1.2); },
  },
  {
    id: 'revive', name: '复活机会', color: '#FFE27A', accent: '#FF9B4A', icon: 'tank', max: 1, tag: 'revive',
    desc: '致命伤害时免死一次：回复 60% 生命并震开周围敌人',
    apply(p) { p.reviveLeft = 1; },
  },
  {
    id: 'magnet', name: '幸运奶糖', color: '#FFB347', accent: '#FF8A2A', icon: 'magnet', max: 3, tag: 'magnet',
    desc: '拾取范围 +30%，经验获取 +12%',
    apply(p) { p.magnet *= 1.30; p.xpMult *= 1.12; },
  },
];

const FALLBACKS = [
  {
    id: 'milk', name: '热牛奶', color: '#FFF1D0', accent: '#FFD43B', icon: 'tank', max: 999, repeatable: true, tag: 'milk',
    desc: '回复 30 点生命，得分 +300',
    apply(p, s) { p.hp = Math.min(p.maxHp, p.hp + 30); s.score += 300; },
  },
  {
    id: 'snack', name: '奶奶糖', color: '#FFE3B8', accent: '#FFB347', icon: 'magnet', max: 999, repeatable: true, tag: 'snack',
    desc: '回复 15 点生命，得分 +150',
    apply(p, s) { p.hp = Math.min(p.maxHp, p.hp + 15); s.score += 150; },
  },
];

// ---------------- 武器 × 被动 组合（组合后触发额外效果，卡面会标注） ----------------
export const SYNERGIES = [
  { id: 'icePool', name: '冰霜粘液', short: '粘液减速更强、持续更久', a: ['weapon', 'spray'], b: ['passive', 'frost'], desc: '喷罐粘液减速更强、持续更久' },
  { id: 'blastShot', name: '爆裂散射', short: '爆炸范围 +30%，伤害 +10%', a: ['weapon', 'triple'], b: ['passive', 'blast'], desc: '三连奶泡爆炸范围 +30%、爆炸伤害 +10%' },
  { id: 'spinPierce', name: '回旋穿透', short: '回旋伤害 +12%，体积 +15%', a: ['weapon', 'boomerang'], b: ['passive', 'pierce'], desc: '回旋奶泡伤害 +12%、体积 +15%' },
  { id: 'chainBounce', name: '连锁弹射', short: '多弹 1 次', a: ['weapon', 'bounce'], b: ['passive', 'shock'], desc: '弹射奶泡额外弹射 +1 次' },
  { id: 'rapidPistol', name: '连发手枪', short: '手枪射速 +15%', a: ['weapon', 'pistol'], b: ['passive', 'rate'], desc: '奶泡手枪射速 +15%' },
  { id: 'orbitGuard', name: '双环护体', short: '环绕伤害 +30%，转得更快', a: ['passive', 'orbit'], b: ['passive', 'guard'], desc: '环绕奶滴伤害 +30%、转速更快' },
];
const SYNERGY_BY_ID = {};
for (const s of SYNERGIES) SYNERGY_BY_ID[s.id] = s;
function reqMet(state, req) {
  if (req[0] === 'weapon') return state.player.weapons.some((w) => w.id === req[1]);
  return (state.upgrades[req[1]] || 0) > 0;
}
export function synergyActive(state, id) {
  const s = SYNERGY_BY_ID[id];
  return !!s && reqMet(state, s.a) && reqMet(state, s.b);
}
export function activeSynergies(state) {
  const out = [];
  for (const s of SYNERGIES) if (reqMet(state, s.a) && reqMet(state, s.b)) out.push(s);
  return out;
}

// 自动攻击模块的强化（稀有）
const AUTO_UPGRADES = [
  { id: 'auto_rate', name: '自动索敌·射速', color: '#BFF3FF', accent: '#58B7FF', icon: 'rate', max: 2, tag: 'auto_rate', desc: (lv) => '自动攻击射速 +' + (lv * 25) + '%', apply(p) { p.autoRate += 0.25; } },
  { id: 'auto_dmg', name: '自动索敌·伤害', color: '#FFB347', accent: '#FF8A2A', icon: 'power', max: 2, tag: 'auto_dmg', desc: (lv) => '自动攻击伤害 +' + (lv * 25) + '%（仍低于手动）', apply(p) { p.autoDmg += 0.25; } },
  { id: 'auto_elite', name: '自动索敌·精英', color: '#FF8A7A', accent: '#FF4F5E', icon: 'crown', max: 1, tag: 'auto_elite', desc: '自动攻击优先锁定精英怪与 Boss', apply(p) { p.autoElite = true; } },
  { id: 'auto_range', name: '自动索敌·范围', color: '#C7A6FF', accent: '#7C4FE0', icon: 'magnet', max: 2, tag: 'auto_range', desc: (lv) => '自动攻击索敌范围 +' + (lv * 110) + ' 像素', apply(p) { p.autoRange += 110; } },
];

// ---------------- 敌人定义 ----------------
// 常见怪（木棍人 / 耐克鲨鱼 / 香蕉猫 / 肥嘟嘟袋鼠）数量多、更脆皮好清；
// 外星人与大肥鱼是中级怪：体型更大、血量更厚、伤害更高、刷新更少。
export const ENEMY_DEFS = {
  bigfish: { r: 52, hp: 120, speed: 52, dmg: 17, xp: 5, score: 42, name: '大肥鱼', tier: 'mid' },
  bananacat: { r: 25, hp: 20, speed: 132, dmg: 6, xp: 2, score: 20, name: '香蕉猫', tier: 'common' },
  kangaroo: { r: 36, hp: 46, speed: 82, dmg: 11, xp: 3, score: 32, name: '肥嘟嘟袋鼠', tier: 'common' },
  alien: { r: 44, hp: 110, speed: 64, dmg: 16, xp: 6, score: 54, name: '外星人你已急哭', tier: 'mid' },
  stickman: { r: 34, hp: 36, speed: 78, dmg: 9, xp: 3, score: 28, name: '木棍人', tier: 'common' },
  shielddog: { r: 34, hp: 88, speed: 76, dmg: 12, xp: 3, score: 36, name: '刀盾狗', tier: 'guard' },
  sharkshoe: { r: 36, hp: 40, speed: 126, dmg: 11, xp: 3, score: 38, name: '耐克鲨鱼', tier: 'common' },
  hunter: { r: 34, hp: 130, speed: 152, dmg: 15, xp: 6, score: 180, name: '你已急哭猎手', noElite: true },
  mini: { r: 15, hp: 10, speed: 175, dmg: 6, xp: 1, score: 8, name: '分裂小怪', noElite: true },
  naidan: { r: 66, hp: 1500, speed: 84, dmg: 16, xp: 0, score: 2500, boss: true, name: '奶蛋' },
  naitianshi: { r: 70, hp: 1350, speed: 88, dmg: 14, xp: 0, score: 2800, boss: true, name: '奶天使' },
  naigema: { r: 78, hp: 1900, speed: 76, dmg: 20, xp: 0, score: 3200, boss: true, name: '奶格玛' },
  naidan_clone: { r: 54, hp: 1, speed: 70, dmg: 0, xp: 0, score: 0, name: '奶蛋分身', noElite: true },
};

export const BOSS_ORDER = ['naidan', 'naitianshi', 'naigema'];
export const BOSS_NAMES = { naidan: '奶蛋', naitianshi: '奶天使', naigema: '奶格玛' };

// 敌人解锁节奏（不是关卡，游戏始终无尽）
// 四种常见脆皮怪（香蕉猫/木棍人/袋鼠/耐克鲨鱼）尽早登场并占刷新大头；
// 中级怪（大肥鱼/外星人）较少出现，刀盾狗保持中等偏少。
export function unlockedEnemies(t) {
  const list = ['bigfish', 'bananacat', 'stickman'];
  if (t >= 30) list.push('kangaroo', 'sharkshoe');
  if (t >= 60) list.push('alien');
  if (t >= 120) list.push('shielddog');
  return list;
}

export function xpNeedFor(level) {
  // 1→2 级保持 7 点经验（开局爽快），从第 3 级起需求加速上涨，中后期升级明显变慢
  return Math.round(4.2 + level * 2.0 + Math.pow(level, 1.98) * 0.52);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function markExplored(state, x, y) {
  if (!state.visitedChunks) state.visitedChunks = new Set();
  state.visitedChunks.add(Math.floor(x / CHUNK) + ',' + Math.floor(y / CHUNK));
  state.exploredCells = state.visitedChunks.size;
}

// ---------------- 派生数值 ----------------
const BASE = {
  rollCd: 7.5, rollTime: 0.34, rollStep: 0.27, rollRadius: 180, rollDamage: 42,
  ultCd: 26, ultCharge: 0.72, ultRecover: 0.42, ultRadius: 330, ultDamage: 250,
  dashCd: 3.2, dashTime: 0.22, dashSpeed: 1180, dashDamage: 26,
  bubbleRegen: 6,
};
function resonanceDmgMult(p) { return 1 + 0.2 * p.resonanceLevel; }
function resonanceRadiusMult(p) { return 1 + 0.1 * p.resonanceLevel; }
function rollWaves(p) { return 2 + Math.floor(p.resonanceLevel / 2); }
function comboWindowOf(p) { return 2.5 + 0.25 * p.joyLevel + (p.comboFrenzy ? 0.4 : 0); }
function heatScoreMult(state) { return [1, 1.15, 1.35, 1.6, 2.0][state.heatTier || 0] || 1; }
function heatTierFor(h) { return h >= 100 ? 4 : h >= 75 ? 3 : h >= 50 ? 2 : h >= 25 ? 1 : 0; }
function ruleActive(state, id) { return state.ruleMap && state.ruleMap[id]; }

export function getSkillCds(p) {
  return {
    dash: { cd: p.dashCd, max: BASE.dashCd, active: p.dashT > 0, unlocked: true },
    roll: { cd: p.rollCd, max: BASE.rollCd, active: p.rollT > 0, unlocked: !!p.rollUnlocked },
    ult: { cd: p.ultCd, max: BASE.ultCd, active: p.ultChargeT > 0 || p.ultRecoverT > 0, unlocked: !!p.ultUnlocked },
  };
}

export function hasPendingChoices(state) {
  return !!state && ((state.pendingLevelUps || 0) > 0 || (state.pendingRare || 0) > 0);
}

function makePlayer() {
  return {
    x: 0, y: 0, r: 28,
    hp: 100, maxHp: 100, speed: 248,
    // 手动武器：最多 1 主武器 + 1 副武器
    weapons: [], extraShot: 0, pierceAdd: 0,
    weaponDmg: 1, weaponRate: 1, crit: 0.06, critMul: 1.75, explode: 0, chain: 0,
    orbitLevel: 0, slowLevel: 0, burnLevel: 0, infectLevel: 0,
    magnet: 280, xpMult: 1,
    dmgReduce: 0, bellyLevel: 0, joyLevel: 0, lazyLevel: 0,
    resonanceLevel: 0, bubbleMax: 0, bubbleCount: 0, bubbleRegenT: 0,
    // 自动攻击模块（稀有强化，默认没有）
    autoModule: 0, autoRange: 460, autoRate: 1, autoDmg: 1, autoElite: false, autoCd: 1.2,
    // 三个主动技能
    dashCd: 0, dashCdMul: 1, dashT: 0, dashSpeed: BASE.dashSpeed, dashDirX: 0, dashDirY: 1, dashHitIds: [],
    luckyLevel: 0, healCd: 0,
    thunderLevel: 0, thunderCd: 1.2, novaLevel: 0, novaCd: 1.5, reviveLeft: 0,
    rollUnlocked: false, rollCd: 0, rollT: 0, rollWaveTimer: 0, rollWavesLeft: 0, rollDirX: 0, rollDirY: 1,
    skillLinkT: 0, rollLink: false,
    ultUnlocked: false, ultCd: 0, ultChargeT: 0, ultChargeDur: BASE.ultCharge, ultRecoverT: 0,
    // 兼容旧绘制分支（不激活）
    slankT: 0, rageT: 0, slankCd: 0, rageCd: 0, tiredT: 0,
    // 瞄准 / 动作反馈
    aimX: 0, aimY: -1, moving: false, moveX: 0, moveY: 0,
    invuln: 1.0, hitFlash: 0, hurtT: 0, hurtStarsT: 0, laughT: 0, muzzle: 0,
    attackPulse: 0, excite: 0, lowHp: false, hitTakenT: 99, regenFxT: 0, dead: false,
    buffT: 0, padT: 0, padVx: 0, padVy: 0,
    // Combo（手动命中连击，独立于 Heat）
    combo: 0, comboAcc: 0, comboTimer: 0, comboMax: 0, comboMilestones: {}, comboLaughT: 0, comboTier: 0,
    // 被动生成物
    orbits: [], damageOrbs: [],
  };
}

const MECH_RADIUS = { mud: 150, lily: 64, syrup: 150, soda: 68, firecracker: 48, wind: 132 };
const MECH_CD = { lily: 1.9, soda: 1.9, firecracker: 3.2 };

function hash01(seed, x, y) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function valueNoise2(seed, x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash01(seed, x0, y0), b = hash01(seed, x0 + 1, y0);
  const c = hash01(seed, x0, y0 + 1), d = hash01(seed, x0 + 1, y0 + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// 生态区域：六个方位扇区 + 低频噪声扰动，出生点附近是草原/森林，向外探索可遇到全部六种生态
function biomeFor(state, cx, cy) {
  if (cx === 0 && cy === 0) return 0;
  const r = Math.hypot(cx, cy);
  const n1 = valueNoise2(state.seed, cx * 0.23 + 13.7, cy * 0.23 - 4.2);
  const n2 = valueNoise2(state.seed ^ 0x5bd1e995, cx * 0.31 + 3.1, cy * 0.31 + 8.8);
  let b;
  if (r <= 1.6) {
    b = n2 < 0.45 ? 1 : 0;
  } else {
    let ang = Math.atan2(cy, cx) + (n1 - 0.5) * 1.05 + (n2 - 0.5) * 0.35;
    let t = ang / (Math.PI * 2);
    t -= Math.floor(t);
    b = Math.floor(t * 6) % 6;
    // 远处按噪声做少量生态替换，避免纯扇区重复感
    if (r > 3 && n1 > 0.78) b = (b + 2 + Math.floor(n2 * 2)) % 6;
  }
  if (state.act >= 2 && r > 1.6) {
    const h = hash01(state.seed ^ 0x27d4eb2d, cx * 17 + state.act * 7, cy * 29 - 5);
    if (state.act >= 3 ? h < 0.5 : h < 0.24) b = state.act >= 3 ? (h < 0.27 ? 4 : 5) : (h < 0.12 ? 4 : 2);
  }
  return b;
}

function getChunk(state, cx, cy) {
  const key = cx + ',' + cy;
  let ch = state.chunks.get(key);
  if (ch) return ch;
  const biome = biomeFor(state, cx, cy);
  const cseed = ((Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ Math.imul(state.seed, 83492791)) >>> 0);
  const rnd = mulberry32(cseed);
  const ox = cx * CHUNK, oy = cy * CHUNK;
  const isOrigin = cx === 0 && cy === 0;
  ch = {
    key, cx, cy, biome, themeIndex: biome, x: ox, y: oy,
    nb: [biomeFor(state, cx, cy - 1), biomeFor(state, cx + 1, cy), biomeFor(state, cx, cy + 1), biomeFor(state, cx - 1, cy)],
    props: [], obstacles: [], patches: [], mechanisms: [], breakables: [],
    supply: null, elite: null, cache: null, visited: false,
  };
  const pKinds = BIOME_PATCHES[biome];
  const patchCount = isOrigin ? 1 : 1 + Math.floor(rnd() * 2);
  for (let i = 0; i < patchCount; i++) {
    const kind = pKinds[Math.floor(rnd() * pKinds.length)];
    const px = ox + 110 + rnd() * (CHUNK - 220);
    const py = oy + 110 + rnd() * (CHUNK - 220);
    if (isOrigin && Math.hypot(px, py) < 250) continue;
    ch.patches.push({ x: px, y: py, r: 86 + rnd() * 56, kind: kind, seed: rnd() * 100 });
  }
  const obsKinds = BIOME_OBSTACLES[biome];
  const obsCount = isOrigin ? 1 : 3 + Math.floor(rnd() * 3);
  let guard = 0;
  while (ch.obstacles.length < obsCount && guard < 44) {
    guard++;
    const k = obsKinds[Math.floor(rnd() * obsKinds.length)];
    const x = ox + 86 + rnd() * (CHUNK - 172);
    const y = oy + 86 + rnd() * (CHUNK - 172);
    if (isOrigin && Math.hypot(x, y) < 250) continue;
    let ok = true;
    for (const o of ch.obstacles) if (Math.hypot(o.x - x, o.y - y) < 170) { ok = false; break; }
    if (!ok) continue;
    ch.obstacles.push({
      x: x, y: y, r: OBSTACLE_R[k] || 28, kind: k,
      s: 1.0 + rnd() * 0.22, flip: rnd() < 0.5 ? -1 : 1, phase: rnd() * 6.28,
    });
  }
  const propsKinds = BIOME_PROPS[biome];
  const overKinds = BIOME_OVER[biome] || ['tree'];
  const clusterCount = 3 + Math.floor(rnd() * 2);
  for (let c = 0; c < clusterCount; c++) {
    const ccx = ox + 70 + rnd() * (CHUNK - 140);
    const ccy = oy + 70 + rnd() * (CHUNK - 140);
    if (isOrigin && Math.hypot(ccx, ccy) < 190) continue;
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const d = rnd() * 84;
      const x = ccx + Math.cos(a) * d;
      const y = ccy + Math.sin(a) * d;
      if (x < ox + 24 || x > ox + CHUNK - 24 || y < oy + 24 || y > oy + CHUNK - 24) continue;
      if (isOrigin && Math.hypot(x, y) < 160) continue;
      let tooClose = false;
      for (const o of ch.obstacles) if (Math.hypot(o.x - x, o.y - y) < 46) { tooClose = true; break; }
      if (tooClose) continue;
      const over = rnd() < 0.22;
      const kind = over ? overKinds[Math.floor(rnd() * overKinds.length)] : propsKinds[Math.floor(rnd() * propsKinds.length)];
      ch.props.push({
        x: x, y: y, kind: kind,
        s: over ? 0.95 + rnd() * 0.25 : 0.78 + rnd() * 0.42,
        flip: rnd() < 0.5 ? -1 : 1, phase: rnd() * 6.28,
        layer: over ? 'over' : 'ground',
      });
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = ox + 30 + rnd() * (CHUNK - 60), y = oy + 30 + rnd() * (CHUNK - 60);
    if (isOrigin && Math.hypot(x, y) < 160) continue;
    ch.props.push({
      x: x, y: y, kind: propsKinds[Math.floor(rnd() * propsKinds.length)],
      s: 0.72 + rnd() * 0.34, flip: rnd() < 0.5 ? -1 : 1, phase: rnd() * 6.28, layer: 'ground',
    });
  }
  // 地形机关（每块约一半概率出现一个，类型随生态变化）
  if (!isOrigin && rnd() < 0.5) {
    const kinds = BIOME_MECHS[biome];
    const kind = kinds[Math.floor(rnd() * kinds.length)];
    let mxp = 0, myp = 0, ok = false;
    for (let t = 0; t < 12 && !ok; t++) {
      mxp = ox + 110 + rnd() * (CHUNK - 220);
      myp = oy + 110 + rnd() * (CHUNK - 220);
      ok = true;
      for (const o of ch.obstacles) if (Math.hypot(o.x - mxp, o.y - myp) < o.r + 110) { ok = false; break; }
    }
    if (ok) {
      ch.mechanisms.push({
        id: state.nextId++, kind: kind, name: MECH_NAMES[kind] || kind,
        x: mxp, y: myp, r: MECH_RADIUS[kind] || 100,
        cd: 0, cdMax: MECH_CD[kind] || 0, pulse: 0, wasIn: false, themeIndex: biome,
      });
    }
  }
  // 可破坏木箱 / 糖果罐
  const bkCount = isOrigin ? 1 : 2 + Math.floor(rnd() * 2);
  for (let i = 0; i < bkCount; i++) {
    let bx = 0, by = 0, ok = false;
    for (let t = 0; t < 14 && !ok; t++) {
      bx = ox + 90 + rnd() * (CHUNK - 180);
      by = oy + 90 + rnd() * (CHUNK - 180);
      if (isOrigin && Math.hypot(bx, by) < 200) continue;
      ok = true;
      for (const o of ch.obstacles) if (Math.hypot(o.x - bx, o.y - by) < o.r + 80) { ok = false; break; }
      if (!ok) continue;
      for (const b of ch.breakables) if (Math.hypot(b.x - bx, b.y - by) < 90) { ok = false; break; }
      if (!ok) continue;
      for (const m of ch.mechanisms) if (Math.hypot(m.x - bx, m.y - by) < m.r * 0.8 + 50) { ok = false; break; }
    }
    if (!ok) continue;
    const kind = rnd() < 0.5 ? 'crate' : 'jar';
    const maxHp = kind === 'crate' ? 26 : 18;
    ch.breakables.push({
      id: state.nextId++, kind: kind, x: bx, y: by,
      r: kind === 'crate' ? 32 : 30, hp: maxHp, maxHp: maxHp,
      hitFlash: 0, shakeT: 0, dead: false,
    });
  }
  // 特殊资源点 / 精英活动区 / 隐藏奖励（低概率）
  if (!isOrigin) {
    if (rnd() < 0.08) ch.supply = { x: ox + 100 + rnd() * (CHUNK - 200), y: oy + 100 + rnd() * (CHUNK - 200), dropped: false };
    if (rnd() < 0.04 && state.time >= 40) ch.elite = { x: ox + 120 + rnd() * (CHUNK - 240), y: oy + 120 + rnd() * (CHUNK - 240), spawned: false };
    if (rnd() < 0.09) ch.cache = { x: ox + 110 + rnd() * (CHUNK - 220), y: oy + 110 + rnd() * (CHUNK - 220), opened: false };
  }
  // 卸载后重新加载时恢复已开启/已领取状态，避免隐藏奖励重复刷新
  const fl = state.chunkFlags[key];
  if (fl) {
    if (fl.supplyDropped && ch.supply) ch.supply.dropped = true;
    if (fl.cacheOpened && ch.cache) ch.cache.opened = true;
    if (fl.eliteSpawned && ch.elite) ch.elite.spawned = true;
    if (fl.broken) for (const i of fl.broken) if (ch.breakables[i]) ch.breakables[i].dead = true;
    delete state.chunkFlags[key];
  }
  state.chunks.set(key, ch);
  return ch;
}

// 分块加载/卸载：玩家周围 5×5 区块参与逻辑与渲染，远处数据超上限后回收
function syncChunks(state, force) {
  const p = state.player;
  const pcx = Math.floor(p.x / CHUNK), pcy = Math.floor(p.y / CHUNK);
  if (!force && state.chunksReady && state.chunkPcx === pcx && state.chunkPcy === pcy) return;
  state.chunkPcx = pcx;
  state.chunkPcy = pcy;
  state.chunksReady = true;
  const active = [];
  const mechs = [], bks = [], obs = [], patches = [], caches = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const ch = getChunk(state, pcx + dx, pcy + dy);
      if (!ch.visited) {
        ch.visited = true;
        state.visitedChunks.add(ch.key);
      }
      active.push(ch);
    }
  }
  const here = getChunk(state, pcx, pcy);
  if (!state.biomeInit) {
    state.biomeInit = true;
    state.biome = here.biome;
  } else if (here.biome !== state.biome) {
    state.biome = here.biome;
    if (state.time > 0) {
      state.events.push({
        type: 'biome', biome: here.biome,
        name: BIOMES[here.biome].name, sub: BIOMES[here.biome].sub,
      });
    }
  }
  state.biomeVisited.add(here.biome);
  state.activeChunks = active;
  for (const ch of active) {
    for (const m of ch.mechanisms) mechs.push(m);
    for (const bk of ch.breakables) if (!bk.dead) bks.push(bk);
    for (const o of ch.obstacles) obs.push(o);
    for (const pt of ch.patches) patches.push(pt);
    if (ch.supply && !ch.supply.dropped) {
      ch.supply.dropped = true;
      dropPickup(state, ch.supply.x, ch.supply.y, 'supply', 1);
    }
    if (ch.cache && !ch.cache.opened) {
      caches.push(ch.cache);
    }
    if (ch.elite && !ch.elite.spawned) {
      ch.elite.spawned = true;
      const list = unlockedEnemies(state.time);
      const type = list[Math.floor(state.rng() * list.length)];
      const pf = spawnEnemy(state, type, ch.elite.x, ch.elite.y, { elite: true });
      if (pf) state.events.push({ type: 'eliteSpawn', x: ch.elite.x, y: ch.elite.y, enemyType: type });
    }
  }
  state.mechanisms = mechs;
  state.breakables = bks;
  state.obstacles = obs;
  state.patches = patches;
  state.caches = caches;
  // 卸载玩家 5×5 活动范围以外的远处区块，保留已开启/已破坏状态，控制内存与生成开销
  for (const [key, ch] of state.chunks) {
    if (Math.abs(ch.cx - pcx) <= 2 && Math.abs(ch.cy - pcy) <= 2) continue;
    const fl = {};
    if (ch.supply && ch.supply.dropped) fl.supplyDropped = true;
    if (ch.cache && ch.cache.opened) fl.cacheOpened = true;
    if (ch.elite && ch.elite.spawned) fl.eliteSpawned = true;
    const broken = [];
    for (let i = 0; i < ch.breakables.length; i++) if (ch.breakables[i].dead) broken.push(i);
    if (broken.length) fl.broken = broken;
    if (fl.supplyDropped || fl.cacheOpened || fl.eliteSpawned || fl.broken) state.chunkFlags[key] = fl;
    state.chunks.delete(key);
  }
  if (state.chunks.size > 180) {
    for (const [key, ch] of state.chunks) {
      if (Math.abs(ch.cx - pcx) > 5 || Math.abs(ch.cy - pcy) > 5) state.chunks.delete(key);
      if (state.chunks.size <= 120) break;
    }
  }
  state.exploredCells = state.visitedChunks.size;
}

function resolveObstacles(state, ent, rad) {
  const obs = state.obstacles;
  if (!obs || !obs.length) return;
  for (let i = 0; i < obs.length; i++) {
    const o = obs[i];
    const dx = ent.x - o.x, dy = ent.y - o.y;
    const rr = o.r + rad;
    const d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr) continue;
    const d = Math.sqrt(d2) || 1;
    const push = rr - d;
    ent.x += (dx / d) * push;
    ent.y += (dy / d) * push;
  }
}

function updateTerrain(state, dt) {
  const p = state.player;
  for (const pt of state.patches) {
    if (pt.kind !== 'lava') continue;
    if (dist2(p.x, p.y, pt.x, pt.y) <= pt.r * pt.r) {
      damagePlayer(state, 7 * scaleDmg(state), pt.x, pt.y);
    }
  }
  for (const e of state.enemies) {
    if (e.dead) continue;
    e.lavaTickT = (e.lavaTickT || 0) - dt;
    if (e.lavaTickT > 0) continue;
    for (const pt of state.patches) {
      if (pt.kind !== 'lava') continue;
      if (dist2(e.x, e.y, pt.x, pt.y) <= pt.r * pt.r) {
        e.lavaTickT = 0.5;
        damageEnemy(state, e, 4.5 * scaleDmg(state), { source: 'lava', silent: true });
        break;
      }
    }
  }
}

// ---------------- 可破坏物 / 地形机关 ----------------
function breakBreakable(state, bk) {
  if (bk.dead) return;
  bk.dead = true;
  state.breakablesBroken += 1;
  state.score += Math.round(20 * heatScoreMult(state));
  const cx = bk.x, cy = bk.y;
  state.events.push({ type: 'breakableBreak', x: cx, y: cy, kind: bk.kind });
  const lucky = ruleActive(state, 'luckySupply') ? 1.35 : 1;
  const xpCount = bk.kind === 'jar' ? 3 : 4;
  for (let i = 0; i < xpCount; i++) {
    dropPickup(state, cx + (state.rng() - 0.5) * 44, cy + (state.rng() - 0.5) * 44, 'xp', 1);
  }
  const heartChance = (bk.kind === 'jar' ? 0.42 : 0.30) * lucky;
  if (state.rng() < heartChance) dropPickup(state, cx + 20, cy, 'heart', 14);
  const buffChance = (bk.kind === 'jar' ? 0.34 : 0.18) * lucky;
  if (state.rng() < buffChance) dropPickup(state, cx - 18, cy + 6, 'buff', 1);
}

function damageBreakable(state, bk, rawDmg, opts = {}) {
  if (!bk || bk.dead) return;
  const dmg = Math.max(1, Math.round(rawDmg));
  bk.hp -= dmg;
  bk.hitFlash = 0.14;
  bk.shakeT = 0.2;
  state.events.push({ type: 'breakableHit', x: bk.x, y: bk.y, kind: bk.kind, hp: bk.hp });
  if (bk.hp <= 0) breakBreakable(state, bk);
}

function damageBreakablesInRadius(state, x, y, radius, dmg, source) {
  for (const bk of state.breakables) {
    if (bk.dead) continue;
    const rr = radius + bk.r * 0.7;
    if (dist2(bk.x, bk.y, x, y) > rr * rr) continue;
    const dx = bk.x - x, dy = bk.y - y;
    const d = Math.hypot(dx, dy) || 1;
    damageBreakable(state, bk, dmg, { source: source, kx: dx / d, ky: dy / d });
  }
}

function triggerFirecracker(state, m) {
  if (m.cd > 0) return;
  m.cd = m.cdMax;
  m.pulse = 0.65;
  state.mechTriggers += 1;
  const radius = 172;
  const dmg = 78;
  state.events.push({ type: 'firecracker', x: m.x, y: m.y, radius: radius, damage: dmg });
  state.shake = Math.min(18, Math.max(state.shake, 10));
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - m.x, dy = e.y - m.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.75) continue;
    damageEnemy(state, e, dmg, { source: 'firecracker', kx: dx / d, ky: dy / d, knock: 420 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, m.x, m.y) <= radius * radius) b.dead = true;
  }
  damageBreakablesInRadius(state, m.x, m.y, radius, 99, 'firecracker');
}

function triggerBouncePad(state, m) {
  const p = state.player;
  if (m.cd > 0) return;
  m.cd = m.cdMax;
  m.pulse = 0.55;
  state.mechTriggers += 1;
  let dx = p.moveX, dy = p.moveY;
  let ln = Math.hypot(dx, dy);
  if (ln < 0.2) { dx = p.aimX; dy = p.aimY; ln = Math.hypot(dx, dy); }
  if (ln < 0.2) { dx = 0; dy = -1; ln = 1; }
  dx /= ln; dy /= ln;
  p.padT = 0.34;
  p.padVx = dx * 780;
  p.padVy = dy * 780;
  p.invuln = Math.max(p.invuln, 0.3);
  const R = m.r + 136;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const ex = e.x - m.x, ey = e.y - m.y;
    const d = Math.hypot(ex, ey) || 1;
    if (d > R + e.r * 0.75) continue;
    damageEnemy(state, e, 22, { source: 'pad', kx: ex / d, ky: ey / d, knock: 420 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, m.x, m.y) <= R * R) b.dead = true;
  }
  damageBreakablesInRadius(state, m.x, m.y, R * 0.8, 20, 'pad');
  state.events.push({ type: 'padBounce', kind: m.kind, x: m.x, y: m.y, dx: dx, dy: dy, radius: R });
  state.shake = Math.min(16, Math.max(state.shake, 7));
}

function updateMechanisms(state, dt) {
  const p = state.player;
  for (const m of state.mechanisms) {
    if (m.cd > 0) m.cd = Math.max(0, m.cd - dt);
    if (m.pulse > 0) m.pulse = Math.max(0, m.pulse - dt);
    const d = Math.hypot(p.x - m.x, p.y - m.y);
    const inside = d < m.r + p.r * 0.2;
    if ((m.kind === 'lily' || m.kind === 'soda') && p.dashT > 0 && d < m.r + p.r * 0.6 && m.cd <= 0) {
      p.dashT = 0;
      p.skillLinkT = 0.9;
      p.invuln = Math.max(p.invuln, 0.42);
      state.events.push({ type: 'dashPadLink', kind: m.kind, x: m.x, y: m.y, dx: p.dashDirX, dy: p.dashDirY });
      triggerBouncePad(state, m);
      p.padT = 0.24;
      p.padVx = p.dashDirX * 980;
      p.padVy = p.dashDirY * 980;
      continue;
    }
    if (m.kind === 'mud' || m.kind === 'syrup' || m.kind === 'wind') {
      if (inside !== m.wasIn) {
        m.wasIn = inside;
        if (inside) {
          state.events.push({
            type: 'mechanism', kind: m.kind, x: m.x, y: m.y, name: m.name,
            effect: m.kind === 'wind' ? 'wind' : 'slow',
          });
        }
      }
    } else if (m.kind === 'lily' || m.kind === 'soda') {
      if (inside && m.cd <= 0) triggerBouncePad(state, m);
    } else if (m.kind === 'firecracker') {
      if (m.cd <= 0 && d < m.r + 22) triggerFirecracker(state, m);
    }
  }
}

// ---------------- 一局初始化 ----------------
export function createRun(opts = {}) {
  const seed = Number.isFinite(opts.seed)
    ? opts.seed
    : ((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
  const state = {
    version: VERSION,
    rng: mulberry32(seed), seed, mapIndex: 0,
    time: 0, wave: 1, phase: 'running', act: 0,
    score: 0, kills: 0, killStats: {}, bossDefeated: false, bossSpawned: false,
    boss: null, bossWarn: null, bossKills: 0, bossHistory: [], bossTime: 0, nextBossAt: BOSS_FIRST_AT,
    eliteKills: 0, eliteSpawned: false, eliteTimer: 26,
    eventsTriggered: 0, nextEventAt: 34, event: null,
    level: 1, xp: 0, xpNeed: xpNeedFor(1), pendingLevelUps: 0, pendingRare: 0, upgrades: {}, firstUpgradeDone: false,
    rerollsLeft: 1,
    player: makePlayer(),
    enemies: [], bullets: [], enemyBullets: [], pickups: [], events: [], hazards: [], peels: [],
    mechanisms: [], breakables: [], caches: [],
    chunks: new Map(), chunkFlags: {}, visitedChunks: new Set(), biomeVisited: new Set(),
    biome: 0, biomeInit: false, activeChunks: [], obstacles: [], patches: [],
    chunksReady: false, chunkPcx: 0, chunkPcy: 0,
    breakablesBroken: 0, mechTriggers: 0, exploredCells: 0,
    nextId: 1, spawnTimer: 0.6, addTimer: 1.5, shake: 0, hurtFlash: 0,
    // Combo / Heat 双系统
    heat: 0, heatTier: 0, heatNoKillT: 0, maxHeat: 0, maxHeatTier: 0,
    // 世界坐标风暴
    storm: null, nextStormAt: STORM_FIRST_AT, stormsSurvived: 0, stormCount: 0, stormHuntersKilled: 0,
    // 局内规则 / 设置 / 统计
    rules: [], ruleMap: {}, autoFireEnabled: opts.autoFireEnabled !== false,
    nickname: opts.nickname || '奶蛙特工',
    stats: { shots: 0, hits: 0, damage: 0 },
  };
  // 随机局内规则：每局 1~2 条
  const rulePool = RULES.slice();
  const ruleCount = opts.rules ? 0 : (1 + (state.rng() < 0.45 ? 1 : 0));
  if (Array.isArray(opts.rules)) {
    for (const id of opts.rules) {
      const def = RULES.find((r) => r.id === id);
      if (def && !state.ruleMap[id]) { state.rules.push({ id: def.id, name: def.name, desc: def.desc, color: def.color }); state.ruleMap[id] = true; }
    }
  } else {
    for (let i = 0; i < ruleCount && rulePool.length; i++) {
      const idx = Math.floor(state.rng() * rulePool.length);
      const def = rulePool.splice(idx, 1)[0];
      state.rules.push({ id: def.id, name: def.name, desc: def.desc, color: def.color });
      state.ruleMap[def.id] = true;
    }
  }
  // 规则直接作用到初始数值
  const p = state.player;
  // 开局自带基础手动武器「奶泡手枪」：攻击键从开局就可用，自动攻击仍需升级选择「自动攻击模块」
  p.weapons.push({ id: 'pistol', level: 1, evo: false, cd: 0 });
  if (state.ruleMap.glassCannon) { p.maxHp = Math.round(p.maxHp * 0.75); p.hp = p.maxHp; }
  if (state.ruleMap.comboFrenzy) p.comboFrenzy = true;
  syncChunks(state, true);
  markExplored(state, p.x, p.y);

  // 开局经验补给：保证 10~20 秒内触发第一次升级（第一次必出武器强化/副武器三选一）；多放一颗给走位留容错
  const angles = [-1.45, -0.6, 0.25, 1.15, 2.2, 3.35, -2.55];
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    const dist = 450 + (i % 3) * 40;
    dropPickup(state, Math.cos(a) * dist, Math.sin(a) * dist, 'xp', 1);
  }
  // 开局少量怪物在视野边缘，给玩家时间捡经验；不提供任何自动攻击
  const starters = [
    [-420, -260, 'bigfish'], [430, -240, 'bigfish'],
    [440, 270, 'bananacat'],
  ];
  for (const s of starters) spawnEnemy(state, s[2], s[0], s[1]);
  return state;
}

export function drainEvents(state) {
  if (state.events.length === 0) return [];
  const out = state.events;
  state.events = [];
  return out;
}

// ---------------- 武器卡片与升级选择 ----------------
const UPGRADE_BY_ID = {};
for (const u of UPGRADES) UPGRADE_BY_ID[u.id] = u;
const AUTO_BY_ID = {};
for (const u of AUTO_UPGRADES) AUTO_BY_ID[u.id] = u;

function weaponLevelDesc(id, nextLevel) {
  if (id === 'pistol') return nextLevel >= 4 ? '伤害提升，弹道额外穿透 +1' : '伤害 +22%，射速 +10%';
  if (id === 'triple') return nextLevel === 3 ? '扇形弹道 +1 发（4 连）' : '伤害 +22%，射速 +10%';
  if (id === 'boomerang') return nextLevel === 3 ? '回旋奶泡 +1 枚（2 枚）' : '伤害 +22%，射速 +10%';
  if (id === 'spray') return nextLevel === 3 ? '喷出粘液 +1 团，扇面更宽' : '伤害 +22%，射速 +10%';
  if (id === 'bounce') return nextLevel === 3 ? '弹射次数 +1，弹射距离 +40' : '伤害 +22%，射速 +10%';
  return '伤害 +22%，射速 +10%';
}

function makeWeaponCard(def, kind, level, nextLevel, desc, tag) {
  return {
    id: kind === 'weapon' ? 'w:' + def.id : kind === 'weaponUp' ? 'wup:' + def.id : 'wevo:' + def.id,
    name: kind === 'evolve' ? def.evoName : def.name,
    desc: desc, color: def.color, accent: def.accent, icon: def.icon,
    level: level, nextLevel: nextLevel, max: kind === 'evolve' ? 5 : 4,
    repeatable: false, kind: kind, tag: tag || ('w_' + def.id),
  };
}

function makeStaticCard(def, state) {
  const lv = state.upgrades[def.id] || 0;
  const nextLevel = lv + 1;
  const desc = typeof def.desc === 'function' ? def.desc(nextLevel) : def.desc;
  return {
    id: def.id, name: def.name, desc: desc, color: def.color, accent: def.accent, icon: def.icon,
    level: lv, nextLevel: nextLevel, max: def.max, repeatable: !!def.repeatable, kind: 'passive', tag: def.tag || def.id,
  };
}

// 选卡预告：只有选下这张卡会让组合从「未激活」变为「激活」时才返回，不修改状态、不消耗随机数
export function previewSynergyForCard(state, card) {
  if (!state || !card) return null;
  let req = null;
  if (card.kind === 'weapon' || card.kind === 'weaponUp' || card.kind === 'evolve') {
    const wid = card.id.indexOf('w:') === 0 ? card.id.slice(2) : card.id.indexOf('wup:') === 0 ? card.id.slice(4) : card.id.slice(5);
    req = ['weapon', wid];
  } else if (card.kind === 'passive' && UPGRADE_BY_ID[card.id]) {
    req = ['passive', card.id];
  }
  if (!req) return null;
  for (const s of SYNERGIES) {
    if (synergyActive(state, s.id)) continue; // 已生效的组合，普通升阶不再重复提示首次激活
    const other = (s.a[0] === req[0] && s.a[1] === req[1]) ? s.b
      : (s.b[0] === req[0] && s.b[1] === req[1]) ? s.a : null;
    if (!other || !reqMet(state, other)) continue;
    return { id: s.id, name: s.name, short: s.short, desc: s.desc };
  }
  return null;
}

// 为卡面标注可触发的武器×被动组合（复用同一判定来源）
function attachCardSynergies(state, list) {
  for (const c of list) {
    const syn = previewSynergyForCard(state, c);
    if (syn) c.synergy = syn;
  }
  return list;
}

// 结算复盘：本局最终激活的组合 + 至多一条可成型的“下局试试”提示（复用同一组合判定）
export function getSynergyReview(state) {
  if (!state || !state.player) return { active: [], hint: null };
  const active = [];
  for (const s of SYNERGIES) {
    if (synergyActive(state, s.id)) active.push({ id: s.id, name: s.name, desc: s.desc });
  }
  let hint = null;
  for (const s of SYNERGIES) {
    if (synergyActive(state, s.id)) continue;
    const aOn = reqMet(state, s.a);
    const bOn = reqMet(state, s.b);
    if (aOn === bOn) continue; // 只持有一个有效组件才算“未成组”
    const missing = aOn ? s.b : s.a;
    // 装备槽冲突：已有 2 把武器且缺的是另一把武器时，本局不可能成型，不提示
    if (missing[0] === 'weapon' && state.player.weapons.length >= 2) continue;
    const nameOf = (req) => req[0] === 'weapon' ? (WEAPONS[req[1]] ? WEAPONS[req[1]].name : req[1]) : (UPGRADE_BY_ID[req[1]] ? UPGRADE_BY_ID[req[1]].name : req[1]);
    hint = '下局试试：' + nameOf(s.a) + '＋' + nameOf(s.b);
    break;
  }
  return { active, hint };
}

function makeSkillCard(skill) {
  if (skill === 'roll') {
    return {
      id: 'skill_roll', name: '笑到打滚', desc: '解锁主动技能：向前翻滚并释放多圈笑声波纹，清除弹幕', color: '#FFD43B', accent: '#FF8A5C', icon: 'joy',
      level: 0, nextLevel: 1, max: 1, repeatable: false, kind: 'skill', tag: 'skill_roll',
    };
  }
  return {
    id: 'skill_ult', name: '大笑震波', desc: '解锁主动技能：蓄力后释放大范围冲击波，清场并重创 Boss', color: '#FF9B4A', accent: '#FF6B7A', icon: 'rage',
    level: 0, nextLevel: 1, max: 1, repeatable: false, kind: 'skill', tag: 'skill_ult',
  };
}

function makeAutoModuleCard() {
  return {
    id: 'auto_module', name: '自动攻击模块', desc: '升级强化：选中后自动开火，无需按住攻击键，优先打附近敌人（射速稍慢、伤害较低、Combo 收益减半）', color: '#BFF3FF', accent: '#58B7FF', icon: 'guard',
    level: 0, nextLevel: 1, max: 1, repeatable: false, kind: 'auto', tag: 'auto_module',
  };
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

export function rollUpgradeChoices(state, count = 3) {
  const p = state.player;
  const rng = state.rng;
  // 第一次升级：当前主武器强化/进化 + 1 把随机副武器 + 1 个通用强化，避免三张全是武器
  if (!state.firstUpgradeDone) {
    const firstCards = [];
    const owned = p.weapons[0];
    if (owned && WEAPONS[owned.id]) {
      const def = WEAPONS[owned.id];
      if (owned.evo) {
        // 已有进化武器时不重复给进化卡，直接补副武器
      } else if (owned.level >= 4) {
        firstCards.push(makeWeaponCard(def, 'evolve', 4, 5, '进化：' + def.evoDesc, 'evo_' + owned.id));
      } else {
        firstCards.push(makeWeaponCard(def, 'weaponUp', owned.level, owned.level + 1, 'Lv.' + owned.level + ' → ' + (owned.level + 1) + '：' + weaponLevelDesc(owned.id, owned.level + 1), 'wup_' + owned.id));
      }
    }
    const ownedIds = p.weapons.map((w) => w.id);
    const freshIds = shuffle(WEAPON_ORDER.filter((id) => ownedIds.indexOf(id) === -1), rng);
    if (freshIds.length && firstCards.length < 2) {
      const def = WEAPONS[freshIds[0]];
      firstCards.push(makeWeaponCard(def, 'weapon', 0, 1, def.desc + '（副武器：与主武器同时开火）', 'weapon_' + freshIds[0]));
    }
    // 第三张给通用强化（前期简单直接提升战力）
    const support = [];
    for (const def of UPGRADES) {
      const lv = state.upgrades[def.id] || 0;
      if (lv < def.max) support.push(makeStaticCard(def, state));
    }
    shuffle(support, rng);
    if (support.length) firstCards.push(support[0]);
    return attachCardSynergies(state, firstCards.slice(0, count));
  }
  const rareMode = (state.pendingRare || 0) > 0;
  const cards = [];
  const pushCard = (c) => { if (c) cards.push(c); };
  // 已拥有武器：升级 / 进化
  for (const w of p.weapons) {
    const def = WEAPONS[w.id];
    if (!def) continue;
    if (w.evo) continue;
    if (w.level >= 4) {
      pushCard(makeWeaponCard(def, 'evolve', 4, 5, '进化：' + def.evoDesc, 'evo_' + w.id));
    } else {
      pushCard(makeWeaponCard(def, 'weaponUp', w.level, w.level + 1, 'Lv.' + w.level + ' → ' + (w.level + 1) + '：' + weaponLevelDesc(w.id, w.level + 1), 'wup_' + w.id));
    }
  }
  // 第二把武器（最多 2 把）
  if (p.weapons.length < 2) {
    const owned = p.weapons.map((w) => w.id);
    const fresh = WEAPON_ORDER.filter((id) => owned.indexOf(id) === -1);
    if (fresh.length) {
      const id = fresh[Math.floor(rng() * fresh.length)];
      const def = WEAPONS[id];
      pushCard(makeWeaponCard(def, 'weapon', 0, 1, def.desc + '（副武器）', 'new_weapon'));
    }
  }
  // 主动技能改为升级自动解锁（3 级打滚 / 6 级震波），不再出现在升级三选一里
  // 自动攻击模块：稀有，不是每局必出
  if (p.autoModule <= 0) {
    if (rareMode || (state.level >= 2 && rng() < 0.28)) pushCard(makeAutoModuleCard());
  } else {
    // 自动锁定强化最多随机出 1 张，避免挤占武器与趣味增益的卡位
    const autoPool = [];
    for (const def of AUTO_UPGRADES) {
      const lv = state.upgrades[def.id] || 0;
      if (lv >= def.max) continue;
      const desc = typeof def.desc === 'function' ? def.desc(lv + 1) : def.desc;
      autoPool.push({ id: def.id, name: def.name, desc: desc, color: def.color, accent: def.accent, icon: def.icon, level: lv, nextLevel: lv + 1, max: def.max, repeatable: false, kind: 'auto', tag: def.tag });
    }
    if (autoPool.length && (rareMode || rng() < 0.32)) {
      pushCard(autoPool[Math.floor(rng() * autoPool.length)]);
    }
  }
  // 通用被动
  for (const def of UPGRADES) {
    const lv = state.upgrades[def.id] || 0;
    if (lv < def.max) pushCard(makeStaticCard(def, state));
  }
  const isWeaponish = (c) => c.kind === 'evolve' || c.kind === 'weaponUp' || c.kind === 'weapon';
  let picked = [];
  if (rareMode) {
    // 稀有池：优先进化、技能解锁、自动模块与核心强化；同样最多 1 张武器卡
    const priority = ['evolve', 'weaponUp', 'skill', 'auto', 'passive'];
    const rarePool = cards.filter((c) => c.kind !== 'weapon');
    shuffle(rarePool, rng);
    rarePool.sort((a, b) => {
      const pa = priority.indexOf(a.kind), pb = priority.indexOf(b.kind);
      const wa = a.kind === 'evolve' ? 0 : a.kind === 'auto' ? 1 : 2;
      const wb = b.kind === 'evolve' ? 0 : b.kind === 'auto' ? 1 : 2;
      return wa - wb || pa - pb;
    });
    let rareWeapon = 0;
    for (const c of rarePool) {
      if (picked.length >= count) break;
      if (picked.some((x) => x.tag === c.tag)) continue;
      if (isWeaponish(c)) {
        if (rareWeapon >= 1) continue;
        rareWeapon += 1;
      }
      picked.push(c);
    }
  } else {
    // 武器卡（升级/进化/新副武器）每次最多出 1 张，避免三选一全是武器；
    // 概率随等级逐渐降低：前期稍高、后期以通用强化与技能为主
    const weaponCards = cards.filter(isWeaponish);
    const otherPool = shuffle(cards.filter((c) => !isWeaponish(c)), rng);
    // 仅「自动攻击模块」本身优先占一个卡位，保证它能被选到；后续自动锁定强化不抢卡位
    otherPool.sort((a, b) => (a.kind === 'auto' && a.id === 'auto_module' ? 0 : 1) - (b.kind === 'auto' && b.id === 'auto_module' ? 0 : 1));
    const evolveCard = weaponCards.find((c) => c.kind === 'evolve');
    let weaponPick = null;
    if (evolveCard) {
      weaponPick = evolveCard; // 武器 Lv4 后优先出进化卡
    } else if (weaponCards.length) {
      // 每次最多 1 张武器卡，但保持稳定出现，让武器与趣味增益都有得选
      const chance = state.level <= 2 ? 0.75 : state.level <= 5 ? 0.60 : state.level <= 10 ? 0.50 : 0.42;
      if (rng() < chance) {
        const upCards = weaponCards.filter((c) => c.kind === 'weaponUp');
        const newCards = weaponCards.filter((c) => c.kind === 'weapon');
        if (upCards.length && (rng() < 0.78 || !newCards.length)) weaponPick = upCards[Math.floor(rng() * upCards.length)];
        else if (newCards.length) weaponPick = newCards[0];
        else weaponPick = upCards[Math.floor(rng() * upCards.length)];
      }
    }
    if (weaponPick) picked.push(weaponPick);
    const used = {};
    for (const c of picked) used[c.tag] = true;
    for (const c of otherPool) {
      if (picked.length >= count) break;
      if (used[c.tag]) continue;
      picked.push(c); used[c.tag] = true;
    }
    for (const c of otherPool) {
      if (picked.length >= count) break;
      if (picked.indexOf(c) === -1) picked.push(c);
    }
    // 每 5 级保底一张金色机制卡（闪电/新星/复活/环绕/护体/感染），让构筑更有质变
    if (state.level % 5 === 0) {
      const goldIds = ['thunder', 'nova', 'revive', 'orbit', 'guard', 'infect'];
      const hasGold = picked.some((c) => c.kind === 'evolve' || goldIds.indexOf(c.id) !== -1);
      if (!hasGold) {
        const pool = goldIds.filter((id) => (state.upgrades[id] || 0) < (UPGRADE_BY_ID[id] ? UPGRADE_BY_ID[id].max : 1));
        if (pool.length) {
          shuffle(pool, rng);
          const gc = makeStaticCard(UPGRADE_BY_ID[pool[0]], state);
          gc.gold = true;
          let idx = -1;
          for (let i = picked.length - 1; i >= 0; i--) { if (!isWeaponish(picked[i])) { idx = i; break; } }
          if (idx < 0) idx = picked.length - 1;
          if (idx >= 0) picked[idx] = gc;
        }
      }
    }
  }
  let fi = 0;
  while (picked.length < count && fi < FALLBACKS.length) picked.push(makeStaticCard(FALLBACKS[fi++], state));
  while (picked.length < count) picked.push(makeStaticCard(FALLBACKS[FALLBACKS.length - 1], state));
  return attachCardSynergies(state, picked.slice(0, count));
}

// 每局一次免费换牌：仅普通升级三选一可用（首升 / 每 5 级机制卡保底轮 / Boss 奖励轮禁用）
export function canRerollUpgrade(state) {
  if (!state || state.phase !== 'running' || !hasPendingChoices(state)) return false;
  if (!state.firstUpgradeDone) return false;
  if ((state.pendingRare || 0) > 0) return false;
  if (state.level % 5 === 0) return false;
  return (state.rerollsLeft || 0) > 0;
}

// 免费换牌：保持现有合法候选、上限与排重规则；优先换出至少一张不同的牌，
// 无法组成不同合法三选一时返回 null（保持原牌、不扣次数）。不改动升级次数/血量/分数。
export function rerollUpgradeChoices(state, currentChoices, count = 3) {
  if (!canRerollUpgrade(state)) return null;
  const cur = Array.isArray(currentChoices) ? currentChoices : [];
  const curIds = new Set(cur.map((c) => c.id));
  let next = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const cand = rollUpgradeChoices(state, count);
    if (cand.some((c) => !curIds.has(c.id))) { next = cand; break; }
  }
  if (!next) return null;
  state.rerollsLeft = Math.max(0, (state.rerollsLeft || 0) - 1);
  return next;
}

function consumePendingChoice(state) {
  if ((state.pendingRare || 0) > 0) state.pendingRare -= 1;
  else state.pendingLevelUps = Math.max(0, (state.pendingLevelUps || 0) - 1);
}

export function applyUpgrade(state, id) {
  const p = state.player;
  let name = '';
  let lv = 0;
  let kind = 'passive';
  if (id.indexOf('w:') === 0) {
    const wid = id.slice(2);
    const def = WEAPONS[wid];
    if (!def || p.weapons.length >= 2 || p.weapons.some((w) => w.id === wid)) return false;
    const slot = p.weapons.length;
    p.weapons.push({ id: wid, level: 1, evo: false, cd: 0.1 });
    state.firstUpgradeDone = true;
    state.upgrades[id] = 1;
    lv = 1; name = def.name; kind = 'weapon';
    state.events.push({ type: 'weaponGet', weapon: wid, name: def.name, slot: slot });
  } else if (id.indexOf('wup:') === 0) {
    const wid = id.slice(4);
    const w = p.weapons.find((x) => x.id === wid);
    if (!w || w.evo || w.level >= 4) return false;
    w.level += 1; lv = w.level; name = WEAPONS[wid].name; kind = 'weaponUp';
    state.upgrades[id] = lv;
  } else if (id.indexOf('wevo:') === 0) {
    const wid = id.slice(5);
    const w = p.weapons.find((x) => x.id === wid);
    if (!w || w.evo || w.level < 4) return false;
    w.evo = true; w.level = 5; lv = 5; name = WEAPONS[wid].evoName; kind = 'evolve';
    state.upgrades[id] = 1;
    state.events.push({ type: 'evolve', weapon: wid, name: name, x: p.x, y: p.y });
  } else if (id === 'skill_roll') {
    if (p.rollUnlocked) return false;
    p.rollUnlocked = true; p.rollCd = 0; lv = 1; name = '笑到打滚'; kind = 'skill';
    state.upgrades[id] = 1;
    state.events.push({ type: 'skillUnlock', skill: 'roll', name: name });
  } else if (id === 'skill_ult') {
    if (p.ultUnlocked) return false;
    p.ultUnlocked = true; p.ultCd = 0; lv = 1; name = '大笑震波'; kind = 'skill';
    state.upgrades[id] = 1;
    state.events.push({ type: 'skillUnlock', skill: 'ult', name: name });
  } else if (id === 'auto_module') {
    if (p.autoModule > 0) return false;
    p.autoModule = 1; p.autoCd = 0.2; lv = 1; name = '自动攻击模块'; kind = 'auto';
    state.upgrades[id] = 1;
  } else if (AUTO_BY_ID[id]) {
    const def = AUTO_BY_ID[id];
    const cur = state.upgrades[id] || 0;
    if (p.autoModule <= 0 || cur >= def.max) return false;
    def.apply(p); lv = cur + 1; name = def.name; kind = 'auto';
    state.upgrades[id] = lv;
  } else {
    const def = UPGRADE_BY_ID[id] || FALLBACKS.find((d) => d.id === id);
    if (!def) return false;
    const cur = state.upgrades[def.id] || 0;
    if (!def.repeatable && cur >= def.max) return false;
    const wasFull = p.hp >= p.maxHp;
    def.apply(p, state);
    if (def.id !== 'thick' && def.id !== 'milk' && def.id !== 'snack') {
      p.hp = Math.min(p.maxHp, p.hp + 6);
    } else if (def.id === 'thick' && (wasFull || p.hp > p.maxHp)) {
      p.hp = Math.min(p.maxHp, p.hp);
    }
    lv = cur + 1; name = def.name; kind = 'passive';
    state.upgrades[def.id] = lv;
    state.events.push({ type: 'upgrade', id: def.id, name: def.name, level: lv, kind: kind });
    autoUnlockSkills(state);
    consumePendingChoice(state);
    return true;
  }
  // 武器/技能/自动模块通用回血与事件
  if (kind === 'weapon' || kind === 'weaponUp' || kind === 'evolve' || kind === 'skill' || kind === 'auto') {
    p.hp = Math.min(p.maxHp, p.hp + 6);
  }
  state.events.push({ type: 'upgrade', id: id, name: name, level: lv, kind: kind });
  state.firstUpgradeDone = true;
  autoUnlockSkills(state);
  consumePendingChoice(state);
  return true;
}

// ---------------- 敌人生成与精英词缀 ----------------
function scaleHp(state) {
  const m = state.time / 60;
  return 1 + m * 0.40 + m * m * 0.020;
}
function scaleDmg(state) {
  return 1 + Math.min(1.1, (state.time / 300) * 0.55);
}
function scaleSpeed(state) {
  return 1 + Math.min(0.32, state.time / 720 * 0.32);
}

function pickSpawnPoint(state) {
  const p = state.player;
  const rx = 520, ry = 900;
  let best = null, bestScore = -1;
  for (let attempt = 0; attempt < 10; attempt++) {
    const ang = state.rng() * Math.PI * 2;
    const k = 1 + state.rng() * 0.16;
    const x = p.x + Math.cos(ang) * rx * k;
    const y = p.y + Math.sin(ang) * ry * k;
    const off = Math.max(Math.abs(x - p.x) / 430, Math.abs(y - p.y) / 830);
    if (off >= 1) {
      let blocked = false;
      for (const o of state.obstacles) {
        const rr = o.r + 34;
        if (dist2(x, y, o.x, o.y) < rr * rr) { blocked = true; break; }
      }
      if (!blocked) return { x, y };
    }
    if (off > bestScore) { bestScore = off; best = { x, y }; }
  }
  return best || { x: p.x + 460, y: p.y };
}

export function spawnEnemy(state, type, x, y, opts = {}) {
  const def = ENEMY_DEFS[type];
  if (!def) return null;
  const isBoss = !!def.boss;
  if (!isBoss && !def.clone && state.enemies.length >= MAX_ENEMIES + 6) return null;
  const hpMul = isBoss || def.clone ? 1 : scaleHp(state);
  const dmgMul = isBoss ? 1 : scaleDmg(state);
  const smallMul = opts.small ? 0.62 : 1;
  let maxHp = Math.round(def.hp * hpMul * (opts.small ? 0.35 : 1));
  if (opts.elite && !def.noElite) maxHp = Math.round(maxHp * 2.35);
  const pInit = state.player;
  const fdx0 = pInit ? pInit.x - x : 0, fdy0 = pInit ? pInit.y - y : 1;
  const fl0 = Math.hypot(fdx0, fdy0) || 1;
  const e = {
    id: state.nextId++, type, x, y, r: def.r * smallMul, hp: maxHp, maxHp: maxHp,
    speed: def.speed * (isBoss ? 1 : scaleSpeed(state)) * (opts.elite ? 1.08 : 1) * (opts.small ? 1.18 : 1),
    dmg: def.dmg * dmgMul * (opts.elite ? 1.45 : 1),
    xp: Math.max(1, Math.round(def.xp * (opts.elite && !def.noElite ? 1.6 : 1))), score: def.score * (opts.elite ? 2.6 : 1) * (opts.small ? 0.4 : 1),
    boss: isBoss, elite: !!opts.elite && !def.noElite && !def.boss, affixes: [], shield: 0, shieldMax: 0,
    phase: state.rng() * Math.PI * 2, anim: state.rng() * 3,
    hitFlash: 0, squashT: 0, orbitHitCd: 0, kx: 0, ky: 0, castT: 0,
    mode: 'idle', modeT: 0, modeDur: 0, cd: 0.8 + state.rng() * 1.4, aimAngle: 0, tx: x, ty: y,
    shootTimer: 1.2 + state.rng() * 1.2, touchCd: 0, dead: false,
    enraged: false, faceX: fdx0 / fl0, faceY: fdy0 / fl0, spawnPop: opts.pop === false ? 0 : 0.25,
    slowT: 0, slowMul: 1, burnT: 0, burnDps: 0, burnTickT: 0, sprayT: 0, sprayDps: 0, boostT: 0,
    blessed: false, blessT: 0, summon: !!opts.summon, summoned: !!opts.summoned,
    small: !!opts.small, clone: !!opts.clone, invulnT: 0, entranceT: 0, blinkT: 3 + state.rng() * 3,
    orbitAng: state.rng() * Math.PI * 2, orbitDir: state.rng() < 0.5 ? -1 : 1,
    act: null, bossT: 0, jumpH: 0, vulnerableT: 0, guardFlash: 0, cloneT: opts.clone ? 6.5 : 0,
    noSplit: !!opts.noSplit, eatTimer: 2.4,
    knockLeft: 0, knockIndex: 0, knockTimer: 0, dashLeft: 0, trailT: 0, landT: 0,
    cryLeft: 0, cryTimer: 0, bashHit: false,
  };
  if (e.elite) {
    const pool = AFFIXES.map((a) => a.id);
    shuffle(pool, state.rng);
    if (Array.isArray(opts.affixes) && opts.affixes.length) {
      e.affixes = opts.affixes.filter((a) => pool.indexOf(a) !== -1).slice(0, 2);
    }
    if (!e.affixes || !e.affixes.length) {
      const n = state.rng() < 0.45 ? 2 : 1;
      e.affixes = pool.slice(0, n);
    }
    if (e.affixes.indexOf('armor') !== -1) {
      e.shieldMax = Math.round(e.maxHp * 0.45);
      e.shield = e.shieldMax;
    }
  }
  if (isBoss) {
    e.cd = 2.2;
    e.bossCd = { a: 3.0, b: 5.0, c: 7.5, d: 8.5 };
    e.act = null;
    e.entranceT = 1.6;
    e.invulnT = 1.6;
  }
  state.enemies.push(e);
  return e;
}

// Boss 出场：预警 1.8 秒 → 登场动画 → 独立血条
function updateBossSchedule(state, dt) {
  if (state.boss) { state.bossTime += dt; return; }
  if (state.bossWarn) {
    state.bossWarn.t -= dt;
    if (state.bossWarn.t <= 0) {
      const w = state.bossWarn;
      state.bossWarn = null;
      actuallySpawnBoss(state, w);
    }
    return;
  }
  if (state.time >= state.nextBossAt) {
    const last = state.bossHistory.length ? state.bossHistory[state.bossHistory.length - 1] : null;
    let idx = state.bossHistory.length % 3;
    if (BOSS_ORDER[idx] === last) idx = (idx + 1) % 3;
    const type = BOSS_ORDER[idx];
    const p = state.player;
    const x = p.x + (state.rng() - 0.5) * 260;
    let y = p.y - 660;
    if (Math.abs(y - p.y) < 480) y = p.y + 660;
    state.bossWarn = { type: type, t: 1.8, x: x, y: y };
    state.events.push({ type: 'bossWarn', boss: type, name: BOSS_NAMES[type], x: x, y: y, t: 1.8 });
    state.shake = Math.max(state.shake, 8);
  }
}

function actuallySpawnBoss(state, warn) {
  const type = warn.type;
  const boss = spawnEnemy(state, type, warn.x, warn.y);
  if (!boss) { state.nextBossAt = state.time + 8; return; }
  const kills = state.bossKills;
  const tier = kills + 1;
  const hpMul = (1 + kills * 0.35) * (1 + Math.min(0.35, state.time / 900 * 0.25));
  boss.maxHp = Math.round(boss.maxHp * hpMul);
  boss.hp = boss.maxHp;
  boss.dmg *= scaleDmg(state) * (1 + kills * 0.08);
  boss.speed *= 1 + Math.min(0.25, kills * 0.05);
  boss.tier = tier;
  boss.spawnPop = 0;
  state.boss = boss;
  state.bossSpawned = true;
  state.bossDefeated = false;
  state.bossTime = 0;
  state.shake = 16;
  state.events.push({ type: 'bossSpawn', boss: type, name: BOSS_NAMES[type], x: boss.x, y: boss.y, tier: tier });
  // 后续 Boss 节奏：首次 90s → 第二次 210s → 第三次 360s → 之后每 132s
  if (kills === 0) state.nextBossAt = BOSS_SECOND_AT;
  else if (kills === 1) state.nextBossAt = BOSS_THIRD_AT;
  else state.nextBossAt = state.time + BOSS_INTERVAL;
}

// 刷新权重：常见脆皮怪大量出现，中级怪（外星人/大肥鱼）较少出现，刀盾狗保持中等偏少
const ENEMY_SPAWN_WEIGHT = {
  stickman: 3.6,
  sharkshoe: 3.4,
  bananacat: 3.6,
  kangaroo: 3.0,
  alien: 0.6,
  bigfish: 0.55,
  shielddog: 0.9,
};

function randomWaveEnemy(state) {
  const t = state.time;
  const biome = state.biome || 0;
  const list = unlockedEnemies(t);
  const prefer = BIOMES[biome] ? BIOMES[biome].enemy : 'bigfish';
  const weights = [];
  let total = 0;
  for (const type of list) {
    const base = ENEMY_SPAWN_WEIGHT[type] || 1;
    let w = base;
    // 生态偏好只做小幅倾斜，不改变“常见怪多、中级怪少”的整体分布
    if (type === prefer) w += base * 0.25;
    weights.push([type, w]); total += w;
  }
  let acc = state.rng() * total;
  for (const p of weights) { acc -= p[1]; if (acc <= 0) return p[0]; }
  return list[0];
}

function eliteChance(state) {
  let c = 0.012 + (state.heatTier || 0) * 0.016;
  if (state.time >= 90) c += 0.014;
  if (state.time >= 180) c += 0.016;
  if (state.event && state.event.kind === 'eliteInvasion' && state.event.spawned) c += 0.32;
  return Math.min(0.45, c);
}

function spawnWaveEnemy(state, opts = {}) {
  const pt = pickSpawnPoint(state);
  const type = opts.type || randomWaveEnemy(state);
  const def = ENEMY_DEFS[type];
  let elite = !!opts.elite;
  if (!elite && !opts.noElite && def && !def.noElite && !def.boss && state.rng() < eliteChance(state)) elite = true;
  const e = spawnEnemy(state, type, pt.x, pt.y, { elite: elite, summon: !!opts.summon });
  if (e && e.elite) state.events.push({ type: 'eliteSpawn', x: e.x, y: e.y, enemyType: type });
  return e;
}

// ---------------- 特殊热梗事件（不暂停、不切关卡） ----------------
const EVENT_DEFS = {
  cry: { name: '急哭事件', sub: '大量外星人你已急哭出现，走位躲开追踪弹！', dur: 9, tone: 'coral' },
  banana: { name: '香蕉危机', sub: '香蕉猫数量暴增，小心它们留下的香蕉皮！', dur: 9, tone: 'cream' },
  shark: { name: '鲨鱼突袭', sub: '耐克鲨鱼从地图边缘高速冲入，看准路径预警！', dur: 10, tone: 'coral' },
  kangaroo: { name: '袋鼠派对', sub: '一群粉嘟嘟袋鼠连续跳跃攻击，别站原地！', dur: 10, tone: 'cream' },
  frenzy: { name: '怪物暴走', sub: '怪物移速与生成密度提高，击杀奖励也更高！', dur: 10, tone: 'coral' },
  eliteInvasion: { name: '精英入侵', sub: '精英怪出现概率大幅提升，小心词缀！', dur: 11, tone: 'teal' },
};

export function triggerEvent(state) {
  const t = state.time;
  let kinds = ['cry', 'banana', 'shark', 'kangaroo', 'frenzy'];
  if (t >= 75) kinds.push('eliteInvasion');
  // 避免连续重复同一事件
  if (state.lastEventKind && kinds.length > 1) kinds = kinds.filter((k) => k !== state.lastEventKind);
  const kind = kinds[Math.floor(state.rng() * kinds.length)];
  const def = EVENT_DEFS[kind];
  state.lastEventKind = kind;
  state.eventsTriggered += 1;
  state.nextEventAt = t + 46 + state.rng() * 18;
  state.event = { kind: kind, t: def.dur + 0.9, dur: def.dur, warnT: 0.9, spawned: false, rewardGiven: false };
  state.events.push({ type: 'eventStart', kind: kind, name: def.name, sub: def.sub, dur: def.dur + 0.9, tone: def.tone });
}

function spawnEventWave(state, kind) {
  const p = state.player;
  const list = unlockedEnemies(state.time);
  if (kind === 'cry') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + state.rng() * 0.4;
      const d = 460 + state.rng() * 150;
      spawnEnemy(state, 'alien', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 1.25);
    }
  } else if (kind === 'banana') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const d = 400 + state.rng() * 140;
      spawnEnemy(state, 'bananacat', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 1.2);
    }
  } else if (kind === 'shark') {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + state.rng() * 0.5;
      const d = 720;
      const e = spawnEnemy(state, 'sharkshoe', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 1.2);
      if (e) { e.boostT = 1.2; e.cd = 0.5 + i * 0.15; }
    }
  } else if (kind === 'kangaroo') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const d = 420 + state.rng() * 120;
      const e = spawnEnemy(state, 'kangaroo', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 1.2);
      if (e) e.cd = 0.4 + i * 0.18;
    }
  } else if (kind === 'eliteInvasion') {
    for (let i = 0; i < 2; i++) {
      const type = list[Math.floor(state.rng() * list.length)];
      spawnWaveEnemy(state, { type: type, elite: true });
    }
  }
  state.events.push({ type: 'eventWave', kind: kind });
}

function updateEvents(state, dt) {
  if (!state.event) {
    if (state.time >= state.nextEventAt && state.time > 20 && !state.boss && !state.bossWarn) triggerEvent(state);
    return;
  }
  const ev = state.event;
  ev.t -= dt;
  if (!ev.spawned) {
    ev.warnT -= dt;
    if (ev.warnT <= 0) {
      ev.spawned = true;
      spawnEventWave(state, ev.kind);
    }
  }
  if (ev.t <= 0) {
    // 结束反馈 + 奖励
    if (!ev.rewardGiven) {
      ev.rewardGiven = true;
      const p = state.player;
      const mult = heatScoreMult(state);
      const bonus = Math.round(400 * mult);
      state.score += bonus;
      const a = state.rng() * Math.PI * 2;
      dropPickup(state, p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 150, 'supply', 1);
      for (let i = 0; i < 3; i++) dropPickup(state, p.x + (state.rng() - 0.5) * 180, p.y + (state.rng() - 0.5) * 180, 'xp', 2);
      state.events.push({ type: 'eventEnd', kind: ev.kind, name: EVENT_DEFS[ev.kind].name, bonus: bonus });
    }
    state.event = null;
  }
}

// ---------------- 世界坐标风暴 ----------------
function updateStorm(state, dt) {
  const p = state.player;
  if (!state.storm) {
    if (state.time >= state.nextStormAt && !state.bossWarn) {
      const cx = p.x + (state.rng() - 0.5) * 180;
      const cy = p.y + (state.rng() - 0.5) * 180;
      state.stormCount += 1;
      state.storm = {
        phase: 'warn', t: 0, warn: STORM_WARN, dur: STORM_DUR, x: cx, y: cy,
        r0: 860, r1: 330, r: 860, tickT: 0, warnedSecond: 0, huntersSpawned: false,
      };
      state.events.push({ type: 'stormWarn', x: cx, y: cy, warn: STORM_WARN, count: state.stormCount });
    }
    return;
  }
  const st = state.storm;
  st.t += dt;
  if (st.phase === 'warn') {
    st.r = st.r0;
    if (st.t >= st.warn) {
      st.phase = 'active';
      st.t = 0;
      // 风暴区域内奖励：高价值经验、补给、隐藏强化、精英怪
      dropPickup(state, st.x, st.y, 'relic', 1);
      dropPickup(state, st.x + 90, st.y + 40, 'supply', 1);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + state.rng() * 0.5;
        dropPickup(state, st.x + Math.cos(a) * 120, st.y + Math.sin(a) * 120, 'xp', 4);
      }
      const list = unlockedEnemies(state.time);
      const type = list[Math.floor(state.rng() * list.length)];
      const elite = spawnEnemy(state, type, st.x + 60, st.y - 40, { elite: true });
      if (elite) state.events.push({ type: 'eliteSpawn', x: elite.x, y: elite.y, enemyType: type });
      // 风暴追猎者：你已急哭猎手（数量随风暴次数增加，最多 4）
      const hunterCount = Math.min(4, 2 + Math.floor((state.stormCount - 1) / 2));
      for (let i = 0; i < hunterCount; i++) {
        const a = (i / hunterCount) * Math.PI * 2 + state.rng() * 0.4;
        const hx = st.x + Math.cos(a) * 260;
        const hy = st.y + Math.sin(a) * 260;
        const h = spawnEnemy(state, 'hunter', hx, hy);
        if (h) { h.cd = 1.0 + i * 0.35; h.spawnPop = 0.25; }
      }
      st.huntersSpawned = true;
      state.events.push({ type: 'stormStart', x: st.x, y: st.y, r0: st.r0, r1: st.r1, dur: st.dur, count: state.stormCount, hunters: hunterCount });
      state.shake = Math.max(state.shake, 12);
    }
    return;
  }
  // active：世界坐标固定的收缩安全区
  const prog = clamp(st.t / st.dur, 0, 1);
  const ease = 1 - Math.pow(1 - prog, 2.2);
  st.r = st.r0 + (st.r1 - st.r0) * ease;
  const d = Math.hypot(p.x - st.x, p.y - st.y);
  if (d > st.r) {
    st.tickT -= dt;
    if (st.tickT <= 0) {
      st.tickT = 0.85;
      const ok = damagePlayer(state, 6 * scaleDmg(state), st.x, st.y);
      if (ok) state.events.push({ type: 'stormPollute', x: p.x, y: p.y });
    }
  } else {
    st.tickT = Math.min(st.tickT, 0.35);
  }
  if (st.t >= st.dur) {
    state.stormsSurvived += 1;
    state.nextStormAt = state.time + STORM_INTERVAL;
    state.events.push({ type: 'stormEnd', x: st.x, y: st.y, survived: state.stormsSurvived });
    state.storm = null;
  }
}

// ---------------- 地面危险区 / Boss 技能落点 ----------------
export function addHazard(state, h) {
  const hz = Object.assign({
    id: state.nextId++, warn: 0.9, dur: 0.9, dps: 12, r: 100, kind: 'slam', friendly: false,
    burst: true, hitDone: false, active: false, tickT: 0, dead: false, color: '#FF7A5C',
  }, h);
  hz.warn = Math.max(0, h.warn !== undefined ? h.warn : 0.9);
  hz.dur = hz.burst ? 0.16 : Math.max(0.2, h.dur !== undefined ? h.dur : (h.t !== undefined ? h.t : 0.9));
  hz.warnLeft = hz.warn;
  hz.activeLeft = hz.dur;
  hz.t = hz.warnLeft + hz.activeLeft;
  state.hazards.push(hz);
  return hz;
}

function activateHazard(state, h) {
  if (h.active) return;
  h.active = true;
  const p = state.player;
  state.events.push({ type: 'hazardStart', x: h.x, y: h.y, radius: h.r, hzKind: h.kind, friendly: !!h.friendly, burst: !!h.burst });
  if (h.burst) {
    if (h.friendly) {
      for (const e of state.enemies) {
        if (e.dead) continue;
        if (dist2(e.x, e.y, h.x, h.y) <= (h.r + e.r * 0.7) * (h.r + e.r * 0.7)) {
          damageEnemy(state, e, h.dps, { source: h.kind, kx: (e.x - h.x) / (Math.hypot(e.x - h.x, e.y - h.y) || 1), ky: (e.y - h.y) / (Math.hypot(e.x - h.x, e.y - h.y) || 1), knock: 220 });
        }
      }
      damageBreakablesInRadius(state, h.x, h.y, h.r, h.dps, h.kind);
    } else if (!h.hitDone) {
      h.hitDone = true;
      if (dist2(p.x, p.y, h.x, h.y) <= (h.r + p.r * 0.3) * (h.r + p.r * 0.3)) {
        damagePlayer(state, h.dps * scaleDmg(state), h.x, h.y);
      }
    }
    state.events.push({ type: 'hazardBurst', x: h.x, y: h.y, radius: h.r, hzKind: h.kind, friendly: !!h.friendly });
  }
}

function updateHazards(state, dt) {
  const p = state.player;
  for (const h of state.hazards) {
    if (h.dead) continue;
    if (h.warnLeft > 0) {
      h.warnLeft -= dt;
      if (h.warnLeft <= 0) {
        h.warnLeft = 0;
        activateHazard(state, h);
      }
    } else {
      if (!h.active) activateHazard(state, h);
      h.activeLeft -= dt;
      if (!h.burst) {
        h.tickT -= dt;
        if (h.tickT <= 0) {
          h.tickT = h.friendly ? 0.4 : 0.55;
          if (h.friendly) {
            for (const e of state.enemies) {
              if (e.dead) continue;
              if (dist2(e.x, e.y, h.x, h.y) <= (h.r + e.r * 0.6) * (h.r + e.r * 0.6)) {
                damageEnemy(state, e, h.dps * 0.4, { source: h.kind, silent: true });
                e.slowT = Math.max(e.slowT || 0, 0.7);
                e.slowMul = Math.min(e.slowMul || 1, 0.65);
              }
            }
          } else if (!h.friendly && h.dps > 0 && dist2(p.x, p.y, h.x, h.y) <= h.r * h.r) {
            damagePlayer(state, h.dps * 0.55 * scaleDmg(state), h.x, h.y);
          }
        }
      }
      if (h.activeLeft <= 0) h.dead = true;
    }
    h.t = Math.max(0, h.warnLeft) + Math.max(0, h.activeLeft);
  }
}

// ---------------- 刷怪节奏 / 幕数 / 精英 ----------------
function updateSpawning(state, dt) {
  const t = state.time;
  const actNow = t < 45 ? 0 : t < 120 ? 1 : t < 240 ? 2 : 3;
  if (actNow !== state.act) {
    state.act = actNow;
    state.events.push({ type: 'act', act: actNow, name: ACTS[actNow].name, sub: ACTS[actNow].sub });
  }
  const nextWave = Math.floor(t / 20) + 1;
  if (nextWave !== state.wave) {
    state.wave = nextWave;
    if (nextWave <= 5) state.events.push({ type: 'wave', wave: nextWave });
  }
  updateBossSchedule(state, dt);
  // 精英计时：45 秒后定期出现一只精英，热度和精英入侵事件会额外提高概率
  if (!state.eliteSpawned && t >= 45) {
    state.eliteSpawned = true;
    spawnWaveEnemy(state, { elite: true });
    state.eliteTimer = 22;
  } else if (t >= 45) {
    state.eliteTimer -= dt;
    if (state.eliteTimer <= 0) {
      state.eliteTimer = Math.max(13, 24 - (t / 60) * 1.4) * (state.boss ? 1.6 : 1);
      if (state.enemies.length < MAX_ENEMIES - 4) spawnWaveEnemy(state, { elite: true });
    }
  }
  if (state.boss) {
    // Boss 战期间保持少量小怪，不抢 Boss 机制风头
    state.addTimer -= dt;
    const cap = state.boss.type === 'naitianshi' ? 22 : 16;
    if (state.addTimer <= 0 && state.enemies.length < cap) {
      state.addTimer = state.boss.type === 'naitianshi' ? 3.4 : 2.8;
      spawnWaveEnemy(state, { noElite: state.rng() < 0.5 });
    }
    return;
  }
  const tier = state.heatTier || 0;
  // 难度曲线：开局不再过于轻松，刷怪更紧凑；150 秒后压力继续加大
  let interval = Math.max(0.24, 0.95 - t * 0.0011 - Math.max(0, t - 150) * 0.0007);
  interval /= 1 + tier * 0.10;
  if (state.event && state.event.kind === 'frenzy' && state.event.spawned) interval *= 0.58;
  if (ruleActive(state, 'monsterRage')) interval *= 0.82;
  if (state.storm && state.storm.phase === 'active') interval *= 0.86;
  let cap = Math.min(MAX_ENEMIES, 12 + Math.floor(t / 22) + Math.floor(Math.max(0, t - 150) / 18) + tier * 3);
  if (state.event && state.event.kind === 'frenzy') cap += 6;
  if (ruleActive(state, 'monsterRage')) cap += 4;
  if (state.event && (state.event.kind === 'cry' || state.event.kind === 'banana' || state.event.kind === 'kangaroo' || state.event.kind === 'shark')) cap += 4;
  // 新手保护：拿到第一把武器之前降低刷怪速度与上限，避免还没选武器就被围死
  if (!state.firstUpgradeDone) {
    interval *= 1.35;
    cap = Math.min(cap, 6);
  }
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.enemies.length < cap) {
    state.spawnTimer = interval * (0.84 + state.rng() * 0.32);
    spawnWaveEnemy(state);
    const doubleChance = (t > 100 ? 0.18 : 0) + tier * 0.06 + (t >= 180 ? 0.1 : 0);
    if (state.enemies.length < cap && state.rng() < doubleChance) spawnWaveEnemy(state);
  }
}

// ---------------- Combo（手动命中连击）与 Heat（连续击杀热度） ----------------
const COMBO_THRESHOLDS = [10, 30, 50, 100];

function addHeat(state, amount) {
  if (state.phase !== 'running') return;
  state.heat = clamp(state.heat + amount, 0, 100);
  state.heatNoKillT = 0;
  const tier = heatTierFor(state.heat);
  if (tier !== state.heatTier) {
    const up = tier > state.heatTier;
    state.heatTier = tier;
    state.events.push({ type: up ? 'heatUp' : 'heatDown', tier: tier, heat: Math.round(state.heat), mult: heatScoreMult(state) });
  }
  if (state.heat > state.maxHeat) state.maxHeat = state.heat;
  if (tier > state.maxHeatTier) state.maxHeatTier = tier;
}

function updateHeat(state, dt) {
  if (state.heat <= 0) { state.heat = 0; state.heatTier = 0; return; }
  state.heatNoKillT += dt;
  // 6 秒没有击杀，热度开始冷却：撤离恢复还是继续贪分，是玩家的选择
  if (state.heatNoKillT > 6) {
    state.heat = Math.max(0, state.heat - (4 + state.heatTier * 1.5) * dt);
    const tier = heatTierFor(state.heat);
    if (tier !== state.heatTier) {
      state.heatTier = tier;
      state.events.push({ type: 'heatDown', tier: tier, heat: Math.round(state.heat), mult: heatScoreMult(state) });
    }
  }
}

function checkComboMilestones(state, combo, x, y) {
  const p = state.player;
  for (let i = 0; i < COMBO_THRESHOLDS.length; i++) {
    const th = COMBO_THRESHOLDS[i];
    if (combo < th || p.comboMilestones[th]) continue;
    p.comboMilestones[th] = true;
    const rewardMult = p.comboFrenzy ? 1.5 : 1;
    const mult = heatScoreMult(state);
    let scoreGain = 0;
    if (th === 10) { scoreGain = Math.round(300 * rewardMult); }
    else if (th === 30) { scoreGain = Math.round(800 * rewardMult); p.buffT = Math.max(p.buffT, 5); addXp(state, 2); }
    else if (th === 50) { scoreGain = Math.round(1500 * rewardMult); p.buffT = Math.max(p.buffT, 6); }
    else if (th === 100) {
      scoreGain = Math.round(4000 * rewardMult); p.buffT = Math.max(p.buffT, 8);
      p.hp = Math.min(p.maxHp, p.hp + 20); p.invuln = Math.max(p.invuln, 0.8);
    }
    state.score += scoreGain;
    p.comboTier = th >= 100 ? 4 : th >= 50 ? 3 : th >= 30 ? 2 : 1;
    state.events.push({
      type: 'comboMilestone', tier: p.comboTier, threshold: th, combo: Math.floor(p.combo),
      score: scoreGain, x: x === undefined ? p.x : x, y: y === undefined ? p.y - 90 : y, mult: mult,
    });
    state.events.push({ type: 'comboLaugh', tier: p.comboTier, combo: Math.floor(p.combo), x: x === undefined ? p.x : x, y: y === undefined ? p.y : y });
  }
}

export function gainCombo(state, amount, x, y) {
  if (state.phase !== 'running' || amount <= 0) return;
  const p = state.player;
  const before = Math.floor(p.combo);
  p.combo += amount;
  p.comboTimer = comboWindowOf(p);
  p.comboAcc = p.combo - Math.floor(p.combo);
  const now = Math.floor(p.combo);
  if (now > p.comboMax) p.comboMax = now;
  if (now > before) checkComboMilestones(state, now, x, y);
  // 每 10 连击更新一次档位，用于 UI 放大反馈（不影响奖励）
  const tier = now >= 100 ? 4 : now >= 50 ? 3 : now >= 30 ? 2 : now >= 10 ? 1 : 0;
  if (tier !== p.comboTier) p.comboTier = tier;
}

function halveCombo(state) {
  const p = state.player;
  const before = Math.floor(p.combo);
  if (before <= 0) { p.combo = 0; p.comboAcc = 0; return; }
  p.combo = Math.floor(before / 2);
  p.comboAcc = 0;
  p.comboTimer = Math.min(p.comboTimer, 1.2);
  if (p.combo > 0) state.events.push({ type: 'comboHalf', combo: p.combo, from: before });
  else state.events.push({ type: 'comboEnd', combo: before });
}

// ---------------- 掉落与经验 ----------------
function dropPickup(state, x, y, type, value) {
  if (type === 'xp' && state.pickups.length >= MAX_PICKUPS) {
    let best = null, bestD = Infinity;
    for (const pk of state.pickups) {
      if (pk.type !== 'xp') continue;
      const d = dist2(pk.x, pk.y, x, y);
      if (d < bestD) { bestD = d; best = pk; }
    }
    if (best) best.value = Math.min(12, best.value + value);
    return;
  }
  if (state.pickups.length >= MAX_PICKUPS + 20 && type !== 'relic' && type !== 'supply') return;
  state.pickups.push({
    id: state.nextId++, type: type, x: x, y: y, value: value, vx: 0, vy: 0,
    bob: state.rng() * Math.PI * 2, pull: false, dead: false, age: 0,
  });
}

function addXp(state, raw) {
  const p = state.player;
  const gain = Math.max(1, Math.round(raw * p.xpMult));
  state.xp += gain;
  let safety = 0;
  while (state.xp >= state.xpNeed && safety < 8) {
    state.xp -= state.xpNeed;
    state.level += 1;
    // 升级后主角生命上限缓慢成长，并回复少量生命
    p.maxHp += 4;
    p.hp = Math.min(p.maxHp, p.hp + 4);
    state.xpNeed = xpNeedFor(state.level);
    state.pendingLevelUps += 1;
    state.events.push({ type: 'levelup', level: state.level, maxHp: p.maxHp });
    safety += 1;
  }
  autoUnlockSkills(state);
}

// 主动技能随等级自动解锁：Lv.3 笑到打滚，Lv.6 大笑震波
function autoUnlockSkills(state) {
  const p = state.player;
  if (!p.rollUnlocked && state.level >= 3) {
    p.rollUnlocked = true; p.rollCd = 0;
    state.events.push({ type: 'skillUnlock', skill: 'roll', name: '笑到打滚' });
  }
  if (!p.ultUnlocked && state.level >= 6) {
    p.ultUnlocked = true; p.ultCd = 0;
    state.events.push({ type: 'skillUnlock', skill: 'ult', name: '大笑震波' });
  }
}

function dropLoot(state, e) {
  if (e.clone) return;
  if (e.boss) {
    for (let i = 0; i < 8; i++) dropPickup(state, e.x + (state.rng() - 0.5) * 180, e.y + (state.rng() - 0.5) * 180, 'xp', 3);
    dropPickup(state, e.x, e.y + 40, 'heart', 25);
    return;
  }
  if (e.type === 'hunter') {
    for (let i = 0; i < 4; i++) dropPickup(state, e.x + (state.rng() - 0.5) * 80, e.y + (state.rng() - 0.5) * 80, 'xp', 2);
    dropPickup(state, e.x + 26, e.y, 'heart', 20);
    if (state.rng() < 0.5) dropPickup(state, e.x - 22, e.y, 'buff', 1);
    return;
  }
  if (e.elite) {
    for (let i = 0; i < 5; i++) dropPickup(state, e.x + (state.rng() - 0.5) * 96, e.y + (state.rng() - 0.5) * 96, 'xp', 3);
    dropPickup(state, e.x + 32, e.y, 'heart', 22);
    if (state.rng() < 0.55) dropPickup(state, e.x - 26, e.y + 8, 'buff', 1);
    return;
  }
  let xp = e.xp * (e.small ? 0.5 : 1);
  const chunks = Math.max(1, Math.ceil(xp / 3));
  for (let i = 0; i < chunks; i++) {
    const v = Math.min(3, xp);
    xp -= v;
    if (v <= 0) break;
    dropPickup(state, e.x + (state.rng() - 0.5) * 46, e.y + (state.rng() - 0.5) * 46, 'xp', v);
  }
  const lucky = ruleActive(state, 'luckySupply') ? 1.4 : 1;
  const heartChance = (e.type === 'kangaroo' ? 0.14 : e.type === 'bigfish' ? 0.08 : 0.055) * lucky;
  if (state.rng() < heartChance) dropPickup(state, e.x + 26, e.y, 'heart', 16);
  const buffChance = 0.022 * lucky;
  if (state.rng() < buffChance) dropPickup(state, e.x - 22, e.y + 6, 'buff', 1);
  // 幸运星：击杀额外掉落经验糖
  const pl = state.player.luckyLevel || 0;
  if (pl > 0 && state.rng() < Math.min(0.6, pl * 0.18)) {
    dropPickup(state, e.x + (state.rng() - 0.5) * 34, e.y + 18, 'xp', 2);
  }
}

// ---------------- 伤害与击杀 ----------------
function triggerInfect(state, x, y, chain) {
  const p = state.player;
  const lv = p.infectLevel;
  const radius = 118 + lv * 16;
  const dmg = (24 + lv * 14) * (1 + 0.1 * p.resonanceLevel);
  state.events.push({ type: 'infect', x: x, y: y, radius: radius, chain: chain });
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - x, dy = e.y - y;
    const rr = radius + e.r * 0.7;
    if (dx * dx + dy * dy > rr * rr) continue;
    const d = Math.hypot(dx, dy) || 1;
    damageEnemy(state, e, dmg, { source: 'infect', kx: dx / d, ky: dy / d, knock: 250, chain: chain + 1 });
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, x, y) <= radius * radius) b.dead = true;
  }
  damageBreakablesInRadius(state, x, y, radius * 0.9, dmg * 0.8, 'infect');
  state.shake = Math.min(16, Math.max(state.shake, 5 + lv));
}

function killEnemy(state, e, meta = {}) {
  if (e.dead) return;
  e.dead = true;
  const p = state.player;
  const mult = heatScoreMult(state);
  if (e.clone) {
    state.events.push({ type: 'kill', x: e.x, y: e.y, enemyType: e.type, boss: false, elite: false, score: 0, radius: e.r, color: '#FFE27A', clone: true });
    return;
  }
  state.kills += 1;
  state.killStats[e.type] = (state.killStats[e.type] || 0) + 1;
  // 分数 = 怪物基础分 × Heat 倍率（规则/事件修正）
  let scoreGain = e.score * mult;
  if (ruleActive(state, 'monsterRage')) scoreGain *= 1.3;
  if (state.event && state.event.kind === 'frenzy') scoreGain *= 1.2;
  state.score += Math.round(scoreGain);
  // Heat：连续击杀累积，精英/Boss 更多
  if (e.boss) addHeat(state, 18);
  else if (e.elite) addHeat(state, 7);
  else addHeat(state, e.small ? 0.8 : 2);
  dropLoot(state, e);
  // 香蕉猫改为死亡泪水喷溅（粒子在场景层按 enemyType 触发），不再掉落香蕉皮
  const killColor = e.boss ? '#FFC83D' : e.elite ? '#45C8D8'
    : e.type === 'bananacat' ? '#FFE066' : e.type === 'kangaroo' ? '#FFC83D'
    : e.type === 'alien' ? '#9B8CFF' : e.type === 'stickman' ? '#C08A58'
    : e.type === 'shielddog' ? '#6FCF8A' : e.type === 'sharkshoe' ? '#5C8FE8'
    : e.type === 'hunter' ? '#FF7A8A' : '#7FB7FF';
  state.events.push({
    type: 'kill', x: e.x, y: e.y, enemyType: e.type, boss: !!e.boss, elite: !!e.elite,
    score: Math.round(scoreGain), radius: e.r, combo: Math.floor(p.combo), tier: p.comboTier, color: killColor,
  });
  if (e.elite) state.eliteKills += 1;
  if (e.type === 'hunter') state.stormHuntersKilled += 1;

  if (e.boss) {
    state.boss = null;
    state.bossDefeated = true;
    state.bossKills += 1;
    state.bossHistory.push(e.type);
    const bossName = BOSS_NAMES[e.type] || '奶氏 Boss';
    // 每个 Boss 提供不同成长方向
    let rewardText = '';
    if (e.type === 'naidan') {
      let w = p.weapons[0] || p.weapons[1];
      if (!w) {
        const wid = WEAPON_ORDER[Math.floor(state.rng() * WEAPON_ORDER.length)];
        p.weapons.push({ id: wid, level: 2, evo: false, cd: 0 });
        state.firstUpgradeDone = true;
        rewardText = '获得武器 ' + WEAPONS[wid].name + ' Lv.2';
      } else if (!w.evo && w.level < 4) {
        w.level += 1;
        rewardText = WEAPONS[w.id].name + ' 升至 Lv.' + w.level;
      } else {
        state.score += Math.round(1000 * mult);
        rewardText = '武器强化 +1000 分';
      }
      p.buffT = Math.max(p.buffT, 8);
    } else if (e.type === 'naitianshi') {
      p.hp = Math.min(p.maxHp, p.hp + 35);
      p.bubbleMax = Math.min(5, p.bubbleMax + 2);
      p.bubbleCount = p.bubbleMax;
      p.bubbleRegenT = 0;
      p.rollCd = 0; p.ultCd = 0; p.dashCd = 0;
      rewardText = '回复 35 生命 · 护盾 +2 · 技能冷却重置';
    } else if (e.type === 'naigema') {
      p.weaponDmg *= 1.12; p.crit = Math.min(0.75, p.crit + 0.05);
      p.maxHp += 15; p.hp = Math.min(p.maxHp, p.hp + 15);
      p.dmgReduce = Math.min(0.45, p.dmgReduce + 0.04);
      rewardText = '伤害 +12% · 暴击 +5% · 生命上限 +15';
    }
    // 解除奶天使的祝福增益
    if (e.type === 'naitianshi') {
      for (const o of state.enemies) {
        if (o.dead || o.boss) continue;
        if (o.blessed) { o.blessed = false; o.blessT = 0; o.shield = 0; o.shieldMax = 0; }
      }
      state.events.push({ type: 'bossBlessEnd', x: e.x, y: e.y });
    }
    // 击败 Boss 后给一次稀有强化选择 + 额外击败分
    const killBonus = Math.round(2000 + state.bossKills * 500);
    state.score += killBonus;
    state.pendingRare += 1;
    state.events.push({
      type: 'bossDown', boss: e.type, name: bossName, bossKills: state.bossKills,
      score: state.score, rewardText: rewardText, x: e.x, y: e.y,
      bonus: killBonus,
    });
    return;
  }

  // 精英词缀：分裂
  if (e.affixes && e.affixes.indexOf('split') !== -1 && !e.noSplit && !e.small && !meta.noSplit) {
    for (let i = 0; i < 2; i++) {
      const ang = state.rng() * Math.PI * 2;
      const mini = spawnEnemy(state, e.type, e.x + Math.cos(ang) * 28, e.y + Math.sin(ang) * 28, { small: true, noSplit: true, noElite: true });
      if (mini) {
        mini.spawnPop = 0.16;
        mini.kx = Math.cos(ang) * 170; mini.ky = Math.sin(ang) * 170;
        mini.mode = 'idle'; mini.cd = 1.2;
      }
    }
    state.events.push({ type: 'split', x: e.x, y: e.y });
  }
  // 精英词缀：爆炸
  if (e.affixes && e.affixes.indexOf('boom') !== -1 && !meta.noBoom) {
    const blastR = 135;
    state.events.push({ type: 'eliteExplode', x: e.x, y: e.y, radius: blastR });
    if (dist2(e.x, e.y, p.x, p.y) <= blastR * blastR) damagePlayer(state, 16 * scaleDmg(state), e.x, e.y);
    for (const o of state.enemies) {
      if (o.dead || o.id === e.id) continue;
      if (dist2(o.x, o.y, e.x, e.y) <= blastR * blastR) damageEnemy(state, o, 30, { source: 'explode', silent: true });
    }
    damageBreakablesInRadius(state, e.x, e.y, blastR * 0.8, 40, 'explode');
  }
  if (p.infectLevel > 0 && (meta.chain || 0) < 2) {
    const chance = 0.18 + 0.10 * (p.infectLevel - 1);
    if (state.rng() < chance) triggerInfect(state, e.x, e.y, meta.chain || 0);
  }
}

export function damageEnemy(state, e, rawDmg, opts = {}) {
  if (e.dead) return 0;
  if (e.invulnT > 0 && !opts.ignoreInvuln) return 0;
  const p = state.player;
  let dmg = rawDmg;
  let blocked = false;
  // 刀盾狗：正面减伤，侧面/背面更容易受伤
  if (e.type === 'shielddog' && !e.boss && (opts.kx || opts.ky)) {
    const kl = Math.hypot(opts.kx, opts.ky) || 1;
    const dot = (e.faceX * (-opts.kx / kl) + e.faceY * (-opts.ky / kl));
    if (dot > 0.3) { dmg *= 0.28; blocked = true; e.guardFlash = 0.22; }
    else if (dot < -0.15) { dmg *= 1.25; }
  }
  // 奶格玛硬直窗口：受到额外伤害
  if (e.boss && e.vulnerableT > 0) dmg *= 1.3;
  dmg = Math.max(1, Math.round(dmg));
  // 铁皮护盾优先吸收
  if (e.shield > 0) {
    const absorbed = Math.min(e.shield, dmg);
    e.shield -= absorbed;
    dmg -= absorbed;
    e.shieldFlash = 0.2;
    if (e.shield <= 0) {
      e.shield = 0;
      state.events.push({ type: 'shieldBreak', x: e.x, y: e.y, enemyType: e.type });
    }
    if (dmg <= 0) {
      if (!opts.silent) state.events.push({ type: 'damage', x: e.x + (state.rng() - 0.5) * e.r * 0.5, y: e.y - e.r * 0.8, value: absorbed, shield: true, boss: !!e.boss, source: opts.source || 'weapon', dx: opts.kx || 0, dy: opts.ky || 0 });
      return absorbed;
    }
  }
  e.hp -= dmg;
  state.stats.damage += dmg;
  e.hitFlash = Math.max(e.hitFlash || 0, opts.silent ? 0.05 : 0.12);
  if (!opts.silent) e.squashT = Math.max(e.squashT || 0, e.boss ? 0.09 : 0.17);
  if (!opts.silent) {
    state.events.push({
      type: 'damage', x: e.x + (state.rng() - 0.5) * e.r * 0.6, y: e.y - e.r * 0.75,
      value: dmg, crit: !!opts.crit, boss: !!e.boss, elite: !!e.elite, source: opts.source || 'weapon',
      dx: opts.kx || 0, dy: opts.ky || 0, blocked: blocked, auto: !!opts.auto, enemyType: e.type,
    });
  }
  if (opts.kx || opts.ky) {
    const resist = e.boss ? 0.03 : e.elite ? 0.16 : (e.type === 'bigfish' || e.type === 'kangaroo' || e.type === 'shielddog') ? 0.45 : 1;
    const k = (opts.knock || 140) * resist;
    e.kx += opts.kx * k;
    e.ky += opts.ky * k;
  }
  if (e.hp <= 0) killEnemy(state, e, { chain: opts.chain || 0 });
  return dmg;
}

function explodeAt(state, x, y, radius, dmg, excludeId) {
  state.events.push({ type: 'explode', x: x, y: y, radius: radius });
  for (const e of state.enemies) {
    if (e.dead || e.id === excludeId) continue;
    const dx = e.x - x, dy = e.y - y;
    const rr = radius + e.r * 0.75;
    if (dx * dx + dy * dy > rr * rr) continue;
    const d = Math.hypot(dx, dy) || 1;
    damageEnemy(state, e, dmg, { source: 'explode', kx: dx / d, ky: dy / d, knock: 180 });
  }
  damageBreakablesInRadius(state, x, y, radius * 0.85, dmg, 'explode');
}

export function damagePlayer(state, dmg, srcX, srcY) {
  const p = state.player;
  if (p.invuln > 0 || p.dashT > 0 || state.phase !== 'running') return false;
  // 奶泡护体：优先破泡，完全挡下这一次伤害
  if (p.bubbleCount > 0) {
    p.bubbleCount -= 1;
    p.invuln = Math.max(p.invuln, 0.8);
    p.hurtT = 0.15;
    p.hitFlash = 0;
    if (p.bubbleRegenT <= 0) p.bubbleRegenT = BASE.bubbleRegen;
    state.shake = Math.min(14, Math.max(state.shake, 8));
    state.events.push({ type: 'bubbleBlock', x: p.x, y: p.y, count: p.bubbleCount });
    return true;
  }
  let finalDmg = dmg * (1 - p.dmgReduce);
  if (p.ultChargeT > 0) finalDmg *= 0.25;
  if (p.rollT > 0) finalDmg *= 0.55;
  finalDmg = Math.max(1, Math.round(finalDmg));
  p.hp -= finalDmg;
  p.invuln = 0.85;
  p.hitFlash = 0.28;
  p.hurtT = 0.5;
  p.hurtStarsT = 0.85;
  p.hitTakenT = 0;
  p.regenFxT = 0;
  // 受击后 Combo 减半（不是清零）
  halveCombo(state);
  state.shake = Math.min(18, Math.max(state.shake, 10));
  state.hurtFlash = 0.3;
  state.events.push({ type: 'hurt', value: finalDmg, x: p.x, y: p.y - 30, reduced: finalDmg < Math.round(dmg) });
  if (Number.isFinite(srcX) && Number.isFinite(srcY)) {
    const dx = p.x - srcX, dy = p.y - srcY;
    const d = Math.hypot(dx, dy) || 1;
    p.x += (dx / d) * 28;
    p.y += (dy / d) * 28;
    resolveObstacles(state, p, 24);
  }
  if (p.hp <= 0) {
    // 复活机会：免死一次，回复 60% 生命并震开周围敌人
    if (p.reviveLeft > 0) {
      p.reviveLeft = 0;
      p.hp = Math.round(p.maxHp * 0.6);
      p.invuln = Math.max(p.invuln, 2.2);
      state.shake = Math.min(18, Math.max(state.shake, 12));
      for (const e of state.enemies) {
        if (e.dead || e.boss) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) damageEnemy(state, e, 60 + p.maxHp * 0.4, { source: 'revive', kx: dx / d, ky: dy / d, knock: 520 });
      }
      for (const b of state.enemyBullets) {
        if (!b.dead && dist2(b.x, b.y, p.x, p.y) < 260 * 260) b.dead = true;
      }
      state.events.push({ type: 'revive', x: p.x, y: p.y });
      return true;
    }
    p.hp = 0;
    p.dead = true;
    state.phase = 'defeat';
    state.events.push({ type: 'defeat', x: p.x, y: p.y });
  }
  return true;
}

// ---------------- 技能效果 ----------------
function triggerRollWave(state) {
  const p = state.player;
  const radius = BASE.rollRadius * resonanceRadiusMult(p);
  const dmg = BASE.rollDamage * resonanceDmgMult(p);
  const idx = rollWaves(p) - p.rollWavesLeft;
  state.events.push({ type: 'rollWave', x: p.x, y: p.y, radius: radius, index: idx });
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dx = e.x - p.x, dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.75) continue;
    damageEnemy(state, e, dmg, { source: 'roll', kx: dx / d, ky: dy / d, knock: 380 });
    if (e.hp > 0 && p.slowLevel > 0) { e.slowT = Math.max(e.slowT || 0, 1.0); e.slowMul = Math.min(e.slowMul || 1, 0.7); }
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= (radius + 26) * (radius + 26)) b.dead = true;
  }
  damageBreakablesInRadius(state, p.x, p.y, radius * 0.92, dmg * 0.75, 'roll');
  state.shake = Math.min(16, Math.max(state.shake, 9));
}

function finishDash(state) {
  const p = state.player;
  p.dashT = 0;
  p.skillLinkT = Math.max(p.skillLinkT, 0.9);
  const hasWave = p.bellyLevel > 0;
  const radius = hasWave ? 120 + 22 * p.bellyLevel : 0;
  state.events.push({ type: 'dashEnd', x: p.x, y: p.y, radius: radius, wave: hasWave });
  if (hasWave) {
    const dmg = 20 + 14 * p.bellyLevel;
    for (const e of state.enemies) {
      if (e.dead) continue;
      const dx = e.x - p.x, dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > radius + e.r * 0.75) continue;
      damageEnemy(state, e, dmg, { source: 'belly', kx: dx / d, ky: dy / d, knock: 340 });
    }
    for (const b of state.enemyBullets) {
      if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= radius * radius) b.dead = true;
    }
    damageBreakablesInRadius(state, p.x, p.y, radius, dmg, 'belly');
    state.shake = Math.min(14, Math.max(state.shake, 6));
  }
}

function executeUlt(state) {
  const p = state.player;
  const radius = BASE.ultRadius * resonanceRadiusMult(p);
  const dmg = BASE.ultDamage * resonanceDmgMult(p);
  state.events.push({ type: 'ultBlast', x: p.x, y: p.y, radius: radius, damage: Math.round(dmg) });
  state.shake = 24;
  const snapshot = state.enemies.slice();
  for (const e of snapshot) {
    if (e.dead) continue;
    const dx = e.x - p.x, dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > radius + e.r * 0.55) continue;
    if (e.boss) {
      const reserve = Math.max(1, Math.floor(e.maxHp * 0.08));
      let real = dmg;
      if (e.hp - real < reserve) real = Math.max(1, e.hp - reserve);
      damageEnemy(state, e, real, { source: 'ult', crit: true, kx: dx / d, ky: dy / d, knock: 160, ignoreInvuln: true });
    } else if (e.elite) {
      damageEnemy(state, e, dmg * 1.5, { source: 'ult', kx: dx / d, ky: dy / d, knock: 540 });
    } else {
      damageEnemy(state, e, dmg * 1.4, { source: 'ult', kx: dx / d, ky: dy / d, knock: 520 });
    }
  }
  for (const b of state.enemyBullets) {
    if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= (radius + 70) * (radius + 70)) b.dead = true;
  }
  for (const m of state.mechanisms) {
    if (m.kind === 'firecracker' && m.cd <= 0 && dist2(m.x, m.y, p.x, p.y) <= radius * radius) triggerFirecracker(state, m);
  }
  damageBreakablesInRadius(state, p.x, p.y, radius, 999, 'ult');
  p.ultRecoverT = BASE.ultRecover;
  p.laughT = 1.25;
  p.excite = 1;
  p.invuln = Math.max(p.invuln, 0.45);
}

export function activateSkill(state, id, dirX, dirY) {
  const p = state.player;
  if (state.phase !== 'running' || hasPendingChoices(state)) return false;
  if (id !== 'ult' && p.ultChargeT > 0) return false;
  const hasDir = typeof dirX === 'number' && typeof dirY === 'number';
  const autoTarget = () => (p.autoModule > 0 ? findNearestEnemy(state, p.x, p.y, 520, p.autoElite) : null);
  if (id === 'dash') {
    if (p.dashCd > 0 || p.dashT > 0) return false;
    let dx = hasDir ? dirX : p.moveX, dy = hasDir ? dirY : p.moveY;
    if (Math.hypot(dx, dy) < 0.2) { dx = p.aimX; dy = p.aimY; }
    // 只有没有明确移动方向时才使用技能自瞄，手动走位优先用于闪避
    const at = !hasDir || Math.hypot(dirX || 0, dirY || 0) < 0.2 ? autoTarget() : null;
    if (at) { dx = at.x - p.x; dy = at.y - p.y; }
    const len = Math.hypot(dx, dy) || 1;
    p.dashDirX = dx / len;
    p.dashDirY = dy / len;
    p.dashT = BASE.dashTime;
    p.dashSpeed = BASE.dashSpeed;
    p.padT = 0; p.padVx = 0; p.padVy = 0;
    p.dashHitIds = [];
    p.dashCd = BASE.dashCd * (p.dashCdMul || 1);
    p.skillLinkT = 0.9;
    p.invuln = Math.max(p.invuln, 0.36);
    state.shake = Math.min(14, Math.max(state.shake, 4));
    state.events.push({ type: 'dash', x: p.x, y: p.y, dx: p.dashDirX, dy: p.dashDirY });
    return true;
  }
  if (id === 'roll') {
    if (!p.rollUnlocked) return false;
    if (p.rollCd > 0 || p.rollT > 0 || p.dashT > 0) return false;
    let dx = hasDir ? dirX : p.moveX, dy = hasDir ? dirY : p.moveY;
    if (Math.hypot(dx, dy) < 0.2) { dx = p.aimX; dy = p.aimY; }
    // 只有没有明确移动方向时才使用技能自瞄，手动走位优先用于闪避
    const at = !hasDir || Math.hypot(dirX || 0, dirY || 0) < 0.2 ? autoTarget() : null;
    if (at) { dx = at.x - p.x; dy = at.y - p.y; }
    const len = Math.hypot(dx, dy) || 1;
    p.rollDirX = dx / len; p.rollDirY = dy / len;
    p.rollLink = p.skillLinkT > 0;
    p.skillLinkT = 0;
    const waves = rollWaves(p) + (p.rollLink ? 1 : 0);
    p.rollCd = BASE.rollCd;
    p.rollLink = false;
    p.rollT = BASE.rollTime + waves * BASE.rollStep;
    p.rollWavesLeft = waves;
    p.rollWaveTimer = 0.12;
    p.invuln = Math.max(p.invuln, 0.34);
    p.laughT = Math.max(p.laughT, 0.95);
    p.excite = Math.min(1, p.excite + 0.2);
    state.shake = Math.min(14, Math.max(state.shake, 5));
    state.events.push({ type: 'rollStart', x: p.x, y: p.y, waves: waves, dx: p.rollDirX, dy: p.rollDirY });
    return true;
  }
  if (id === 'ult') {
    if (!p.ultUnlocked) return false;
    if (p.ultCd > 0 || p.ultChargeT > 0) return false;
    p.rollT = 0; p.rollWavesLeft = 0; p.dashT = 0;
    p.ultCd = BASE.ultCd;
    p.ultChargeDur = BASE.ultCharge;
    p.ultChargeT = BASE.ultCharge;
    p.ultRecoverT = 0;
    p.invuln = Math.max(p.invuln, 1.15);
    p.laughT = 1.0;
    p.excite = 1;
    state.shake = Math.min(16, Math.max(state.shake, 6));
    state.events.push({ type: 'ultCharge', x: p.x, y: p.y, dur: BASE.ultCharge, radius: BASE.ultRadius * resonanceRadiusMult(p) });
    return true;
  }
  return false;
}

// ---------------- 武器开火与弹道 ----------------
function weaponStats(state, w) {
  const def = WEAPONS[w.id];
  const p = state.player;
  const lv = w.level;
  let dmg = def.dmg * (1 + 0.22 * (lv - 1)) * (w.evo ? 1.15 : 1);
  dmg *= p.weaponDmg * (ruleActive(state, 'glassCannon') ? 1.3 : 1) * (p.buffT > 0 ? 1.2 : 1);
  if (p.combo >= 10 && p.joyLevel > 0) dmg *= 1 + 0.04 * p.joyLevel;
  if (w.id === 'boomerang' && synergyActive(state, 'spinPierce')) dmg *= 1.12;
  let interval = def.interval * Math.pow(0.9, lv - 1);
  interval /= p.weaponRate * (ruleActive(state, 'milkParty') ? 1.15 : 1) * (p.buffT > 0 ? 1.08 : 1);
  if (w.id === 'pistol' && synergyActive(state, 'rapidPistol')) interval *= 0.85;
  return { def: def, lv: lv, dmg: dmg, interval: Math.max(0.055, interval) };
}

function addBullet(state, b) {
  if (state.bullets.length >= MAX_PLAYER_BULLETS) return null;
  const base = {
    x: 0, y: 0, vx: 0, vy: 0, r: 10, life: 1.5, damage: 10, pierce: 0, hitIds: [], dead: false,
    spin: state.rng() * 6, wobble: state.rng() * 6.28, manual: true, auto: false, kind: 'pistol',
    weaponId: 'pistol', evo: false, explode: 0, bounces: 0, bounceRange: 0, maxDist: 0, traveled: 0,
    returning: false, puddle: false, level: 1, baseSpeed: 0,
  };
  const b2 = Object.assign(base, b);
  state.bullets.push(b2);
  return b2;
}

function fireWeapon(state, w, aimAngle, auto) {
  const p = state.player;
  const st = weaponStats(state, w);
  const def = st.def;
  const dmg = st.dmg * (auto ? 0.55 * p.autoDmg : 1);
  const px = p.x + Math.cos(aimAngle) * 38;
  const py = p.y + Math.sin(aimAngle) * 38;
  const milkParty = ruleActive(state, 'milkParty');
  const extra = p.extraShot;
  const common = {
    manual: !auto, auto: !!auto, weaponId: w.id, evo: !!w.evo, level: st.lv, explode: p.explode,
    damage: dmg,
  };
  if (w.id === 'pistol') {
    const count = 1 + (w.evo ? 1 : 0) + (milkParty ? 1 : 0);
    const pierce = def.pierce + p.pierceAdd + (st.lv >= 4 ? 1 : 0) + (w.evo ? 1 : 0);
    const r = def.r + (w.evo ? 2 : 0);
    for (let i = 0; i < count; i++) {
      const side = count === 1 ? 0 : (i - (count - 1) / 2) * 14;
      const ox = -Math.sin(aimAngle) * side, oy = Math.cos(aimAngle) * side;
      addBullet(state, Object.assign({}, common, {
        kind: 'pistol', x: px + ox, y: py + oy,
        vx: Math.cos(aimAngle) * def.speed, vy: Math.sin(aimAngle) * def.speed,
        r: r, life: 1.5, pierce: pierce,
      }));
    }
  } else if (w.id === 'triple') {
    const count = 3 + (st.lv >= 3 ? 1 : 0) + (w.evo ? 1 : 0) + extra + (milkParty ? 1 : 0);
    const spread = def.spread + (w.evo ? 0.06 : 0) + (st.lv >= 4 ? 0.03 : 0);
    for (let i = 0; i < count; i++) {
      const off = count === 1 ? 0 : (i - (count - 1) / 2) * spread;
      const ang = aimAngle + off;
      addBullet(state, Object.assign({}, common, {
        kind: 'triple', x: px, y: py,
        vx: Math.cos(ang) * def.speed, vy: Math.sin(ang) * def.speed,
        r: def.r, life: 1.1, pierce: p.pierceAdd, evoBlast: w.evo,
      }));
    }
  } else if (w.id === 'boomerang') {
    const count = 1 + (st.lv >= 3 ? 1 : 0) + (w.evo ? 1 : 0) + (milkParty ? 1 : 0);
    const maxDist = 360 + 30 * st.lv + (w.evo ? 110 : 0);
    const speed = def.speed + (w.evo ? 40 : 0);
    for (let i = 0; i < count; i++) {
      const off = count === 1 ? 0 : (i - (count - 1) / 2) * 0.22;
      const ang = aimAngle + off;
      addBullet(state, Object.assign({}, common, {
        kind: 'boomerang', x: px, y: py,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        r: def.r + (w.evo ? 6 : 0) + (synergyActive(state, 'spinPierce') ? Math.round(def.r * 0.15) : 0), life: 3.2, pierce: 99, maxDist: maxDist, traveled: 0, returning: false, baseSpeed: speed,
      }));
    }
  } else if (w.id === 'spray') {
    const blobs = 2 + (st.lv >= 3 ? 1 : 0) + (w.evo ? 2 : 0) + (milkParty ? 1 : 0);
    const cone = 0.52 + 0.05 * st.lv + (w.evo ? 0.24 : 0) + extra * 0.06;
    const range = 190 + 16 * st.lv + (w.evo ? 60 : 0);
    for (let i = 0; i < blobs; i++) {
      const ang = aimAngle + (state.rng() - 0.5) * cone;
      const speed = 470 + state.rng() * 180;
      addBullet(state, Object.assign({}, common, {
        kind: 'spray', x: px + Math.cos(ang) * 10, y: py + Math.sin(ang) * 10,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        r: def.r + st.lv * 1.5 + (w.evo ? 4 : 0), life: range / speed, pierce: 0, puddle: !!w.evo,
      }));
    }
  } else if (w.id === 'bounce') {
    const count = 1 + (st.lv >= 3 ? 1 : 0) + (w.evo ? 1 : 0) + extra + (milkParty ? 1 : 0);
    const bounces = 2 + Math.floor((st.lv - 1) / 2) + (w.evo ? 3 : 0) + (synergyActive(state, 'chainBounce') ? 1 : 0);
    const bounceRange = def.bounceRange + st.lv * 15 + (w.evo ? 70 : 0);
    for (let i = 0; i < count; i++) {
      const off = count === 1 ? 0 : (i - (count - 1) / 2) * 0.13;
      const ang = aimAngle + off;
      addBullet(state, Object.assign({}, common, {
        kind: 'bounce', x: px, y: py,
        vx: Math.cos(ang) * def.speed, vy: Math.sin(ang) * def.speed,
        r: def.r, life: 1.6, pierce: p.pierceAdd, bounces: bounces, bounceRange: bounceRange,
      }));
    }
  }
  p.muzzle = 0.14;
  if (!auto) {
    p.attackPulse = 0.16;
    p.laughT = Math.max(p.laughT, 0.2);
    p.excite = Math.min(1, p.excite + 0.08);
    state.stats.shots += 1;
  }
  state.events.push({ type: 'shoot', x: px, y: py, angle: aimAngle, weapon: w.id, manual: !auto, auto: !!auto, evo: !!w.evo });
}

function findNearestEnemy(state, x, y, maxDist, preferElite) {
  let best = null, bestScore = Infinity;
  const max2 = maxDist * maxDist;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const d2 = dist2(x, y, e.x, e.y);
    if (d2 > max2) continue;
    const score = d2 * (preferElite && (e.elite || e.boss) ? 0.35 : 1);
    if (score < bestScore) { bestScore = score; best = e; }
  }
  return best;
}

function updatePlayerFire(state, dt, input) {
  const p = state.player;
  for (const w of p.weapons) w.cd = Math.max(0, w.cd - dt);
  const mx = p.moveX, my = p.moveY;
  const moving = p.moving;
  // 瞄准方向：鼠标当前指向 > 移动/摇杆方向 > 静止时辅助瞄准（只定方向，不扣扳机）
  let aimAngle = Math.atan2(p.aimY, p.aimX);
  let aimSet = false;
  if (input && input.aimActive && (Math.abs(input.aimX) + Math.abs(input.aimY) > 0.01)) {
    aimAngle = Math.atan2(input.aimY, input.aimX); aimSet = true;
  } else if (moving) {
    aimAngle = Math.atan2(my, mx); aimSet = true;
    // 手动攻击带轻微自瞄：前方 75 度扇形内的最近敌人会把射击方向往它拉一部分，不再只朝前进方向直射
    if (p.weapons.length > 0) {
      const cone = 75 * Math.PI / 180;
      let best = null, bestD = 560 * 560;
      for (const e of state.enemies) {
        if (e.dead || (e.entranceT || 0) > 0) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > bestD) continue;
        let diff = Math.atan2(dy, dx) - aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > cone) continue;
        bestD = d2; best = e;
      }
      if (best) {
        let diff = Math.atan2(best.y - p.y, best.x - p.x) - aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        aimAngle += diff * 0.68;
      }
    }
  } else if (p.weapons.length > 0) {
    const target = findNearestEnemy(state, p.x, p.y, 720, false);
    if (target) { aimAngle = Math.atan2(target.y - p.y, target.x - p.x); aimSet = true; }
  }
  if (aimSet) { p.aimX = Math.cos(aimAngle); p.aimY = Math.sin(aimAngle); }

  // 手动攻击：严格按住才开火，松开立即停止
  const firing = !!(input && input.fire) && p.weapons.length > 0 && state.phase === 'running';
  if (firing) {
    for (const w of p.weapons) {
      if (w.cd > 0) continue;
      fireWeapon(state, w, aimAngle, false);
      w.cd = weaponStats(state, w).interval;
    }
  }
  // 自动攻击模块（稀有）：独立低射速、低伤害，命中只给一半 Combo
  if (p.autoModule > 0 && state.autoFireEnabled !== false && p.weapons.length > 0) {
    p.autoCd -= dt;
    if (p.autoCd <= 0) {
      const target = findNearestEnemy(state, p.x, p.y, p.autoRange, p.autoElite);
      if (target) {
        const w = p.weapons[0];
        const ang = Math.atan2(target.y - p.y, target.x - p.x);
        fireWeapon(state, w, ang, true);
        p.autoCd = weaponStats(state, w).interval * 1.8 / Math.max(0.4, p.autoRate);
      } else {
        p.autoCd = 0.25;
      }
    }
  }
}

function updateGuardBubbles(state, dt) {
  const p = state.player;
  const n = p.bubbleCount;
  p.orbits.length = n;
  if (n > 0) {
    const base = state.time * 2.1;
    const radius = 106;
    for (let i = 0; i < n; i++) {
      const ang = base + (i * Math.PI * 2) / n;
      p.orbits[i] = { x: p.x + Math.cos(ang) * radius, y: p.y + Math.sin(ang) * radius, r: 21, a: ang };
    }
  }
  const orbN = p.orbitLevel > 0 ? 1 + p.orbitLevel : 0;
  p.damageOrbs.length = orbN;
  if (orbN <= 0) return;
  const orbitSyn = synergyActive(state, 'orbitGuard');
  const base = -state.time * (orbitSyn ? 3.2 : 2.7);
  const radius = 94;
  const orbDmg = (10 + p.orbitLevel * 8) * (orbitSyn ? 1.3 : 1);
  for (let i = 0; i < orbN; i++) {
    const ang = base + (i * Math.PI * 2) / orbN;
    const ox = p.x + Math.cos(ang) * radius, oy = p.y + Math.sin(ang) * radius;
    p.damageOrbs[i] = { x: ox, y: oy, r: 15, a: ang };
    for (const e of state.enemies) {
      if (e.dead || e.orbitHitCd > 0) continue;
      const rr = 15 + e.r * 0.8;
      if (dist2(ox, oy, e.x, e.y) > rr * rr) continue;
      e.orbitHitCd = 0.55;
      const dx = e.x - ox, dy = e.y - oy;
      const d = Math.hypot(dx, dy) || 1;
      damageEnemy(state, e, orbDmg * p.weaponDmg, { source: 'orbit', kx: dx / d, ky: dy / d, knock: 120 });
      state.events.push({ type: 'orbitHit', x: e.x, y: e.y });
    }
  }
}

// 回血按钮：每 20 秒刷新一次，回复 25% 生命上限
export function activateHeal(state) {
  if (!state || state.phase !== 'running' || hasPendingChoices(state)) return false;
  const p = state.player;
  if (p.healCd > 0 || p.hp >= p.maxHp) return false;
  const before = p.hp;
  p.hp = Math.min(p.maxHp, p.hp + Math.max(18, Math.round(p.maxHp * 0.25)));
  p.healCd = 20;
  p.invuln = Math.max(p.invuln || 0, 0.6);
  state.events.push({ type: 'heal', value: Math.round(p.hp - before), x: p.x, y: p.y, button: true });
  return true;
}

// 机制型被动：连锁闪电、冰冻新星与回血冷却计时
function updateSpecialPassives(state, dt) {
  const p = state.player;
  if (p.healCd > 0) p.healCd = Math.max(0, p.healCd - dt);
  if (p.thunderLevel > 0) {
    p.thunderCd = (p.thunderCd || 0) - dt;
    if (p.thunderCd <= 0) {
      const lv = p.thunderLevel;
      const first = findNearestEnemy(state, p.x, p.y, 480, false);
      if (first && !first.dead && (first.entranceT || 0) <= 0) {
        const pts = [{ x: p.x, y: p.y - 18 }];
        const hit = {};
        const dmg = (20 + lv * 14) * (1 + (p.weaponDmg - 1) * 0.5);
        let cur = first;
        for (let i = 0; i <= lv && cur; i++) {
          hit[cur.id] = true;
          pts.push({ x: cur.x, y: cur.y });
          damageEnemy(state, cur, i === 0 ? dmg : dmg * 0.7, { source: 'thunder' });
          if (i === lv) break;
          let next = null, bd = 210 * 210;
          for (const e of state.enemies) {
            if (e.dead || hit[e.id] || (e.entranceT || 0) > 0) continue;
            const d = dist2(e.x, e.y, cur.x, cur.y);
            if (d < bd) { bd = d; next = e; }
          }
          cur = next;
        }
        state.events.push({ type: 'thunder', points: pts });
        p.thunderCd = Math.max(1.2, 2.7 - lv * 0.25);
      } else {
        p.thunderCd = 0.35;
      }
    }
  }
  if (p.novaLevel > 0) {
    p.novaCd = (p.novaCd || 0) - dt;
    if (p.novaCd <= 0) {
      const lv = p.novaLevel;
      const radius = 150 + lv * 28;
      const dmg = (16 + lv * 12) * (1 + (p.weaponDmg - 1) * 0.5);
      state.events.push({ type: 'nova', x: p.x, y: p.y, radius });
      for (const e of state.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > radius + e.r * 0.75) continue;
        damageEnemy(state, e, dmg, { source: 'nova', kx: dx / d, ky: dy / d, knock: 240 });
        if (e.hp > 0) { e.slowT = Math.max(e.slowT || 0, 1.6); e.slowMul = Math.min(e.slowMul || 1, 0.55); }
      }
      for (const b of state.enemyBullets) {
        if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= radius * radius) b.dead = true;
      }
      damageBreakablesInRadius(state, p.x, p.y, radius, dmg * 0.8, 'nova');
      p.novaCd = 7.5 - lv;
    }
  }
}

function chainLightning(state, from, baseDmg, chain, sx, sy) {
  if (chain <= 0) return;
  let px = sx, py = sy;
  const hit = [from.id];
  for (let n = 0; n < chain; n++) {
    let best = null, bestD = 230 * 230;
    for (const e of state.enemies) {
      if (e.dead || hit.indexOf(e.id) !== -1) continue;
      const d = dist2(px, py, e.x, e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (!best) break;
    hit.push(best.id);
    state.events.push({ type: 'chain', x1: px, y1: py, x2: best.x, y2: best.y });
    damageEnemy(state, best, baseDmg, { source: 'chain', knock: 60, kx: 0, ky: 0 });
    px = best.x; py = best.y;
  }
}

// 命中处理：暴击 / 状态 / 连锁 / 弹射 / 分裂爆炸 / Combo
function onBulletHitEnemy(state, b, e) {
  const p = state.player;
  const sp = Math.hypot(b.vx, b.vy) || 1;
  const ux = b.vx / sp, uy = b.vy / sp;
  const crit = state.rng() < p.crit;
  let dmg = b.damage * (crit ? p.critMul : 1);
  if (b.kind === 'spray') dmg *= 1;
  const dealt = damageEnemy(state, e, dmg, {
    crit: crit, source: 'weapon', kx: ux, ky: uy, knock: b.kind === 'spray' ? 30 : 170, auto: !!b.auto,
  });
  if (dealt > 0 || (e.dead)) {
    if (b.manual) gainCombo(state, 1, e.x, e.y);
    else if (b.auto) gainCombo(state, 0.5, e.x, e.y);
  }
  if (e.dead) {
    // 击杀后弹射仍可寻找下一个目标
    if (b.kind === 'bounce' && b.bounces > 0) redirectBounce(state, b, e.x, e.y);
    return;
  }
  // 武器附加状态
  if (b.kind === 'spray') {
    const icePool = synergyActive(state, 'icePool');
    e.sprayT = Math.max(e.sprayT || 0, icePool ? 2.0 : 1.5);
    e.sprayDps = Math.max(e.sprayDps || 0, (3 + b.level * 1.3) * p.weaponDmg * (icePool ? 1.15 : 1));
    e.slowT = Math.max(e.slowT || 0, icePool ? 2.0 : 1.1);
    e.slowMul = Math.min(e.slowMul || 1, icePool ? (b.evo ? 0.36 : 0.42) : (b.evo ? 0.52 : 0.64));
  }
  if (p.slowLevel > 0) {
    e.slowT = Math.max(e.slowT || 0, 1.2 + p.slowLevel * 0.35);
    e.slowMul = Math.min(e.slowMul || 1, Math.max(0.34, 1 - (0.25 + p.slowLevel * 0.08)));
  }
  if (p.burnLevel > 0) {
    e.burnT = 4;
    e.burnDps = Math.max(e.burnDps || 0, 4 + p.burnLevel * 4);
  }
  if (p.chain > 0) chainLightning(state, e, b.damage * 0.55, p.chain, e.x, e.y);
  const blastLevel = (b.explode || 0) + (b.evoBlast ? 1 : 0);
  if (blastLevel > 0 && b.kind !== 'spray') {
    const synBlast = b.kind === 'triple' && synergyActive(state, 'blastShot');
    explodeAt(state, b.x, b.y, (62 + blastLevel * 18) * (synBlast ? 1.3 : 1), b.damage * (0.30 + 0.10 * blastLevel) * (crit ? 1.3 : 1) * (synBlast ? 1.1 : 1), e.id);
  }
  if (b.kind === 'bounce' && b.bounces > 0) {
    redirectBounce(state, b, e.x, e.y);
    return;
  }
  // 穿透：回旋奶泡在往返阶段保持穿透，其余消耗 pierce
  if (b.kind === 'boomerang') return;
  b.pierce -= 1;
  if (b.pierce < 0) b.dead = true;
}

function redirectBounce(state, b, fx, fy) {
  let best = null, bestD = b.bounceRange * b.bounceRange;
  for (const o of state.enemies) {
    if (o.dead || o.id === undefined) continue;
    if (b.hitIds.indexOf(o.id) !== -1) continue;
    const d = dist2(fx, fy, o.x, o.y);
    if (d < bestD) { bestD = d; best = o; }
  }
  if (!best) { b.pierce -= 1; if (b.pierce < 0) b.dead = true; return; }
  b.bounces -= 1;
  const sp = Math.hypot(b.vx, b.vy) || 680;
  const ang = Math.atan2(best.y - b.y, best.x - b.x);
  b.vx = Math.cos(ang) * sp;
  b.vy = Math.sin(ang) * sp;
  b.damage *= b.evo ? 0.9 : 0.78;
  b.life = Math.max(b.life, 1.0);
  state.events.push({ type: 'bounce', x1: b.x, y1: b.y, x2: best.x, y2: best.y, weapon: b.weaponId });
}

function updateBullets(state, dt) {
  const p = state.player;
  const enemies = state.enemies;
  for (const b of state.bullets) {
    if (b.dead) continue;
    b.spin += dt * 12;
    // 回旋奶泡：飞出后折返，回程可再次命中
    if (b.kind === 'boomerang') {
      const sp = b.baseSpeed || Math.hypot(b.vx, b.vy) || 560;
      if (!b.returning) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.traveled += sp * dt;
        b.life -= dt;
        if (b.traveled >= b.maxDist) { b.returning = true; b.hitIds.length = 0; }
      } else {
        const dx = p.x - b.x, dy = p.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const rsp = sp * 1.18;
        b.vx += ((dx / d) * rsp - b.vx) * Math.min(1, 10 * dt);
        b.vy += ((dy / d) * rsp - b.vy) * Math.min(1, 10 * dt);
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.life -= dt;
        if (d < 34) { b.dead = true; continue; }
      }
    } else {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
    }
    if (b.life <= 0 || (!b.returning && dist2(b.x, b.y, p.x, p.y) > 1700 * 1700)) {
      if (b.puddle && b.kind === 'spray') {
        addHazard(state, {
          x: b.x, y: b.y, r: 58, warn: 0, t: 2.2, dur: 2.2, dps: 9 + b.level * 1.5, kind: 'slime',
          friendly: true, burst: false, color: '#8FE36B',
        });
      }
      b.dead = true;
      continue;
    }
    // 奶泡引爆灯会爆竹
    let hitMech = false;
    for (const m of state.mechanisms) {
      if (m.kind !== 'firecracker' || m.cd > 0) continue;
      const mr = m.r + b.r;
      if (dist2(b.x, b.y, m.x, m.y) > mr * mr) continue;
      triggerFirecracker(state, m);
      b.dead = true; hitMech = true; break;
    }
    if (hitMech) continue;
    // 可破坏物
    let hitBreakable = false;
    for (const bk of state.breakables) {
      if (bk.dead) continue;
      const br = b.r + bk.r * 0.82;
      if (dist2(b.x, b.y, bk.x, bk.y) > br * br) continue;
      const key = -bk.id;
      if (b.hitIds.indexOf(key) !== -1) continue;
      b.hitIds.push(key);
      const crit = state.rng() < p.crit;
      damageBreakable(state, bk, b.damage * (crit ? p.critMul : 1), { source: 'bullet', crit: crit, kx: b.vx / (Math.hypot(b.vx, b.vy) || 1), ky: b.vy / (Math.hypot(b.vx, b.vy) || 1) });
      hitBreakable = true;
      if (b.kind !== 'boomerang') { b.pierce -= 1; if (b.pierce < 0) b.dead = true; }
      break;
    }
    if (hitBreakable && b.dead) continue;
    // 敌人命中
    for (const e of enemies) {
      if (e.dead) continue;
      const rr = b.r + e.r * 0.86;
      if (dist2(b.x, b.y, e.x, e.y) > rr * rr) continue;
      if (b.hitIds.indexOf(e.id) !== -1) continue;
      b.hitIds.push(e.id);
      onBulletHitEnemy(state, b, e);
      if (b.dead) break;
    }
  }
}

// ---------------- 玩家更新 ----------------
function updatePlayer(state, dt, input) {
  const p = state.player;
  let mx = Number(input.mx) || 0;
  let my = Number(input.my) || 0;
  const len = Math.hypot(mx, my);
  if (len > 1) { mx /= len; my /= len; }
  p.moveX = mx; p.moveY = my;
  p.moving = Math.hypot(mx, my) > 0.12;

  p.invuln = Math.max(0, p.invuln - dt);
  p.hitFlash = Math.max(0, p.hitFlash - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.hurtStarsT = Math.max(0, p.hurtStarsT - dt);
  p.laughT = Math.max(0, p.laughT - dt);
  p.muzzle = Math.max(0, p.muzzle - dt);
  p.attackPulse = Math.max(0, p.attackPulse - dt);
  p.tiredT = Math.max(0, p.tiredT - dt);
  p.rollCd = Math.max(0, p.rollCd - dt);
  p.skillLinkT = Math.max(0, p.skillLinkT - dt);
  p.ultCd = Math.max(0, p.ultCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.buffT = Math.max(0, p.buffT - dt);
  p.excite = Math.max(0, p.excite - dt * (p.moving ? 0.38 : 0.6));
  p.hitTakenT += dt;

  // Combo 计时：2.5 秒无有效命中后逐渐清零
  if (p.combo > 0) {
    if (p.comboTimer > 0) {
      p.comboTimer = Math.max(0, p.comboTimer - dt);
    } else {
      const before = Math.floor(p.combo);
      p.combo = Math.max(0, p.combo - 12 * dt);
      if (Math.floor(p.combo) <= 0) {
        p.combo = 0; p.comboAcc = 0; p.comboTier = 0;
        if (before > 0) state.events.push({ type: 'comboEnd', combo: before });
      }
    }
  } else { p.combo = 0; p.comboAcc = 0; p.comboTier = 0; }

  // 躺平回血
  if (p.lazyLevel > 0 && p.hitTakenT >= 3 && p.hp < p.maxHp) {
    p.hp = Math.min(p.maxHp, p.hp + (0.7 + 0.7 * p.lazyLevel) * dt);
    p.regenFxT -= dt;
    if (p.regenFxT <= 0) { p.regenFxT = 1.25; state.events.push({ type: 'regen', x: p.x, y: p.y }); }
  } else p.regenFxT = 0;

  // 奶泡护体再生
  if (p.bubbleMax > 0 && p.bubbleCount < p.bubbleMax) {
    if (p.bubbleRegenT <= 0) p.bubbleRegenT = BASE.bubbleRegen;
    p.bubbleRegenT -= dt;
    if (p.bubbleRegenT <= 0) {
      p.bubbleCount += 1;
      p.bubbleRegenT = p.bubbleCount < p.bubbleMax ? BASE.bubbleRegen : 0;
      state.events.push({ type: 'bubbleRegen', count: p.bubbleCount });
    }
  }
  const low = p.hp / p.maxHp < 0.3;
  if (low && !p.lowHp) state.events.push({ type: 'lowHp', x: p.x, y: p.y });
  p.lowHp = low;

  // 移速系数：技能 / 机关 / 地形 / 风暴 / 香蕉皮
  let speedMul = 1;
  if (p.rollT > 0) speedMul *= 0.9;
  if (p.ultChargeT > 0) speedMul *= 0.16;
  if (p.ultRecoverT > 0) speedMul *= 0.72;
  if (p.buffT > 0) speedMul *= 1.1;
  for (const m of state.mechanisms) {
    if (dist2(p.x, p.y, m.x, m.y) > m.r * m.r) continue;
    if (m.kind === 'mud' || m.kind === 'syrup') speedMul *= 0.62;
    else if (m.kind === 'wind') speedMul *= 1.28;
  }
  for (const pt of state.patches) {
    if (dist2(p.x, p.y, pt.x, pt.y) > pt.r * pt.r) continue;
    if (pt.kind === 'quicksand') speedMul *= 0.72;
    else if (pt.kind === 'ice') speedMul *= 1.15;
    else if (pt.kind === 'rubble') speedMul *= 0.86;
    else if (pt.kind === 'water') speedMul *= 0.78;
  }
  for (const peel of state.peels) {
    if (peel.dead) continue;
    if (dist2(p.x, p.y, peel.x, peel.y) <= peel.r * peel.r) speedMul *= 0.68;
  }
  // 香蕉猫泪水水渍：站进去减速
  for (const hz of state.hazards) {
    if (hz.dead || hz.warnLeft > 0) continue;
    if (hz.kind === 'puddle' && dist2(p.x, p.y, hz.x, hz.y) <= hz.r * hz.r) speedMul *= (hz.slow || 0.6);
  }

  if (p.dashT > 0) {
    p.dashT -= dt;
    const step = p.dashSpeed * dt;
    p.x += p.dashDirX * step;
    p.y += p.dashDirY * step;
    resolveObstacles(state, p, 24);
    for (const e of state.enemies) {
      if (e.dead) continue;
      const rr = e.r * 0.84 + 36;
      if (dist2(e.x, e.y, p.x, p.y) > rr * rr) continue;
      if (p.dashHitIds.indexOf(e.id) !== -1) continue;
      p.dashHitIds.push(e.id);
      damageEnemy(state, e, BASE.dashDamage * p.weaponDmg, { source: 'dash', kx: p.dashDirX, ky: p.dashDirY, knock: 430 });
      state.events.push({ type: 'dashHit', x: e.x, y: e.y });
    }
    for (const bk of state.breakables) {
      if (bk.dead) continue;
      const rr = bk.r + 34;
      if (dist2(bk.x, bk.y, p.x, p.y) > rr * rr) continue;
      const key = -bk.id;
      if (p.dashHitIds.indexOf(key) !== -1) continue;
      p.dashHitIds.push(key);
      damageBreakable(state, bk, 24, { source: 'dash' });
    }
    for (const b of state.enemyBullets) {
      if (!b.dead && dist2(b.x, b.y, p.x, p.y) <= 46 * 46) b.dead = true;
    }
    if (p.dashT <= 0) finishDash(state);
  } else if (p.padT > 0) {
    p.padT = Math.max(0, p.padT - dt);
    p.x += p.padVx * dt; p.y += p.padVy * dt;
    resolveObstacles(state, p, 24);
    const damp = Math.max(0, 1 - 5.5 * dt);
    p.padVx *= damp; p.padVy *= damp;
    if (p.padT <= 0) { p.padVx = 0; p.padVy = 0; }
  } else if (p.rollT > 0) {
    // 笑到打滚：沿方向快速翻滚，同时释放多圈波纹
    const sp = 400 * speedMul;
    p.x += p.rollDirX * sp * dt;
    p.y += p.rollDirY * sp * dt;
    resolveObstacles(state, p, 24);
  } else if (p.moving) {
    const sp = p.speed * speedMul;
    p.x += mx * sp * dt;
    p.y += my * sp * dt;
    resolveObstacles(state, p, 24);
  }
  markExplored(state, p.x, p.y);

  if (p.rollT > 0) {
    p.rollT -= dt;
    p.rollWaveTimer -= dt;
    if (p.rollWaveTimer <= 0 && p.rollWavesLeft > 0) {
      p.rollWavesLeft -= 1;
      p.rollWaveTimer = BASE.rollStep;
      triggerRollWave(state);
    }
    if (p.rollT <= 0) p.rollWavesLeft = 0;
  } else if (p.rollWavesLeft > 0) p.rollWavesLeft = 0;

  if (p.ultChargeT > 0) {
    p.ultChargeT -= dt;
    const prog = 1 - Math.max(0, p.ultChargeT) / p.ultChargeDur;
    state.shake = Math.max(state.shake, 2.5 + prog * 6);
    if (p.ultChargeT <= 0) { p.ultChargeT = 0; executeUlt(state); }
  }
  if (p.ultRecoverT > 0) {
    p.ultRecoverT -= dt;
    if (p.ultRecoverT <= 0) { p.ultRecoverT = 0; state.events.push({ type: 'ultEnd', x: p.x, y: p.y }); }
  }
}

// ---------------- 敌人 AI（七种热梗怪 / 追猎者 / Boss） ----------------
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
function lerpAngle(a, b, k) { return a + angleDiff(b, a) * Math.min(1, k); }

function fireEnemyBullet(state, e, angle, speed, dmg, r, color, opts = {}) {
  if (state.enemyBullets.length >= MAX_ENEMY_BULLETS) return null;
  const b = {
    x: e.x + Math.cos(angle) * (e.r * 0.55), y: e.y + Math.sin(angle) * (e.r * 0.55),
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    r: r, dmg: dmg, life: opts.life || 4.4, color: color || '#FFE27A', kind: opts.kind || 'normal',
    homing: opts.homing || 0, spin: state.rng() * 6.28, dead: false, age: 0, source: e.type,
    tx: opts.tx, ty: opts.ty, dur: opts.dur || 0.6, t: 0, z: 0, sx: e.x, sy: e.y,
  };
  state.enemyBullets.push(b);
  return b;
}

function enemyShootAtPlayer(state, e, speed, dmg, r, color, opts = {}) {
  const p = state.player;
  const ang = Math.atan2(p.y - e.y, p.x - e.x);
  const b = fireEnemyBullet(state, e, ang, speed, dmg, r, color, opts);
  state.events.push({ type: 'enemyShoot', x: e.x, y: e.y, angle: ang, kind: opts.kind || 'normal', color: color, enemyType: e.type });
  return b;
}

function startEnemyWindup(state, e, kind, dur, extra = {}) {
  e.mode = 'windup';
  e.modeT = dur; e.modeDur = dur;
  e.aimAngle = Math.atan2(state.player.y - e.y, state.player.x - e.x);
  state.events.push(Object.assign({
    type: 'enemyWindup', kind: kind, enemyType: e.type, x: e.x, y: e.y,
    angle: e.aimAngle, dur: dur, length: 280, width: 46,
  }, extra));
}

function bossStart(state, e, act, ev) {
  e.act = act;
  if (ev) state.events.push(Object.assign({ type: 'bossCast', boss: e.type, x: e.x, y: e.y }, ev));
}

function updateBoss(state, e, dt, spd) {
  const p = state.player;
  const dx = p.x - e.x, dy = p.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = dx / d, ny = dy / d;
  if (e.entranceT > 0) {
    e.entranceT -= dt;
    e.invulnT = Math.max(e.invulnT, e.entranceT);
    e.faceX = nx; e.faceY = ny;
    e.anim += dt * 3;
    return;
  }
  const kills = state.bossKills;
  const cdBase = 1 - Math.min(0.22, kills * 0.07);
  const enrageMul = e.enraged ? 0.75 : 1;
  const radiusMul = e.enraged ? 1.15 : 1;
  const bc = e.bossCd;
  bc.a = Math.max(0, bc.a - dt); bc.b = Math.max(0, bc.b - dt);
  bc.c = Math.max(0, bc.c - dt); bc.d = Math.max(0, bc.d - dt);

  // 奶格玛：半血后进入猛男爆发（只加速、扩范围，不无限加伤害）
  if (e.type === 'naigema' && !e.enraged && e.hp <= e.maxHp * 0.45) {
    e.enraged = true;
    e.speed *= 1.2;
    state.events.push({ type: 'bossEnrage', boss: e.type, x: e.x, y: e.y, name: '猛男爆发' });
    state.shake = 18;
  }

  // 非施法状态：基础走位
  if (!e.act) {
    e.faceX = nx; e.faceY = ny;
    e.anim += dt * 3.2;
    if (e.type === 'naitianshi') {
      if (d > 470) { e.x += nx * spd * 0.85 * dt; e.y += ny * spd * 0.85 * dt; }
      else if (d < 270) { e.x -= nx * spd * 0.8 * dt; e.y -= ny * spd * 0.8 * dt; }
      else {
        const dir = e.orbitDir || 1;
        e.x += -ny * spd * 0.4 * dir * dt; e.y += nx * spd * 0.4 * dir * dt;
      }
    } else if (e.type === 'naidan') {
      if (d > 330) { e.x += nx * spd * 0.75 * dt; e.y += ny * spd * 0.75 * dt; }
      else if (d < 190) { e.x -= nx * spd * 0.6 * dt; e.y -= ny * spd * 0.6 * dt; }
      else {
        e.x += -ny * spd * 0.35 * (e.orbitDir || 1) * dt; e.y += nx * spd * 0.35 * (e.orbitDir || 1) * dt;
      }
    } else if (e.type === 'naigema') {
      if (d > 150) { e.x += nx * spd * dt; e.y += ny * spd * dt; }
    }
    resolveObstacles(state, e, e.r * 0.6);
  }

  if (e.type === 'naidan') {
    if (!e.act) {
      if (bc.c <= 0) {
        bossStart(state, e, { kind: 'clones', phase: 'cast', t: 0.6, dur: 0.6 }, { kind: 'clones', dur: 0.6 });
      } else if (bc.a <= 0) {
        const radius = 240;
        bossStart(state, e, { kind: 'shock', phase: 'cast', t: 1.05, dur: 1.05, radius: radius }, { kind: 'shock', dur: 1.05, radius: radius });
      } else if (bc.b <= 0) {
        bossStart(state, e, { kind: 'chaos', phase: 'cast', t: 0.5, dur: 0.5, wave: 0, waveT: 0 }, { kind: 'chaos', dur: 0.5 });
      } else if (bc.d <= 0 && d < 760) {
        const aim = Math.atan2(dy, dx);
        bossStart(state, e, { kind: 'dash', phase: 'cast', t: 0.72, dur: 0.72, aim: aim, hitDone: false }, { kind: 'dash', dur: 0.72, angle: aim, length: 560, width: 86 });
      }
    } else {
      const a = e.act;
      a.t -= dt;
      if (a.kind === 'shock') {
        if (a.t <= 0) {
          state.events.push({ type: 'bossShock', boss: e.type, x: e.x, y: e.y, radius: a.radius });
          if (d <= a.radius + p.r * 0.3) damagePlayer(state, e.dmg * 1.15, e.x, e.y);
          // 环形冲击波附带带缺口的慢速弹幕
          const n = 10;
          for (let i = 0; i < n; i++) {
            if (i === 3 || i === 7) continue;
            const ang = (i / n) * Math.PI * 2 + state.rng() * 0.1;
            fireEnemyBullet(state, e, ang, 185, e.dmg * 0.5, 11, '#FFD43B', { kind: 'chaos', life: 3.4 });
          }
          state.shake = 16;
          bc.a = 5.4 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'chaos') {
        if (a.phase === 'cast') {
          if (a.t <= 0) { a.phase = 'run'; a.wave = 0; a.waveT = 0; }
        } else {
          a.waveT -= dt;
          if (a.waveT <= 0) {
            if (a.wave === 0) {
              const n = 14;
              for (let i = 0; i < n; i++) {
                if (i === 3 || i === 10) continue;
                const ang = (i / n) * Math.PI * 2 + state.rng() * 0.06;
                fireEnemyBullet(state, e, ang, i % 2 ? 238 : 176, e.dmg * 0.62, 11, i % 2 ? '#FF9FC4' : '#FFD43B', { kind: 'chaos', life: 4.2 });
              }
            } else {
              const n = 12;
              for (let i = 0; i < n; i++) {
                if (i === 1 || i === 7) continue;
                const ang = (i / n) * Math.PI * 2 + 0.26;
                fireEnemyBullet(state, e, ang, i % 2 ? 220 : 150, e.dmg * 0.58, 10, i % 2 ? '#FFD43B' : '#7EDBFF', { kind: 'chaos', life: 4.4 });
              }
            }
            state.events.push({ type: 'bossVolley', boss: e.type, x: e.x, y: e.y, wave: a.wave });
            a.wave += 1;
            a.waveT = 0.38;
            if (a.wave >= 2) { bc.b = 4.9 * cdBase * enrageMul; e.act = null; }
          }
        }
      } else if (a.kind === 'clones') {
        if (a.t <= 0) {
          const count = 3;
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2 + state.rng() * 0.4;
            const c = spawnEnemy(state, 'naidan_clone', e.x + Math.cos(ang) * 165, e.y + Math.sin(ang) * 165, { clone: true, pop: false });
            if (c) { c.aimAngle = ang; c.shootTimer = 0.8 + i * 0.35; }
          }
          e.cloneT = 6.5;
          state.events.push({ type: 'bossClones', boss: e.type, x: e.x, y: e.y, count: count, realX: e.x, realY: e.y });
          bc.c = 9.5 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'dash') {
        if (a.phase === 'cast') {
          if (a.t > 0.28) a.aim = Math.atan2(dy, dx);
          if (a.t <= 0) { a.phase = 'run'; a.t = 0.46; a.dur = 0.46; a.hitDone = false; state.events.push({ type: 'bossDash', boss: e.type, x: e.x, y: e.y, angle: a.aim }); }
        } else if (a.phase === 'run') {
          e.x += Math.cos(a.aim) * 880 * dt; e.y += Math.sin(a.aim) * 880 * dt;
          if (!a.hitDone && dist2(e.x, e.y, p.x, p.y) <= (e.r * 0.8 + p.r * 0.8) * (e.r * 0.8 + p.r * 0.8)) {
            if (damagePlayer(state, e.dmg * 1.25, e.x, e.y)) a.hitDone = true;
          }
          if (a.t <= 0) {
            resolveObstacles(state, e, e.r * 0.6);
            a.phase = 'rest'; a.t = 0.9; a.dur = 0.9; e.vulnerableT = 0.9;
          }
        } else {
          if (a.t <= 0) { bc.d = 6.4 * cdBase * enrageMul; e.act = null; }
        }
      }
    }
  } else if (e.type === 'naitianshi') {
    if (!e.act) {
      const blessTargets = state.enemies.filter((o) => !o.dead && !o.boss && !o.clone && !o.blessed && !o.small && dist2(o.x, o.y, e.x, e.y) <= 480 * 480);
      const summonedAlive = state.enemies.filter((o) => o.summoned && !o.dead).length;
      if (bc.a <= 0 && blessTargets.length > 0) {
        bossStart(state, e, { kind: 'bless', phase: 'cast', t: 0.6, dur: 0.6 }, { kind: 'bless', dur: 0.6 });
      } else if (bc.b <= 0 && summonedAlive < 6) {
        bossStart(state, e, { kind: 'summon', phase: 'cast', t: 0.7, dur: 0.7 }, { kind: 'summon', dur: 0.7 });
      } else if (bc.c <= 0) {
        bossStart(state, e, { kind: 'light', phase: 'cast', t: 0.5, dur: 0.5 }, { kind: 'light', dur: 0.5 });
      } else if (bc.d <= 0) {
        const radius = 230;
        bossStart(state, e, { kind: 'wing', phase: 'cast', t: 0.8, dur: 0.8, radius: radius }, { kind: 'wing', dur: 0.8, radius: radius });
      } else if (bc.a <= 0) {
        bc.a = 2.0;
      }
    } else {
      const a = e.act;
      a.t -= dt;
      if (a.kind === 'bless') {
        if (a.t <= 0) {
          const targets = state.enemies.filter((o) => !o.dead && !o.boss && !o.clone && !o.blessed && !o.small && dist2(o.x, o.y, e.x, e.y) <= 480 * 480)
            .sort((u, v) => dist2(u.x, u.y, e.x, e.y) - dist2(v.x, v.y, e.x, e.y)).slice(0, 4);
          for (const o of targets) {
            o.blessed = true; o.blessT = 8;
            const sh = Math.max(24, Math.round(o.maxHp * 0.3));
            o.shield = (o.shield || 0) + sh;
            o.shieldMax = Math.max(o.shieldMax || 0, o.shield);
            o.buffT = Math.max(o.buffT || 0, 4);
          }
          state.events.push({ type: 'bossBless', boss: e.type, x: e.x, y: e.y, count: targets.length, targets: targets.map((o) => o.id) });
          bc.a = 7.5 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'summon') {
        if (a.t <= 0) {
          const summonedAlive = state.enemies.filter((o) => o.summoned && !o.dead).length;
          const n = Math.max(0, Math.min(4, 6 - summonedAlive, 30 - state.enemies.length));
          const list = unlockedEnemies(state.time);
          for (let i = 0; i < n; i++) {
            const ang = (i / Math.max(1, n)) * Math.PI * 2 + state.rng() * 0.5;
            const type = list[Math.floor(state.rng() * list.length)];
            const add = spawnEnemy(state, type, e.x + Math.cos(ang) * 150, e.y + Math.sin(ang) * 150, { summoned: true });
            if (add) add.summoned = true;
          }
          state.events.push({ type: 'bossSummon', boss: e.type, x: e.x, y: e.y, count: n });
          bc.b = 10.5 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'light') {
        if (a.t <= 0) {
          for (let i = 0; i < 4; i++) {
            const tx = p.x + p.moveX * 90 + (state.rng() - 0.5) * 270;
            const ty = p.y + p.moveY * 90 + (state.rng() - 0.5) * 270;
            addHazard(state, {
              x: tx, y: ty, r: 92, warn: 1.1, t: 1.1, dur: 1.1, dps: e.dmg * 1.35, kind: 'light',
              burst: true, friendly: false, color: '#FFE27A',
            });
          }
          state.events.push({ type: 'bossLight', boss: e.type, x: e.x, y: e.y, count: 4 });
          bc.c = 6.6 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'wing') {
        if (a.t <= 0) {
          state.events.push({ type: 'bossWing', boss: e.type, x: e.x, y: e.y, radius: a.radius });
          if (d <= a.radius + p.r * 0.3) {
            const hit = damagePlayer(state, e.dmg, e.x, e.y);
            if (hit) {
              p.x += nx * 150; p.y += ny * 150;
              resolveObstacles(state, p, 24);
            }
          }
          state.shake = 15;
          bc.d = 9.5 * cdBase * enrageMul;
          e.act = null;
        }
      }
    }
  } else if (e.type === 'naigema') {
    if (!e.act) {
      if (bc.b <= 0) {
        const aim = Math.atan2(dy, dx);
        bossStart(state, e, { kind: 'charge', phase: 'cast', t: 0.8, dur: 0.8, aim: aim, hitDone: false }, { kind: 'charge', dur: 0.8, angle: aim, length: 640, width: 112 });
      } else if (bc.c <= 0) {
        bossStart(state, e, { kind: 'combo', phase: 'cast', t: 0.35, dur: 0.35, left: 3, nextT: 0 }, { kind: 'combo', dur: 0.35 });
      } else if (bc.a <= 0) {
        const tx = p.x + p.moveX * 60, ty = p.y + p.moveY * 60;
        const radius = 185 * radiusMul;
        addHazard(state, { x: tx, y: ty, r: radius, warn: 0.85, t: 0.85, dur: 0.85, dps: e.dmg * 1.25, kind: 'slam', burst: true, friendly: false, color: '#FF9B4A' });
        bossStart(state, e, { kind: 'punch', phase: 'cast', t: 0.85, dur: 0.85, tx: tx, ty: ty, radius: radius }, { kind: 'punch', dur: 0.85, tx: tx, ty: ty, radius: radius });
      }
    } else {
      const a = e.act;
      a.t -= dt;
      if (a.kind === 'punch') {
        if (a.t <= 0) {
          state.events.push({ type: 'bossSlam', boss: e.type, x: a.tx, y: a.ty, radius: a.radius });
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + state.rng() * 0.2;
            fireEnemyBullet(state, e, ang, 190, e.dmg * 0.5, 11, '#FFB347', { kind: 'chaos', life: 3.2 });
          }
          state.shake = 16;
          bc.a = 5.2 * cdBase * enrageMul;
          e.act = null;
        }
      } else if (a.kind === 'combo') {
        if (a.phase === 'cast') {
          if (a.t <= 0) { a.phase = 'run'; a.left = 3; a.nextT = 0; }
        } else {
          a.nextT -= dt;
          if (a.nextT <= 0 && a.left > 0) {
            a.left -= 1;
            a.nextT = 0.52;
            const tx = p.x + p.moveX * 70 + (state.rng() - 0.5) * 30;
            const ty = p.y + p.moveY * 70 + (state.rng() - 0.5) * 30;
            const radius = 150 * radiusMul;
            addHazard(state, { x: tx, y: ty, r: radius, warn: 0.68, t: 0.68, dur: 0.68, dps: e.dmg * 1.0, kind: 'slam', burst: true, friendly: false, color: '#FF9B4A' });
            state.events.push({ type: 'bossCast', boss: e.type, x: e.x, y: e.y, kind: 'slam', tx: tx, ty: ty, radius: radius, dur: 0.68 });
          }
          if (a.left <= 0 && a.nextT <= -0.45) {
            bc.c = 8.6 * cdBase * enrageMul;
            e.act = null;
          }
        }
      } else if (a.kind === 'charge') {
        if (a.phase === 'cast') {
          if (a.t > 0.42) a.aim = Math.atan2(dy, dx);
          if (a.t <= 0) { a.phase = 'run'; a.t = 0.55; a.dur = 0.55; a.hitDone = false; state.events.push({ type: 'bossCharge', boss: e.type, x: e.x, y: e.y, angle: a.aim }); }
        } else if (a.phase === 'run') {
          e.x += Math.cos(a.aim) * 920 * dt; e.y += Math.sin(a.aim) * 920 * dt;
          if (!a.hitDone && dist2(e.x, e.y, p.x, p.y) <= (e.r * 0.85 + p.r * 0.8) * (e.r * 0.85 + p.r * 0.8)) {
            if (damagePlayer(state, e.dmg * 1.3, e.x, e.y)) a.hitDone = true;
          }
          if (a.t <= 0) {
            resolveObstacles(state, e, e.r * 0.6);
            a.phase = 'rest'; a.t = 0.85; a.dur = 0.85; e.vulnerableT = 0.85;
          }
        } else {
          if (a.t <= 0) { bc.b = 7.0 * cdBase * enrageMul; e.act = null; }
        }
      }
    }
  }
}

function updateEnemies(state, dt) {
  const p = state.player;
  const enemies = state.enemies;
  for (const e of enemies) {
    if (e.dead) continue;
    // 通用计时器与状态
    e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt);
    e.squashT = Math.max(0, (e.squashT || 0) - dt);
    e.orbitHitCd = Math.max(0, (e.orbitHitCd || 0) - dt);
    e.touchCd = Math.max(0, (e.touchCd || 0) - dt);
    e.spawnPop = Math.max(0, (e.spawnPop || 0) - dt);
    e.invulnT = Math.max(0, (e.invulnT || 0) - dt);
    e.vulnerableT = Math.max(0, (e.vulnerableT || 0) - dt);
    e.guardFlash = Math.max(0, (e.guardFlash || 0) - dt);
    e.blessT = Math.max(0, (e.blessT || 0) - dt);
    if (e.blessed && e.blessT <= 0) e.blessed = false;
    e.boostT = Math.max(0, (e.boostT || 0) - dt);
    if (e.cd > 0) e.cd = Math.max(0, e.cd - dt);
    if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) { e.slowT = 0; e.slowMul = 1; } }
    // 持续伤害：燃烧 / 粘液
    if (e.burnT > 0) {
      e.burnT -= dt;
      e.burnTickT = (e.burnTickT || 0) - dt;
      if (e.burnTickT <= 0) {
        e.burnTickT = 0.5;
        damageEnemy(state, e, (e.burnDps || 4) * 0.5, { source: 'burn', silent: true });
        if (e.dead) continue;
      }
    }
    if (e.sprayT > 0) {
      e.sprayT -= dt;
      e.sprayTickT = (e.sprayTickT || 0) - dt;
      if (e.sprayTickT <= 0) {
        e.sprayTickT = 0.5;
        damageEnemy(state, e, (e.sprayDps || 3) * 0.5, { source: 'sprayDot', silent: true });
        if (e.dead) continue;
      }
    }
    // 击退
    if (Math.abs(e.kx) + Math.abs(e.ky) > 4) {
      e.x += e.kx * dt; e.y += e.ky * dt;
      const damp = Math.max(0, 1 - 8 * dt);
      e.kx *= damp; e.ky *= damp;
    } else { e.kx = 0; e.ky = 0; }

    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d, ny = dy / d;
    let spd = e.speed * (e.slowT > 0 ? e.slowMul : 1);
    if (e.boostT > 0) spd *= 1.35;
    if (e.eventFrenzy) spd *= 1.2;
    if (state.event && state.event.kind === 'frenzy' && state.event.spawned && !e.boss) spd *= 1.2;
    // 精英词缀：狂暴 / 加速
    if (e.affixes.indexOf('rage') !== -1) spd *= 1.35;
    if (e.affixes.indexOf('haste') !== -1 && e.hp / e.maxHp < 0.4) spd *= 1.55;
    if (e.type === 'naidan_clone') {
      e.faceX = nx; e.faceY = ny;
      e.anim += dt * 3;
      e.cloneT -= dt;
      if (e.cloneT <= 0) { e.dead = true; state.events.push({ type: 'clonePop', x: e.x, y: e.y }); continue; }
      // 虚影围绕本体/玩家晃动并发射慢速干扰弹
      if (d > 330) { e.x += nx * spd * dt; e.y += ny * spd * dt; }
      else if (d < 200) { e.x -= nx * spd * dt; e.y -= ny * spd * dt; }
      else { e.x += -ny * spd * 0.5 * e.orbitDir * dt; e.y += nx * spd * 0.5 * e.orbitDir * dt; }
      e.shootTimer -= dt;
      if (e.shootTimer <= 0) {
        e.shootTimer = 1.9 + state.rng() * 0.6;
        enemyShootAtPlayer(state, e, 150, 8 * scaleDmg(state), 9, '#FFE27A', { kind: 'normal', life: 4.6 });
      }
      continue;
    }
    if (e.boss) {
      updateBoss(state, e, dt, spd);
    } else {
      if (e.type !== 'shielddog') { e.faceX = nx; e.faceY = ny; }
      e.anim += dt * 3;
      e.landT = Math.max(0, (e.landT || 0) - dt);
      if (e.mode !== 'idle') e.modeT -= dt;
      switch (e.type) {
        case 'bigfish': {
          // 鲸鱼娘：慢速靠近，偶尔停下来吃白米饭；攻击前思考，然后用鲸尾拍地释放圆形波纹
          if (e.mode === 'idle') {
            if (d > e.r + p.r + 10) { e.x += nx * spd * 0.9 * dt; e.y += ny * spd * 0.9 * dt; }
            e.anim += dt * 2.2;
            e.eatTimer = (e.eatTimer === undefined ? 3 : e.eatTimer) - dt;
            if (e.eatTimer <= 0 && d > 260 && e.cd > 0.8) {
              e.mode = 'eat'; e.modeT = 1.7; e.modeDur = 1.7;
              state.events.push({ type: 'bigfishEat', x: e.x, y: e.y });
            } else if (e.cd <= 0 && d < 250) {
              e.mode = 'think'; e.modeT = 1.0; e.modeDur = 1.0; e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'tail', enemyType: 'bigfish', x: e.x, y: e.y, radius: 160, dur: 1.0 });
            }
          } else if (e.mode === 'eat') {
            e.anim += dt * 3.4;
            if (e.modeT <= 0) { e.mode = 'idle'; e.eatTimer = 4.5 + state.rng() * 3.2; }
          } else if (e.mode === 'think') {
            e.aimAngle = lerpAngle(e.aimAngle || 0, Math.atan2(dy, dx), dt * 1.6);
            e.anim += dt * 2;
            if (e.modeT <= 0) {
              e.mode = 'slam'; e.modeT = 0.34; e.modeDur = 0.34;
              const R = 160;
              addHazard(state, { x: e.x, y: e.y, r: R, warn: 0, dur: 0.22, dps: e.dmg * 1.15, kind: 'ripple', burst: true, color: '#7FB7FF' });
              state.events.push({ type: 'tailSlam', x: e.x, y: e.y, radius: R });
              state.shake = Math.min(10, Math.max(state.shake, 4.5));
            }
          } else if (e.mode === 'slam') {
            if (e.modeT <= 0) { e.mode = 'recover'; e.modeT = 0.55; e.modeDur = 0.55; e.cd = 2.8 + state.rng() * 1.0; }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'bananacat': {
          // 香蕉猫：保持中距离，玩家贴近时哭着后退；连续抛出蓝色眼泪，落地形成减速水渍
          if (e.mode === 'idle') {
            if (d < 250) { e.x -= nx * spd * 1.5 * dt; e.y -= ny * spd * 1.5 * dt; e.anim += dt * 8; }
            else if (d > 430) { e.x += nx * spd * 0.9 * dt; e.y += ny * spd * 0.9 * dt; e.anim += dt * 5; }
            else { e.x += -ny * spd * 0.35 * e.orbitDir * dt; e.y += nx * spd * 0.35 * e.orbitDir * dt; e.anim += dt * 4.5; }
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && d < 620) {
              e.mode = 'cry'; e.modeT = 0.62; e.modeDur = 0.62; e.cryLeft = 3; e.cryTimer = 0;
              e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'tear', enemyType: 'bananacat', x: e.x, y: e.y, angle: e.aimAngle, radius: 70, dur: 0.62 });
            }
          } else if (e.mode === 'cry') {
            e.anim += dt * 9;
            e.cryTimer -= dt;
            if (e.cryTimer <= 0 && e.cryLeft > 0) {
              e.cryTimer = 0.16; e.cryLeft -= 1;
              const base = Math.atan2(dy, dx);
              const ang = base + (state.rng() - 0.5) * 0.5;
              const dist = clamp(Math.hypot(dx, dy), 120, 390) + (state.rng() - 0.5) * 60;
              const tx = e.x + Math.cos(ang) * dist, ty = e.y + Math.sin(ang) * dist;
              fireEnemyBullet(state, e, Math.atan2(ty - e.y, tx - e.x), 220, e.dmg * 0.85, 15, '#7EDBFF', { kind: 'tear', life: 2.2, tx, ty, dur: 0.62 });
              state.events.push({ type: 'enemyShoot', x: e.x, y: e.y, angle: ang, kind: 'tear', color: '#7EDBFF', enemyType: 'bananacat' });
            }
            if (e.modeT <= 0 && e.cryLeft <= 0) { e.mode = 'recover'; e.modeT = 0.35; e.modeDur = 0.35; e.shootTimer = 2.3 + state.rng() * 1.0; }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'kangaroo': {
          if (e.mode === 'idle') {
            if (d > e.r + p.r + 26) { e.x += nx * spd * dt; e.y += ny * spd * dt; }
            e.anim += dt * 4;
            if (e.cd <= 0 && d < 330) {
              e.mode = 'crouch'; e.modeT = 0.68; e.modeDur = 0.68;
              const jumpD = Math.min(430, d);
              e.tx = e.x + nx * jumpD; e.ty = e.y + ny * jumpD;
              e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'jump', enemyType: 'kangaroo', x: e.x, y: e.y, tx: e.tx, ty: e.ty, radius: 125, dur: 0.68 });
            }
          } else if (e.mode === 'crouch') {
            if (e.modeT <= 0) {
              e.mode = 'jump'; e.modeT = 0.45; e.modeDur = 0.45;
              e.sx = e.x; e.sy = e.y;
              e.jumpH = 0;
            }
          } else if (e.mode === 'jump') {
            const k = 1 - Math.max(0, e.modeT) / e.modeDur;
            e.x = e.sx + (e.tx - e.sx) * k;
            e.y = e.sy + (e.ty - e.sy) * k;
            e.jumpH = Math.sin(k * Math.PI) * 96;
            e.anim += dt * 10;
            if (e.modeT <= 0) {
              e.jumpH = 0; e.x = e.tx; e.y = e.ty;
              resolveObstacles(state, e, e.r * 0.6);
              const R = 125;
              e.landT = 0.42;
              state.events.push({ type: 'kangarooLand', x: e.x, y: e.y, radius: R });
              if (dist2(e.x, e.y, p.x, p.y) <= (R + p.r * 0.3) * (R + p.r * 0.3)) damagePlayer(state, e.dmg, e.x, e.y);
              damageBreakablesInRadius(state, e.x, e.y, R * 0.7, 24, 'kangaroo');
              state.shake = Math.min(12, Math.max(state.shake, 6));
              e.mode = 'recover'; e.modeT = 0.55; e.modeDur = 0.55; e.cd = 2.5 + state.rng() * 0.8;
            }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'alien': {
          if (e.mode === 'idle') {
            if (d < 285) { e.x -= nx * spd * 0.9 * dt; e.y -= ny * spd * 0.9 * dt; }
            else if (d > 450) { e.x += nx * spd * 0.9 * dt; e.y += ny * spd * 0.9 * dt; }
            else { e.x += -ny * spd * 0.55 * e.orbitDir * dt; e.y += nx * spd * 0.55 * e.orbitDir * dt; }
            e.anim += dt * 3.0;
            e.shootTimer -= dt;
            if (e.shootTimer <= 0 && d < 680) {
              e.mode = 'lock'; e.modeT = 0.75; e.modeDur = 0.75;
              e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'galaxyLock', enemyType: 'alien', x: e.x, y: e.y, angle: e.aimAngle, dur: 0.75 });
            }
          } else if (e.mode === 'lock') {
            e.aimAngle = Math.atan2(dy, dx);
            e.anim += dt * 9;
            if (e.modeT <= 0) {
              enemyShootAtPlayer(state, e, 142, e.dmg * 1.05, 13, '#9B8CFF', { kind: 'galaxy', homing: 1.2, life: 5.8 });
              e.mode = 'recover'; e.modeT = 0.35; e.modeDur = 0.35; e.shootTimer = 2.5 + state.rng() * 1.0;
            }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'stickman': {
          // 木棍人：僵硬靠近，举起木棒后按 Tung Tung Tung 节奏连续敲地三次，声波逐次扩大
          if (e.mode === 'idle') {
            if (d > e.r + p.r + 24) { e.x += nx * spd * dt; e.y += ny * spd * dt; }
            e.anim += dt * 3.2;
            if (e.cd <= 0 && d < 340) {
              e.mode = 'raise'; e.modeT = 0.55; e.modeDur = 0.55; e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'knock', enemyType: 'stickman', x: e.x, y: e.y, radius: 160, dur: 0.55 });
            }
          } else if (e.mode === 'raise') {
            e.anim += dt * 2.4;
            if (e.modeT <= 0) { e.mode = 'knock'; e.modeT = 1.0; e.modeDur = 1.0; e.knockLeft = 3; e.knockIndex = 0; e.knockTimer = 0; }
          } else if (e.mode === 'knock') {
            e.knockTimer -= dt;
            if (e.knockTimer <= 0 && e.knockLeft > 0) {
              e.knockTimer = 0.4;
              const idx = e.knockIndex || 0;
              const R = [108, 128, 162][idx] || 128;
              addHazard(state, { x: e.x, y: e.y, r: R, warn: 0, dur: 0.18, dps: e.dmg * (0.85 + idx * 0.15), kind: 'sound', burst: true, color: '#FFD43B' });
              state.events.push({ type: 'stickKnock', x: e.x, y: e.y, radius: R, index: idx, enemyType: 'stickman' });
              state.shake = Math.min(10, Math.max(state.shake, 3 + idx * 1.5));
              e.knockIndex = idx + 1;
              e.knockLeft -= 1;
            }
            e.anim += dt * 10;
            if (e.modeT <= 0 && e.knockLeft <= 0) { e.mode = 'recover'; e.modeT = 0.65; e.modeDur = 0.65; e.cd = 2.4 + state.rng() * 0.9; }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'shielddog': {
          // 刀盾狗：转身较慢，盾牌始终朝玩家；靠近时盾牌撞击，随后快速挥刀
          let fa = Math.atan2(Number.isFinite(e.faceY) ? e.faceY : 0, Number.isFinite(e.faceX) ? e.faceX : 1);
          const wantFa = Math.atan2(dy, dx);
          fa += clamp(angleDiff(wantFa, fa), -2.0 * dt, 2.0 * dt);
          e.faceX = Math.cos(fa); e.faceY = Math.sin(fa);
          if (e.mode === 'idle') {
            if (d > e.r + p.r + 26) { e.x += nx * spd * dt; e.y += ny * spd * dt; }
            e.anim += dt * 4.2;
            if (e.cd <= 0 && d < 185) {
              e.mode = 'bashWindup'; e.modeT = 0.34; e.modeDur = 0.34; e.bashHit = false;
              e.aimAngle = fa;
              state.events.push({ type: 'enemyWindup', kind: 'bash', enemyType: 'shielddog', x: e.x, y: e.y, angle: e.aimAngle, radius: 120, dur: 0.34 });
            }
          } else if (e.mode === 'bashWindup') {
            if (e.modeT <= 0) { e.mode = 'bash'; e.modeT = 0.28; e.modeDur = 0.28; e.bashHit = false; }
          } else if (e.mode === 'bash') {
            e.x += Math.cos(e.aimAngle) * 430 * dt; e.y += Math.sin(e.aimAngle) * 430 * dt;
            e.anim += dt * 10;
            if (!e.bashHit && d <= e.r + p.r + 30) {
              e.bashHit = true;
              damagePlayer(state, e.dmg * 1.15, e.x, e.y);
              state.events.push({ type: 'dogBash', x: e.x, y: e.y, angle: e.aimAngle });
            }
            if (e.modeT <= 0) {
              e.mode = 'swing'; e.modeT = 0.42; e.modeDur = 0.42; e.swingHit = false;
              e.aimAngle = Math.atan2(dy, dx);
              state.events.push({ type: 'enemyWindup', kind: 'swing', enemyType: 'shielddog', x: e.x, y: e.y, angle: e.aimAngle, radius: 120, dur: 0.42 });
            }
          } else if (e.mode === 'swing') {
            e.aimAngle = lerpAngle(e.aimAngle, Math.atan2(dy, dx), dt * 2.6);
            if (e.modeT <= 0 && !e.swingHit) {
              e.swingHit = true;
              state.events.push({ type: 'dogSwing', x: e.x, y: e.y, angle: e.aimAngle, radius: 120 });
              if (d <= 130 + p.r * 0.3 && Math.abs(angleDiff(Math.atan2(dy, dx), e.aimAngle)) < 1.05) damagePlayer(state, e.dmg * 1.2, e.x, e.y);
              e.mode = 'recover'; e.modeT = 0.5; e.modeDur = 0.5; e.cd = 1.9 + state.rng() * 0.8;
            }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'sharkshoe': {
          // 耐克鲨鱼：夸张跑跳靠近，随后连续短距突袭，结束后滑行；沿途留下鞋印与残影
          if (e.mode === 'idle') {
            const wob = Math.sin(e.anim * 2.2 + e.phase) * 0.55;
            const ang = Math.atan2(dy, dx) + wob * 0.35;
            e.x += Math.cos(ang) * spd * dt; e.y += Math.sin(ang) * spd * dt;
            e.anim += dt * 7.5;
            e.trailT = (e.trailT || 0) - dt;
            if (e.trailT <= 0 && d < 720) { e.trailT = 0.28; state.events.push({ type: 'sharkTrail', x: e.x, y: e.y, angle: Math.atan2(dy, dx), kind: 'run' }); }
            if (e.cd <= 0 && d < 620) {
              e.mode = 'windup'; e.modeT = 0.58; e.modeDur = 0.58; e.aimAngle = Math.atan2(dy, dx);
              e.dashLeft = 3; e.trailT = 0;
              state.events.push({ type: 'enemyWindup', kind: 'shark', enemyType: 'sharkshoe', x: e.x, y: e.y, angle: e.aimAngle, length: 330, width: 56, radius: 80, dur: 0.58 });
            }
          } else if (e.mode === 'windup') {
            if (e.modeT > 0.18) e.aimAngle = lerpAngle(e.aimAngle || 0, Math.atan2(dy, dx), dt * 5);
            if (e.modeT <= 0) { e.mode = 'dash'; e.modeT = 0.2; e.modeDur = 0.2; e.trailT = 0; }
          } else if (e.mode === 'dash') {
            e.x += Math.cos(e.aimAngle) * 920 * dt; e.y += Math.sin(e.aimAngle) * 920 * dt;
            e.anim += dt * 18;
            e.trailT = (e.trailT || 0) - dt;
            if (e.trailT <= 0) { e.trailT = 0.06; state.events.push({ type: 'sharkTrail', x: e.x, y: e.y, angle: e.aimAngle, kind: 'dash' }); }
            if (e.modeT <= 0) {
              if (e.dashLeft > 1) {
                e.dashLeft -= 1;
                e.mode = 'brake'; e.modeT = 0.14; e.modeDur = 0.14;
                e.aimAngle = Math.atan2(p.y - e.y, p.x - e.x);
              } else {
                e.mode = 'recover'; e.modeT = 0.62; e.modeDur = 0.62;
              }
            }
          } else if (e.mode === 'brake') {
            if (e.modeT <= 0) { e.mode = 'dash'; e.modeT = 0.18; e.modeDur = 0.18; e.aimAngle = Math.atan2(p.y - e.y, p.x - e.x); }
          } else if (e.mode === 'recover') {
            const slide = (e.modeT / Math.max(0.01, e.modeDur)) * 520;
            e.x += Math.cos(e.aimAngle) * slide * dt; e.y += Math.sin(e.aimAngle) * slide * dt;
            if (e.modeT <= 0) { e.mode = 'idle'; e.cd = 2.1 + state.rng() * 0.8; }
          }
          break;
        }
        case 'hunter': {
          if (e.mode === 'idle') {
            e.x += nx * spd * dt; e.y += ny * spd * dt;
            e.anim += dt * 7;
            if (e.cd <= 0 && d < 300) startEnemyWindup(state, e, 'hunter', 0.65, { length: 320, width: 74 });
          } else if (e.mode === 'windup') {
            if (e.modeT > 0.3) e.aimAngle = Math.atan2(dy, dx);
            if (e.modeT <= 0) { e.mode = 'dash'; e.modeT = 0.32; e.modeDur = 0.32; }
          } else if (e.mode === 'dash') {
            e.x += Math.cos(e.aimAngle) * 730 * dt; e.y += Math.sin(e.aimAngle) * 730 * dt;
            e.anim += dt * 15;
            if (e.modeT <= 0) { e.mode = 'recover'; e.modeT = 0.5; e.modeDur = 0.5; e.cd = 1.7 + state.rng() * 0.7; }
          } else if (e.mode === 'recover') {
            if (e.modeT <= 0) e.mode = 'idle';
          }
          break;
        }
        case 'mini': {
          e.x += nx * spd * dt; e.y += ny * spd * dt;
          e.anim += dt * 9;
          break;
        }
        default: {
          e.x += nx * spd * dt; e.y += ny * spd * dt;
          e.anim += dt * 3;
        }
      }
      if (e.mode !== 'jump') resolveObstacles(state, e, e.r * 0.62);
    }
    // 精英闪现词缀
    if (e.affixes.indexOf('blink') !== -1) {
      e.blinkT -= dt;
      if (e.blinkT <= 0) {
        e.blinkT = 4.2 + state.rng() * 1.8;
        if (d > 150 && e.mode === 'idle' && !e.act) {
          const step = Math.min(165, d - 90);
          state.events.push({ type: 'blink', x: e.x, y: e.y, toX: e.x + nx * step, toY: e.y + ny * step });
          e.x += nx * step; e.y += ny * step;
          resolveObstacles(state, e, e.r * 0.6);
        }
      }
    }
    // 接触伤害（含冲刺/冲撞状态）
    if (!e.dead && e.entranceT <= 0 && e.mode !== 'jump' && e.touchCd <= 0) {
      const rr = e.r * 0.82 + p.r * 0.7;
      if (dist2(e.x, e.y, p.x, p.y) <= rr * rr) {
        const burstMode = e.mode === 'ram' || e.mode === 'dash' || e.mode === 'charge' || e.mode === 'cryDash' || e.mode === 'bash';
        const dmg = e.dmg * (burstMode ? 1.3 : (e.boss ? 0.85 : 0.9));
        if (damagePlayer(state, dmg, e.x, e.y)) {
          e.touchCd = 0.8;
          if (e.affixes.indexOf('vamp') !== -1) {
            e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.08);
            state.events.push({ type: 'vampHeal', x: e.x, y: e.y });
          }
        }
      }
    }
  }
  // 清理死亡敌人
  let w = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e.dead) { if (w !== i) enemies[w] = e; w++; }
  }
  enemies.length = w;
}

// ---------------- 敌方弹幕 / 掉落物 / 香蕉皮 / 隐藏奖励 ----------------
function updateEnemyBullets(state, dt) {
  const p = state.player;
  for (const b of state.enemyBullets) {
    if (b.dead) continue;
    b.age += dt; b.life -= dt; b.spin += dt * 6;
    if (b.life <= 0) { b.dead = true; continue; }
    // 香蕉猫的抛物线眼泪：落地形成减速水渍
    if (b.kind === 'tear') {
      b.t += dt;
      const k = clamp(b.t / (b.dur || 0.6), 0, 1);
      b.x = b.sx + (b.tx - b.sx) * k;
      b.y = b.sy + (b.ty - b.sy) * k;
      b.z = Math.sin(k * Math.PI) * 150;
      if (k >= 1) {
        b.dead = true;
        addHazard(state, { x: b.tx, y: b.ty, r: 62, warn: 0, dur: 3.4, dps: 0, kind: 'puddle', burst: false, color: '#7EDBFF', slow: 0.58 });
        state.events.push({ type: 'tearSplash', x: b.tx, y: b.ty, radius: 62 });
        continue;
      }
      if (b.z < 70 && dist2(b.x, b.y, p.x, p.y) <= (b.r * 0.6 + p.r * 0.7) * (b.r * 0.6 + p.r * 0.7)) {
        if (damagePlayer(state, b.dmg, b.x, b.y)) b.dead = true;
      }
      continue;
    }
    if (b.homing > 0) {
      const sp = Math.hypot(b.vx, b.vy) || 150;
      const cur = Math.atan2(b.vy, b.vx);
      const want = Math.atan2(p.y - b.y, p.x - b.x);
      const na = cur + clamp(angleDiff(want, cur), -b.homing * dt, b.homing * dt);
      b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (dist2(b.x, b.y, p.x, p.y) <= (b.r * 0.72 + p.r * 0.72) * (b.r * 0.72 + p.r * 0.72)) {
      if (damagePlayer(state, b.dmg, b.x, b.y)) b.dead = true;
    }
  }
}

function collectPickup(state, pk) {
  if (pk.dead) return;
  const p = state.player;
  const mult = heatScoreMult(state);
  if (pk.type === 'xp') {
    pk.dead = true;
    addXp(state, pk.value);
    state.score += Math.round(pk.value * 2 * mult);
    state.events.push({ type: 'pickup', pickup: 'xp', x: pk.x, y: pk.y, value: pk.value });
  } else if (pk.type === 'heart') {
    pk.dead = true;
    const heal = Math.min(pk.value || 15, p.maxHp - p.hp);
    p.hp = Math.min(p.maxHp, p.hp + (pk.value || 15));
    state.events.push({ type: 'pickup', pickup: 'heart', x: pk.x, y: pk.y, value: Math.round(heal) });
  } else if (pk.type === 'buff') {
    pk.dead = true;
    p.buffT = Math.max(p.buffT, 8);
    state.score += Math.round(50 * mult);
    state.events.push({ type: 'pickup', pickup: 'buff', x: pk.x, y: pk.y });
    state.events.push({ type: 'buff', x: p.x, y: p.y, dur: 8 });
  } else if (pk.type === 'supply') {
    pk.dead = true;
    p.hp = Math.min(p.maxHp, p.hp + 30);
    p.buffT = Math.max(p.buffT, 10);
    state.score += Math.round(500 * mult);
    addXp(state, 8);
    state.events.push({ type: 'pickup', pickup: 'supply', x: pk.x, y: pk.y });
    state.events.push({ type: 'supplyPickup', x: pk.x, y: pk.y });
  } else if (pk.type === 'relic') {
    pk.dead = true;
    p.buffT = Math.max(p.buffT, 10);
    state.score += Math.round(1000 * mult);
    state.pendingRare = (state.pendingRare || 0) + 1;
    state.events.push({ type: 'pickup', pickup: 'relic', x: pk.x, y: pk.y });
    state.events.push({ type: 'relicPickup', x: pk.x, y: pk.y });
  }
}

function updatePickups(state, dt) {
  const p = state.player;
  for (const pk of state.pickups) {
    if (pk.dead) continue;
    pk.age += dt; pk.bob += dt * 3;
    const dx = p.x - pk.x, dy = p.y - pk.y;
    const d = Math.hypot(dx, dy) || 1;
    if (pk.type !== 'relic' && pk.type !== 'supply') {
      const magnetR = p.magnet * (pk.type === 'xp' ? 1 : 0.85);
      if (d < magnetR) {
        const pull = Math.min(620, 280 + (magnetR - d) * 2.4);
        pk.x += (dx / d) * pull * dt;
        pk.y += (dy / d) * pull * dt;
      }
    }
    if (d < p.r + 22) collectPickup(state, pk);
  }
  // 隐藏奖励：靠近发光的隐藏补给点自动开启
  for (const c of state.caches) {
    if (c.opened) continue;
    if (dist2(c.x, c.y, p.x, p.y) <= 56 * 56) {
      c.opened = true;
      dropPickup(state, c.x, c.y, 'supply', 1);
      for (let i = 0; i < 3; i++) dropPickup(state, c.x + (state.rng() - 0.5) * 70, c.y + (state.rng() - 0.5) * 70, 'xp', 2);
      if (state.rng() < 0.35) dropPickup(state, c.x + 30, c.y - 20, 'relic', 1);
      state.score += Math.round(150 * heatScoreMult(state));
      state.events.push({ type: 'cacheOpen', x: c.x, y: c.y });
    }
  }
}

function updatePeels(state, dt) {
  for (const peel of state.peels) {
    if (peel.dead) continue;
    peel.t -= dt;
    if (peel.t <= 0) peel.dead = true;
  }
  if (state.peels.length > 30) state.peels = state.peels.filter((x) => !x.dead);
}

// ---------------- 主循环 ----------------
export function stepGame(state, dt, input = {}) {
  if (!state || state.phase !== 'running' || hasPendingChoices(state)) return state;
  dt = clamp(Number(dt) || 0, 0, 0.05);
  if (dt <= 0) return state;
  state.autoFireEnabled = input.autoEnabled === undefined ? state.autoFireEnabled !== false : !!input.autoEnabled;
  state.time += dt;
  state.score += dt * 2.5 * heatScoreMult(state);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 42);
  if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt * 1.8);
  syncChunks(state);
  updateSpawning(state, dt);
  updateEvents(state, dt);
  updateStorm(state, dt);
  updateHazards(state, dt);
  updatePlayer(state, dt, input || {});
  updateTerrain(state, dt);
  updateMechanisms(state, dt);
  updatePlayerFire(state, dt, input || {});
  updateGuardBubbles(state, dt);
  updateBullets(state, dt);
  updateEnemies(state, dt);
  updateSpecialPassives(state, dt);
  updateEnemyBullets(state, dt);
  updatePickups(state, dt);
  updateHeat(state, dt);
  updatePeels(state, dt);
  // 清理已死亡对象，控制数组规模
  if (state.bullets.length) {
    let w = 0;
    for (let i = 0; i < state.bullets.length; i++) { const b = state.bullets[i]; if (!b.dead) { if (w !== i) state.bullets[w] = b; w++; } }
    state.bullets.length = w;
  }
  if (state.enemyBullets.length) {
    let w = 0;
    for (let i = 0; i < state.enemyBullets.length; i++) { const b = state.enemyBullets[i]; if (!b.dead) { if (w !== i) state.enemyBullets[w] = b; w++; } }
    state.enemyBullets.length = w;
  }
  if (state.pickups.length) {
    let w = 0;
    for (let i = 0; i < state.pickups.length; i++) { const pk = state.pickups[i]; if (!pk.dead) { if (w !== i) state.pickups[w] = pk; w++; } }
    state.pickups.length = w;
  }
  if (state.hazards.length) {
    let w = 0;
    for (let i = 0; i < state.hazards.length; i++) { const h = state.hazards[i]; if (!h.dead) { if (w !== i) state.hazards[w] = h; w++; } }
    state.hazards.length = w;
  }
  return state;
}

// ---------------- 升级标签（HUD 徽章 / 构筑摘要） ----------------
export function describeUpgrade(state, id) {
  if (!id) return null;
  if (id.indexOf('w:') === 0) {
    const wid = id.slice(2); const def = WEAPONS[wid]; if (!def) return null;
    const w = state.player.weapons.find((x) => x.id === wid);
    return { name: def.name, level: w ? w.level : 1, kind: 'weapon', color: def.color, accent: def.accent, icon: def.icon, max: 4, evo: !!(w && w.evo) };
  }
  if (id.indexOf('wup:') === 0) {
    const wid = id.slice(4); const def = WEAPONS[wid]; if (!def) return null;
    const w = state.player.weapons.find((x) => x.id === wid);
    return { name: def.name, level: w ? w.level : (state.upgrades[id] || 1), kind: 'weaponUp', color: def.color, accent: def.accent, icon: def.icon, max: 4, evo: !!(w && w.evo) };
  }
  if (id.indexOf('wevo:') === 0) {
    const wid = id.slice(5); const def = WEAPONS[wid]; if (!def) return null;
    return { name: def.evoName, level: 5, kind: 'evolve', color: def.color, accent: def.accent, icon: def.icon, max: 5, evo: true };
  }
  if (id === 'skill_roll') return { name: '笑到打滚', level: 1, kind: 'skill', color: '#FFD43B', accent: '#FF8A5C', icon: 'joy', max: 1 };
  if (id === 'skill_ult') return { name: '大笑震波', level: 1, kind: 'skill', color: '#FF9B4A', accent: '#FF6B7A', icon: 'rage', max: 1 };
  if (id === 'auto_module') return { name: '自动攻击模块', level: 1, kind: 'auto', color: '#BFF3FF', accent: '#58B7FF', icon: 'guard', max: 1 };
  if (AUTO_BY_ID[id]) {
    const d = AUTO_BY_ID[id];
    return { name: d.name, level: state.upgrades[id] || 1, kind: 'auto', color: d.color, accent: d.accent, icon: d.icon, max: d.max };
  }
  const def = UPGRADE_BY_ID[id] || FALLBACKS.find((d) => d.id === id);
  if (!def) return null;
  return { name: def.name, level: state.upgrades[id] || 1, kind: 'passive', color: def.color, accent: def.accent, icon: def.icon, max: def.max };
}

// ---------------- 结算摘要（本地排行榜 / 结算界面 / 云存档共用） ----------------
export function getRunSummary(state) {
  const p = state.player;
  const weapons = p.weapons.map((w) => {
    const def = WEAPONS[w.id];
    return {
      id: w.id, name: def.name, level: w.level, evo: !!w.evo,
      label: (w.evo ? def.evoName : def.name) + ' Lv.' + w.level,
    };
  });
  const skills = ['dash'];
  if (p.rollUnlocked) skills.push('roll');
  if (p.ultUnlocked) skills.push('ult');
  const skillNames = skills.map((id) => SKILL_INFO[id].name);
  const build = [];
  for (const id of Object.keys(state.upgrades)) {
    if (!state.upgrades[id]) continue;
    const info = describeUpgrade(state, id);
    if (!info) continue;
    if (info.kind === 'weapon') continue; // 武器单独列在 weapons
    build.push(info.name + (info.max > 1 ? ' Lv.' + info.level : ''));
  }
  const bossTypes = state.bossHistory.slice();
  const killStats = {};
  for (const k of Object.keys(state.killStats)) killStats[k] = state.killStats[k];
  let weaponEvo = 0;
  for (const w of p.weapons) if (w.evo) weaponEvo += 1;
  return {
    version: VERSION,
    nickname: state.nickname || '奶蛙特工',
    score: Math.round(state.score),
    time: Math.round(state.time * 10) / 10,
    kills: state.kills,
    level: state.level,
    wave: state.wave,
    act: state.act,
    victory: state.bossKills > 0,
    bossDefeated: state.bossKills > 0,
    bossKills: state.bossKills,
    bossTypes: bossTypes,
    eliteKills: state.eliteKills,
    maxCombo: Math.floor(p.comboMax || 0),
    maxHeat: Math.round(state.maxHeat || 0),
    maxHeatTier: state.maxHeatTier || 0,
    storms: state.stormsSurvived || 0,
    stormHunters: state.stormHuntersKilled || 0,
    weapons: weapons,
    weaponNames: weapons.map((w) => w.label),
    skills: skills,
    skillNames: skillNames,
    build: build,
    rules: state.rules.map((r) => r.name),
    killStats: killStats,
    breakables: state.breakablesBroken || 0,
    mechTriggers: state.mechTriggers || 0,
    explored: state.exploredCells || 0,
    biomes: state.biomeVisited ? state.biomeVisited.size : 0,
    biome: state.biome || 0,
    mapIndex: state.biome || 0,
    chunks: state.visitedChunks ? state.visitedChunks.size : 0,
    weaponEvo: weaponEvo,
    autoModule: p.autoModule > 0,
    timestamp: Date.now(),
  };
}
