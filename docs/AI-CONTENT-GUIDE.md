# Panduan konten PRCUISA untuk AI

Panduan ini untuk asisten AI (Claude, ChatGPT, Gemini, Copilot, dll.) yang diminta membuat atau mengubah **artikel, infografis, cover, carousel, kalender konten dan link affiliate** di repo `prcuisa/prcuisa-page`. Untuk manusia yang memakai CMS, lihat [`docs/CMS.md`](CMS.md).

Baca bagian **Aturan wajib** dulu, lalu bagian yang sesuai tugasmu.

---

## 1. Gambaran singkat

- **Stack:** Next.js 14 (App Router), Tailwind, Keystatic (CMS berbasis file di GitHub), Satori/`next/og` untuk gambar sosial, deploy di Vercel.
- **Situs:** `https://prcuisa.com`. Blog di `/blog`, kategori di `/blog/kategori/info-teknologi` dan `/blog/kategori/tips-trik`.
- **Semua konten adalah file di repo.** Mengubah konten = mengubah file lalu membuat PR. Setelah merge ke `main`, Vercel deploy dalam ±1–2 menit.
- **Audiens utama: Indonesia.** Versi Bahasa Indonesia adalah versi utama yang dibaca dan dibagikan. Versi English boleh lebih ringkas.

| Apa | Lokasi |
|---|---|
| Artikel (versi English, sekaligus pemegang metadata) | `content/posts/<slug>.mdoc` |
| Terjemahan Bahasa Indonesia | `content/posts-id/<nama-file>.mdoc` |
| Cover artikel (transparan) | `public/assets/blog/ill-<slug>.webp` |
| Cover versi opaque (preview link, Story) | `public/assets/blog/share/ill-<slug>.webp` |
| Infografis dan gambar di dalam artikel | `public/assets/blog/content/` |
| Foto produk affiliate | `public/assets/blog/products/` |
| Carousel buatan sendiri | `content/carousels/<slug>.json` |
| Ilustrasi slide carousel | `public/assets/carousels/` |
| Kalender konten | `content/calendar.json` |
| Skema semua field CMS | `keystatic.config.ts`, `lib/article-schema.ts` |
| Alat gambar | `scripts/tools/cover.py`, `scripts/tools/infographic.py` |

---

## 2. Aturan wajib

1. **Mulai sebagai draft.** Artikel baru selalu `draft: true`. Jangan pernah menerbitkan (mengubah ke `draft: false`) kecuali pemilik meminta.
2. **Jangan merge PR, jangan push ke `main`** tanpa kata "merge" atau izin eksplisit dari pemilik. Kerjakan di branch, buat PR, kirim ringkasan + screenshot.
3. **Fakta harus benar.** Topik teknologi, keuangan, pajak dan hukum berubah cepat. Tulis angka, aturan dan nama menu hanya kalau yakin; kalau bisa berubah, sebutkan tahunnya dan arahkan ke sumber resmi (misalnya ojk.go.id, pajak.go.id, faq.whatsapp.com). Jangan mengarang statistik, kutipan, harga atau fitur.
4. **Link affiliate hanya dari pemilik.** Jangan membuat, menebak atau mengganti link affiliate. Pakai persis link yang diberikan pemilik. Link "Bagikan" biasa (misalnya berisi `utm_campaign=client_share`) **bukan** link affiliate; tanyakan dulu.
5. **Tidak ada link ke artikel yang belum terbit.** Link internal hanya ke artikel yang sudah terbit atau yang tanggal terbitnya **lebih awal** dari artikel yang sedang ditulis. Kalau tidak, pembaca mendapat 404.
6. **Jangan menyalin konten orang lain.** Tulis dengan kata-kata sendiri. Gambar harus buatan AI, buatan sendiri, atau dari pemilik.
7. **Tidak ada rahasia di repo.** Token, API key, password dan email pribadi tidak boleh masuk ke file atau commit.
8. **Topik YMYL** (uang, investasi, pinjaman, pajak, kripto, kesehatan) wajib memakai field `disclaimer` (lihat §3.2) dan nada hati-hati: jangan menjanjikan hasil, jangan menyuruh membeli atau meminjam.
9. **Ikuti format file persis.** Keystatic membaca front matter YAML dan Markdoc; format yang salah membuat CMS dan build gagal.

