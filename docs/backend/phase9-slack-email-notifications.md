# Phase 9 — Slack + email notifications (backend design)

> **STATUS: DESIGN SPEC — not yet built.** Requires the project MCP
> (`spala_project_0ffc6fe6b817`) loaded in a fresh session. The exact Step
> Script for **addon calls** (Webhook POST, SMTP send) is intentionally left as
> pseudocode — resolve the real grammar via the `spala-step-script` skill +
> `addons_get`/builder context at build time, since no addon calls exist in
> this project yet. This **supersedes** the endpoint changes drafted in
> `phase8-notification-triggers.stepscript` (that draft did the DB row only;
> this one does row + Slack + email in the same place).

## Decisions (confirmed with the user, 2026-08-15)

- **Fan-out runs in the Spala backend**, not the frontend or Vercel. Secrets
  stay server-side; delivery is event-driven and fires even when no browser is
  open.
- **Slack = one team channel via an Incoming Webhook URL** (no OAuth app). The
  user pastes the webhook URL in Settings → Integrations.
- **Email = Spala SMTP addon** (transactional).
- Frontend hosts on **Vercel** (see `docs/DEPLOY-VERCEL.md`).

## Addons to install

| Addon id | Purpose |
| --- | --- |
| `webhook` | Outbound HTTP POST to the Slack Incoming Webhook URL |
| `ap-smtp` | Send transactional email |

(Confirm exact ids/config with `addons_search` / `addons_get`; `webhook` +
`ap-smtp` are what the public catalog returned.)

## Data model — `integration_settings` (owner-scoped, one row per user)

The app is owner-scoped (each user sees only their own data), so integration
settings are **per user**.

| Field | Type | Notes |
| --- | --- | --- |
| `owner_id` | ref/user | auto-stamped |
| `slack_enabled` | boolean | default false |
| `slack_webhook_url` | **secret** text | never returned to the client in plaintext |
| `email_enabled` | boolean | default false |
| `notify_email` | text (optional) | override; falls back to the user's account email |
| `on_deal_won` | boolean | default true |
| `on_deal_lost` | boolean | default true |
| `on_task_assigned` | boolean | default false (future) |
| `on_meeting_reminder` | boolean | default false (future) |
| `created_at` / `updated_at` | datetime | `now` |

> `slack_webhook_url` **must** be a secret field so `GET` never leaks it. Verify
> Spala's secret-field semantics via the `spala-auth-security` skill.

## Endpoints

```
ENDPOINT GET /api/integrations           # AUTH true
  OWNER_FIND_ONE integration_settings AS s
  # Return the row but REDACT the secret: expose `slack_configured: s.slack_webhook_url != null`
  # and NOT the URL itself. If no row exists, return sane defaults.

ENDPOINT PUT /api/integrations           # AUTH true  (upsert)
  INPUT slack_enabled boolean optional
  INPUT slack_webhook_url text optional  # only written when provided & non-empty
  INPUT email_enabled boolean optional
  INPUT notify_email text optional
  INPUT on_deal_won boolean optional
  INPUT on_deal_lost boolean optional
  # OWNER_FIND_ONE → OWNER_UPDATE if exists else OWNER_CREATE; set updated_at=now
  # Guard: only overwrite slack_webhook_url when a non-empty value is sent
  #        (so saving other prefs doesn't wipe the stored secret).
  RETURN redacted settings (as GET)

# Optional: POST /api/integrations/test  → send a "Test notification from Spala CRM"
#           to whichever channels are enabled, so users can verify setup.
```

## Delivery — extend the deal close endpoints

Replaces the phase-8 versions of `/api/deals/:id/win` and `/lose`. After the
deal is updated and the notification row is created, best-effort send to the
enabled channels. **Sending must not fail the API response** — wrap in
try/soft-guard so a bad webhook doesn't break "Mark won".

```
ENDPOINT POST /api/deals/:id/win                          # AUTH true
  INPUT stage_id number required
  OWNER_UPDATE deals WHERE id == inputs.id
    SET status='won', stage_id=inputs.stage_id, closed_at=now, updated_at=now AS deal
  OWNER_CREATE notifications
    SET title='Deal won', message=deal.name, type='deal_won',
        parent_type='deal', parent_id=deal.id, read=false, created_at=now AS n

  OWNER_FIND_ONE integration_settings AS cfg
  # --- Slack (best-effort) ---
  GUARD cfg.slack_enabled AND cfg.on_deal_won AND cfg.slack_webhook_url != null
    WEBHOOK_POST cfg.slack_webhook_url BODY { text: "🏆 Deal won: " + deal.name + " (" + deal.value + ")" }
  # --- Email (best-effort) ---
  GUARD cfg.email_enabled AND cfg.on_deal_won
    SMTP_SEND to=(cfg.notify_email OR auth.userEmail)
      subject="Deal won: " + deal.name
      body="Your deal \"" + deal.name + "\" was marked won."
  RETURN deal
```

`/lose` is the same shape with `type='deal_lost'`, `on_deal_lost`, and a 📉
message including `inputs.lost_reason`.

> `WEBHOOK_POST` / `SMTP_SEND` are **placeholders** — the real step verbs and
> argument shapes come from the addon's builder context. Look them up before
> writing.

## Slack message payload

Incoming Webhooks accept a simple JSON body: `{ "text": "…" }`. Markdown works
(`*bold*`, `<url|link>`). Start with a one-line `text`; upgrade to Block Kit
later if richer cards are wanted.

## Open questions to resolve at build time

1. **Addon call grammar** — exact Step Script verbs for Webhook POST and SMTP
   send (via `spala-step-script` skill + `addons_get`).
2. **Best-effort semantics** — how does Step Script express "try this, ignore
   failure, keep going"? If there's no soft-fail, consider firing sends from a
   **trigger/flow/task** (async) instead of inline in the endpoint, so a Slack
   outage never 500s the deal action. A model TRIGGER on `deals` UPDATE (guarded
   to won/lost transitions) reading the owner's `integration_settings` is the
   clean async option — confirm triggers can read another model + call addons.
3. **Secret redaction** — confirm a secret field is omitted from normal reads.
4. **`auth.userEmail`** availability inside the endpoint for the email fallback.
5. **parent_id number-vs-text** (carried over from phase 8).

## Frontend (this repo) — to build

- **Settings → Integrations** section: Slack (enable toggle + webhook URL field
  with a "•••• saved" masked state, "Send test" button), Email (enable toggle +
  optional address), per-event checkboxes.
- New `src/lib/spala.ts` methods: `getIntegrations()`, `updateIntegrations(body)`,
  optional `testIntegrations()` — matching the endpoints above.
- The webhook URL field posts to `PUT /api/integrations`; the GET never returns
  it, so show `slack_configured` state instead of the value.
