# Secure Build Order Runbook

Runbook ini mengeksekusi urutan build yang aman untuk ACF Everywhere.

## Stage 0 - Bootstrap Aman (Wajib Pertama)
- Skill dipakai: `bootstrap`, `env-vars`.
- Langkah:
  - Link project deployment target.
  - Sinkronisasi env ke local file kerja.
  - Verifikasi key wajib dari template env.
  - Jalankan inisialisasi DB hanya setelah env valid.
- Exit criteria:
  - Tidak ada key wajib yang hilang.
  - Dev server dapat start tanpa config/auth error.

## Stage 1 - Backend Guards Sebelum UI
- Skill dipakai: `verification` (untuk boundary checking awal).
- Langkah:
  - Buat middleware/utility auth untuk validasi session/user.
  - Tambahkan tenant guard pada semua query: wajib filter `user_id` dan `project_id`.
  - Terapkan tier guard server-side untuk limit project/field free tier.
  - Buat endpoint webhook billing dengan idempotency key storage.
- Exit criteria:
  - Semua endpoint sensitif gagal tertutup saat unauthorized/forbidden.
  - Duplicate webhook event tidak menggandakan efek.

## Stage 2 - UI Stateful dan Aksesibel
- Skill dipakai: `ui-ux-pro-max`, `shadcn`, `react-best-practices`.
- Langkah:
  - Implement dashboard screens pakai komponen shadcn yang konsisten.
  - Tambahkan loading, disabled, toast, dan error-state untuk aksi async.
  - Tambahkan upgrade dialog saat user terkena batas tier.
  - Review aksesibilitas: contrast, focus-visible, keyboard navigation.
- Exit criteria:
  - Semua aksi submit/upload punya progress dan feedback.
  - Tidak ada aksi kritis yang silent-fail.

## Stage 3 - Observability Minimal Production
- Skill dipakai: `sentry-sdk-setup`, `sentry-workflow`.
- Langkah:
  - Integrasikan monitoring error pada frontend dan endpoint server.
  - Tambahkan tagging event untuk `project_id`, endpoint name, tier, dan action type.
  - Definisikan alert untuk error rate tinggi pada upload, billing, dan fields API.
- Exit criteria:
  - Error kritis terlapor dengan konteks tenant/action.
  - Tim bisa triage issue tanpa reproduksi manual panjang.

## Stage 4 - End-to-End Verification
- Skill dipakai: `verification`.
- Skenario wajib:
  - Register/login developer.
  - Create project pertama (allowed free).
  - Create project kedua (blocked free + upgrade trigger).
  - Create fields sampai limit free, lalu over-limit validation.
  - Upload image, verifikasi hasil format `.webp`.
  - Simulasi webhook sukses, status berubah ke `pro`.
  - SDK fetch konten dengan status free/pro dan edge-case limit.
- Exit criteria:
  - Boundary UI -> API -> DB -> UI lulus untuk skenario utama.
  - Tidak ada error blocker di log server dan monitoring.

## Stage 5 - Release Aman ke Production
- Skill dipakai: `deployments-cicd`.
- Langkah:
  - Build artifact di CI.
  - Deploy preview, jalankan checks.
  - Promote artifact yang sama ke production setelah semua gate hijau.
  - Pantau post-deploy error pada jam pertama.
- Exit criteria:
  - Release dilakukan tanpa bypass quality gate.
  - Rollback path tersedia jika error rate melewati threshold.
