# QR Menu Analytics — EU setup and transport draft

Project: PostHog EU Cloud, ID 404478 (owner-provided Settings screenshot, 2026-12-17). Project write-only token received; intentionally omitted from this preparatory branch. Configure it when the reviewed integration is ready. Confirm no paid billing and rename the project before rollout.

## Scope
This branch adds an isolated, disabled-by-default event transport and synthetic tests. No script tag, SDK, UI, data collection, live request, or deployment is included. The public menu is unchanged.

## Event contract
| Event | Payload (in addition to language) | Meaning |
|---|---|---|
| menu_open | category | First instrumented view after consent, not necessarily total QR scans |
| language_change | previous_language | Explicit language transition |
| category_view | category | Active menu section |
| product_view | product_id, category | Define sustained visible impression in later UI integration; not a purchase |
| delivery_click | platform, active_seconds | Outbound intent, not an order |
| menu_active_time | active_seconds | Visible active elapsed time after consent |

Stable product IDs must come from an approved mapping, never from a text input. Categories currently match the existing menu navigation. The transport strips all unlisted properties, uses an ephemeral per-consent ID (pseudonymous, not proof of anonymity), disables GeoIP enrichment and person profiles, sends no cookies or referrer, and does not load an SDK. Direct network requests still expose network metadata to the recipient; EU region alone does not establish Turkish KVKK compliance.

## Release gates
- Confirm free billing and EU project name/region.
- Review privacy disclosure, cross-border transfers and retention for KVKK; disable replay, unnecessary AI and optional tracking in project settings where appropriate.
- Provide equally prominent accept/reject and withdrawal controls in TR/EN/AR, without blocking menu or collecting pre-consent events.
- Integrate only explicit events; define active time, unique per-page counts, stable product ID mapping and visibility thresholds.
- Test in isolated preview with mock transport before one clearly labeled synthetic end-to-end event, confirm ingestion, network headers, privacy settings and no tracking before consent/after withdrawal.
- Production rollout requires separate review. Do not infer language as nationality, or delivery clicks as orders. No POS or personal customer information.
- Verify free billing and usage; cap of 150 attempted events per grant is a client safeguard, not a project-wide quota.
- Direct API uses the supported legacy capture endpoint; verify CORS and successful ingestion in the browser before release and review migration to v1 when appropriate.

Run `node --test tests/analytics-transport.test.cjs` (seven mock-only tests). No production request performed.

References: https://posthog.com/docs/api/capture-v1 ; https://posthog.com/docs/settings/projects ; https://posthog.com/pricing
