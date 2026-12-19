# Documentation

Start with the root [README](../README.md) for the current app, configuration and media attribution, [CONTRIBUTING.md](../CONTRIBUTING.md) for changes, and the [route guide](../src/routes/README.md) for URLs.

## Reading the notes

These documents record design proposals, implementation decisions and verification at particular release checkpoints. Some older notes contain temporary release gates, incomplete-feature lists or the tool’s status at that time. They are historical evidence, not the current setup guide. Check their final verification sections and current code before treating a proposal as implemented behavior. A Git backup tag is an app-code checkpoint, not a database backup.

## Product and feedback

| Topic                                  | Notes                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Demo entry and music timing            | [First-letter hints and earlier music](design/early-music-and-first-letter-hints.md)                                        |
| Gift/chat discoverability and AI entry | [Clear gift, chat and AI controls](design/clear-gifts-chat-and-ai.md)                                                       |
| Postcard rendering regression          | [Thank-you postcard repetition](design/thank-you-postcard-loop.md)                                                          |
| Guided gifting and virtual money       | [Shared gift preview and chocolate coins](design/shared-gift-preview-and-chocolate-money.md)                                |
| Portraits and Christmas characters     | [Avatar studio](design/avatar-studio.md), [character artwork and paper menu](design/christmas-characters-and-paper-menu.md) |
| Wrapping and postcards                 | [Gift wrapping](design/gift-wrapping.md), [painted gifts, ribbons and snow](design/painted-gifts-ribbon-snow.md)            |
| Stamp collections                      | [Stamp shop](design/stamp-shop.md), [stamp book and welcome gift](design/stamp-book-welcome.md)                             |
| Welcome decoration                     | [Santa flight and reindeer articulation](design/santa-welcome-flight.md)                                                    |
| Navigation                             | [Menu organization](design/menu-organization.md)                                                                            |

## Connected-account architecture and verification

- [Guided gifting implementation/status](integration/guided-gifting-status.md): Worldwide, private clubs, real delivery, tastes, AI suggestions, stamps and gift-linked chats.
- [Two-account browser checks](integration/guided-gifting-browser-check.md): what was exercised, test-data cleanup and limits of the evidence.
- [Earlier account integration history](integration/connection-status.md): the original account/collection/AI integration and its follow-up verification.
- [Account rule checks](integration/database-checks.sql) and [guided gifting checks](integration/guided-gifting-database-checks.sql): transaction-scoped fixtures/assertions intended to roll back. Read the scripts before running them and use a controlled test environment; they require privileged access.

The `*-proposal.sql` and `database-contract.sql` files are design/reference material, not an instruction to apply schema changes to production. The versioned managed migration history is in [`drizzle/migrations`](../drizzle/migrations).

## Verification limits

Local UI fixtures, automated tests, live service checks and authenticated multi-account browser tests establish different things. Individual notes identify what was actually checked. Never describe a mocked response as a live AI call, a simulated gift as a real delivery, or provider email acceptance as confirmed inbox delivery.
