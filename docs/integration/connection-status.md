# Approved-design functionality integration

Baseline tag: `backup/pre-account-features-2026-12-15` -> `02898fce7af6e936e708ea0c4816bf505f5838e5`.
This tag includes the approved Lovable designs. It is an app-code checkpoint, not a database snapshot.

## Build sequence

1. **9 — Account-saved collections.** A separate account store saves collections with an optimistic version. The guest store is never imported or overwritten on sign-in/out. In-flight changes are kept per account on this device for recovery. A cross-device conflict stops retries instead of silently overwriting.
2. **4 — Private taste questions.** The existing illustrated question style saves owner-only answers. Only fixed coarse interest tags are shared. Custom answers never become public hints verbatim.
3. **2 — Private-club matching.** The organizer draws one private ring. Membership changes serialize against drawing names. Each giver receives only their own assignment. At least two members; no reciprocal pairs for groups of three or more.
4. **3 — Real delivery.** The approved wrapping table now has a real sender-approved path. Assignment-scoped sends are idempotent and server-authoritative. The recipient unwraps the same parcel, reacts and sends a thank-you. Notifications are in-app only; no email-sending claim is made.
5. **1 — Worldwide matching.** Explicit opt-in; at most three real candidates, never invented filler. The approved mystery-letter view retains manual choice and Santa's shuffle. Reservation expires after 48 hours; availability is checked again on send. Receiving depends on other people sending, not a simulated return gift.
6. **5 — AI-assisted gifts.** Managed gateway calls are server-only. Classification sees private answers but returns only a fixed tag vocabulary. The creative writer receives tags only, never raw answers or identity. Suggestions are cached per assignment/taste version; ten requests per account/day maximum. Sender approval remains mandatory.

Avatar saving, the approved studio and shared portrait rendering are included. The original design-review routes `/studio`, `/recipients`, `/wrapping`, `/album` remain local and unlinked. Real paths are `/portrait`, `/taste`, `/surprises`, `/send?assignment=...`, `/collection`, plus the existing tree/mailbox/club desk. No illustration files, pigments, fonts or existing design CSS were replaced.

## Database handoff

Lovable applied the contract as `drizzle/migrations/0002_account_gifts_exchange_contract.sql` in commit `48489f3e51b8ffe2c7eedcbcf5769795404f9dd5`. `database-contract.sql` remains a reference specification. It adds `profiles.avatar_look`, seven account/exchange/AI tables, grants/policies, and transactional RPCs. Do not edit historical migrations or run unrecorded DDL. Existing data and tables must remain intact.

`database-checks.sql` uses three test accounts in one rolled-back transaction. It checks organizer permissions, idempotency, membership locking, self-match prevention, private RPC permissions, unauthorized opens/sends, expiry, AI budget, owner-only data and optimistic writes. No emails or permanent test accounts should be created by this script.

Lovable's current docs describe AI runtime calls as metered gateway usage, distinct from editor requests: https://docs.lovable.dev/features/ai . The server defaults to `google/gemini-3.1-flash-lite`; Lovable confirmed that this is the lowest-cost supported Gemini chat model in this workspace and that the managed secret is configured; no key value was returned. Text-only classification and three short suggestions are bounded; no image generation is added.

## Release gate

Do not publish while database setup, SQL checks, two-account flow, browser checks, or any required code checks remain incomplete. Prefer a preview release for all testing. The owner authorized publishing only after all six parts pass. No keys, user private answers, or test login tokens may appear in logs or commit messages.

## Rollback

For unmerged work, keep the release branch separate. For a merged release, create ordinary revert commits for its merge(s); never reset or force-push shared history. Publish the reverted app snapshot only when needed. The additive database migration may remain in place when reverting app code; do not drop tables containing gifts or collections. Back up live data before any later schema rollback.

## Integration verification, 2026-12-15

Lovable reported that all transactional database checks passed after correcting the fixture UUIDs to avoid the existing username trigger's 12-character prefix collision. The corrected UUIDs are now in `database-checks.sql`. Rollback left no fixture accounts, clubs, gifts, assignments, collections or AI budget rows. This verifies database rules, not browser flows.

The managed migration and regenerated types have been merged into the feature branch. Application database aliases now use the generated schema directly. Stamp ownership follows refreshed account state, including updates from another device; decorative postmarks are explicitly samples.

Browser verification remains blocked: the computer-use tool failed before opening the local preview with an expired continuation error. Full authenticated end-to-end testing and a live AI suggestion are not yet verified. No publication is authorized until these release gates pass.
