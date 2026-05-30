# ACF Everywhere

Micro-CMS SaaS untuk website statis — developer pasang SDK, client edit konten lewat dashboard.

## Repo layout

| Path | Isi |
|------|-----|
| [acfeverywhere.md](./acfeverywhere.md) | Product requirements (PRD) |
| [proud-parsec/](./proud-parsec/) | Astro app (MVP yang sedang dikembangkan) |
| [01-skill-mapping-acf-everywhere.md](./01-skill-mapping-acf-everywhere.md) | Skill → modul mapping |
| [02-secure-build-order-runbook.md](./02-secure-build-order-runbook.md) | Urutan build aman |
| [03-quality-gates-checklist.md](./03-quality-gates-checklist.md) | Quality gates sebelum release |
| [GITHUB_MANUAL.md](./GITHUB_MANUAL.md) | **Cara push ke GitHub manual** |

## Quick start (app)

```powershell
cd proud-parsec
copy .env.example .env.local
# isi variabel di .env.local
npm install
npm run dev
```

Buka:

- http://127.0.0.1:4321/ — home
- http://127.0.0.1:4321/client — client dashboard MVP
- http://127.0.0.1:4321/import — auto integration wizard (paste HTML)
- http://127.0.0.1:4321/sdk-demo — contoh SDK

Detail teknis: lihat [proud-parsec/README.md](./proud-parsec/README.md) dan [proud-parsec/docs/integration-guide.md](./proud-parsec/docs/integration-guide.md).

## Status MVP (ringkas)

- API projects / fields / content / billing webhook (in-memory, header auth sementara)
- SDK `public/sdk.js` + publish token
- Import wizard (paste HTML → auto tag + snippet)
- Belum production: Supabase Auth/DB persisten, upload WebP, billing live