---

## 3. Membuat artikel

### 3.1 Alur kerja

1. Cek `content/calendar.json`: apakah topik sudah ada? Pakai tanggal, keyword dan catatan di sana.
2. Tentukan **slug**: huruf kecil, angka dan tanda minus, pendek, sesuai keyword Indonesia. Contoh: `cek-hp-bekas-imei`. Jangan ganti slug setelah terbit.
3. Buat cover (§4.1) dan 1 infografis (§4.2).
4. Tulis `content/posts/<slug>.mdoc` (English + metadata) dan `content/posts-id/<slug>.mdoc` (Indonesia, lengkap).
5. Tautkan item kalender ke artikel (§6).
6. Jalankan pemeriksaan (§8), buat PR.

### 3.2 Front matter artikel (`content/posts/<slug>.mdoc`)

```yaml
---
title: 'Buying a used phone? Check the IMEI and these things before you pay'
excerpt: >-
  Satu sampai dua kalimat, 120–160 karakter ideal, maksimal 320. Tampil di daftar
  blog, Google dan saat link dibagikan.
draft: true
autoPublish: true
publishedAt: '2027-01-22'
featured: false
disclaimer: finance
category: tips
cover: /assets/blog/ill-cek-hp-bekas-imei.webp
coverAlt: 'Illustration of a used phone with a magnifying glass over its IMEI number'
tags:
  - HP bekas
  - IMEI
seoTitle: 'Buying a Used Phone in Indonesia? Check the IMEI First'
seoDescription: >-
  120–160 karakter untuk Google.
---
```

| Field | Aturan |
|---|---|
| `title` | Pakai kutip tunggal. Kutip tunggal di dalam teks ditulis dua kali: `'It''s'`. |
| `excerpt`, `seoDescription` | Pakai `>-` dan indentasi 2 spasi. **Jangan memotong kata bertanda minus di akhir baris** (misalnya `menit-` lalu `menit` di baris berikutnya), karena baris digabung dengan spasi dan hasilnya jadi `menit- menit`. |
| `draft` | Selalu `true` untuk artikel baru. |
| `autoPublish` | `true` = terbit otomatis pukul 06:00 WIB pada `publishedAt` (§7). Hilangkan atau `false` kalau pemilik ingin menerbitkan manual. |
| `publishedAt` | Format `'YYYY-MM-DD'`, pakai kutip. |
| `featured` | `true` hanya kalau pemilik minta artikel dipasang di atas. |
| `disclaimer` | Hilangkan kalau tidak perlu. Pilihan: `finance`, `crypto`, `health`. |
| `category` | `info` (📡 Info Teknologi: kabar, penjelasan, perbandingan) atau `tips` (⚡ Tips & Trik: cara-cara). Hilangkan kalau tidak masuk keduanya. |
| `cover` | Path cover transparan. |
| `coverAlt` | Deskripsi cover dalam bahasa Inggris, untuk pembaca layar dan Google. |
| `tags` | 2–4 topik singkat. Pakai tag yang sudah ada kalau cocok (cek `grep -h "^  - " content/posts/*.mdoc \| sort \| uniq -c`). |
| `seoTitle` | Opsional, maksimal ±60 karakter. |
| `updatedAt` | Opsional, `'YYYY-MM-DD'` kalau merevisi artikel lama. |

### 3.3 Front matter terjemahan (`content/posts-id/<slug>.mdoc`)

```yaml
---
title: 'Beli HP bekas? Cek IMEI dan 5 hal ini sebelum bayar'
article: cek-hp-bekas-imei
excerpt: >-
  Ringkasan versi Indonesia.
seoTitle: 'Beli HP Bekas? Cara Cek IMEI dan Checklist Sebelum Bayar'
seoDescription: >-
  Deskripsi Google versi Indonesia.
---
```

- `article` = slug artikel di `content/posts`. Cover, tag, tanggal, kategori, disclaimer dan status draft ikut artikel itu.
- Nama file bebas, tapi samakan dengan slug supaya mudah dicari.
- Versi Indonesia tampil di `/blog/<slug>/id`.

