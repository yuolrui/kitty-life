export type FurId =
  | 'orange'
  | 'tuxedo'
  | 'calico'
  | 'cream'
  | 'black'
  | 'blue'
  | 'sakura'
  | 'matcha';

export type PatternId = 'solid' | 'tabby' | 'spotted' | 'bicolor';

export type EyeId = 'amber' | 'emerald' | 'sky' | 'berry' | 'odd';

export type AccessoryId =
  | 'none'
  | 'bell'
  | 'bow'
  | 'crown'
  | 'scarf'
  | 'flower'
  | 'wizard';

export type RoomId = 'sunny' | 'sakura' | 'starlight';

export type GrowthStage = 'kitten' | 'junior' | 'adult' | 'elder';

export type MoodState =
  | 'ecstatic'
  | 'happy'
  | 'calm'
  | 'hungry'
  | 'sleepy'
  | 'bored';

export type ActiveTab = 'room' | 'customize' | 'collection' | 'leaderboard' | 'journal';

export type ActionMode = 'idle' | 'feed' | 'pet' | 'play' | 'nap';

export type ToyId = 'wand' | 'yarn' | 'laser';

export type CollectibleToyId =
  | ToyId
  | 'bellball'
  | 'mouse'
  | 'box'
  | 'butterfly'
  | 'castle';

export type Rarity = 'common' | 'rare' | 'legendary';

export type FoodId = 'fish' | 'can' | 'milk' | 'cake';

export type RareSnackId = 'salmon' | 'pudding' | 'feast';

export interface RareSnackItem {
  id: RareSnackId;
  name: string;
  rarity: Rarity;
  hunger: number;
  happiness: number;
  energy: number;
  xp: number;
  bond: number;
  desc: string;
}

export interface DailyRewardDef {
  day: number; // 1..7
  coins: number;
  snackId?: RareSnackId;
  snackCount?: number;
  highlight?: boolean;
}

export interface CatAppearance {
  furId: FurId;
  patternId: PatternId;
  eyeId: EyeId;
  accessoryId: AccessoryId;
  roomId: RoomId;
}

export interface CatLogEntry {
  id: string;
  text: string;
  timeLabel: string;
}

export interface CatState extends CatAppearance {
  name: string;
  level: number;
  xp: number;
  stage: GrowthStage;
  mood: MoodState;
  hunger: number; // 0..100
  happiness: number; // 0..100
  energy: number; // 0..100
  bond: number;
  coins: number;
  totalFeeds: number;
  totalPets: number;
  totalPlays: number;
  streakDays: number;
  unlockedAchievements: string[];
  shoutout: string;
  lastSavedAt: number;
  lastVisitDate: string;
  recentLogs: CatLogEntry[];
}

export interface LeaderboardEntry extends CatAppearance {
  id: string;
  ownerUid: string;
  ownerDisplayName: string;
  catName: string;
  level: number;
  xp: number;
  stage: GrowthStage;
  mood: MoodState;
  happiness: number;
  bond: number;
  totalInteractions: number;
  shoutout: string;
  isPublic: boolean;
  updatedAtMs: number;
}

export interface FoodItem {
  id: FoodId;
  name: string;
  cost: number;
  hunger: number;
  happiness: number;
  energy: number;
  xp: number;
  bond: number;
  desc: string;
  color: string;
}

export interface ToyItem {
  id: ToyId;
  name: string;
  desc: string;
  color: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  rarity: Rarity;
  check: (state: CatState) => boolean;
  progress: (state: CatState) => { current: number; target: number };
}

export interface BreedCodexItem {
  furId: FurId;
  name: string;
  rarity: Rarity;
  signaturePattern: PatternId;
  signatureEye: EyeId;
  signatureAccessory: AccessoryId;
  signatureRoom: RoomId;
  personality: string;
  unlockHint: string;
  coinCost: number;
  checkUnlock: (state: CatState) => boolean;
}

export interface RareToyCodexItem {
  id: CollectibleToyId;
  name: string;
  rarity: Rarity;
  playableToyId?: ToyId;
  desc: string;
  bonusText: string;
  unlockHint: string;
  coinCost: number;
  checkUnlock: (state: CatState) => boolean;
}

