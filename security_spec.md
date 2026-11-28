# Eradiz Trading Intelligence — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A user may only `get`, `list`, `create`, `update`, or `delete` documents under `/users/{userId}` when `request.auth != null && request.auth.uid == userId`. No blanket `isSignedIn()` reads or cross-user access exist.
2. **Verified Email Gate on Writes**: Standard writes require `request.auth.token.email_verified == true` to prevent unverified email spoofing and spam abuse.
3. **Master Gate Relational Integrity**: Creating or updating any sub-collection document (`watchlist`, `savedArticles`, `searchHistory`) requires the parent `/users/{userId}` document to exist (`exists(...)`), guaranteeing zero orphaned records.
4. **Strict Keys & Anti-Update-Gap**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`; every `update` starts with `isValidUserProfile(incoming())`, locks immutable fields (`uid`, `createdAt`, `provider`), and restricts mutable keys via `affectedKeys().hasOnly(...)`.
5. **Temporal Integrity**: `createdAt == request.time` on creation; `updatedAt == request.time` on updates.
6. **Path ID & Size Hardening**: Every document ID path variable on single-doc operations matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string field enforces explicit `.size()` boundaries.
7. **Secure List Queries**: Every `allow list` verifies `resource.data.uid == request.auth.uid` without `get()` or `exists()` lookups.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get` on `/users/userA`.
2. **Shadow field injection on profile create**: User A creates `/users/userA` with extra `"role": "admin"` or `"isVerified": true`.
3. **Spoofed UID**: User A creates `/users/userA/watchlist/XAU_USD` with `"uid": "userB"`.
4. **Unverified email write**: User with `email_verified: false` attempts to write `/users/userA/watchlist/XAU_USD`.
5. **Orphaned sub-collection write**: User A writes `/users/userA/savedArticles/art_1` when `/users/userA` does not exist.
6. **Client-faked timestamp**: User A creates `/users/userA/searchHistory/s1` with client timestamp instead of `serverTimestamp()`.
7. **ID poisoning**: User A attempts `create` on `/users/userA/watchlist/../../evil$id` or a 500-char document ID.
8. **Immutable field tampering**: User A attempts `update` on `/users/userA` modifying `uid` or `createdAt`.
9. **Value poisoning on whitelisted key**: User A updates `preferredLevel` to `"godmode"` or a 10KB string.
10. **String exhaustion**: User A creates `savedArticles` with a 5000-character `headline` (> 240 limit).
11. **Invalid enum category**: User A writes `watchlist` with `"category": "invalid_cat"`.
12. **Unfiltered cross-user list**: User B attempts `list` on `/users/userA/savedArticles`.
