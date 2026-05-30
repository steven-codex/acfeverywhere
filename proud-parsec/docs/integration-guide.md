# ACF Everywhere Integration Guide (Dev/Agency)

Panduan ini untuk developer atau agency yang ingin memasang ACF Everywhere ke website client tanpa bikin client menyentuh kode.

## 1) Konsep Singkat
- Dev menandai elemen HTML dengan atribut `data-acf`, `data-acf-image`, atau `data-acf-link`.
- Script `sdk.js` melakukan satu kali fetch ke API content.
- SDK mengisi konten ke DOM berdasarkan key field.

## 2) Prasyarat
- App ACF Everywhere sudah jalan.
- Kamu punya project yang berisi field konten.
- Kamu punya publish token dari dashboard (`/client`).

## 3) Generate Publish Token
1. Buka dashboard: `/client`
2. Load project dan pilih project target.
3. Klik **Generate Token**.
4. Klik **Copy Snippet**.
5. Tempel snippet tersebut ke website statis client.

Contoh snippet:

```html
<script src="https://your-acf-domain.com/sdk.js" data-project-token="YOUR_PUBLISH_TOKEN"></script>
```

## 4) Tandai Elemen yang Bisa Diedit

### Text
```html
<h1 data-acf="hero_title">Default Title</h1>
<p data-acf="hero_subtitle">Default subtitle</p>
```

### Image
```html
<img data-acf-image="hero_image" src="/fallback.jpg" alt="Hero Image" />
```

### Link
```html
<a data-acf-link="cta_url" href="#">Coba Sekarang</a>
```

## 5) Contoh Halaman Lengkap
```html
<section>
  <h1 data-acf="hero_title">Default Title</h1>
  <p data-acf="hero_subtitle">Default subtitle</p>
  <img data-acf-image="hero_image" src="/fallback.jpg" alt="Hero" />
  <a data-acf-link="cta_url" href="#">Mulai</a>
</section>

<script src="https://your-acf-domain.com/sdk.js" data-project-token="YOUR_PUBLISH_TOKEN"></script>
```

## 6) Mapping Rule (Wajib Konsisten)
- `data-acf="field_key"` -> set `textContent`
- `data-acf-image="field_key"` -> set `src`
- `data-acf-link="field_key"` -> set `href`

Field key di dashboard harus sama persis dengan atribut di HTML.

## 7) Cara Kerja API
- SDK fetch ke endpoint:
  - `/api/v1/content?token=...` (recommended)
- Sistem mengembalikan object key/value field.
- SDK apply ke semua elemen yang match key.

## 8) Best Practices
- Selalu sediakan fallback content di HTML.
- Gunakan key naming konsisten, contoh:
  - `hero_title`
  - `hero_subtitle`
  - `hero_image`
  - `cta_url`
- Pisahkan key per section supaya mudah di-maintain.
- Jangan commit publish token ke repository public.
- Kalau token bocor, regenerate token dari dashboard.

## 9) Troubleshooting

### Konten tidak berubah
- Pastikan script `sdk.js` termuat tanpa error.
- Pastikan `data-project-token` valid dan belum expired.
- Pastikan field key di HTML sama persis dengan key di dashboard.

### Image tidak berubah
- Pastikan atribut yang dipakai `data-acf-image`, bukan `data-acf`.
- Pastikan URL gambar valid.

### Link tidak berubah
- Pastikan atribut `data-acf-link` ada di elemen `<a>`.

### API error 401
- Token invalid/expired. Generate token baru dari dashboard.

## 10) Checklist Handover ke Client
- [ ] Semua elemen editable sudah pakai atribut `data-acf*`
- [ ] Script SDK terpasang di semua halaman yang perlu dinamis
- [ ] Publish token tersimpan aman di password manager tim
- [ ] Fallback content sudah oke jika API gagal
- [ ] Client sudah diajarkan edit via dashboard, bukan edit HTML
