import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  MAX_ACHIEVEMENTS,
  OWNER_NAME_MAX_LENGTH,
  clampInt,
  computeMood,
  computeStage,
  sanitizeCatName,
  sanitizeShoutout,
  type AccessoryId,
  type CatState,
  type EyeId,
  type FurId,
  type GrowthStage,
  type LeaderboardEntry,
  type MoodState,
  type PatternId,
  type RoomId,
} from '../types/game';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './config';

function toCatSavePayload(user: User, state: CatState, isCreate: boolean) {
  const safeLevel = clampInt(state.level, 1, 99);
  const safeHunger = clampInt(state.hunger, 0, 100);
  const safeHappiness = clampInt(state.happiness, 0, 100);
  const safeEnergy = clampInt(state.energy, 0, 100);
  const base = {
    ownerUid: user.uid,
    name: sanitizeCatName(state.name),
    furId: state.furId,
    patternId: state.patternId,
    eyeId: state.eyeId,
    accessoryId: state.accessoryId,
    roomId: state.roomId,
    level: safeLevel,
    xp: clampInt(state.xp, 0, 999999),
    stage: computeStage(safeLevel),
    mood: computeMood(safeHunger, safeHappiness, safeEnergy),
    hunger: safeHunger,
    happiness: safeHappiness,
    energy: safeEnergy,
    bond: clampInt(state.bond, 0, 99999),
    coins: clampInt(state.coins, 0, 999999),
    totalFeeds: clampInt(state.totalFeeds, 0, 999999),
    totalPets: clampInt(state.totalPets, 0, 999999),
    totalPlays: clampInt(state.totalPlays, 0, 999999),
    streakDays: clampInt(state.streakDays, 1, 9999),
    unlockedAchievements: state.unlockedAchievements
      .filter((a): a is string => typeof a === 'string' && a.length > 0 && a.length <= 40)
      .slice(0, MAX_ACHIEVEMENTS),
    shoutout: sanitizeShoutout(state.shoutout),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    return {
      ...base,
      createdAt: serverTimestamp(),
    };
  }
  return base;
}

function getPublicOwnerName(user: User): string {
  const raw = (user.displayName || '').trim();
  if (raw.length > 0) {
    return raw.slice(0, OWNER_NAME_MAX_LENGTH);
  }
  return `铲屎官${user.uid.slice(0, 4)}`;
}

