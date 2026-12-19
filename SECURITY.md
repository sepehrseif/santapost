# Security

## Reporting a concern

Please do not publish credentials, invitation tokens, private messages or a working exploit against real accounts in a public issue. Contact the repository owner privately through the contact options on [their GitHub profile](https://github.com/sepehrseif), or use GitHub’s private vulnerability-reporting option if it is available for this repository. Include the affected page/component, minimal reproduction, impact and a safe way to reproduce it with test accounts.

Avoid testing against other players. Do not send unsolicited gifts or chat messages, attempt to read private records, or spend someone else’s virtual balance while investigating.

## Configuration and trust boundaries

- The tracked `.env` has public Supabase connection settings only. Public publishable keys identify the backend; privileged access belongs in server-only secrets and database authorization rules.
- Keep `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`, mail credentials and any deployment/cron credentials out of Git, logs and `VITE_` variables. Local values belong in ignored `.env.local`; deployment values belong in the hosting secret manager.
- Real account writes require a checked user identity and validated input. Client state is not authority for memberships, gift ownership, stamp purchases or chat consent.
- Shared interest tags, private taste answers, demo state and real account records have different data boundaries. Preserve those boundaries when changing a feature.
- Invitation secrets travel in the URL fragment. Do not paste a full live invitation into an issue, log or analytics URL.

If a credential is accidentally committed, revoke/rotate it with its provider first and contact the maintainer. Removing it from the latest file alone does not remove copies from Git history. Do not rewrite shared history without coordinating the repository and connected deployment workflow.

For normal development conventions, see [CONTRIBUTING.md](CONTRIBUTING.md).
