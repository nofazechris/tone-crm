# Deploying the Spala CRM frontend to Vercel

The frontend is a **client-rendered Next.js app** (React 19, Next 16). All data
comes from the published Spala API; there is no server runtime in this repo.
Slack/email notifications are sent by the **Spala backend** (Webhook + SMTP
addons) — not by this frontend — so Vercel only has to build and serve the app.

> This replaces the old Spala static-hosting upload (`spala-frontend.zip`). That
> path is retired; `next.config.ts` no longer uses `output: 'export'`.

## One-time setup

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Vercel: **Add New → Project → Import** this repo.
3. Framework preset: **Next.js** (auto-detected). Leave build/output settings at
   the defaults (`next build`).
4. **Environment Variables** — add for Production (and Preview if you want PR
   previews to hit the live backend):

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SPALA_BASE_URL` | `https://shared.spala.ai/p22aa4` |

   This is baked into the client bundle at build time, so **redeploy after
   changing it**. It is the public API base — no secrets go in Vercel here,
   because the Slack webhook URL and SMTP credentials live in the Spala backend.
5. **Deploy.** Every push to the production branch redeploys; PRs get preview
   URLs.

## Verifying a deploy

- Open the Vercel URL → you should land on `/login`.
- Sign in with a Spala account → dashboard loads real data.
- If data 401s or fails to load, check `NEXT_PUBLIC_SPALA_BASE_URL` is set for
  that environment and that the Spala backend is published.

## Local development

```bash
npm install
npm run dev     # http://localhost:3000
```

`.env.local` holds `NEXT_PUBLIC_SPALA_BASE_URL` for local runs.

> Gotcha: if `next dev` starts 404-ing every route, delete a stale build cache:
> `rm -rf .next` then restart. (Left over from earlier static-export builds.)

## What is NOT deployed here

Slack and email delivery is backend work in the Spala project — see
[`docs/backend/phase9-slack-email-notifications.md`](backend/phase9-slack-email-notifications.md).
The frontend only provides the **Settings → Integrations** screen where a user
configures their Slack webhook URL and email preference; the actual sending
happens server-side in Spala.
