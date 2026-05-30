Markdown
# Product Requirement Document (PRD)
## Project Name: ACF Everywhere (Micro-CMS SaaS for Static Websites)
## Core Stack: Astro (Hybrid Mode: SSR + Static)
## Version: 1.0.0 (SaaS MVP)
## Date: May 2026

---

## 1. Executive Summary & Objective
**ACF Everywhere** adalah sebuah platform Micro-CMS berbentuk **SaaS (Software as a Service)** yang memungkinkan *web developer* memberikan akses edit konten (*Content Management*) kepada *client* yang memiliki website statis (HTML/CSS/JS murni, Tailwind, Astro, dll).

Sistem ini bekerja menggunakan pendekatan **Form-to-API-to-DOM** via sebaris `<script>` tag dengan atribut khusus (contoh: `data-acf="field_name"`). Setiap aset gambar yang di-upload otomatis dikonversi menjadi `.webp` demi menjaga performa web statis tetap 100% di Google PageSpeed. 

Sebagai produk SaaS, sistem ini dilengkapi dengan fitur manajemen kuota, tingkatan paket (*Pricing Tier*), dan integrasi sistem pembayaran otomatis.

---

## 2. Tech Stack & Infrastructure (Zero-Cost SaaS Architecture)
Untuk fase awal, seluruh infrastruktur wajib memanfaatkan *Free Tier* agar biaya operasional bernilai **Rp 0** sampai mendapatkan pengguna berbayar pertama.

*   **Framework:** Astro 4.x+ (Hybrid Mode: SSR untuk Dashboard & API, Static untuk Landing Page & Pricing)
*   **UI Integration:** `@astrojs/react` (Untuk menjalankan komponen interaktif Dashboard)
*   **Styling & UI Components:** TailwindCSS & **Shadcn/ui** (Berbasis Radix UI)
*   **Database:** Supabase (PostgreSQL) — Menyediakan *free tier* database yang kuat.
*   **Auth & Storage:** Supabase Auth & Supabase Storage (Gratis up to 1GB untuk aset media).
*   **Image Processing:** `sharp` library (Node.js) di dalam Astro Server Endpoints.
*   **Payment Gateway / Billing:** Stripe Billing atau Midtrans (Sandbox mode untuk Rp 0 awal, hanya dicharge komisi per transaksi saat live).
*   **Deployment:** Vercel atau Netlify via Astro Adapter (Free Hobby Tier).

---

## 3. SaaS Business Rules & Tier Limits (MVP Model)

Aplikasi akan dibagi menjadi 2 paket untuk memicu konversi ke pengguna berbayar:

| Fitur | Free Tier (Rp 0) | Pro Tier (Berbayar) |
| :--- | :--- | :--- |
| **Harga** | Rp 0 / Selamanya | Rp 99.000 - Rp 149.000 / Bulan |
| **Jumlah Project/Web** | Maksimal 1 Project | Unlimited Project |
| **Jumlah Fields per Web** | Maksimal 10 Fields | Unlimited Fields |
| **Storage Konten & Media** | Maksimal 100 MB | Up to 10 GB |
| **Auto-Convert WebP** | Ya (Ditandai watermark/limit 100 images/bln) | Ya (Tanpa Batasan / Unlimited) |

---

## 4. Core Feature Requirements

### 4.1 SaaS Landing Page & Pricing Table
*   Halaman depan publik yang profesional, menjelaskan cara kerja produk, fitur Auto-WebP, dan tabel harga (*Pricing Package*).
*   Tombol "Get Started" di paket Free akan mengarahkan ke halaman Register. Tombol "Upgrade to Pro" akan langsung mengarahkan ke gerbang pembayaran setelah user login.

### 4.2 Developer Dashboard (Multi-Tenant Workspace)
*   **Authentication:** Login/Register menggunakan Supabase Auth (Mendukung konfirmasi email).
*   **SaaS Billing Management:** Halaman khusus untuk melihat status langganan saat ini (Free/Pro) dan tombol untuk Upgrade atau Cancel Subscription.
*   **Project & Schema Builder:** CRUD Project dan Fields dengan validasi kuota backend. Jika user berada di *Free Tier* dan mencoba membuat project ke-2, sistem akan memunculkan modal ajakan upgrade (Shadcn Dialog).

### 4.3 Client Dashboard (White-Label Portal)
*   Halaman minimalis khusus untuk *client* melakukan input teks dan *drag-and-drop* gambar.
*   Developer bisa menyembunyikan menu-menu billing/SaaS ketika *client* masuk menggunakan *Client Access Token* atau akun sub-user.

