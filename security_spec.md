# Security Specification — Hyderabad Tours Club Partner Referral & MLM

## 1. Data Invariants
1. Every `/agents/{agentId}` document belongs strictly to `request.auth.uid == agentId`, requires `email_verified == true`, starts with `tier: "Partner"` and `status: "active"`, and contains contact PII readable only by the owner or an admin.
2. Upline sponsors can only inspect non-PII network cards in `/agentDirectory/{agentId}` where they appear in `level1ParentId`, `level2ParentId`, `level3ParentId`, or the immutable, bounded `ancestorIds` chain (`maxItems: 200`, excluding self) for unlimited-depth hierarchy reads (L3, L4, L5, ...).
3. Referral code lookups in `/referralCodes/{code}` permit exact-document `get` by authenticated users only (`list` is denied to prevent enumeration).
4. Commissionable records in `/referralBookings/{bookingId}` are strictly tied to real tour bookings (`amountInr > 0`, `seats` 1–20), must match the submitting agent's registered upline lineage from `/agentDirectory/{agentId}`, enforce exact commission math (`5%` L1, `2%` L2, `1%` L3), and always start with `status: "pending"`.
5. Terminal booking statuses (`"verified"`, `"cancelled"`) and payout statuses (`"paid"`, `"rejected"`) are locked against non-admin mutations.
6. Self-promotion to admin or higher partner tiers is strictly forbidden on create and update; `/admins/{uid}` is read-only from client SDKs.
7. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Agent Registration**: Write `/agents/{otherUid}` with `ownerId: otherUid` as user A -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin/Tier Escalation**: Create `/agents/{uid}` with `tier: "Regional Lead"` or extra shadow field `isAdmin: true` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Create `/agents/{uid}` with `email_verified: false` -> `PERMISSION_DENIED`.
4. **PII Leak Across Agents**: Agent B calls `get` on `/agents/{agentA}` -> `PERMISSION_DENIED`.
5. **Referral Code Scraping**: Agent calls `list` on `/referralCodes` -> `PERMISSION_DENIED`.
6. **Spoofed Commission Rate**: Create `/referralBookings/{id}` with `amountInr: 40000`, `level1CommissionInr: 20000` (50% instead of 5%) -> `PERMISSION_DENIED`.
7. **Self-Verified Booking**: Create `/referralBookings/{id}` with `status: "verified"` -> `PERMISSION_DENIED`.
8. **Fake Upline Hijack**: Create `/referralBookings/{id}` with `level2AgentId: "arbitraryUid"` not matching `agentDirectory` -> `PERMISSION_DENIED`.
9. **Terminal State Re-open**: Non-admin updates `/referralBookings/{id}` from `"verified"` to `"pending"` -> `PERMISSION_DENIED`.
10. **Shadow Field Injection on Update**: Agent updates `/agents/{uid}` with `{ phone: "+91 9876543210", status: "active", shadow: true }` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Create `/payoutRequests/{id}` with client backdated `createdAt` -> `PERMISSION_DENIED`.
12. **Resource Poisoning ID**: Create `/referralBookings/{1500_char_invalid_id}` -> `PERMISSION_DENIED`.

## 3. Verification Note
Because this environment runs Vite without the Firebase Emulator suite pre-installed, rules are verified statically via `@firebase/eslint-plugin-security-rules` and logical Red Team audit before deployment via `DeployRules`.
