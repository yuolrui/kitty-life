import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CalendarCheck,
  Fish,
  Hand,
  LogIn,
  LogOut,
  Moon,
  Music,
  Palette,
  Save,
  Sparkles,
  Sun,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { CatPortrait } from './components/CatPortrait';
import { CollectionPanel } from './components/CollectionPanel';
import { CustomizePanel } from './components/CustomizePanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ItemSprite } from './components/ItemSprite';
import { JournalPanel } from './components/JournalPanel';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { PixelRoomCanvas, type PixelRoomHandle } from './components/PixelRoomCanvas';
import { auth } from './firebase/config';
import {
  loadCatFromCloud,
  saveCatToCloud,
  signInWithGoogle,
  signOutUser,
} from './firebase/service';
import {
  ACHIEVEMENTS,
  BREED_CODEX,
  DAILY_REWARDS,
  FOOD_ITEMS,
  MOOD_META,
  RARE_SNACKS,
  RARE_TOY_CODEX,
  STAGE_META,
  TOY_ITEMS,
  clampInt,
  computeMood,
  computeStage,
  createInitialCatState,
  getTodayKey,
  isYesterdayKey,
  xpForLevel,
  type ActionMode,
  type ActiveTab,
  type BreedCodexItem,
  type CatAppearance,
  type CatState,
  type CollectibleToyId,
  type FoodItem,
  type FurId,
  type GrowthStage,
  type RareSnackId,
  type RareSnackItem,
  type RareToyCodexItem,
  type ToyId,
} from './types/game';

const STORAGE_KEY = 'pixel_meow_save_v1';
const COLLECTION_STORAGE_KEY = 'pixel_meow_collection_v1';
const CHECKIN_STORAGE_KEY = 'pixel_meow_checkin_v1';

interface CheckInSave {
  lastClaimDate: string | null;
  consecutiveDays: number;
  snackInventory: Record<RareSnackId, number>;
}

function loadCheckInSave(): CheckInSave {
  const emptyInv: Record<RareSnackId, number> = { salmon: 0, pudding: 0, feast: 0 };
  try {
    const raw = localStorage.getItem(CHECKIN_STORAGE_KEY);
    if (!raw) {
      return { lastClaimDate: null, consecutiveDays: 0, snackInventory: emptyInv };
    }
    const parsed = JSON.parse(raw) as Partial<CheckInSave>;
    const today = getTodayKey();
    const last = typeof parsed.lastClaimDate === 'string' ? parsed.lastClaimDate : null;
    const rawStreak = typeof parsed.consecutiveDays === 'number' ? Math.max(0, parsed.consecutiveDays) : 0;
    // Preserve streak only if claimed today or yesterday; otherwise reset cleanly to 0
    const validStreak = last === today || (last && isYesterdayKey(last, today)) ? rawStreak : 0;
    return {
      lastClaimDate: last,
      consecutiveDays: validStreak,
      snackInventory: {
        salmon: Math.max(0, Math.floor(parsed.snackInventory?.salmon ?? 0)),
        pudding: Math.max(0, Math.floor(parsed.snackInventory?.pudding ?? 0)),
        feast: Math.max(0, Math.floor(parsed.snackInventory?.feast ?? 0)),
      },
    };
  } catch {
    return { lastClaimDate: null, consecutiveDays: 0, snackInventory: emptyInv };
  }
}

interface CollectionSave {
  redeemedBreeds: FurId[];
  redeemedToys: CollectibleToyId[];
}

function loadCollectionSave(): CollectionSave {
  try {
    const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return { redeemedBreeds: [], redeemedToys: [] };
    const parsed = JSON.parse(raw) as Partial<CollectionSave>;
    return {
      redeemedBreeds: Array.isArray(parsed.redeemedBreeds) ? parsed.redeemedBreeds : [],
      redeemedToys: Array.isArray(parsed.redeemedToys) ? parsed.redeemedToys : [],
    };
  } catch {
    return { redeemedBreeds: [], redeemedToys: [] };
  }
}

function loadLocalCat(): CatState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialCatState();
    const parsed = JSON.parse(raw) as Partial<CatState>;
    const base = createInitialCatState();
    const today = getTodayKey();
    const lastSavedAt = typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now();
    const minutesAway = Math.max(0, Math.min(180, (Date.now() - lastSavedAt) / 60000));

    // Gentle offline decay capped so returning stays cozy
    const hunger = clampInt((parsed.hunger ?? base.hunger) - minutesAway * 0.08, 18, 100);
    const happiness = clampInt((parsed.happiness ?? base.happiness) - minutesAway * 0.05, 22, 100);
    const energy = clampInt((parsed.energy ?? base.energy) + minutesAway * 0.12, 20, 100);
    const level = clampInt(parsed.level ?? base.level, 1, 99);
    const isNewDay = parsed.lastVisitDate && parsed.lastVisitDate !== today;
    const streakDays = clampInt((parsed.streakDays ?? 1) + (isNewDay ? 1 : 0), 1, 9999);

    return {
      ...base,
      ...parsed,
      level,
      hunger,
      happiness,
      energy,
      stage: computeStage(level),
      mood: computeMood(hunger, happiness, energy),
      streakDays,
      lastVisitDate: today,
      recentLogs: Array.isArray(parsed.recentLogs) && parsed.recentLogs.length > 0
        ? parsed.recentLogs.slice(0, 8)
        : base.recentLogs,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.slice(0, 16)
        : [],
    };
  } catch {
    return createInitialCatState();
  }
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function appendLog(prev: CatState, text: string) {
  return [{ id: `${Date.now()}-${Math.random()}`, text, timeLabel: nowTimeLabel() }, ...prev.recentLogs].slice(0, 6);
}