// Validation constants synchronized verbatim with firebase-blueprint.json
export const CAT_NAME_MAX_LENGTH = 16;
export const OWNER_NAME_MAX_LENGTH = 24;
export const SHOUTOUT_MAX_LENGTH = 60;
export const MAX_ACHIEVEMENTS = 16;

export const FUR_OPTIONS: {
  id: FurId;
  label: string;
  base: string;
  light: string;
  dark: string;
  stripe: string;
  ear: string;
}[] = [
  { id: 'orange', label: '橘猫', base: '#E99B4E', light: '#F8D7A7', dark: '#B86927', stripe: '#A8581F', ear: '#F2A9A3' },
  { id: 'tuxedo', label: '奶牛', base: '#3C3942', light: '#F6F2EC', dark: '#232029', stripe: '#F6F2EC', ear: '#E59FA3' },
  { id: 'calico', label: '三花', base: '#F5EFE5', light: '#FFFBF5', dark: '#D1C4B1', stripe: '#DE8540', ear: '#F1A6A1' },
  { id: 'cream', label: '布偶', base: '#F1E2CA', light: '#FFF8ED', dark: '#8E715C', stripe: '#7E614D', ear: '#E8A8A6' },
  { id: 'black', label: '黑猫', base: '#3D3746', light: '#575063', dark: '#221E2A', stripe: '#2D2736', ear: '#D98C99' },
  { id: 'blue', label: '蓝猫', base: '#7B8A9C', light: '#B4C1CF', dark: '#526072', stripe: '#5A697C', ear: '#E4A1A6' },
  { id: 'sakura', label: '樱粉', base: '#F4BCC3', light: '#FCE6E8', dark: '#CF8691', stripe: '#D98B98', ear: '#E67A89' },
  { id: 'matcha', label: '抹茶', base: '#A7C497', light: '#E3EFD7', dark: '#6C8E5E', stripe: '#789C68', ear: '#EEAAA2' },
];

export const PATTERN_OPTIONS: { id: PatternId; label: string }[] = [
  { id: 'tabby', label: '虎斑' },
  { id: 'bicolor', label: '手套双色' },
  { id: 'spotted', label: '斑点' },
  { id: 'solid', label: '纯色' },
];

export const EYE_OPTIONS: { id: EyeId; label: string; left: string; right: string }[] = [
  { id: 'amber', label: '琥珀金', left: '#D48A25', right: '#D48A25' },
  { id: 'emerald', label: '翡翠绿', left: '#4D9668', right: '#4D9668' },
  { id: 'sky', label: '星空蓝', left: '#4A89C4', right: '#4A89C4' },
  { id: 'berry', label: '蜜桃粉', left: '#C96387', right: '#C96387' },
  { id: 'odd', label: '金蓝异瞳', left: '#D48A25', right: '#4A89C4' },
];

export const ACCESSORY_OPTIONS: { id: AccessoryId; label: string; color: string }[] = [
  { id: 'none', label: '无配饰', color: '#D6C8B4' },
  { id: 'bell', label: '铃铛项圈', color: '#D95B4A' },
  { id: 'bow', label: '红蝴蝶结', color: '#CC4A4E' },
  { id: 'scarf', label: '针织围巾', color: '#5A7FA3' },
  { id: 'flower', label: '小雏菊', color: '#F0B642' },
  { id: 'crown', label: '小皇冠', color: '#E8B339' },
  { id: 'wizard', label: '星月帽', color: '#5E4B8B' },
];

export const ROOM_OPTIONS: { id: RoomId; label: string; preview: string }[] = [
  { id: 'sunny', label: '暖阳木屋', preview: '#F4E3C1' },
  { id: 'sakura', label: '樱花茶室', preview: '#F6DCE0' },
  { id: 'starlight', label: '星空阁楼', preview: '#3A4261' },
];