### 3.4 Gaya tulisan (versi Indonesia)

- **Santai tapi rapi**, sapaan **"kamu"**. Boleh kata sehari-hari ("bikin", "aja", "nih") secukupnya. Hindari bahasa alay, singkatan chat, dan emoji di badan artikel.
- **Paragraf pembuka 2–3 kalimat:** masalah yang dirasakan pembaca, lalu janji solusinya. Kalimat pertama juga dipakai sebagai kutipan di carousel otomatis, jadi buat menarik.
- **Langsung ke solusi.** Tanpa basa-basi, tanpa "di era digital ini".
- **Panjang:** 400–900 kata untuk versi Indonesia. Versi English boleh 150–400 kata (ringkasan yang tetap berguna, diakhiri "The full version is available in Indonesian.").
- **Struktur:** H2 (`##`) untuk bagian utama, H3 (`###`) untuk langkah atau sub-bagian. Minimal 3 heading supaya daftar isi muncul. Akhiri dengan `## Kesimpulan` yang merangkum langkahnya dalam 2–3 kalimat.
- **Tebalkan** kata kunci dan nama menu, misalnya **Setelan > Akun > Verifikasi dua langkah**. Pakai tanda `>` untuk jalur menu.
- **Angka dan satuan:** `Rp1.519.000`, `0,1 persen`, `20 sampai 80 persen`, `1600 × 900`.
- **Jangan pakai tanda pisah panjang (—).** Pakai titik, koma atau titik dua.
- **Istilah asing** yang umum (WiFi, OTP, eSIM, update) tidak perlu dimiringkan.

### 3.5 Komponen di dalam artikel (Markdoc)

Gambar biasa:

```markdown
![Alt text yang menjelaskan isi gambar](/assets/blog/content/info-cek-hp-bekas-imei.webp)
```

Callout (`tone`: `note`, `tip`, `warning`, `danger`):

```markdown
{% callout tone="tip" title="Satu setelan yang mencegah semuanya" %}
Isi callout, boleh **tebal** dan [link](/blog/contoh/id).
{% /callout %}
```

Tombol ajakan (tambahkan `sponsored=true` untuk link referral yang tidak terdeteksi otomatis):

```markdown
{% button label="Coba demo Celengan" href="https://cashflow.prcuisa.com/?demo" /%}
```

Kartu produk affiliate (boleh banyak dalam satu artikel, taruh di bagian yang membahas produknya):

```markdown
{% product
   name="KUCADI meja kerja elektrik (standing desk)"
   price="Rp1.519.000"
   description="Satu sampai dua kalimat alasan merekomendasikan."
   badge="Elektrik"
   image="/assets/blog/products/kucadi-standing-desk.webp"
   shopee="https://s.shopee.co.id/xxxx" /%}
```

- `tokopedia` dan `shopee` opsional; tombol yang linknya kosong tidak muncul.
- `badge` 1 kata (maksimal ±12 karakter), tampil sebagai label di atas nama produk.
- `image` persegi 800 × 800 WebP di `public/assets/blog/products/`.
- Tambahkan kartu yang sama di versi English (`name`/`description`/`badge` dalam bahasa Inggris) dan Indonesia.

YouTube dan HTML mentah:

```markdown
{% youtube url="https://www.youtube.com/watch?v=xxxx" caption="Opsional" /%}
{% html code="<iframe ...></iframe>" /%}
```

### 3.6 Link

- Link internal versi Indonesia: `/blog/<slug>/id`. Versi English: `/blog/<slug>`.
- Lihat aturan wajib nomor 5: hanya ke artikel yang sudah atau lebih dulu terbit.
- Link ke Tokopedia, Shopee, Lazada, Blibli, `invol.co`, `amzn.to` atau URL berisi `?ref=`, `?aff_id=`, `/ref/` otomatis ditandai affiliate (`rel="sponsored nofollow"`) dan artikel menampilkan pemberitahuan affiliate.
- Link ke produk PRCUISA sendiri (cashflow.prcuisa.com, code.prcuisa.com, dll.) boleh dan dianjurkan kalau relevan.

### 3.7 Supaya carousel otomatisnya bagus

