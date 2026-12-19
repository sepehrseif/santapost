# Route guide

Santa’s Surprise Club uses TanStack Start’s file-based router. Pages share `__root.tsx`; most club screens render the illustrated navigation through `Shell`. The guest landing and welcome letter have their own presentation. A signed-in `/` opens the starting desk.

## Main player routes

| URL                    | Purpose                                                                     |
| ---------------------- | --------------------------------------------------------------------------- |
| `/`                    | Guest introduction and demo entry; starting desk for signed-in players.     |
| `/welcome`             | Santa’s letter, first gift and practice-player setup.                       |
| `/tree`                | Open gifts, hang ornaments and revisit postcards.                           |
| `/workshop`            | Real gift desk for accounts; clearly labelled practice workshop for guests. |
| `/surprises`           | Opt into Worldwide and choose an available real recipient.                  |
| `/send?assignment=...` | Compose, request AI ideas, wrap and approve a current real gift.            |
| `/exchange`            | Guest/practice exchange entry.                                              |
| `/mailbox`             | Gifts, invitations, updates and sent-gift status.                           |
| `/friends`             | Gift-linked chat invitations and accepted conversations.                    |
| `/scrapbook`           | Received/sent postcards and thank-you notes.                                |
| `/shop`                | Stamp shop using virtual chocolate coins.                                   |
| `/collection`          | Account stamp collection.                                                   |
| `/stamps`              | Practice stamp collection.                                                  |

## Accounts and clubs

| URL                                      | Purpose                                                 |
| ---------------------------------------- | ------------------------------------------------------- |
| `/auth`                                  | Sign in or create an account.                           |
| `/reset-password`                        | Password recovery flow.                                 |
| `/passport`                              | Account passport and public-facing profile.             |
| `/portrait`                              | Saved portrait/character editor.                        |
| `/taste`                                 | Private answers and reviewed public interests.          |
| `/clubs`, `/clubs/new`, `/clubs/$clubId` | Club list, creation and individual club.                |
| `/invite/open#<token>`                   | Invitation entry; the secret stays in the URL fragment. |
| `/settings`                              | Player preferences.                                     |
| `/how-it-works`                          | Game explanation.                                       |

Account pages remain reachable while signed out and display their sign-in requirement. Authorization for writes is enforced again in server functions; a client-side route check is not sufficient.

## Design-review routes

`/studio`, `/recipients`, `/wrapping` and `/album` are local design/practice previews with sample data, noindex metadata and no real-send behavior. Keep their distinction from connected account flows explicit. `/wrapping` shares the guided composer but does not deliver a gift.

## Editing a route

- Put seasonal text, choices and artwork names in `src/content/`.
- Render artwork with `Art`, portraits with `Portrait`, and sound through the existing shared engine.
- Use service/query helpers for reads and validated `*.functions.ts` server functions for account writes.
- Preserve the separation between browser-local practice data and real account data.
- File names follow the existing TanStack routing convention: `$clubId` is a dynamic segment; `clubs_.new.tsx` and `clubs_.$clubId.tsx` avoid nesting inside the club-list page.
- `src/routeTree.gen.ts` is generated. Change route files and let the router regenerate it.

See the root [README](../../README.md) for setup and [CONTRIBUTING.md](../../CONTRIBUTING.md) for verification.
