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

export type ActiveTab = 'room' | 'customize' | 'leaderboard' | 'journal';

export type ActionMode = 'idle' | 'feed' | 'pet' | 'play' | 'nap';

export type ToyId = 'wand' | 'yarn' | 'laser';

export type FoodId = 'fish' | 'can' | 'milk' | 'cake';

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
  check: (state: CatState) => boolean;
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

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_feed', title: '初次投喂', desc: '第一次给猫咪喂食', check: (s) => s.totalFeeds >= 1 },
  { id: 'first_pet', title: '呼噜启程', desc: '第一次抚摸猫咪', check: (s) => s.totalPets >= 1 },
  { id: 'first_play', title: '快乐玩伴', desc: '第一次陪猫咪玩耍', check: (s) => s.totalPlays >= 1 },
  { id: 'pet_20', title: '揉猫大师', desc: '累计抚摸猫咪 20 次', check: (s) => s.totalPets >= 20 },
  { id: 'feed_10', title: '金牌铲屎官', desc: '累计喂食猫咪 10 次', check: (s) => s.totalFeeds >= 10 },
  { id: 'play_15', title: '逗猫达人', desc: '累计陪玩互动 15 次', check: (s) => s.totalPlays >= 15 },
  { id: 'stage_junior', title: '长大一点点', desc: '猫咪成长至幼猫期 (Lv.4)', check: (s) => s.level >= 4 },
  { id: 'stage_adult', title: '毛绒大喵', desc: '猫咪成长至成猫期 (Lv.8)', check: (s) => s.level >= 8 },
  { id: 'stage_elder', title: '皇冠猫传说', desc: '猫咪晋升皇冠猫 (Lv.15)', check: (s) => s.level >= 15 },
  { id: 'bond_200', title: '心有灵犀', desc: '亲密度达到 200', check: (s) => s.bond >= 200 },
  { id: 'rich_cat', title: '小鱼大亨', desc: '同时拥有 100 小鱼币', check: (s) => s.coins >= 100 },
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