function checkNewAchievements(state: CatState): { nextIds: string[]; newlyUnlocked: string[] } {
  const existing = new Set(state.unlockedAchievements);
  const newlyUnlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!existing.has(ach.id) && ach.check(state)) {
      existing.add(ach.id);
      newlyUnlocked.push(ach.title);
    }
  }
  return { nextIds: Array.from(existing).slice(0, 16), newlyUnlocked };
}

function applyXpAndLevel(
  state: CatState,
  gainXp: number
): { level: number; xp: number; stage: GrowthStage; coinsBonus: number; leveledUp: boolean; evolved: boolean } {
  let level = state.level;
  let xp = state.xp + gainXp;
  let coinsBonus = 0;
  let leveledUp = false;
  const oldStage = state.stage;

  while (level < 99 && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    coinsBonus += 15 + level * 2;
    leveledUp = true;
  }

  const stage = computeStage(level);
  return {
    level,
    xp,
    stage,
    coinsBonus,
    leveledUp,
    evolved: stage !== oldStage,
  };
}

function CatGameApp() {
  const [cat, setCat] = useState<CatState>(() => loadLocalCat());
  const [collectionSave, setCollectionSave] = useState<CollectionSave>(() => loadCollectionSave());
  const [checkInSave, setCheckInSave] = useState<CheckInSave>(() => loadCheckInSave());
  const [activeTab, setActiveTab] = useState<ActiveTab>('room');
  const [actionMode, setActionMode] = useState<ActionMode>('idle');
  const [selectedToy, setSelectedToy] = useState<ToyId>('wand');
  const [bgmOn, setBgmOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [levelModal, setLevelModal] = useState<{
    level: number;
    stage: GrowthStage;
    evolved: boolean;
    coinsBonus: number;
  } | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [lastCloudSyncLabel, setLastCloudSyncLabel] = useState<string | null>(null);

  const roomRef = useRef<PixelRoomHandle | null>(null);
  const catRef = useRef(cat);
  catRef.current = cat;
  const lastPlayRewardRef = useRef(0);

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
  }, []);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist to localStorage whenever cat changes (debounced gently)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...cat, lastSavedAt: Date.now() })
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [cat]);

  // Persist manually unlocked collection entries locally
  useEffect(() => {
    try {
      localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(collectionSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [collectionSave]);

  // Persist daily check-in streak and rare snack inventory locally
  useEffect(() => {
    try {
      localStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(checkInSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkInSave]);

  const unlockedBreeds = useMemo(() => {
    const set = new Set<FurId>(collectionSave.redeemedBreeds);
    set.add(cat.furId);
    for (const breed of BREED_CODEX) {
      if (breed.checkUnlock(cat)) {
        set.add(breed.furId);
      }
    }
    return set;
  }, [cat, collectionSave.redeemedBreeds]);

  const unlockedToys = useMemo(() => {
    const set = new Set<CollectibleToyId>(collectionSave.redeemedToys);
    for (const toy of RARE_TOY_CODEX) {
      if (toy.checkUnlock(cat)) {
        set.add(toy.id);
      }
    }
    return set;
  }, [cat, collectionSave.redeemedToys]);

  // Listen to Firebase Auth readiness & hydrate cloud save if newer/higher progress
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const cloud = await loadCatFromCloud(nextUser);
          if (cloud && typeof cloud.level === 'number') {
            setCat((prev) => {
              const cloudScore = (cloud.level ?? 1) * 10000 + (cloud.xp ?? 0) + (cloud.bond ?? 0);
              const localScore = prev.level * 10000 + prev.xp + prev.bond;
              if (cloudScore >= localScore) {
                const level = clampInt(cloud.level ?? prev.level, 1, 99);
                const hunger = clampInt(cloud.hunger ?? prev.hunger, 0, 100);
                const happiness = clampInt(cloud.happiness ?? prev.happiness, 0, 100);
                const energy = clampInt(cloud.energy ?? prev.energy, 0, 100);
                return {
                  ...prev,
                  ...cloud,
                  level,
                  hunger,
                  happiness,
                  energy,
                  stage: computeStage(level),
                  mood: computeMood(hunger, happiness, energy),
                  recentLogs: appendLog(prev, '已从云端同步最新猫咪存档。'),
                };
              }
              return prev;
            });
            setLastCloudSyncLabel(nowTimeLabel());
          }
        } catch {
          // Graceful fallback to local save if cloud read fails
        }
      }
    });
    return () => unsub();
  }, []);

  // Gentle real-time simulation loop (mood decay while awake, energy recovery while napping)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setCat((prev) => {
        if (actionMode === 'nap') {
          const energy = clampInt(prev.energy + 6, 0, 100);
          const happiness = clampInt(prev.happiness + 1, 0, 100);
          return {
            ...prev,
            energy,
            happiness,
            mood: computeMood(prev.hunger, happiness, energy),
          };
        }
        const hunger = clampInt(prev.hunger - 1, 10, 100);
        const happiness = clampInt(prev.happiness - 1, 15, 100);
        const energy = clampInt(prev.energy - 1, 10, 100);
        return {
          ...prev,
          hunger,
          happiness,
          energy,
          mood: computeMood(hunger, happiness, energy),
        };
      });
    }, 14000);
    return () => window.clearInterval(interval);
  }, [actionMode]);

  const handleCloudSave = useCallback(
    async (silent = false, targetState?: CatState) => {
      const stateToSave = { ...(targetState ?? catRef.current), lastSavedAt: Date.now() };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      } catch {
        // ignore
      }

      if (!user) {
        if (!silent) {
          soundEngine.playSave();
          showToast('已保存到本地存档');
        }
        return;
      }

      setCloudSaving(true);
      try {
        await saveCatToCloud(user, stateToSave);
        setLastCloudSyncLabel(nowTimeLabel());
        if (!silent) {
          soundEngine.playSave();
          showToast('本地与云端存档已同步');
        }
      } catch {
        if (!silent) {
          showToast('本地已保存（云端同步暂不可用）');
        }
      } finally {
        setCloudSaving(false);
      }
    },
    [showToast, user]
  );

  const handleSignIn = useCallback(async () => {
    try {
      soundEngine.playClick();
      const signed = await signInWithGoogle();
      showToast(`欢迎回来，${signed.displayName || '铲屎官'}`);
    } catch {
      showToast('登录未完成，请稍后重试');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      soundEngine.playClick();
      await signOutUser();
      setLastCloudSyncLabel(null);
      showToast('已退出云端账号，继续本地游玩');
    } catch {
      showToast('退出失败，请重试');
    }
  }, [showToast]);

  const commitInteraction = useCallback(
    (
      updater: (prev: CatState) => {
        next: CatState;
        xpGain: number;
        coinsGain: number;
        logText: string;
      }
    ) => {
      let levelUpInfo: {
        level: number;
        stage: GrowthStage;
        evolved: boolean;
        coinsBonus: number;
      } | null = null;
      let unlockedTitles: string[] = [];
      let updatedSnapshot: CatState | null = null;

      setCat((prev) => {
        const { next, xpGain, coinsGain, logText } = updater(prev);
        const lv = applyXpAndLevel(next, xpGain);
        const hunger = clampInt(next.hunger, 0, 100);
        const happiness = clampInt(next.happiness, 0, 100);
        const energy = clampInt(next.energy, 0, 100);
        const merged: CatState = {
          ...next,
          level: lv.level,
          xp: lv.xp,
          stage: lv.stage,
          hunger,
          happiness,
          energy,
          mood: computeMood(hunger, happiness, energy),
          coins: clampInt(next.coins + coinsGain + lv.coinsBonus, 0, 999999),
          lastSavedAt: Date.now(),
          recentLogs: appendLog(prev, logText),
        };
        const ach = checkNewAchievements(merged);
        merged.unlockedAchievements = ach.nextIds;
        unlockedTitles = ach.newlyUnlocked;

        if (lv.leveledUp) {
          levelUpInfo = {
            level: lv.level,
            stage: lv.stage,
            evolved: lv.evolved,
            coinsBonus: lv.coinsBonus,
          };
        }
        updatedSnapshot = merged;
        return merged;
      });

      window.setTimeout(() => {
        if (levelUpInfo) {
          soundEngine.playLevelUp();
          roomRef.current?.triggerCelebrate(levelUpInfo.evolved ? '阶段进化!' : `Lv.${levelUpInfo.level}!`);
          setLevelModal(levelUpInfo);
          if (user && updatedSnapshot) {
            void handleCloudSave(true, updatedSnapshot);
          }
        } else if (unlockedTitles.length > 0) {
          showToast(`解锁新徽章：${unlockedTitles[0]}`);
        }
      }, 60);
    },
    [handleCloudSave, showToast, user]
  );

  const handleFeedItem = (item: FoodItem) => {
    if (cat.coins < item.cost) {
      soundEngine.playClick();
      showToast('小鱼币不够啦，多抚摸和陪玩赚币吧');
      return;
    }
    if (actionMode === 'nap') {
      setActionMode('feed');
    }
    soundEngine.playEat();
    roomRef.current?.triggerFeed(`+${item.name}`);

    commitInteraction((prev) => ({
      next: {
        ...prev,
        coins: prev.coins - item.cost,
        hunger: prev.hunger + item.hunger,
        happiness: prev.happiness + item.happiness,
        energy: prev.energy + item.energy,
        bond: clampInt(prev.bond + item.bond, 0, 99999),
        totalFeeds: prev.totalFeeds + 1,
      },
      xpGain: item.xp,
      coinsGain: 0,
      logText: `吃了${item.name} · 饱食 +${item.hunger}`,
    }));
    showToast(`喂食「${item.name}」成功 · 心情 +${item.happiness}`);
  };

  const handlePetCat = useCallback(() => {
    if (actionMode === 'nap') return;
    soundEngine.playPurr();
    if (Math.random() < 0.35) {
      soundEngine.playMeow(catRef.current.stage);
    }
    roomRef.current?.triggerPetBurst('呼噜~');

    commitInteraction((prev) => ({
      next: {
        ...prev,
        happiness: prev.happiness + 6,
        bond: clampInt(prev.bond + 3, 0, 99999),
        totalPets: prev.totalPets + 1,
      },
      xpGain: 7,
      coinsGain: 2,
      logText: `温柔抚摸了${prev.name} · 心情 +6`,
    }));
  }, [actionMode, commitInteraction]);

  const handlePlayHit = useCallback(
    (toy: ToyId) => {
      const now = Date.now();
      if (now - lastPlayRewardRef.current < 550) return;
      lastPlayRewardRef.current = now;
      if (catRef.current.energy < 6) {
        setActionMode('nap');
        showToast(`${catRef.current.name}有点累了，先打个盹恢复精力吧`);
        return;
      }

      const label = toy === 'wand' ? '逗猫棒' : toy === 'yarn' ? '毛线球' : '激光笔';
      commitInteraction((prev) => ({
        next: {
          ...prev,
          happiness: prev.happiness + 8,
          energy: prev.energy - 3,
          bond: clampInt(prev.bond + 4, 0, 99999),
          totalPlays: prev.totalPlays + 1,
        },
        xpGain: 10,
        coinsGain: 3,
        logText: `和${prev.name}玩了${label} · 心情 +8`,
      }));
    },
    [commitInteraction, showToast]
  );

  const handleApplyCustomization = (
    updates: Partial<CatAppearance> & { name: string; shoutout: string }
  ) => {
    soundEngine.playMeow(cat.stage);
    const updated: CatState = {
      ...cat,
      ...updates,
      lastSavedAt: Date.now(),
      recentLogs: appendLog(cat, `换上了新装扮，现在叫「${updates.name}」。`),
    };
    setCat(updated);
    showToast(`「${updates.name}」的新造型已保存`);
    void handleCloudSave(true, updated);
  };

  const handleSwitchBreed = (breed: BreedCodexItem) => {
    soundEngine.playMeow(cat.stage);
    const updated: CatState = {
      ...cat,
      furId: breed.furId,
      patternId: breed.signaturePattern,
      eyeId: breed.signatureEye,
      accessoryId: breed.signatureAccessory,
      roomId: breed.signatureRoom,
      lastSavedAt: Date.now(),
      recentLogs: appendLog(cat, `在图鉴中切换为「${breed.name}」造型。`),
    };
    setCat(updated);
    showToast(`已切换为「${breed.name}」造型`);
    void handleCloudSave(true, updated);
  };

  const handleRedeemBreed = (breed: BreedCodexItem) => {
    if (cat.coins < breed.coinCost) {
      soundEngine.playClick();
      showToast('小鱼币不够啦，多陪猫咪互动赚币吧');
      return;
    }
    soundEngine.playLevelUp();
    setCollectionSave((prev) => ({
      ...prev,
      redeemedBreeds: Array.from(new Set([...prev.redeemedBreeds, breed.furId])),
    }));
    setCat((prev) => ({
      ...prev,
      coins: clampInt(prev.coins - breed.coinCost, 0, 999999),
      lastSavedAt: Date.now(),
      recentLogs: appendLog(prev, `在图鉴解锁了新猫咪品种「${breed.name}」。`),
    }));
    showToast(`成功收录新品种「${breed.name}」`);
  };

  const handleRedeemToy = (toy: RareToyCodexItem) => {
    if (cat.coins < toy.coinCost) {
      soundEngine.playClick();
      showToast('小鱼币不够啦，多陪猫咪互动赚币吧');
      return;
    }
    soundEngine.playLevelUp();
    setCollectionSave((prev) => ({
      ...prev,
      redeemedToys: Array.from(new Set([...prev.redeemedToys, toy.id])),
    }));
    setCat((prev) => ({
      ...prev,
      coins: clampInt(prev.coins - toy.coinCost, 0, 999999),
      lastSavedAt: Date.now(),
      recentLogs: appendLog(prev, `在图鉴解锁了稀有玩具「${toy.name}」。`),
    }));
    showToast(`成功解锁稀有玩具「${toy.name}」`);
  };

  const handleUseToy = (toy: RareToyCodexItem) => {
    soundEngine.playToy();
    setActiveTab('room');
    if (toy.playableToyId) {
      setActionMode('play');
      setSelectedToy(toy.playableToyId);
      if (toy.playableToyId === 'yarn') {
        window.setTimeout(() => roomRef.current?.triggerThrowYarn(), 80);
      }
      showToast(`已拿出「${toy.name}」，快陪猫咪玩吧`);
      return;
    }

    setActionMode('idle');
    const reward =
      toy.id === 'castle'
        ? { xp: 28, happy: 10, energy: 20, bond: 8 }
        : toy.id === 'butterfly'
          ? { xp: 22, happy: 18, energy: 0, bond: 7 }
          : toy.id === 'mouse'
            ? { xp: 15, happy: 12, energy: 0, bond: 5 }
            : toy.id === 'box'
              ? { xp: 14, happy: 10, energy: 14, bond: 5 }
              : { xp: 12, happy: 10, energy: 0, bond: 4 };

    commitInteraction((prev) => ({
      next: {
        ...prev,
        happiness: prev.happiness + reward.happy,
        energy: prev.energy + reward.energy,
        bond: clampInt(prev.bond + reward.bond, 0, 99999),
        totalPlays: prev.totalPlays + 1,
      },
      xpGain: reward.xp,
      coinsGain: 2,
      logText: `用稀有玩具「${toy.name}」逗猫 · 经验 +${reward.xp}`,
    }));
    window.setTimeout(() => {
      roomRef.current?.triggerCelebrate(toy.name);
    }, 90);
    showToast(`「${toy.name}」好有趣！经验 +${reward.xp}`);
  };

  const checkInClaimedToday = checkInSave.lastClaimDate === getTodayKey();
  const nextCheckInDay = checkInClaimedToday
    ? ((Math.max(1, checkInSave.consecutiveDays) - 1) % 7) + 1
    : (Math.max(0, checkInSave.consecutiveDays) % 7) + 1;

  const handleClaimDaily = () => {
    const today = getTodayKey();
    if (checkInSave.lastClaimDate === today) return;

    const continued =
      checkInSave.lastClaimDate !== null &&
      isYesterdayKey(checkInSave.lastClaimDate, today);
    const nextStreak = continued ? checkInSave.consecutiveDays + 1 : 1;
    const rewardDay = ((nextStreak - 1) % 7) + 1;
    const reward = DAILY_REWARDS.find((r) => r.day === rewardDay) ?? DAILY_REWARDS[0];
    const snackMeta = reward.snackId
      ? RARE_SNACKS.find((s) => s.id === reward.snackId)
      : null;

    setCheckInSave((prev) => ({
      lastClaimDate: today,
      consecutiveDays: nextStreak,
      snackInventory: reward.snackId
        ? {
            ...prev.snackInventory,
            [reward.snackId]:
              (prev.snackInventory[reward.snackId] ?? 0) + (reward.snackCount ?? 1),
          }
        : prev.snackInventory,
    }));

    setCat((prev) => ({
      ...prev,
      coins: clampInt(prev.coins + reward.coins, 0, 999999),
      streakDays: Math.max(prev.streakDays, nextStreak),
      lastSavedAt: Date.now(),
      recentLogs: appendLog(
        prev,
        snackMeta
          ? `每日签到第${rewardDay}天 · +${reward.coins}币 与 ${snackMeta.name}`
          : `每日签到第${rewardDay}天 · +${reward.coins}小鱼币`
      ),
    }));

    soundEngine.playLevelUp();
    roomRef.current?.triggerCelebrate(`签到+${reward.coins}币`);
    showToast(
      snackMeta
        ? `签到成功！获得 +${reward.coins} 小鱼币 和「${snackMeta.name}」`
        : `签到成功！获得 +${reward.coins} 小鱼币`
    );
  };

  const handleFeedRareSnack = (snack: RareSnackItem) => {
    const owned = checkInSave.snackInventory[snack.id] ?? 0;
    if (owned <= 0) return;

    setCheckInSave((prev) => ({
      ...prev,
      snackInventory: {
        ...prev.snackInventory,
        [snack.id]: Math.max(0, (prev.snackInventory[snack.id] ?? 0) - 1),
      },
    }));

    if (actionMode === 'nap') {
      setActionMode('feed');
    }
    soundEngine.playEat();
    roomRef.current?.triggerFeed(`${snack.name}!`);

    commitInteraction((prev) => ({
      next: {
        ...prev,
        hunger: prev.hunger + snack.hunger,
        happiness: prev.happiness + snack.happiness,
        energy: prev.energy + snack.energy,
        bond: clampInt(prev.bond + snack.bond, 0, 99999),
        totalFeeds: prev.totalFeeds + 1,
      },
      xpGain: snack.xp,
      coinsGain: 0,
      logText: `品尝稀有零食「${snack.name}」 · 经验 +${snack.xp}`,
    }));
    showToast(`哇！「${snack.name}」太香啦 · 心情 +${snack.happiness}`);
  };

  const handleResetGame = () => {
    soundEngine.playClick();
    const fresh = createInitialCatState();
    setCat(fresh);
    setCollectionSave({ redeemedBreeds: [], redeemedToys: [] });
    setCheckInSave({
      lastClaimDate: null,
      consecutiveDays: 0,
      snackInventory: { salmon: 0, pudding: 0, feast: 0 },
    });
    setActionMode('idle');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    localStorage.removeItem(COLLECTION_STORAGE_KEY);
    localStorage.removeItem(CHECKIN_STORAGE_KEY);
    showToast('已重置小屋，重新迎接小奶猫吧');
  };

  const toggleBgm = () => {
    const next = soundEngine.toggleBgm();
    setBgmOn(next);
    showToast(next ? '已开启温馨背景音乐' : '已静音背景音乐');
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    soundEngine.setSfxEnabled(next);
    if (next) soundEngine.playClick();
  };

  const moodMeta = MOOD_META[cat.mood];
  const stageMeta = STAGE_META[cat.stage];
  const nextLevelXp = xpForLevel(cat.level);
  const xpPct = Math.min(100, Math.round((cat.xp / Math.max(1, nextLevelXp)) * 100));

  return (
    <div className="min-h-screen flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FFFDF7]/95 backdrop-blur-sm border-b-2 border-[#4A3525]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('room');
            }}
            className="font-pixel text-xl sm:text-2xl text-[#3B281E] tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            像素喵呜
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium overflow-x-auto">
            {(
              [
                { id: 'room', label: '小屋' },
                { id: 'customize', label: '装扮' },
                { id: 'collection', label: '图鉴' },
                { id: 'leaderboard', label: '排行榜' },
                { id: 'journal', label: '成长日记' },
              ] as { id: ActiveTab; label: string }[]
            ).map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab(nav.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#E06D53] text-[#3B281E] font-semibold'
                      : 'border-transparent text-[#786051] hover:text-[#3B281E]'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {!authReady ? (
              <div className="w-24 h-9 rounded-md bg-[#EFE7D6]" aria-hidden="true" />
            ) : user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="pixel-btn bg-[#F3EDE0] text-[#3B281E] text-xs font-medium px-3.5 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 max-w-[160px]"
                title="点击退出账号"
              >
                <span className="truncate">{user.displayName || '已登录'}</span>
                <LogOut className="w-3.5 h-3.5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="pixel-btn bg-[#E06D53] text-white text-xs font-medium px-3.5 py-2 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>云端登录</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'room' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Primary Interactive Room Stage */}
            <div className="lg:col-span-8 space-y-4">
              <div className="pixel-panel p-3.5 sm:p-4 space-y-4">
                <PixelRoomCanvas
                  ref={roomRef}
                  appearance={{
                    furId: cat.furId,
                    patternId: cat.patternId,
                    eyeId: cat.eyeId,
                    accessoryId: cat.accessoryId,
                    roomId: cat.roomId,
                  }}
                  stage={cat.stage}
                  mood={cat.mood}
                  isNapping={actionMode === 'nap'}
                  petMode={actionMode === 'pet'}
                  toyMode={actionMode === 'play' ? selectedToy : 'none'}
                  onPetCat={handlePetCat}
                  onPlayHit={handlePlayHit}
                />

                {/* Explicit HUD meters (no hue-only signaling) */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-1">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#5E4638]">饱食度</span>
                      <span className="font-mono tabular-nums text-[#3B281E] font-bold">
                        {cat.hunger}/100
                      </span>
                    </div>
                    <div className="pixel-bar-track">
                      <div
                        className="pixel-bar-fill bg-[#E6A23C]"
                        style={{ transform: `scaleX(${cat.hunger / 100})` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#5E4638]">心情值</span>
                      <span className="font-mono tabular-nums text-[#3B281E] font-bold">
                        {cat.happiness}/100
                      </span>
                    </div>
                    <div className="pixel-bar-track">
                      <div
                        className="pixel-bar-fill bg-[#E06D53]"
                        style={{ transform: `scaleX(${cat.happiness / 100})` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#5E4638]">精力值</span>
                      <span className="font-mono tabular-nums text-[#3B281E] font-bold">
                        {cat.energy}/100
                      </span>
                    </div>
                    <div className="pixel-bar-track">
                      <div
                        className="pixel-bar-fill bg-[#5A7FA3]"
                        style={{ transform: `scaleX(${cat.energy / 100})` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Interaction Dock */}
                <div className="grid grid-cols-4 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActionMode((m) => (m === 'feed' ? 'idle' : 'feed'));
                    }}
                    className={`pixel-btn py-2.5 px-2 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      actionMode === 'feed'
                        ? 'bg-[#E6A23C] text-[#3B281E]'
                        : 'bg-[#F9F4E8] text-[#3B281E]'
                    }`}
                  >
                    <Utensils className="w-4 h-4 shrink-0" />
                    喂食
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActionMode('pet');
                      handlePetCat();
                    }}
                    className={`pixel-btn py-2.5 px-2 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      actionMode === 'pet'
                        ? 'bg-[#E06D53] text-white'
                        : 'bg-[#F9F4E8] text-[#3B281E]'
                    }`}
                  >
                    <Hand className="w-4 h-4 shrink-0" />
                    抚摸
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      const nextMode = actionMode === 'play' ? 'idle' : 'play';
                      setActionMode(nextMode);
                      if (nextMode === 'play' && selectedToy === 'yarn') {
                        roomRef.current?.triggerThrowYarn();
                      }
                    }}
                    className={`pixel-btn py-2.5 px-2 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      actionMode === 'play'
                        ? 'bg-[#5C8F6A] text-white'
                        : 'bg-[#F9F4E8] text-[#3B281E]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    玩耍
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActionMode((m) => (m === 'nap' ? 'idle' : 'nap'));
                      if (actionMode !== 'nap') {
                        showToast(`${cat.name}准备去猫窝打盹啦`);
                      } else {
                        soundEngine.playMeow(cat.stage);
                        showToast(`${cat.name}伸了个懒腰醒来了`);
                      }
                    }}
                    className={`pixel-btn py-2.5 px-2 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      actionMode === 'nap'
                        ? 'bg-[#5A7FA3] text-white'
                        : 'bg-[#F9F4E8] text-[#3B281E]'
                    }`}
                  >
                    {actionMode === 'nap' ? (
                      <Sun className="w-4 h-4 shrink-0" />
                    ) : (
                      <Moon className="w-4 h-4 shrink-0" />
                    )}
                    {actionMode === 'nap' ? '醒来' : '打盹'}
                  </button>
                </div>

                {/* Contextual Inline Tray: Food Selection */}
                {actionMode === 'feed' && (
                  <div className="pt-3 border-t-2 border-[#EDE4D3] space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {FOOD_ITEMS.map((item) => {
                        const canAfford = cat.coins >= item.cost;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={!canAfford}
                            onClick={() => handleFeedItem(item)}
                            className="pixel-btn p-2.5 rounded-md bg-[#FFFDF7] text-center flex flex-col items-center gap-1.5 disabled:opacity-50"
                          >
                            <ItemSprite kind={item.id} size={36} />
                            <div className="w-full space-y-0.5">
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-semibold text-sm text-[#3B281E] whitespace-nowrap">
                                  {item.name}
                                </span>
                                <span className="font-mono tabular-nums text-[11px] font-bold text-[#B27219] whitespace-nowrap">
                                  {item.cost === 0 ? '免费' : `${item.cost}币`}
                                </span>
                              </div>
                              <span className="block text-[11px] text-[#786051] whitespace-nowrap truncate">{item.desc}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Rare Check-In Snacks Inventory Row */}
                    {RARE_SNACKS.some((s) => (checkInSave.snackInventory[s.id] ?? 0) > 0) && (
                      <div className="pt-2.5 border-t border-dashed border-[#DFD2BD] space-y-2">
                        <div className="text-[11px] font-semibold text-[#B9503A]">
                          稀有零食背包（签到获得）
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {RARE_SNACKS.filter((s) => (checkInSave.snackInventory[s.id] ?? 0) > 0).map(
                            (snack) => (
                              <button
                                key={snack.id}
                                type="button"
                                onClick={() => handleFeedRareSnack(snack)}
                                className="pixel-btn p-2 rounded-md bg-[#FFF6E6] flex items-center gap-2.5 text-left"
                              >
                                <ItemSprite kind={snack.id} size={32} />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-xs font-semibold text-[#3B281E] truncate">
                                      {snack.name}
                                    </span>
                                    <span className="font-mono tabular-nums text-[11px] font-bold text-[#B9503A]">
                                      ×{checkInSave.snackInventory[snack.id]}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#786051] truncate">{snack.desc}</div>
                                </div>
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Contextual Inline Tray: Toy Selection */}
                {actionMode === 'play' && (
                  <div className="pt-3 border-t-2 border-[#EDE4D3] grid grid-cols-3 gap-2.5">
                    {TOY_ITEMS.map((toy) => {
                      const active = selectedToy === toy.id;
                      return (
                        <button
                          key={toy.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedToy(toy.id);
                            if (toy.id === 'yarn') {
                              roomRef.current?.triggerThrowYarn();
                            }
                          }}
                          className={`pixel-btn p-2.5 rounded-md text-left flex items-center gap-2.5 ${
                            active ? 'bg-[#E3F0E6]' : 'bg-[#FFFDF7]'
                          }`}
                        >
                          <ItemSprite kind={toy.id} size={34} />
                          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                            <span className="font-semibold text-sm text-[#3B281E] truncate">
                              {toy.name}
                            </span>
                            <span className="text-[11px] text-[#786051] truncate">{toy.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Cat Profile, Mood, Audio & Save */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="pixel-panel p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  <CatPortrait
                    appearance={{
                      furId: cat.furId,
                      patternId: cat.patternId,
                      eyeId: cat.eyeId,
                      accessoryId: cat.accessoryId,
                      roomId: cat.roomId,
                    }}
                    stage={cat.stage}
                    mood={cat.mood}
                    size={64}
                    animate
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h1 className="font-pixel text-2xl text-[#3B281E] truncate">
                        {cat.name}
                      </h1>
                      <span className="font-mono tabular-nums text-sm font-bold text-[#B9503A] shrink-0">
                        Lv.{cat.level}
                      </span>
                    </div>
                    <p className="text-xs text-[#786051]">
                      {stageMeta.label} · 陪伴第 {cat.streakDays} 天
                    </p>
                  </div>
                </div>

                {/* XP Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#786051]">成长经验</span>
                    <span className="font-mono tabular-nums text-[#3B281E] font-medium">
                      {cat.xp} / {nextLevelXp} ({xpPct}%)
                    </span>
                  </div>
                  <div className="pixel-bar-track h-2.5">
                    <div
                      className="pixel-bar-fill bg-[#5C8F6A]"
                      style={{ transform: `scaleX(${xpPct / 100})` }}
                    />
                  </div>
                </div>

                {/* Live Mood readout */}
                <div
                  className="p-3 rounded-md border-2 border-[#4A3525] space-y-0.5"
                  style={{ backgroundColor: moodMeta.bg }}
                >
                  <div className="text-xs font-bold" style={{ color: moodMeta.color }}>
                    当前心情：{moodMeta.label}
                  </div>
                  <p className="text-xs text-[#5E4638]">{moodMeta.hint}</p>
                </div>

                {/* Key Counters */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                    <div className="text-[11px] text-[#786051] flex items-center gap-1">
                      <Fish className="w-3.5 h-3.5 text-[#5A7FA3]" />
                      小鱼币
                    </div>
                    <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E] mt-0.5">
                      {cat.coins}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-md bg-[#F9F4E8] border border-[#DFD2BD]">
                    <div className="text-[11px] text-[#786051]">亲密度</div>
                    <div className="font-mono tabular-nums font-bold text-lg text-[#3B281E] mt-0.5">
                      {cat.bond}
                    </div>
                  </div>
                </div>

                {/* Audio, Customize & Save controls */}
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E8DEC9]">
                  <button
                    type="button"
                    onClick={toggleBgm}
                    className={`pixel-btn py-2 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      bgmOn ? 'bg-[#E3F0E6] text-[#2F593B]' : 'bg-[#F3EDE0] text-[#5E4638]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {bgmOn ? '音乐开' : '音乐关'}
                  </button>

                  <button
                    type="button"
                    onClick={toggleSfx}
                    className={`pixel-btn py-2 px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      sfxOn ? 'bg-[#F3EDE0] text-[#3B281E]' : 'bg-[#EDE4D3] text-[#8C7565]'
                    }`}
                  >
                    {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    {sfxOn ? '音效开' : '音效关'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveTab('customize');
                    }}
                    className="pixel-btn py-2 px-3 rounded-md text-xs font-medium bg-[#F9F4E8] text-[#3B281E] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    改名换装
                  </button>

                  <button
                    type="button"
                    disabled={cloudSaving}
                    onClick={() => void handleCloudSave(false)}
                    className="pixel-btn py-2 px-3 rounded-md text-xs font-medium bg-[#5C8F6A] text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {cloudSaving ? '保存中…' : '保存存档'}
                  </button>
                </div>

                <p className="text-[11px] text-[#786051] text-center">
                  {user
                    ? lastCloudSyncLabel
                      ? `已自动本地存档 · 云端同步 ${lastCloudSyncLabel}`
                      : '已连接云端存档 · 点击保存随时同步'
                    : '自动本地存档已开启 · 登录后可跨设备同步'}
                </p>
              </div>

              {/* Compact Daily Check-In Card */}
              <div className={`pixel-panel p-4 flex items-center justify-between gap-3 ${checkInClaimedToday ? 'bg-[#F5F9F6]' : 'bg-[#FFF6E6]'}`}>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-pixel text-sm text-[#3B281E] flex items-center gap-1.5">
                    <CalendarCheck className="w-4 h-4 text-[#E06D53] shrink-0" />
                    <span className="truncate">
                      {checkInClaimedToday
                        ? `今日已签到 · 连续 ${checkInSave.consecutiveDays} 天`
                        : `每日签到 · 第 ${nextCheckInDay} 天`}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#786051] truncate">
                    {checkInClaimedToday
                      ? '去成长日记查看 7 日奖励进度'
                      : `可领 +${DAILY_REWARDS[nextCheckInDay - 1]?.coins ?? 10} 小鱼币${DAILY_REWARDS[nextCheckInDay - 1]?.snackId ? ' 及稀有零食' : ''}`}
                  </p>
                </div>
                {checkInClaimedToday ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveTab('journal');
                    }}
                    className="text-xs font-semibold text-[#5C8F6A] hover:underline whitespace-nowrap shrink-0"
                  >
                    查看
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClaimDaily}
                    className="pixel-btn bg-[#E06D53] text-white text-xs font-semibold px-3 py-1.5 rounded-md whitespace-nowrap shrink-0"
                  >
                    领取
                  </button>
                )}
              </div>

              {/* Compact Recent Interaction Log */}
              <div className="pixel-panel p-4 space-y-2.5">
                <h2 className="font-pixel text-sm text-[#3B281E]">最近动态</h2>
                <ul className="space-y-2">
                  {cat.recentLogs.slice(0, 3).map((entry) => (
                    <li
                      key={entry.id}
                      className="text-xs text-[#5E4638] flex items-baseline justify-between gap-2 border-b border-[#EFE7D6] pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <span className="truncate">{entry.text}</span>
                      <span className="font-mono tabular-nums text-[10px] text-[#9C8470] shrink-0">
                        {entry.timeLabel}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'customize' && (
          <CustomizePanel cat={cat} onApply={handleApplyCustomization} />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardPanel
            cat={cat}
            user={user}
            onRequireSignIn={handleSignIn}
            onNotify={showToast}
          />
        )}

        {activeTab === 'collection' && (
          <CollectionPanel
            cat={cat}
            unlockedBreeds={unlockedBreeds}
            unlockedToys={unlockedToys}
            onSwitchBreed={handleSwitchBreed}
            onRedeemBreed={handleRedeemBreed}
            onRedeemToy={handleRedeemToy}
            onUseToy={handleUseToy}
          />
        )}

        {activeTab === 'journal' && (
          <JournalPanel
            cat={cat}
            isSignedIn={Boolean(user)}
            cloudSaving={cloudSaving}
            lastCloudSyncLabel={lastCloudSyncLabel}
            checkInClaimedToday={checkInClaimedToday}
            checkInStreak={checkInSave.consecutiveDays}
            onClaimDaily={handleClaimDaily}
            onSaveNow={() => void handleCloudSave(false)}
            onResetGame={handleResetGame}
            onOpenCollection={() => {
              soundEngine.playClick();
              setActiveTab('collection');
            }}
          />
        )}
      </main>

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
        >
          <div className="animate-toast bg-[#3B281E] text-[#FFFDF7] text-xs font-medium px-4 py-2 rounded-md border-2 border-[#FFFDF7]/30 shadow-lg whitespace-nowrap">
            {toast.text}
          </div>
        </div>
      )}

      {/* Celebratory Level-Up / Evolution Modal */}
      {levelModal && (
        <div
          className="fixed inset-0 z-50 bg-[#3B281E]/55 flex items-center justify-center p-4"
          onClick={() => setLevelModal(null)}
        >
          <div
            className="pixel-panel max-w-sm w-full p-6 text-center space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center">
              <CatPortrait
                appearance={{
                  furId: cat.furId,
                  patternId: cat.patternId,
                  eyeId: cat.eyeId,
                  accessoryId: cat.accessoryId,
                  roomId: cat.roomId,
                }}
                stage={levelModal.stage}
                mood="ecstatic"
                size={112}
                animate
              />
            </div>
            <div className="space-y-1">
              <h3 className="font-pixel text-2xl text-[#3B281E]">
                {levelModal.evolved
                  ? `进化为${STAGE_META[levelModal.stage].label}`
                  : `${cat.name}升到 Lv.${levelModal.level}`}
              </h3>
              <p className="text-sm text-[#786051]">
                获得成长奖励 <strong className="font-mono tabular-nums text-[#B27219]">+{levelModal.coinsBonus} 小鱼币</strong>
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setLevelModal(null);
                  setActiveTab('leaderboard');
                }}
                className="pixel-btn flex-1 bg-[#F3EDE0] text-[#3B281E] text-sm font-medium py-2.5 rounded-md whitespace-nowrap"
              >
                去排行榜分享
              </button>
              <button
                type="button"
                onClick={() => setLevelModal(null)}
                className="pixel-btn flex-1 bg-[#E06D53] text-white text-sm font-medium py-2.5 rounded-md whitespace-nowrap"
              >
                太棒了
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CatGameApp />
    </ErrorBoundary>
  );
}
