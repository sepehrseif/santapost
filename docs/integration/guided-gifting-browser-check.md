# Two-account browser check — December 18, 2026

Result: **PASS for private-club gifts and gift-linked chat in the unpublished preview.** Live AI remains blocked by the owner's no-credit requirement. This report does not authorize publication.

Codex operated the actual application in its browser through the owner's normal authorized Open preview link. No Lovable agent request, deployment, model call, email, or purchase was made. The owner's signed-in game session was left untouched. Browser checks used the merged guided-gifting implementation; the separate easy-word copy cleanup was checked by TypeScript, unit tests and production build.

## Browser checks

1. Two temporary confirmed email/password accounts signed in through the normal application form. These were isolated test identities, not demo people added to Worldwide. They were never listed in Worldwide. Signup email delivery was not tested: test identities were provisioned through the database connector, since the normal signup service rejects reserved email domains.
2. A created a private digital-gift club; B joined using its six-character code. Both names appeared correctly. A's two-person draw assigned B and closed registration.
3. B saved a distinctive private answer and approved only books/cozy-evening interests. A's recipient and editor screens showed the approved likes, without the private-answer marker.
4. A edited a letter title/message, selected a coffee ornament, wrapped the parcel and encountered a disabled Send button until explicitly approving the contents. Sending returned a real delivery receipt and truthful email-not-configured status.
5. B's signed-in home/tree showed one incoming gift. The unwrap flow displayed the exact title/message and giver name, revealed the coffee ornament, and hung it on the tree. Opening the ornament showed its card. A reaction and thank-you were saved.
6. B requested chat from the opened gift and confirmed identity sharing. Pending chat had no message composer. A saw the request and accepted it; only then did the composer appear.
7. A sent a message. B saw one unread, read the message, explicitly marked it read, and sent a reply. Both messages remained after page reload.
8. B confirmed blocking. The blocked state removed the composer, hid the peer profile, and kept the gift. A also saw the blocked state and could not message.
9. After reload, B's ornament remained on the tree and its Received mailbox row was Read. A's Sent row was Opened. Database inspection confirmed one sent/opened gift with the selected ornament, reaction, thank-you, and exactly two chat messages.

## Save recovery and limits

An intentional immediate reload after an edit interrupted the debounced collection save and displayed the existing recovery prompt. Restoring this device's changes worked; subsequent account loading showed Saved and retained the opened gift. This is not a claim that edits made immediately before closing a tab are already cloud-saved. The final sent wrapping paper was kraft: the last paper click immediately before reload had not finished saving. Letter and ornament content were retained. No collection schema or save-conflict protection was bypassed.

This check used sequential real account sessions in one Codex browser, including sign-out/sign-in and reloads. It does not claim simultaneous two-device real-time transport, new-account email confirmation, every mobile device, screen-reader coverage, every worldwide matching permutation, or live AI/email delivery. Database transactional checks separately cover matching/access/idempotency boundaries.

## Cleanup

After signing out, Codex deleted only the two disposable test identities. Their related private club, assignments, collections, notices, gift, friendship and messages were removed by the existing foreign-key cascades. Follow-up queries returned zero test accounts, clubs, gifts and messages. No actual player received a test gift or message, and no credentials or preview access links are retained in this report.

## Release gate

- Two-account gifts/chat browser check: **PASS**.
- Automated suite: **89 tests / 22 files PASS**; TypeScript and production build PASS.
- Fresh live three-concept AI call: **BLOCKED**. The app uses the metered Lovable gateway. No credit-consuming call was made under the owner's no-credit instruction.
- Real arrival email: **BLOCKED** until a verified sending identity/service exists.
- Production publish: **NOT RUN**.
