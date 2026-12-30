# TalkX Security Specification (Payload-First TDD)

## 1. Data Invariants
1. A user cannot read or write another user's `user_private/{uid}` (email, phone), `user_settings/{uid}`, `devices/{uid}/items/*`, or `blocked_users/{uid}/items/*`.
2. A message under `chats/{chatId}/messages/{messageId}` can only be created/read/updated by an authenticated user whose UID is in the parent `chats/{chatId}.memberIds` (Master Gate).
3. Message `senderId` must equal `request.auth.uid` on create and remain immutable on update.
4. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time`.
5. All document IDs must satisfy `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.
6. All bounded arrays (`memberIds`, `adminIds`, `participantIds`) have strict `.size()` caps and type checks on index 0.
7. Shadow fields (e.g., `isAdmin: true`, `isVerified: true`) are rejected by `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.
8. Terminal call states (`ended`, `missed`, `declined`) cannot be reopened back to `ringing` or `connected`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read of `/chats/c1`**: missing `request.auth`.
2. **PII scrape of `/user_private/otherUid`**: requester UID != `otherUid`.
3. **Spoofed message sender**: `{ senderId: "victimUid", text: "hi" }` where `request.auth.uid == "attackerUid"`.
4. **Shadow field on user profile create**: `{ uid: "u1", displayName: "A", isPublic: true, isAdmin: true, createdAt, updatedAt }`.
5. **Poisoned oversized document ID**: `/chats/${"a".repeat(200)}`.
6. **Oversized message payload**: `{ text: "x".repeat(5000) }`.
7. **Blanket list query on `/notifications` without userId filter**: attacker tries reading all users' notifications.
8. **Mutate immutable `createdAt` or `senderId` on message update**.
9. **Non-member reading `/chats/privateChat/messages/m1`**.
10. **Client-forged timestamp**: `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Reopening a terminal call**: updating `calls/c1` from `status: "ended"` to `status: "connected"`.
12. **Unverified email write**: user with `email_verified: false` attempting a standard write.
