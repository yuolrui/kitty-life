# Security Specification — 像素喵呜 (Pixel Meow)

## 1. Data Invariants
1. A `CatSave` at `/cats/{userId}` belongs strictly to the authenticated, verified user whose UID equals `userId` and `ownerUid`. No other user may read, list, create, update, or delete it.
2. A `LeaderboardEntry` at `/leaderboard/{entryId}` is intentionally public (`isPublic == true`) and contains zero PII (no email, phone, or address). Its document ID `entryId` must equal `ownerUid` and `request.auth.uid`.
3. A `LeaderboardEntry` may only be created or updated when a corresponding `/cats/{request.auth.uid}` document exists (enforced via `existsAfter`).
4. `createdAt` and `ownerUid` are immutable on both collections after creation.
5. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. Every string field enforces strict `.size()` bounds; every enum field enforces an allowlist; every integer meter is range-bounded.
7. Shadow/extra keys are rejected on both create (`keys().hasOnly(...)`) and update (`diff().affectedKeys().hasOnly(...)`).
8. Unbounded arrays are prohibited: `unlockedAchievements` is capped at `<= 16` items and element type checked when non-empty.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user CatSave read**: User B attempts `get /cats/userA`.
2. **CatSave collection scrape**: User B attempts `list /cats`.
3. **Owner spoofing on CatSave create**: User A creates `/cats/userA` with `ownerUid: "userB"`.
4. **Ghost field injection**: User A creates `/cats/userA` with extra key `isAdmin: true`.
5. **Poisoned document ID**: User A creates `/cats/` + 200-char random string.
6. **Oversized cat name**: User A updates `/cats/userA` with `name: "A".repeat(200)`.
7. **Unverified email write**: Unverified user attempts to create `/cats/userA` or `/leaderboard/userA`.
8. **Immutable timestamp tampering**: User A updates `/cats/userA` changing `createdAt`.
9. **Client-forged updatedAt**: User A updates `/cats/userA` with a past timestamp instead of `serverTimestamp()`.
10. **Leaderboard entry spoofing**: User A creates `/leaderboard/userB` pretending to be User B.
11. **Private leaderboard listing**: Unauthenticated client queries `/leaderboard` without `where('isPublic', '==', true)`.
12. **Out-of-range stat poisoning**: User A writes `hunger: 9999` or `level: 500` or `isPublic: false` on leaderboard.
