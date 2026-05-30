# ACF Everywhere App (Astro)

Baseline Astro project for ACF Everywhere SaaS MVP.

## Stack (Phase 1)
- Astro
- React integration (`@astrojs/react`)
- Tailwind CSS
- `zod` for runtime env validation

## Bootstrap Setup
1. Copy `.env.example` to `.env.local`.
2. Fill all required values, especially:
   - `SUPABASE_*`
   - `APP_WEBHOOK_SIGNING_SECRET`
   - `APP_ENCRYPTION_KEY`
3. Run dependencies install:
   - `npm install`
4. Run dev server:
   - `npm run dev`
5. Verify health endpoint:
   - `GET /api/health`

## Commands
- `npm run dev` start local server
- `npm run build` build production artifact
- `npm run preview` preview build output
- `npm run astro -- check` Astro type checks

## Phase 2 API (Tenant + Tier Guards)
- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `GET /api/v1/fields?projectId=<uuid>`
- `POST /api/v1/fields`
- `GET /api/v1/content?projectId=<uuid>`
- `POST /api/v1/publish-token`
- `POST /api/v1/import-html`
- `POST /api/webhooks/billing`

## Client Dashboard MVP
- Open `/client` for a non-technical content editing interface.
## Auto Integration Wizard MVP
- Open `/import`
- Paste simple HTML (marketing/static page style)
- Wizard auto-generates:
  - project + fields
  - `data-acf*` attributes
  - SDK script with publish token
  - modified HTML ready to copy

- Current flow still uses temporary header auth (for local bootstrapping).
- Dashboard supports:
  - Load projects
  - Pick project
  - Create field content
  - See current fields list

Current auth bootstrap uses request headers (temporary integration layer before Supabase Auth wiring):
- `x-user-id`
- `x-user-email`
- `x-user-role` (`developer` or `client`)
- `x-subscription-status` (`free` or `pro`)

## SDK Integration Pattern (HTML Static)
Use `public/sdk.js` with one script include and data attributes on editable elements:

```html
<h1 data-acf="hero_title">Default title</h1>
<img data-acf-image="hero_image" src="/fallback.jpg" alt="Hero" />
<a data-acf-link="cta_link" href="#">Open</a>

<script src="/sdk.js" data-project-token="YOUR_PUBLISH_TOKEN"></script>
```

SDK behavior:
- Single fetch to `/api/v1/content?token=...` (preferred) or `projectId` fallback
- Apply text -> `data-acf`
- Apply image src -> `data-acf-image`
- Apply link href -> `data-acf-link`

Token flow:
- Generate token from dashboard (`/client`) via "Generate Token"
- Copy snippet and paste into static HTML client page

Demo page:
- Open `/sdk-demo`

Full integration documentation:
- `docs/integration-guide.md`
