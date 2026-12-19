# Contributing

Thanks for helping make Santa’s Surprise Club easier to use. Start with the [README](README.md) for setup and the [route guide](src/routes/README.md) for the player journeys.

## Report an issue

Include the page URL without any invitation token, the steps you took, expected and actual behavior, browser/device, and whether you used the practice demo or a signed-in account. A screenshot is helpful; hide email addresses, private letters, chat messages and account identifiers. Security issues belong in the private process in [SECURITY.md](SECURITY.md).

## Make a change

1. Create a focused branch from current `main` and describe the problem you are solving.
2. Keep the existing Christmas paper-and-ink style and use the shared components/tokens.
3. Put seasonal copy and option catalogs in `src/content/`. Keep demo fixtures in `src/content/samples.ts` and label them as practice data.
4. Keep account writes authenticated and server-side. Do not mix local demo collections into real accounts or send test gifts/messages to unsuspecting players.
5. Add or adjust meaningful regression coverage for changes to game rules, persistence, approval, identity consent or error recovery. Use disposable fixtures for account tests.
6. Run the checks appropriate to the change, then explain behavior and validation in your pull request.

```sh
npm test
npx tsc --noEmit
npm run lint
npm run build
```

ESLint includes formatting checks. The repository has older files with formatting drift; keep formatting focused on edited files instead of reformatting the whole app. A documentation-only change needs link, example and diff checks rather than new application tests.

## Important boundaries

- Use `Art` for image files/CDN pointers and `Portrait` for player looks. Do not fork the same drawing across screens.
- Keep postcard text responsive to its container so it also fits exported PNGs.
- All sound uses `src/lib/audio.ts` and `src/lib/sound.ts`; preserve saved mute, reduced-motion and browser autoplay behavior.
- AI integrations stay behind the typed service interfaces and managed server-side gateway. Never put provider credentials in client code or send private account data in test prompts.
- Database migrations and generated Supabase integrations are managed through the connected project workflow. Do not modify an applied migration or a file marked automatically generated. Record schema changes through that workflow and verify policies with isolated fixtures.
- Do not force-push or rewrite published history: the connected editor synchronizes commits. Use ordinary corrective or revert commits.
- Keep required audio attribution in both the README and `src/content/audio-credits.ts` when editing recorded sound.

Design-review pages must stay clearly labelled, separate from real account delivery, and excluded from search indexing. See [docs/README.md](docs/README.md) for architecture and historical design decisions.
