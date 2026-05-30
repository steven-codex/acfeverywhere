# Skill Mapping ACF Everywhere

Dokumen ini menerjemahkan PRD ke skill eksekusi yang bisa dipakai langsung selama build.

## Modul: Auth dan Multi-Tenant Access
- Scope PRD:
  - Login/Register untuk developer dan akses client portal.
  - Isolasi tenant berbasis `user_id` dan `project_id`.
- Skill utama:
  - `bootstrap`: memastikan setup project, env, dan database dalam urutan aman sebelum coding auth.
  - `env-vars`: memastikan secret auth hanya di server-side env, bukan client-exposed vars.
  - `verification`: memverifikasi end-to-end flow login -> akses dashboard -> query tenant data.
- Done criteria:
  - Tidak ada endpoint yang mengembalikan data tenant lain.
  - Guard auth dan role check ada di server endpoint, bukan hanya di UI.

## Modul: Billing dan Tier Enforcement
- Scope PRD:
  - Free tier limit project/field.
  - Upgrade ke Pro melalui pembayaran.
  - Webhook billing mengubah status langganan.
- Skill utama:
  - `verification`: validasi alur upgrade, downgrade, retry webhook, dan fallback state.
  - `deployments-cicd`: memastikan gate test dan promote sebelum billing logic live.
  - `env-vars`: pemisahan webhook secret antar environment.
- Done criteria:
  - Semua tier limit dicek server-side.
  - Webhook billing idempotent dan aman terhadap duplicate event.

## Modul: Upload Image dan Optimasi WebP
- Scope PRD:
  - Upload media via endpoint Astro.
  - Konversi otomatis ke WebP dengan kompresi.
- Skill utama:
  - `verification`: cek alur upload dari UI sampai object tersimpan dengan format benar.
  - `sentry-sdk-setup`: tangkap error runtime upload/conversion.
  - `sentry-workflow`: triase issue produksi jika conversion atau upload gagal.
- Done criteria:
  - Hasil simpan selalu `.webp`.
  - Error upload terobservasi dan tidak silent fail.

## Modul: SDK Client dan API Metering
- Scope PRD:
  - Script SDK fetch content dengan `data-project-id`.
  - API harus mengecek status billing dan kuota.
- Skill utama:
  - `verification`: cek flow SDK request -> auth/limit check -> response fallback.
  - `env-vars`: pastikan API key dan token tidak bocor ke bundle publik.
  - `react-best-practices`: kurangi bug state handling pada UI yang mengonsumsi API.
- Done criteria:
  - Request di luar kuota menghasilkan response yang aman dan konsisten.
  - Tidak ada endpoint sensitif yang bypass billing check.

## Modul: Dashboard UI/UX (Developer dan Client)
- Scope PRD:
  - Dashboard interaktif, dialog upgrade, toast, loading state.
  - Aksesibilitas WCAG 2.1 dan fokus state jelas.
- Skill utama:
  - `ui-ux-pro-max`: pedoman visual premium dan struktur UX SaaS.
  - `shadcn`: komponen UI aksesibel dan konsisten.
  - `react-best-practices`: stabilitas state async dan performa komponen TSX.
- Done criteria:
  - Semua aksi async punya loading + disabled + success/error feedback.
  - Kontras, fokus, dan keyboard flow memenuhi standar aksesibilitas.

## Modul: Observability, QA, dan Release
- Scope PRD:
  - Aplikasi stabil, minim bug/error, siap production.
- Skill utama:
  - `sentry-sdk-setup` + `sentry-workflow`: monitoring dan triase issue.
  - `deployments-cicd`: preview -> test -> promote flow.
  - `verification`: validasi boundary UI -> API -> DB -> UI untuk fitur kritis.
- Done criteria:
  - Error kritis punya sinyal monitoring.
  - Rilis hanya lewat pipeline yang lulus gate kualitas.