### 4.4 Image Optimization Engine
*   Astro Server Endpoint (`/src/pages/api/upload.ts`) memproses gambar via `sharp`: mengompres kualitas ke 80% dan mengubah paksa format menjadi `.webp` sebelum disimpan ke Supabase Storage.

### 4.5 Client-Side JavaScript SDK & API Metering
*   Script ringan diletakkan di file HTML statis *client*:
```html
    <script src="[https://acfeverywhere.com/sdk.js](https://acfeverywhere.com/sdk.js)" data-project-id="YOUR_PROJECT_ID"></script>
    ```
*   Astro API Route (`/api/v1/fields.ts`) wajib melakukan pengecekan status *billing* project tersebut di database. Jika masa aktif Pro habis atau kuota Free terlampaui, API akan mengembalikan data default atau memblokir sementara request gambar.

---

## 5. UI/UX Design & Accessibility Guidelines
*Wajib diikuti secara ketat oleh AI Agent memanfaatkan framework desain internal dan eksternal.*

*   **Typography & Colors:** Menggunakan Google Font **Poppins**. Menggunakan tema *Neutral Zinc/Slate* dari TailwindCSS (`bg-white`, `text-zinc-900`, `border-zinc-200`). Hindari warna gradasi norak.
*   **SaaS UX Elements:**
    *   **Upgrade Triggers:** Gunakan *Shadcn AlertDialog* yang didesain cantik dan persuasif ketika user membentur limitasi kuota gratisan.
    *   **Stateful Buttons:** Tombol wajib menampilkan *loading spinner* dan berstatus *disabled* saat proses registrasi, pembayaran, maupun upload media.
    *   **Toast Notifications:** Muncul notifikasi instan saat transaksi sukses, skema disimpan, atau konten berhasil di-*publish*.
*   **WCAG 2.1 Compliance:** Rasio kontras teks minimum wajib 4.5:1 untuk teks normal. Semua elemen interaktif (Input, tombol, select) wajib memiliki status fokus yang jelas (`focus-visible:ring-2 focus-visible:ring-zinc-950`).

---

## 6. Database Schema (SaaS / Multi-Tenant Postgres)

### 6.1 Table: `users`
*   `id`: UUID (Primary Key)
*   `email`: String
*   `role`: String ('developer' | 'client')
*   `subscription_status`: String ('free' | 'pro')
*   `subscription_id`: String (Stripe/Midtrans Order ID)
*   `created_at`: Timestamp

### 6.2 Table: `projects`
*   `id`: UUID (Primary Key)
*   `user_id`: UUID (Foreign Key ke `users.id`)
*   `name`: String
*   `api_key`: UUID / Secure String

### 6.3 Table: `fields` & `content`
*(Tetap menggunakan relasi `project_id` agar data antar tenant/user SaaS terisolasi dengan aman).*

---

## 7. Agent Execution Guide (skills.sh Deployment)

### 7.1 Required Skills Pre-installation
Sebelum menulis kode pertama, jalankan perintah instalasi skill (termasuk modul UI/UX kustom) berikut di terminal lingkungan `skills.sh`:
```bash
npx skills add vercel-react-best-practices
npx skills add [https://github.com/nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) --skill ui-ux-pro-max
7.2 Main Instruction Prompt for the Agent
"Act as a Senior SaaS Fullstack Engineer. Read this entire PRD document carefully. Build the 'ACF Everywhere' SaaS application strictly using Astro (Hybrid Mode), React integration, TailwindCSS, Shadcn/ui, and Supabase.

Absolute Rules for Execution:

Enforce UI/UX Pro Max Skill: You must strictly inject the rules and layout parameters from the pre-installed ui-ux-pro-max skill. Every interface component, layout alignment, typography scaling (Poppins), and micro-interaction must represent high-end, premium SaaS standards. No sloppy AI-generated styles.

Implement SaaS Logic First: You must enforce the Tier Limits described in Section 3. Write server-side checks in Astro API routes to prevent Free tier users from creating more than 1 project or 10 fields.

Payment Webhook Ready: Create an API route /api/webhooks/billing that handles mock payment success signals to switch a user's subscription_status from 'free' to 'pro'.

Asynchronous Robustness: Every single interactive React button that triggers an Astro API call or upload must handle states gracefully (Show loader spinner, disable the button, and trigger a success/error Shadcn Toast notification).

No Placeholders: Write complete, functional Astro Server Endpoints and complete React frontend logic. Do not write '// TODO: implement later' comments."