Setiap artikel yang terbit otomatis mendapat carousel Instagram/TikTok (maks. 10 slide) di `/carousel/blog-<slug>` dan `/carousel/blog-<slug>-id`. Susunannya:

cover (cover + judul + ringkasan) → kalimat pembuka sebagai kutipan → **satu slide per H2** → callout jadi slide tips → ajakan baca artikel.

- Isi tiap H2 dimulai dengan **daftar bernomor** (jadi slide langkah), **daftar biasa atau tabel** (jadi checklist), atau paragraf pendek yang kuat.
- Format daftar `**Judul singkat**: penjelasan` tampil dengan judul tebal di slide.
- Judul H2 pendek (≤ 6 kata) dan jelas.
- Tag artikel jadi hashtag.

---

## 4. Gambar

Warna brand: latar `#0B1112`, cyan `#00E5FF`, lime `#C8F169`, teal `#009AA5`. Font: Space Grotesk (judul) dan Inter (teks), file di `lib/fonts/`.

### 4.1 Cover artikel

1. **Buat ilustrasi dengan AI gambar** (vidIQ, Figma AI, Gemini, dll.) memakai gaya yang sama dengan cover lain:

   > Isometric flat vector illustration of `<subjek, misalnya: a smartphone with a magnifying glass over its IMEI number and a checklist>`, centered composition, on a solid near-black background #0B1112, cyan #00E5FF and lime #C8F169 neon glow accents, soft shadows, clean modern tech style, no text, no letters, no logos, 16:9.

   Cek semua cover yang ada di `public/assets/blog/ill-*.webp` supaya subjek dan komposisi **tidak mirip** dengan cover lain.
2. **Jadikan transparan dan pas di kanvas:**

   ```bash
   pip install scipy   # sekali saja
   python3 scripts/tools/cover.py ./hasil-ai.png cek-hp-bekas-imei
   ```

   Hasilnya `public/assets/blog/ill-<slug>.webp` (transparan) dan `public/assets/blog/share/ill-<slug>.webp` (opaque untuk preview link dan Story).
3. **Lihat hasilnya** di atas latar terang dan gelap. Kalau bagian subjek ikut bolong, ilustrasinya terlalu gelap di tepi: buat ulang dengan subjek yang lebih terang.

### 4.2 Infografis

Satu infografis per artikel, berisi inti artikel (langkah, checklist atau perbandingan). Dibuat dengan kode supaya teksnya tajam dan ejaannya benar.

```bash
python3 scripts/tools/infographic.py spec.json public/assets/blog/content
```

Contoh `spec.json` lengkap ada di `scripts/tools/infographic.example.json`. Tiga tipe:

```json
{
  "info-<slug>": {
    "kicker": "Label kecil di atas",
    "title": "Judul infografis, satu baris kalau bisa",
    "type": "steps",
    "cols": 2,
    "items": [
      { "h": "Judul langkah", "b": "Penjelasan satu kalimat." },
      { "h": "Langkah peringatan", "b": "…", "tone": "warn" }
    ],
    "foot": "Catatan kaki singkat"
  }
}
```

- `steps`: kotak bernomor. `tone` opsional: `warn` (tanda seru), `bad` (silang), `ok` (centang).
- `checks`: semua kotak bercentang; pakai `"tone": "bad"` untuk larangan.
- `table`: tambahkan `"head": ["", "Kolom A", "Kolom B"]`, lalu `items` berisi baris (array string). `firstCol` (0–1) mengatur lebar kolom pertama.
- 4–6 item paling enak dibaca. Judul tidak boleh menyebut jumlah yang berbeda dari jumlah item.
- Nama file: `info-<slug>.webp`. Pasang di artikel setelah paragraf pembuka atau di bagian yang paling relevan, dengan alt text yang menjelaskan isinya.
- Selalu buka gambar hasilnya dan periksa teks yang terpotong atau keluar kotak.

### 4.3 Foto produk

Foto dari pemilik (screenshot toko). Potong persegi di tengah, perkecil ke 800 × 800, simpan WebP kualitas ±85 di `public/assets/blog/products/<merek-produk>.webp`.

---

## 5. Carousel Instagram dan TikTok

### 5.1 Pakai carousel otomatis dulu

