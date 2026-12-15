<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Seasonal content (copy, option lists, artwork names) lives in `src/content/`; screens never hard-code it. Why: the club should be re-skinnable for other celebrations.
- Demo-only data lives in `src/content/samples.ts` and every use is labelled as a demo in the UI. Why: the app must never present invented people or deliveries as real.
- Game rules are pure functions in `src/game/` (`matching.ts`, `earnedStamps`) with tests in `src/test/game.test.ts`; state and persistence go through `src/game/store.ts` only. Why: rules must be testable and movable to a server.
- `src/services/interfaces.ts` holds the typed contracts for future server services; AI text goes through the `GiftWriter` interface, never a provider SDK in a screen. Why: providers stay replaceable and keys stay server-side.
- Illustrations are webp files or CDN `.asset.json` pointers in `src/assets/art/`, rendered only through `<Art name>`. Why: one place to swap artwork.
- Colors, fonts and motion utilities are tokens in `src/styles.css`; components use them, not raw color classes. Why: one palette swap re-skins everything.
- Postcard text sizes use `cqw` units inside an `@container`. Why: the same card renders at any size and in the PNG export.
- Saved progress is read after mount (`useReady`), never during server render. Why: avoids hydration mismatches.

- All sound goes through one shared engine: music and buses in `src/lib/audio.ts`, effects via `play()` in `src/lib/sound.ts`, on/off and loudness rules as pure functions in `src/game/sound-rules.ts`; never create another `Audio` or `AudioContext`. Why: one player means no overlap or restarts between pages.
- Ordinary buttons get their click from the global listener in `AudioHost`; a special sound is either a `play()` call in the handler or a `data-sfx` attribute on the button or a parent. Why: no stacked sounds, and new buttons need no wiring.
- Every audio file is listed with source, licence and edits in `src/content/audio-credits.ts` and the README's "Audio sources". Why: attribution is a licence requirement.

- Real accounts, clubs and invitations live in Lovable Cloud; the demo stays in `src/game/store.ts` on the device. Never write demo members or simulated gifts to the database, and never clear local progress on sign-in. Why: the owner requires demo and real data to stay separate.
- Signed-in state comes from `useSession()` (`src/lib/session.ts`), fed by the single auth listener in `AuthHost` (`src/components/Account.tsx`). Pages that need an account are public routes that render `<SignInNeeded redirect>`; there is no `_authenticated` layout. Why: guests must reach every page without a login wall.
- Reads run in the browser under row-level security via the query options in `src/services/account.ts`. Every write to clubs, memberships, invitations and notifications goes through a server function in `src/lib/*.functions.ts`, validated with the zod schemas in `src/lib/club-schemas.ts`, and returns `{ ok: false, code }` for refusals; screens show `trouble(code)` from `src/content/club.ts`. Why: membership and roles can only change after a server-side check.
- Club and invitation rules are pure functions in `src/lib/club-rules.ts`, tested in `src/test/club-rules.test.ts`. Why: same reason as the game rules.
- Invitation links are `/invite/open#<token>`: the secret sits after the `#`, only its SHA-256 hash is stored (`src/lib/invite-token.ts`), and it is never put in another URL, log or email link. Why: tokens must stay out of server logs and visit statistics.
- New tables get explicit column-level grants and `TO authenticated` policies, and `anon` gets nothing; helper functions used by policies live in the `private` schema. Why: this project's default grants are wide open, so access must be narrowed in every migration.
- Copy for accounts, clubs, invitations and notifications lives in `src/content/club.ts`. Why: same re-skinning rule as the seasonal content.

- Player portraits are drawn only by `<Portrait look>` (`src/components/avatar/Portrait.tsx`) from an `AvatarLook` record; options, pigments and copy live in `src/content/avatar.ts`. Why: one drawing serves every size and screen, and a saved look stays a small list of ids.
- Unapproved design previews are their own routes, unlinked from navigation, `noindex`, disallowed in `robots.txt`, with local state only and handover notes in `docs/design/`. Why: the owner reviews designs before any functionality is connected.

- Design parcels and collectible postage use `src/components/design/` with option ids and text in `src/content/`; they never award stamps or save gifts. Why: previews must stay separate from real game rules.

- Reusable decorative ink drawings live in `src/components/design/FestiveInk.tsx` and use existing palette tokens. Why: reference-inspired details need no additional generated media.