export const FOOD_ITEMS: FoodItem[] = [
  { id: 'fish', name: '小鱼干', cost: 0, hunger: 22, happiness: 8, energy: 6, xp: 14, bond: 4, desc: '免费香脆 · 饱食+22', color: '#6E95B8' },
  { id: 'milk', name: '温牛奶', cost: 5, hunger: 16, happiness: 14, energy: 16, xp: 18, bond: 6, desc: '舒缓补能 · 精力+16', color: '#E7DEC8' },
  { id: 'can', name: '喵罐头', cost: 10, hunger: 36, happiness: 18, energy: 8, xp: 28, bond: 10, desc: '鲜美大餐 · 饱食+36', color: '#DE7C5A' },
  { id: 'cake', name: '草莓蛋糕', cost: 18, hunger: 28, happiness: 34, energy: 12, xp: 40, bond: 16, desc: '快乐加倍 · 心情+34', color: '#E38FA3' },
];

export const RARE_SNACKS: RareSnackItem[] = [
  {
    id: 'salmon',
    name: '三文鱼冻干',
    rarity: 'rare',
    hunger: 30,
    happiness: 26,
    energy: 14,
    xp: 34,
    bond: 12,
    desc: '签到限定 · 经验+34',
  },
  {
    id: 'pudding',
    name: '猫爪舒芙蕾',
    rarity: 'rare',
    hunger: 24,
    happiness: 40,
    energy: 20,
    xp: 46,
    bond: 18,
    desc: '签到限定 · 心情+40',
  },
  {
    id: 'feast',
    name: '海鲜金箔宴',
    rarity: 'legendary',
    hunger: 50,
    happiness: 50,
    energy: 30,
    xp: 80,
    bond: 30,
    desc: '七日大奖 · 经验+80',
  },
];

export const DAILY_REWARDS: DailyRewardDef[] = [
  { day: 1, coins: 10 },
  { day: 2, coins: 15 },
  { day: 3, coins: 20, snackId: 'salmon', snackCount: 1, highlight: true },
  { day: 4, coins: 25 },
  { day: 5, coins: 30, snackId: 'pudding', snackCount: 1, highlight: true },
  { day: 6, coins: 40 },
  { day: 7, coins: 60, snackId: 'feast', snackCount: 1, highlight: true },
];

export const TOY_ITEMS: ToyItem[] = [
  { id: 'wand', name: '逗猫棒', desc: '移动指针逗喵扑抓', color: '#E07A5F' },
  { id: 'yarn', name: '毛线球', desc: '点击掷出弹跳毛线', color: '#D4A03E' },
  { id: 'laser', name: '激光笔', desc: '小红点引喵狂奔', color: '#D94B4B' },
];

export const STAGE_META: Record<GrowthStage, { label: string; range: string; desc: string }> = {
  kitten: { label: '奶猫期', range: 'Lv.1–3', desc: '圆滚滚的小奶团，爱打呼噜和追尾巴。' },
  junior: { label: '幼猫期', range: 'Lv.4–7', desc: '好奇心爆棚，对逗猫棒毫无抵抗力。' },
  adult: { label: '成猫期', range: 'Lv.8–14', desc: '毛发蓬松健康，是最贴心的暖心伙伴。' },
  elder: { label: '皇冠猫', range: 'Lv.15+', desc: '传说中的满级福星喵，自带金光闪闪。' },
};

export const MOOD_META: Record<MoodState, { label: string; color: string; bg: string; hint: string }> = {
  ecstatic: { label: '超级开心', color: '#B9503A', bg: '#FDE8E2', hint: '正在欢快呼噜，快多摸摸它' },
  happy: { label: '心情愉快', color: '#406E4D', bg: '#E3F0E6', hint: '状态很好，摇着尾巴看你' },
  calm: { label: '悠闲自在', color: '#5A7FA3', bg: '#E4EDF5', hint: '窝在阳光里发呆打盹' },
  hungry: { label: '有点饿了', color: '#B27219', bg: '#FBF0D9', hint: '肚子咕噜叫，喂点小鱼干吧' },
  sleepy: { label: '犯困啦', color: '#695382', bg: '#ECE6F4', hint: '眼睛眯成一条缝，让它睡会儿' },
  bored: { label: '想玩耍', color: '#7D604E', bg: '#EFE6DA', hint: '晃动逗猫棒陪它玩一会' },
};

export const RARITY_META: Record<Rarity, { label: string; color: string }> = {
  common: { label: '常见', color: '#5C8F6A' },
  rare: { label: '稀有', color: '#4A7EB0' },
  legendary: { label: '传说', color: '#C47C1A' },
};

