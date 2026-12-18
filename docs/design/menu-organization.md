# Five Christmas sections

The December 18 menu change groups the nine existing main links into five without removing routes, features or approved illustrations:

| Main section | Inside |
| --- | --- |
| My Tree | Tree, incoming presents and ornaments |
| Send a Gift | Start a gift, Worldwide and With Friends; unfinished gifts remain on the gift desk |
| Mailbox | Post and Chats |
| My Keepsakes | Gift Book and Stamp Book |
| Stamp Shop | Existing free and 10/15-coin paid postage |

The main menu fits five columns on phones. Only the current section's smaller choices are shown below it. Nested club, invitation and gift-editor pages keep Send a Gift selected; chat stays under Mailbox; both the guest and account stamp books stay under My Keepsakes. Saved links keep working.

Mailbox's top badge adds post and chat activity; its Post and Chats links retain separate counts. Read/unread behavior is unchanged. No account data, gift delivery, purchases, authentication, database schema, AI calls or sound rules change.

The gift desk and signed-in welcome desk share the two illustrated Worldwide/With Friends cards. Guests can see these choices too, and the existing clearly labelled practice workshop remains accessible. Visible content is kept in `src/content/`. The gift page uses one primary heading.

Verification: 98 tests across 25 files pass, including actual memory-router navigation, grouped selections for nested routes, post/chat badges and guest/account stamp destinations. TypeScript, production build and changed-file ESLint pass (the existing Shell fast-refresh warning remains). Codex browser checks verified the local gift page, Post→Chats and Gift Book→Stamp Book navigation. At 390px and 320px widths, all five main links fit with no document horizontal overflow. No real accounts were created for this change and no Lovable credits were used.

This is a menu-only preview update; production publication has not been requested for this change yet.