Artikel yang terbit sudah punya carousel otomatis (§3.7). Buat carousel sendiri hanya kalau pemilik minta, atau untuk konten sosial tanpa artikel.

### 5.2 Carousel buatan sendiri (`content/carousels/<slug>.json`)

```json
{
  "title": "Metode 50/30/20 untuk gaji Indonesia",
  "project": "celengan",
  "lang": "id",
  "accent": "",
  "slides": [
    { "discriminant": "cover", "value": { "eyebrow": "Keuangan keluarga", "heading": "Gaji habis sebelum akhir bulan?", "body": "Coba metode 50/30/20.", "art": "/assets/carousels/ill-anggaran-cover.webp" } },
    { "discriminant": "list", "value": { "eyebrow": "Pembagiannya", "heading": "Bagi penghasilan jadi 3", "points": ["50% kebutuhan", "30% keinginan", "20% tabungan"] } },
    { "discriminant": "steps", "value": { "eyebrow": "Mulai minggu ini", "heading": "3 langkah", "steps": ["Catat gaji", "Pisahkan rekening", "Cek tiap minggu"] } },
    { "discriminant": "stat", "value": { "value": "Rp1 jt", "label": "Ditabung dari gaji Rp5 juta", "body": "Penjelasan singkat." } },
    { "discriminant": "note", "value": { "tone": "tip", "heading": "Judul tips", "body": "Isi tips." } },
    { "discriminant": "quote", "value": { "body": "Satu kalimat kuat." } },
    { "discriminant": "cta", "value": { "heading": "Coba gratis", "body": "Ajakan singkat.", "link": "cashflow.prcuisa.com" } }
  ],
  "caption": "Caption Instagram. Link dan hashtag ditambahkan otomatis saat disalin.",
  "hashtags": ["keuanganpribadi", "tipsmenabung"],
  "linkedin": "",
  "videoIdea": ""
}
```

- Jenis slide: `cover`, `text` (heading + body), `quote`, `list` (maks. 5 poin), `steps` (maks. 4 langkah), `image` (screenshot: heading, caption, image), `stat`, `note`, `cta`. Semua punya `art` opsional (ilustrasi transparan di `public/assets/carousels/`).
- `project`: slug dari `content/projects.json` (atau `""`). Mengisi screenshot, warna dan link default.
- `article` (opsional, hilangkan kalau tidak dipakai): slug artikel yang carousel otomatisnya **diganti** carousel ini (pada bahasa `lang`).
- `accent`: `""` = warna project.
- 5–8 slide ideal. Slide 1 adalah hook: pendek, bikin penasaran. Slide terakhir selalu `cta`.
- Teks slide sangat pendek: heading ≤ 8 kata, poin ≤ 10 kata.
- `videoIdea`: opsional, ide cerita video pendek (siapa, di mana, masalah, twist, akhir bahagia). Kosong = cerita bawaan.
- Hasilnya bisa dilihat di `/carousel/<slug>` (perlu login Studio).

---

## 6. Kalender konten (`content/calendar.json`)

```json
{
  "date": "2027-01-22",
  "title": "Beli HP bekas? Cek IMEI dan 5 hal ini sebelum bayar",
  "type": "article",
  "pillar": "Tips & Trik",
  "status": "writing",
  "keyword": "cek imei hp bekas",
  "article": "cek-hp-bekas-imei",
  "carousel": null,
  "notes": "Hook TikTok, sumber, catatan untuk penulis."
}
```

- `type`: `article` atau `social`.
- `affiliate` (opsional): program affiliate yang dipakai, misalnya `"Shopee Affiliate"`. Hilangkan kalau tidak ada.
- `pillar`: salah satu dari `Info Teknologi`, `Tips & Trik`, `QR & UMKM`, `Keuangan keluarga`, `Kripto & trading`, `Coding & tablet`, `Website & hosting`, `AI & produktivitas`, `Gadget & setup`, `Build log`.
- `status`: `idea` → `writing` (draft ada) → `ready` (terbit, siap diposting; diisi otomatis oleh auto-publish) → `posted` (sudah diposting ke IG/TikTok).
- Saat menulis draft untuk item kalender: isi `article` dengan slug dan ubah `status` ke `writing`. Samakan `publishedAt` artikel dengan `date`.
- Ide baru: tambahkan item `idea` dengan `article: null`. Simpan file dengan indentasi 2 spasi dan karakter Unicode apa adanya (tanpa `\uXXXX`).

