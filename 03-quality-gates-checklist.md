# Quality Gates Checklist

Checklist ini wajib lulus sebelum fitur dianggap siap merge/release.

## Gate 1 - Static Quality (Fast Feedback)
- Skill terkait: `react-best-practices`, `shadcn`, `ui-ux-pro-max`.
- Wajib lulus:
  - Lint tanpa error.
  - Type check tanpa error.
  - Tidak ada hardcoded secret atau credential di source.
  - Komponen UI baru mengikuti pola stateful async (loading/disabled/feedback).
- Failure policy:
  - Gagal satu item berarti PR belum bisa merge.

## Gate 2 - Security and Tenant Isolation
- Skill terkait: `verification`, `env-vars`.
- Wajib lulus:
  - Semua endpoint kritis menolak request tanpa auth valid.
  - Semua query data tenant memfilter `user_id`/`project_id`.
  - Tier checks berjalan server-side untuk project/fields API.
  - Tidak ada secret pada variabel public.
- Failure policy:
  - Setiap bypass auth/tenant dianggap blocker severity tinggi.

## Gate 3 - Functional API and Async Robustness
- Skill terkait: `verification`.
- Wajib lulus:
  - API create/update/delete mengembalikan kode status dan payload konsisten.
  - Retry request tidak menimbulkan duplikasi data tak terkontrol.
  - Webhook billing idempotent dan aman untuk duplicate event.
  - Upload endpoint memvalidasi tipe/ukuran dan menghasilkan WebP.
- Failure policy:
  - Error data corruption atau webhook non-idempotent harus diperbaiki sebelum merge.

## Gate 4 - End-to-End Critical Path
- Skill terkait: `verification`.
- Wajib lulus skenario:
  - User free register/login -> create project pertama berhasil.
  - User free create project kedua ditolak dan muncul trigger upgrade.
  - Free tier field limit ditegakkan.
  - Upgrade billing mock sukses mengubah status user ke `pro`.
  - SDK script dapat fetch konten sesuai status subscription.
- Failure policy:
  - Skenario kritis gagal berarti branch tidak layak release.

## Gate 5 - Observability and Incident Readiness
- Skill terkait: `sentry-sdk-setup`, `sentry-workflow`.
- Wajib lulus:
  - Error di frontend/server terkirim ke monitoring.
  - Endpoint upload, billing, dan fields memiliki event context memadai.
  - Alert rule aktif untuk spike error pasca deploy.
- Failure policy:
  - Tanpa observability minimum, deploy production ditunda.

## Gate 6 - Deployment Readiness
- Skill terkait: `deployments-cicd`, `bootstrap`.
- Wajib lulus:
  - Build di CI hijau.
  - Preview deployment hijau dan tervalidasi.
  - Promote menggunakan artifact yang sudah lolos test.
  - Rollback plan terdokumentasi singkat.
- Failure policy:
  - Tidak boleh direct release bila preview/test gates belum hijau.

## Merge Decision Rules
- Merge hanya jika semua gate `PASS`.
- Jika ada gate `FAIL`, status PR `changes requested`.
- Jika ada gate `RISK ACCEPTED`, harus ada persetujuan eksplisit owner dengan alasan tertulis.
