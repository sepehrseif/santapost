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
- Illustrations are webp files in `src/assets/art/`, rendered only through `<Art name>`. Why: one place to swap artwork.
- Colors, fonts and motion utilities are tokens in `src/styles.css`; components use them, not raw color classes. Why: one palette swap re-skins everything.
- Postcard text sizes use `cqw` units inside an `@container`. Why: the same card renders at any size and in the PNG export.
- Saved progress is read after mount (`useReady`), never during server render. Why: avoids hydration mismatches.

- All sound goes through one shared engine: music and buses in `src/lib/audio.ts`, effects via `play()` in `src/lib/sound.ts`, on/off and loudness rules as pure functions in `src/game/sound-rules.ts`; never create another `Audio` or `AudioContext`. Why: one player means no overlap or restarts between pages.
- Ordinary buttons get their click from the global listener in `AudioHost`; a special sound is either a `play()` call in the handler or a `data-sfx` attribute on the button or a parent. Why: no stacked sounds, and new buttons need no wiring.
- Every audio file is listed with source, licence and edits in `src/content/audio-credits.ts` and the README's "Audio sources". Why: attribution is a licence requirement.