---

## 7. Alur terbit, review dan notifikasi

1. Draft dengan `autoPublish: true` dan `publishedAt` di masa depan.
2. **Pratinjau** di `prcuisa.com/preview/<slug>` dan `/preview/<slug>/id` (hanya untuk yang login Studio, tidak diindeks).
3. **H-1, ±19:00 WIB:** workflow *Telegram review reminder* mengirim pengingat ke pemilik dengan tombol Review, Edit/tunda dan Terbitkan sekarang.
4. **Hari H, ±06:00 WIB:** workflow *Auto-publish scheduled articles* mengubah `draft` ke `false`, menghapus `autoPublish`, mengubah status kalender ke `ready`, commit, dan push. GitHub sering memulai jadwal berjam-jam lebih lambat, jadi workflow dijadwalkan tiap jam dan baru menerbitkan mulai 06:00 WIB; pengingat Telegram dibatasi sekali sehari lewat Actions cache.
5. Setelah live, Telegram mengirim pesan **Saatnya posting** dengan tombol Baca, Carousel & caption, Prompt video dan Kalender.
6. Terbit manual sekarang: *Actions → Auto-publish scheduled articles → Run workflow* dengan input `slug`.

Skrip terkait: `scripts/auto-publish.mjs`, `scripts/telegram-review.mjs`, `scripts/telegram-article-live.mjs`, `scripts/lib/posts.mjs`, `scripts/lib/telegram.mjs`. Uji tanpa mengirim apa pun:

```bash
DRY_RUN=true TODAY=2027-01-21 node scripts/telegram-review.mjs
DRY_RUN=true TODAY=2027-01-22 node scripts/auto-publish.mjs
```

---

## 8. Pemeriksaan sebelum PR

```bash
npm ci                 # kalau node_modules belum ada
npx tsc --noEmit       # tipe
npx next build         # build penuh; draft tidak boleh muncul di /blog, tapi ada di /preview
```

- Jalankan `npx next dev` lalu buka `/preview/<slug>` dan `/preview/<slug>/id` (di mode development tidak perlu login). Ambil screenshot desktop dan HP (lebar 390 px).
- Cek semua link internal mengarah ke artikel yang ada dan sudah/lebih dulu terbit.
- Cek gambar: cover transparan bagus di latar terang dan gelap, infografis tidak ada teks terpotong.
- Cek front matter: kutip tunggal, `>-`, tanggal berkutip, tidak ada kata terpotong di akhir baris.

---

## 9. Git dan PR

- Kerjakan di branch fitur dari `main` terbaru. Satu PR untuk satu tugas.
- Pesan commit dan judul PR boleh bahasa Indonesia, jelas apa yang berubah.
- Deskripsi PR: ringkasan, daftar file/artikel, cara dicek, dan sumber gambar (AI apa yang dipakai).
- Kirim screenshot ke pemilik, lalu **tunggu** sampai pemilik bilang "merge".

---

## 10. Checklist cepat artikel baru

- [ ] Slug pendek sesuai keyword, belum dipakai
- [ ] `content/posts/<slug>.mdoc`: `draft: true`, `autoPublish`, `publishedAt`, `category`, `cover`, `coverAlt`, `tags`, SEO, `disclaimer` kalau YMYL
- [ ] `content/posts-id/<slug>.mdoc`: `article: <slug>`, isi lengkap gaya santai
- [ ] Cover transparan + versi share (subjek beda dari cover lain)
- [ ] 1 infografis `info-<slug>.webp` terpasang dengan alt text
- [ ] Minimal 3 heading H2, kesimpulan di akhir, callout bila perlu
- [ ] Link internal hanya ke artikel yang sudah/lebih dulu terbit
- [ ] Link affiliate hanya dari pemilik, kartu produk di versi EN dan ID
- [ ] Item kalender: `article` terisi, `status: writing`
- [ ] `tsc`, `next build`, pratinjau dicek, screenshot dikirim
- [ ] PR dibuat, tunggu "merge"
