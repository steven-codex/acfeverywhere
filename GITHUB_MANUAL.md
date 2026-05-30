# Push ACF Everywhere ke GitHub (Manual)

Panduan ini untuk repo root `d:\acfeverywhere` (PRD + app di folder `proud-parsec/`).

## Sebelum mulai

- Install [Git](https://git-scm.com/) dan login GitHub (browser atau `gh auth login`).
- Pastikan **tidak** ada file `.env.local` yang ter-commit (sudah di `.gitignore`).

## 1) Buat repository kosong di GitHub

1. Buka https://github.com/new
2. Repository name: misalnya `acfeverywhere`
3. **Public** atau **Private** (sesuai kebutuhan)
4. **Jangan** centang "Add a README" (biar tidak bentrok saat push pertama)
5. Create repository
6. Salin URL repo, contoh:
   - `https://github.com/USERNAME/acfeverywhere.git`

## 2) Init git di folder lokal (PowerShell)

```powershell
cd d:\acfeverywhere

git init
git branch -M main

git add .
git status
```

Cek `git status`: pastikan **tidak** ada `.env.local`, `node_modules/`, `dist/`, `.vercel/`.

Kalau ada file sensitif ter-stage, batalkan:

```powershell
git reset HEAD path/to/file
```

## 3) Commit pertama

```powershell
git commit -m "Initial commit: ACF Everywhere MVP (Astro app + docs)"
```

## 4) Hubungkan remote & push

Ganti URL dengan repo kamu:

```powershell
git remote add origin https://github.com/USERNAME/acfeverywhere.git
git push -u origin main
```

Kalau diminta login:
- Pakai **Personal Access Token** (bukan password GitHub), atau
- SSH: `git@github.com:USERNAME/acfeverywhere.git`

## 5) Verifikasi di GitHub

Di halaman repo, pastikan ada:

- `acfeverywhere.md` (PRD)
- `proud-parsec/` (source app)
- `01-skill-mapping-acf-everywhere.md`, dll.
- **Tidak** ada `node_modules`, `.env.local`, `dist/`

## Struktur yang di-push

```text
acfeverywhere/
├── acfeverywhere.md          # PRD
├── 01-skill-mapping-*.md
├── 02-secure-build-order-runbook.md
├── 03-quality-gates-checklist.md
├── GITHUB_MANUAL.md          # file ini
└── proud-parsec/             # Astro app (jalankan npm di sini)
    ├── src/
    ├── public/sdk.js
    ├── docs/
    └── package.json
```

## Setelah di GitHub

### Clone di mesin lain

```powershell
git clone https://github.com/USERNAME/acfeverywhere.git
cd acfeverywhere\proud-parsec
copy .env.example .env.local
# isi env, lalu:
npm install
npm run dev
```

### Update rutin

```powershell
cd d:\acfeverywhere
git add .
git commit -m "Deskripsi perubahan"
git push
```

## Troubleshooting

| Masalah | Solusi |
|--------|--------|
| `remote origin already exists` | `git remote set-url origin https://github.com/...` |
| `rejected (fetch first)` | Repo GitHub punya README awal → pull dulu atau hapus README di GitHub |
| File terlalu besar | Pastikan `node_modules` tidak ke-add; cek `.gitignore` |
| Push butuh auth | GitHub → Settings → Developer settings → PAT (repo scope) |

## Opsional: deploy dari GitHub

- Import repo ke [Vercel](https://vercel.com) → **Root Directory**: `proud-parsec`
- Set environment variables dari `.env.example` di dashboard Vercel
