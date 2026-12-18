# Guided gifting — implementation and verification

Owner-approved December 18 plan: preserve Christmas artwork, clarify Worldwide versus friends' clubs, offer three AI gift concepts with a letter and tree ornament, immediate delivery, organized mailbox, stamp shop and gift-linked friendships.

## Implementation

- Signed-in `/` is the starting desk, with the two participation paths, pending presents, assignments/drafts and explanations of the existing rooms. Guest welcome/demo remain separate. Sign-in defaults to this desk.
- `/surprises` shows at most three real recipients, approved-interest filtering, the chosen illustrated portrait and explicit person/action labels. Santa's choice needs confirmation. No sample people fill an empty real list.
- `/workshop` is labelled Create a gift; signed-in players see real assignments only. `/send` shows the recipient and approved interests, saves drafts, offers a guided mood choice and three AI concepts, lets the sender edit a letter and choose a free ornament/postage, then requires wrapping and explicit approval.
- Old parcels without ornament/postage remain readable. New choices persist inside the existing validated payload; no existing gift was changed. The chosen ornament is projected to the received gift and tree.
- `/taste` stores private answers separately from a user-reviewed, enum-bounded public interest summary. Creative AI receives only approved coarse tags, not free-text private stories. Suggestions are cached by assignment, taste revision and mood, and subject to the existing daily request limit.
- `/mailbox` separates account post from practice and groups Received gifts, Invitations, Updates and Sent gifts. Reading a folder does not acknowledge everything. Opening a real gift acknowledges only its arrival notice. Sent status comes from the authoritative gift row.
- The collection validator accepts valid PostgreSQL offset timestamps; previously, loading a real gift could cause a subsequent collection save to fail. This is a reproduced failure mode; it is not proof of the cause of every historical save banner. Stale browser-only passport/account copy is removed.
- `/shop` grants 100 virtual chocolate coins once per confirmed account on first account visit, including existing accounts on their first visit after launch. These are implementation defaults: two reusable premium postage designs cost 40 each, and three free designs always remain available. No cash payments, recurring rewards or repeat signup grants were added. Purchases lock the wallet, charge once and validate item ownership before sending.
- `/friends` groups correspondence by person, with explicit invitation/acceptance, text messages, unread counts, cursor-based history, retry ids, blocking and reports. Requests must come from an opened real gift. Permanent anonymous givers must initiate identity consent themselves. Profiles never expose email-derived default names. Tables have no browser grants; authenticated server functions check participants before privileged reads, and database RPCs check writes.
- Gift-email outbox and retries are separate from gift delivery. The optional Resend adapter honors recipient preferences, uses a stable idempotency key and reports provider submission, not confirmed inbox arrival. Email errors never resend the gift or expose gift contents in an email.

## Managed database and credit use

`0003_postage_gift_chat_email_contract.sql` was created/applied by Lovable, commit `4c5fab8`, with regenerated bindings. Codex supplied the SQL and performed all application coding and tests. The database task's final reported cost was **1.40 build credits**. The separate minimal email-readiness task cost **0.50 build credits**. Total reported Lovable build cost: **1.90 credits**, below the owner's 5-credit cap. No more agent requests are needed.

The original supplied proposal is retained as a review artifact only. Do not execute it separately; the managed migration is authoritative. The rollback checkpoint is `backup/pre-guided-gifting-2026-12-18`; reverting application code does not require dropping additive tables or deleting player data.

## Codex verification

- TypeScript passes. Production build passes; final build recheck is recorded in the PR before merge. Changed-file ESLint has no errors (three existing warnings about fast refresh/effect dependencies).
- **89 tests in 22 files pass.** Vitest covers existing behavior and new timestamp, draft, concept, consent, mail adapter, mailbox separation and chat access/retry states. All network/model/provider responses in unit tests are mocked.
- `guided-gifting-database-checks.sql` ran through the database connector from Codex in a transaction: one-time grant, idempotent purchases, independent balances, valid ornament/postage persistence, no chat before opening/acceptance, stranger denials, retry-safe messages, read state, reports, blocking, anonymous-giver consent, mail claiming/retries and private grants/RLS passed. Follow-up queries confirmed zero fixture accounts and chats remained.
- The connector returned an automatic schema-change warning for the procedural `DO` test block. The test script contains no schema DDL, only transaction-scoped fixtures/assertions followed by ROLLBACK; no schema edits were made by Codex. The actual schema change is recorded in managed migration 0003.
- Local browser verified the existing landing/practice entry, sign-in protection for new routes and no document overflow on a narrow mobile viewport. An ephemeral, explicitly labelled UI-fixture harness outside the repository rendered the actual new components: starting desk, three mocked concepts, editable letter/ornament, approval gating, receipt with disabled-email status, 100→60 coin purchase/ownership, chat acceptance, sending and blocking. These are UI-fixture checks, not live model, email or end-to-end cross-account browser tests.
- The in-app browser's Lovable identity cannot access this project. The installed macOS Lovable app has the correct owner session and successfully opens its authenticated preview. Use that app for signed-in checks once GitHub changes are synced. Do not spend credits asking Lovable to test.

## Email prerequisite and publication gate

The email-readiness task reports **no Active sender and no email domain** in the project/workspace. Built-in Lovable Emails needs an owned, verified domain and managed email scaffolding. It is not currently enabled. The optional Resend adapter is not a substitute for configuring a verified sender and does not claim delivery when configuration is absent.

A domain must be supplied/verified before enabling real email delivery. Do not buy one, invent credentials, contact players with test messages, or publish while required checks are unfinished. The owner has confirmed that they do not own a domain yet. Recipients can use ordinary email addresses; it is the app's sending identity that needs verification. A separate verified-address provider is an alternative, but none is connected. Do not silently use the owner's personal mailbox, register an email service, or promise that emails already work. Settings and Passport offer a saved account preference with truthful sender-readiness status.

No live AI calls or real email sends have been made during Codex tests. No redesign production deployment has been triggered.