export const BREED_CODEX: BreedCodexItem[] = [
  {
    furId: 'orange',
    name: '元气橘猫',
    rarity: 'common',
    signaturePattern: 'tabby',
    signatureEye: 'amber',
    signatureAccessory: 'bell',
    signatureRoom: 'sunny',
    personality: '热爱晒太阳与小鱼干，呼噜声像温暖的小马达。',
    unlockHint: '默认解锁',
    coinCost: 0,
    checkUnlock: () => true,
  },
  {
    furId: 'tuxedo',
    name: '绅士奶牛猫',
    rarity: 'common',
    signaturePattern: 'bicolor',
    signatureEye: 'emerald',
    signatureAccessory: 'bow',
    signatureRoom: 'sunny',
    personality: '自带礼服与白手套，偶尔会做出搞笑的小跳跃。',
    unlockHint: '累计喂食 3 次',
    coinCost: 15,
    checkUnlock: (s) => s.totalFeeds >= 3,
  },
  {
    furId: 'calico',
    name: '好运三花猫',
    rarity: 'common',
    signaturePattern: 'spotted',
    signatureEye: 'amber',
    signatureAccessory: 'flower',
    signatureRoom: 'sakura',
    personality: '毛色像打翻的秋日调色盘，据说能带来满满好运。',
    unlockHint: '累计抚摸 5 次',
    coinCost: 20,
    checkUnlock: (s) => s.totalPets >= 5,
  },
  {
    furId: 'cream',
    name: '仙气布偶猫',
    rarity: 'rare',
    signaturePattern: 'bicolor',
    signatureEye: 'sky',
    signatureAccessory: 'scarf',
    signatureRoom: 'sunny',
    personality: '性格粘人软糯，蓝眼睛里仿佛盛着晴朗的天空。',
    unlockHint: '累计玩耍 6 次',
    coinCost: 35,
    checkUnlock: (s) => s.totalPlays >= 6,
  },
  {
    furId: 'blue',
    name: '优雅俄罗斯蓝猫',
    rarity: 'rare',
    signaturePattern: 'solid',
    signatureEye: 'emerald',
    signatureAccessory: 'bell',
    signatureRoom: 'starlight',
    personality: '毛茸茸的蓝灰色绒毛，微笑着看窗外的静谧月色。',
    unlockHint: '达到 Lv.4（幼猫期）',
    coinCost: 45,
    checkUnlock: (s) => s.level >= 4,
  },
  {
    furId: 'black',
    name: '星夜小黑猫',
    rarity: 'rare',
    signaturePattern: 'solid',
    signatureEye: 'odd',
    signatureAccessory: 'wizard',
    signatureRoom: 'starlight',
    personality: '拥有神秘的异瞳双眸，是阁楼夜晚最灵巧的小巫师。',
    unlockHint: '亲密度达到 80',
    coinCost: 60,
    checkUnlock: (s) => s.bond >= 80,
  },
  {
    furId: 'sakura',
    name: '限定樱粉团子',
    rarity: 'legendary',
    signaturePattern: 'bicolor',
    signatureEye: 'berry',
    signatureAccessory: 'flower',
    signatureRoom: 'sakura',
    personality: '如同落入茶室的一瓣樱花，走过的地方会飘起花香。',
    unlockHint: '达到 Lv.8（成猫期）',
    coinCost: 90,
    checkUnlock: (s) => s.level >= 8,
  },
  {
    furId: 'matcha',
    name: '传说抹茶奶糕',
    rarity: 'legendary',
    signaturePattern: 'spotted',
    signatureEye: 'odd',
    signatureAccessory: 'crown',
    signatureRoom: 'sakura',
    personality: '只在温暖春日现身的稀有小猫，头戴闪耀的小皇冠。',
    unlockHint: '达到 Lv.12 或亲密度 200',
    coinCost: 120,
    checkUnlock: (s) => s.level >= 12 || s.bond >= 200,
  },
];