function toLeaderboardPayload(user: User, state: CatState, isCreate: boolean) {
  const safeLevel = clampInt(state.level, 1, 99);
  const safeHunger = clampInt(state.hunger, 0, 100);
  const safeHappiness = clampInt(state.happiness, 0, 100);
  const safeEnergy = clampInt(state.energy, 0, 100);
  const totalInteractions = clampInt(
    state.totalFeeds + state.totalPets + state.totalPlays,
    0,
    2999997
  );

  const base = {
    ownerUid: user.uid,
    ownerDisplayName: getPublicOwnerName(user),
    catName: sanitizeCatName(state.name),
    furId: state.furId,
    patternId: state.patternId,
    eyeId: state.eyeId,
    accessoryId: state.accessoryId,
    roomId: state.roomId,
    level: safeLevel,
    xp: clampInt(state.xp, 0, 999999),
    stage: computeStage(safeLevel),
    mood: computeMood(safeHunger, safeHappiness, safeEnergy),
    happiness: safeHappiness,
    bond: clampInt(state.bond, 0, 99999),
    totalInteractions,
    shoutout: sanitizeShoutout(state.shoutout),
    isPublic: true,
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    return {
      ...base,
      createdAt: serverTimestamp(),
    };
  }
  return base;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function loadCatFromCloud(user: User): Promise<Partial<CatState> | null> {
  const path = `cats/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'cats', user.uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      name: typeof d.name === 'string' ? d.name : '年糕',
      furId: d.furId as FurId,
      patternId: d.patternId as PatternId,
      eyeId: d.eyeId as EyeId,
      accessoryId: d.accessoryId as AccessoryId,
      roomId: d.roomId as RoomId,
      level: typeof d.level === 'number' ? d.level : 1,
      xp: typeof d.xp === 'number' ? d.xp : 0,
      stage: d.stage as GrowthStage,
      mood: d.mood as MoodState,
      hunger: typeof d.hunger === 'number' ? d.hunger : 75,
      happiness: typeof d.happiness === 'number' ? d.happiness : 75,
      energy: typeof d.energy === 'number' ? d.energy : 80,
      bond: typeof d.bond === 'number' ? d.bond : 0,
      coins: typeof d.coins === 'number' ? d.coins : 30,
      totalFeeds: typeof d.totalFeeds === 'number' ? d.totalFeeds : 0,
      totalPets: typeof d.totalPets === 'number' ? d.totalPets : 0,
      totalPlays: typeof d.totalPlays === 'number' ? d.totalPlays : 0,
      streakDays: typeof d.streakDays === 'number' ? d.streakDays : 1,
      unlockedAchievements: Array.isArray(d.unlockedAchievements) ? d.unlockedAchievements : [],
      shoutout: typeof d.shoutout === 'string' ? d.shoutout : '',
      lastSavedAt:
        d.updatedAt && typeof (d.updatedAt as Timestamp).toMillis === 'function'
          ? (d.updatedAt as Timestamp).toMillis()
          : Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCatToCloud(user: User, state: CatState): Promise<void> {
  const path = `cats/${user.uid}`;
  const docRef = doc(db, 'cats', user.uid);
  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, toCatSavePayload(user, state, true));
    } else {
      await updateDoc(docRef, toCatSavePayload(user, state, false));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Atomically saves the player's CatSave and publishes/updates their public LeaderboardEntry.
 * Using writeBatch satisfies the security rule's existsAfter(/cats/{uid}) invariant.
 */
export async function publishToLeaderboard(user: User, state: CatState): Promise<void> {
  const catRef = doc(db, 'cats', user.uid);
  const lbRef = doc(db, 'leaderboard', user.uid);
  const path = `leaderboard/${user.uid}`;
  try {
    const [catSnap, lbSnap] = await Promise.all([getDoc(catRef), getDoc(lbRef)]);
    const batch = writeBatch(db);
    if (!catSnap.exists()) {
      batch.set(catRef, toCatSavePayload(user, state, true));
    } else {
      batch.update(catRef, toCatSavePayload(user, state, false));
    }

    if (!lbSnap.exists()) {
      batch.set(lbRef, toLeaderboardPayload(user, state, true));
    } else {
      batch.update(lbRef, toLeaderboardPayload(user, state, false));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    const entries: LeaderboardEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      entries.push({
        id: docSnap.id,
        ownerUid: String(d.ownerUid || ''),
        ownerDisplayName: String(d.ownerDisplayName || '匿名铲屎官'),
        catName: String(d.catName || '小猫'),
        furId: (d.furId || 'orange') as FurId,
        patternId: (d.patternId || 'tabby') as PatternId,
        eyeId: (d.eyeId || 'amber') as EyeId,
        accessoryId: (d.accessoryId || 'none') as AccessoryId,
        roomId: (d.roomId || 'sunny') as RoomId,
        level: typeof d.level === 'number' ? d.level : 1,
        xp: typeof d.xp === 'number' ? d.xp : 0,
        stage: (d.stage || 'kitten') as GrowthStage,
        mood: (d.mood || 'happy') as MoodState,
        happiness: typeof d.happiness === 'number' ? d.happiness : 70,
        bond: typeof d.bond === 'number' ? d.bond : 0,
        totalInteractions: typeof d.totalInteractions === 'number' ? d.totalInteractions : 0,
        shoutout: typeof d.shoutout === 'string' ? d.shoutout : '',
        isPublic: Boolean(d.isPublic),
        updatedAtMs:
          d.updatedAt && typeof (d.updatedAt as Timestamp).toMillis === 'function'
            ? (d.updatedAt as Timestamp).toMillis()
            : Date.now(),
      });
    });
    return entries;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