export const RARE_TOY_CODEX: RareToyCodexItem[] = [
  {
    id: 'wand',
    name: '羽毛逗猫棒',
    rarity: 'common',
    playableToyId: 'wand',
    desc: '飘逸的暖色羽毛与清脆小铃铛，是最百玩不厌的经典玩具。',
    bonusText: '可在小屋直接挥动逗猫',
    unlockHint: '默认解锁',
    coinCost: 0,
    checkUnlock: () => true,
  },
  {
    id: 'yarn',
    name: '手织毛线球',
    rarity: 'common',
    playableToyId: 'yarn',
    desc: '圆滚滚的珊瑚红毛线球，会在木地板上弹跳滚动。',
    bonusText: '可在小屋点击抛出弹跳',
    unlockHint: '默认解锁',
    coinCost: 0,
    checkUnlock: () => true,
  },
  {
    id: 'laser',
    name: '红点激光笔',
    rarity: 'common',
    playableToyId: 'laser',
    desc: '追逐不停歇的神秘小红点，让猫咪化身闪电小猎手。',
    bonusText: '可在小屋引导猫咪狂奔',
    unlockHint: '默认解锁',
    coinCost: 0,
    checkUnlock: () => true,
  },
  {
    id: 'bellball',
    name: '叮咚响铃球',
    rarity: 'rare',
    desc: '每滚动一次都会发出清亮铃声，让小猫兴奋地歪头倾听。',
    bonusText: '试用可获 +12 经验与 +10 心情',
    unlockHint: '累计玩耍 4 次',
    coinCost: 25,
    checkUnlock: (s) => s.totalPlays >= 4,
  },
  {
    id: 'mouse',
    name: '复古发条鼠',
    rarity: 'rare',
    desc: '拧紧发条就会哒哒奔跑的布偶小鼠，深受猫科小伙伴喜爱。',
    bonusText: '试用可获 +15 经验与 +12 心情',
    unlockHint: '累计抚摸 12 次',
    coinCost: 40,
    checkUnlock: (s) => s.totalPets >= 12,
  },
  {
    id: 'box',
    name: '神秘瓦楞纸箱',
    rarity: 'rare',
    desc: '对猫咪拥有无法解释的魔力，只要放出来就忍不住钻进去。',
    bonusText: '试用可获 +14 经验与 +14 精力',
    unlockHint: '累计喂食 6 次',
    coinCost: 45,
    checkUnlock: (s) => s.totalFeeds >= 6,
  },
  {
    id: 'butterfly',
    name: '幻彩发条蝶',
    rarity: 'legendary',
    desc: '翩翩起舞的虹彩机械蝴蝶，阳光下会折射出梦幻细闪。',
    bonusText: '试用可获 +22 经验与 +18 心情',
    unlockHint: '亲密度达到 120',
    coinCost: 75,
    checkUnlock: (s) => s.bond >= 120,
  },
  {
    id: 'castle',
    name: '云朵猫爬架',
    rarity: 'legendary',
    desc: '蓬松绵软的梦幻高塔，让每一只小猫都能俯瞰自己的小屋王国。',
    bonusText: '试用可获 +28 经验与 +20 精力',
    unlockHint: '达到 Lv.10',
    coinCost: 110,
    checkUnlock: (s) => s.level >= 10,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_feed', title: '初次投喂', desc: '第一次给猫咪喂食', rarity: 'common', check: (s) => s.totalFeeds >= 1, progress: (s) => ({ current: Math.min(1, s.totalFeeds), target: 1 }) },
  { id: 'first_pet', title: '呼噜启程', desc: '第一次抚摸猫咪', rarity: 'common', check: (s) => s.totalPets >= 1, progress: (s) => ({ current: Math.min(1, s.totalPets), target: 1 }) },
  { id: 'first_play', title: '快乐玩伴', desc: '第一次陪猫咪玩耍', rarity: 'common', check: (s) => s.totalPlays >= 1, progress: (s) => ({ current: Math.min(1, s.totalPlays), target: 1 }) },
  { id: 'pet_20', title: '揉猫大师', desc: '累计抚摸猫咪 20 次', rarity: 'rare', check: (s) => s.totalPets >= 20, progress: (s) => ({ current: Math.min(20, s.totalPets), target: 20 }) },
  { id: 'feed_10', title: '金牌铲屎官', desc: '累计喂食猫咪 10 次', rarity: 'rare', check: (s) => s.totalFeeds >= 10, progress: (s) => ({ current: Math.min(10, s.totalFeeds), target: 10 }) },
  { id: 'play_15', title: '逗猫达人', desc: '累计陪玩互动 15 次', rarity: 'rare', check: (s) => s.totalPlays >= 15, progress: (s) => ({ current: Math.min(15, s.totalPlays), target: 15 }) },
  { id: 'stage_junior', title: '长大一点点', desc: '猫咪成长至幼猫期 (Lv.4)', rarity: 'common', check: (s) => s.level >= 4, progress: (s) => ({ current: Math.min(4, s.level), target: 4 }) },
  { id: 'stage_adult', title: '毛绒大喵', desc: '猫咪成长至成猫期 (Lv.8)', rarity: 'rare', check: (s) => s.level >= 8, progress: (s) => ({ current: Math.min(8, s.level), target: 8 }) },
  { id: 'stage_elder', title: '皇冠猫传说', desc: '猫咪晋升皇冠猫 (Lv.15)', rarity: 'legendary', check: (s) => s.level >= 15, progress: (s) => ({ current: Math.min(15, s.level), target: 15 }) },
  { id: 'bond_200', title: '心有灵犀', desc: '亲密度达到 200', rarity: 'legendary', check: (s) => s.bond >= 200, progress: (s) => ({ current: Math.min(200, s.bond), target: 200 }) },
  { id: 'rich_cat', title: '小鱼大亨', desc: '同时拥有 100 小鱼币', rarity: 'rare', check: (s) => s.coins >= 100, progress: (s) => ({ current: Math.min(100, s.coins), target: 100 }) },
];

export function xpForLevel(level: number): number {
  return Math.round(60 + (level - 1) * 35);
}

export function computeStage(level: number): GrowthStage {
  if (level >= 15) return 'elder';
  if (level >= 8) return 'adult';
  if (level >= 4) return 'junior';
  return 'kitten';
}

export function computeMood(hunger: number, happiness: number, energy: number): MoodState {
  if (hunger < 28) return 'hungry';
  if (energy < 24) return 'sleepy';
  if (happiness >= 85 && hunger >= 55 && energy >= 45) return 'ecstatic';
  if (happiness >= 62) return 'happy';
  if (happiness < 35) return 'bored';
  return 'calm';
}

export function clampInt(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function isYesterdayKey(prevKey: string, todayKey: string): boolean {
  const [py, pm, pd] = prevKey.split('-').map(Number);
  const [ty, tm, td] = todayKey.split('-').map(Number);
  if (!py || !pm || !pd || !ty || !tm || !td) return false;
  const prevDate = new Date(py, pm - 1, pd);
  const todayDate = new Date(ty, tm - 1, td);
  const diffDays = Math.round((todayDate.getTime() - prevDate.getTime()) / 86400000);
  return diffDays === 1;
}

export function createInitialCatState(): CatState {
  const today = getTodayKey();
  return {
    name: '年糕',
    furId: 'orange',
    patternId: 'tabby',
    eyeId: 'amber',
    accessoryId: 'bell',
    roomId: 'sunny',
    level: 1,
    xp: 0,
    stage: 'kitten',
    mood: 'happy',
    hunger: 76,
    happiness: 78,
    energy: 86,
    bond: 10,
    coins: 30,
    totalFeeds: 0,
    totalPets: 0,
    totalPlays: 0,
    streakDays: 1,
    unlockedAchievements: [],
    shoutout: '今天也在阳光里等小鱼干～',
    lastSavedAt: Date.now(),
    lastVisitDate: today,
    recentLogs: [
      { id: 'welcome', text: '欢迎来到像素小屋，年糕正摇尾巴看着你。', timeLabel: '刚刚' },
    ],
  };
}

export function getFurPalette(furId: FurId) {
  return FUR_OPTIONS.find((f) => f.id === furId) ?? FUR_OPTIONS[0];
}

export function getEyeColors(eyeId: EyeId) {
  return EYE_OPTIONS.find((e) => e.id === eyeId) ?? EYE_OPTIONS[0];
}

export function sanitizeCatName(input: string): string {
  const cleaned = input.trim().slice(0, CAT_NAME_MAX_LENGTH);
  return cleaned || '年糕';
}

export function sanitizeShoutout(input: string): string {
  return input.trim().slice(0, SHOUTOUT_MAX_LENGTH);
}
