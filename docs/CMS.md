# PRCUISA CMS

**PRCUISA Studio**: dashboard untuk mengedit isi website tanpa menyentuh kode, di **https://prcuisa.com/keystatic**

Cara kerjanya: kamu login dengan GitHub → edit → klik **Save**. Setiap Save menjadi satu commit
ke branch `main`, lalu Vercel otomatis deploy ulang (sekitar 1 menit). Tidak ada database;
semua konten tersimpan sebagai file JSON di folder `content/`, dan website tetap statis serta cepat.

> Panduan untuk asisten AI (artikel, infografis, cover, carousel, kalender, affiliate): [`docs/AI-CONTENT-GUIDE.md`](AI-CONTENT-GUIDE.md).
>
> Instruksi GitHub Actions di bawah ini berlaku untuk repo acuan `prcuisa/prcuisa-page`. Publikasi terjadwal, sinkronisasi eksperimen, dan notifikasi Telegram dijalankan dari repo tersebut.

## Yang bisa diedit

| Menu | Isi |
| --- | --- |
| **Brand & hero** | Nama brand, URL, tagline, headline hero, kata-kata animasi ketik, deskripsi, tagline footer, profil maker |
| **SEO (site-wide)** | Judul halaman utama, meta description, keywords, kode verifikasi Google Search Console, izin indexing, locale |
| **Social links** | CV, GitHub, LinkedIn (kosongkan untuk menyembunyikan) |
| **Navigation menu** | Item menu, urutan, link |
| **Section headings** | Label kecil, judul besar (satu baris per baris), dan intro setiap section |
| **Disciplines** | Judul, deskripsi, topik, ilustrasi, warna, urutan |
| **Philosophy layers** | Label dan catatan lima lapisan stack |
| **Process / approach** | Tahap-tahap proses |
| **Projects** | Semua data proyek + screenshot + SEO per halaman proyek (`/projects/<slug>`) |
| **Experiments & labs** | Daftar eksperimen, kategori, status, link demo/repo |
| **Donation / QRIS** | Gambar QRIS, nama merchant, detail yang bisa disalin, link donasi lain |

## Notifikasi & status publish

Di pojok kanan bawah ada **status dock**:
- **Live · up to date**: website sudah memakai versi terbaru.
- **Publishing · 0:42**: perubahan terakhir sedang di-deploy (timer berjalan).
- Klik dock untuk membuka panel: profil GitHub, versi yang sedang live, **riwayat 6 perubahan terakhir**
  (dengan label *Live* / *Publishing*), tombol **View site**, panduan, dan **Sign out**.

Notifikasi yang muncul otomatis:
| Kapan | Notifikasi |
| --- | --- |
| Setelah login | Sapaan + tips shortcut |
| Klik Save | *Saving…* → *Saved · publishing* (progress bar + timer) |
| Deploy selesai | *Live on the website* + tombol **View site** |
| Deploy > 6 menit | *Still publishing* + link ke commit (lihat status Vercel di sana) |
| Konflik (konten diubah orang lain) | Penjelasan + cara mengatasinya |
| Gagal menyimpan / offline | Pesan error yang jelas; editan kamu tidak hilang |

Status live dibaca dari `/api/cms/status`, yang memakai variabel sistem Vercel `VERCEL_GIT_COMMIT_SHA`
(Vercel → Settings → Environment Variables → *Automatically expose System Environment Variables*, aktif secara default).

Shortcut: **⌘/Ctrl + S** menyimpan halaman yang sedang dibuka (kalau editor item sedang terbuka, editor ditutup dulu lalu disimpan).

Tips:
- Daftar (proyek, eksperimen, topik, keyword) bisa **di-drag** untuk mengubah urutan.
- Gambar diunggah langsung dari dashboard dan disimpan ke `public/assets/...` dengan nama file sendiri.
- Ikon jam di kanan atas membatalkan perubahan yang belum disimpan.
- Field bertanda * wajib diisi; dashboard menolak Save kalau ada yang salah (misalnya URL tanpa `https://`).

---

## Setup sekali saja (±10 menit)

Dashboard memakai GitHub App milikmu sendiri untuk login dan menyimpan perubahan ke repo.
Sebelum setup selesai, `/keystatic` hanya menampilkan halaman "almost ready", dan website tetap berjalan normal.

### 1. Buat GitHub App
Buka **https://github.com/settings/apps/new**, lalu isi:

| Field | Nilai |
| --- | --- |
| GitHub App name | `prcuisa-cms` (harus unik; kalau sudah dipakai, tambahkan akhiran) |
| Homepage URL | `https://prcuisa.com` |
| Callback URL | `https://prcuisa.com/api/keystatic/github/oauth/callback` |
| Expire user authorization tokens | ✅ (biarkan tercentang) |
| Request user authorization (OAuth) during installation | ✅ |
| Webhook → Active | ⬜ (hilangkan centang) |
| Repository permissions → **Contents** | **Read and write** |
| Repository permissions → **Metadata** | Read-only (otomatis) |
| Repository permissions → **Pull requests** | Read-only |
| Where can this GitHub App be installed? | **Only on this account** |

Klik **Create GitHub App**.

> Ingin pakai CMS juga di preview Vercel atau di lokal? Tambahkan Callback URL lain, misalnya
> `http://127.0.0.1:3000/api/keystatic/github/oauth/callback`.

### 2. Ambil kredensial
Di halaman app yang baru dibuat:
- Salin **Client ID**.
- Klik **Generate a new client secret** lalu salin secret-nya (hanya tampil sekali).
- Lihat URL halaman: `github.com/settings/apps/<slug>`. `<slug>` itulah **app slug**-nya.

### 3. Install app ke repo
Di menu kiri app, buka **Install App** → **Install** → pilih **Only select repositories** → `prcuisa/mainpage`.

### 4. Isi Environment Variables di Vercel
Di project Vercel yang terhubung ke `prcuisa/mainpage`, buka **Settings → Environment Variables** (Production dan Preview kalau perlu):

| Nama | Nilai |
| --- | --- |
| `KEYSTATIC_GITHUB_CLIENT_ID` | Client ID dari langkah 2 |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | Client secret dari langkah 2 |
| `KEYSTATIC_SECRET` | String acak panjang, misalnya hasil `openssl rand -hex 32` |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | App slug dari langkah 2 |

Lalu **Redeploy** deployment production terbaru.

### 5. Coba
Buka https://prcuisa.com/keystatic → **Sign in with GitHub** → edit sesuatu → **Save**.
Commit baru muncul di `main`, dan perubahan tampil di website setelah Vercel selesai deploy.

---

## Untuk developer

- Lapisan Studio (login, toast, dock, shortcut): `components/cms/`, gaya di `styles/cms.css`, helper di `lib/cms.ts`.
  Notifikasi Save didapat dengan mengamati request `createCommitOnBranch` milik Keystatic ke GitHub GraphQL.
- Skema CMS: `keystatic.config.ts`. Data: `content/*.json`. Loader bertipe: `config/*.ts`
  (komponen tetap mengimpor dari `@/config/...`).
- Keystatic tidak menulis field yang kosong, jadi loader di `config/` memperlakukan semua field opsional sebagai mungkin tidak ada.
- Mode lokal: `npm run dev` lalu buka http://localhost:3000/keystatic. Perubahan langsung ditulis ke `content/`
  (tanpa login), lalu commit seperti biasa. Kalau `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` diset di `.env.local`, mode lokal memakai GitHub.
- Menambah field baru: tambahkan di `keystatic.config.ts`, tambahkan tipe dan bentuknya di loader `config/` yang sesuai,
  lalu pakai di komponen.
- Kalau branch `main` diproteksi (wajib PR), Keystatic akan meminta membuat branch baru saat Save.

## Blog / artikel

Artikel ada di **Studio → Blog → Articles** dan tampil di `prcuisa.com/blog/<web-address>`.

**Menulis artikel baru**

1. Dashboard → **Write a new article** (atau tombol **New article** di atas).
2. Isi **Title**. **Web address** (URL) terisi otomatis dari judul; boleh diedit, tapi jangan diganti setelah artikel tayang.
3. Tulis isi di editor seperti di Google Docs. Toolbar: heading, bold/italic, list, quote, link, gambar, tabel, code block, garis pemisah. Shortcut Markdown juga jalan (`## ` heading, `- ` list, `> ` quote).
4. Tombol **+** di toolbar untuk blok tambahan:
   - **HTML**: tempel kode HTML mentah (embed, iframe, form, dll). Ditampilkan apa adanya.
   - **Callout**: kotak catatan/tips/peringatan.
   - **YouTube video**: tempel link YouTube.
   - **Button**: tombol ajakan (call-to-action).
5. Di panel kanan: **Summary** (wajib, tampil di daftar blog dan Google), **Cover image** (1600 × 900), **Tags**, **Publish date**, SEO opsional.
6. Artikel baru otomatis **Draft**. Untick **Draft** lalu **Save** untuk menayangkan; sekitar semenit kemudian artikel live.

**Catatan**

- Draft tidak tampil di website, tidak masuk sitemap/RSS, dan link-nya 404 sampai dipublikasikan.
- Gambar di dalam artikel disimpan di `public/assets/blog/content/`, cover di `public/assets/blog/`.
- Heading 2 dan 3 otomatis jadi daftar isi ("On this page") kalau ada minimal 3.
- **Pin to the top of the blog** membuat artikel tampil besar di urutan pertama `/blog`.
- Blok HTML dijalankan apa adanya di halaman, jadi hanya tempel kode dari sumber yang dipercaya.
- Artikel contoh `How to write on the PRCUISA blog` (draft) berisi semua fitur editor; hapus kalau sudah tidak perlu.
- RSS feed: `prcuisa.com/blog/rss.xml`.

**Jadwal terbit otomatis, pratinjau dan review**

- Biarkan **Draft** tercentang, isi **Publish date**, lalu centang **Terbit otomatis di Publish date** → Save. Pukul **06:00 WIB** pada tanggal itu, GitHub Actions **Auto-publish scheduled articles** menghapus centang Draft, commit, dan website ter-deploy dalam beberapa menit.
- **Pratinjau draft:** `prcuisa.com/preview/<web-address>` (versi Indonesia: `/preview/<web-address>/id`). Hanya terbuka untuk yang login ke Studio dengan akses tulis ke repo, dan tidak diindeks Google. Pratinjau menampilkan isi draft per deploy terakhir: setelah Save di CMS, tunggu ±2 menit.
- **Sehari sebelumnya, 19:00 WIB**, Telegram mengirim pengingat per artikel dengan tombol **👀 Review 🇮🇩 / 🇬🇧** (pratinjau), **✏️ Edit / tunda** (buka di CMS, ganti Publish date untuk menunda) dan **🚀 Terbitkan sekarang**. Draft untuk besok yang belum dicentang *Terbit otomatis* juga diingatkan, begitu pula jadwal artikel di kalender yang belum punya draft.
- **Kenapa kadang telat?** GitHub sering memulai jadwal otomatis berjam-jam lebih lambat. Karena itu workflow dicek **setiap jam**: artikel terbit pada pengecekan pertama setelah 06:00 WIB, pengingat review dikirim sekali antara 19:00–23:59 WIB, dan pengingat kalender sekali antara 07:00–12:59 WIB. Kalau perlu sekarang juga, pakai *Run workflow*.
- **Terbitkan sekarang:** buka **Actions → Auto-publish scheduled articles → Run workflow**, isi `slug` (web address) → Run. Tanggalnya diganti ke hari ini kalau masih di masa depan.
- **Setelah live**, Telegram mengirim **🚀 Artikel baru live** dengan checklist *Saatnya posting* dan tombol **📖 Baca**, **🇬🇧 English**, **📱 Carousel & caption**, **🎬 Prompt video** (TikTok/Reels) dan **✅ Tandai terposting di kalender**.
- Pengingat review bisa dijalankan manual: **Actions → Telegram review reminder → Run workflow** (opsional isi tanggal `YYYY-MM-DD` yang mau dicek).

**Infografis artikel**

- Infografis disimpan di `public/assets/blog/content/info-<artikel>.webp` (1600 px, kartu gelap dengan sudut transparan, font dan warna brand) supaya tetap terbaca di tema terang maupun gelap.

**Link affiliate Tokopedia & Shopee**

- Di editor artikel: **+** → **Affiliate product**. Isi nama produk, foto (persegi, mis. 800 × 800), harga, alasan rekomendasi, badge (opsional), lalu tempel link affiliate Tokopedia dan/atau Shopee. Link yang kosong → tombolnya tidak muncul.
- Link affiliate diambil dari dashboard Tokopedia Affiliate / Shopee Affiliate (contoh `https://tokopedia.link/…`, `https://s.shopee.co.id/…`).
- Link biasa ke Tokopedia/Shopee di dalam teks atau di blok **Button** juga otomatis dianggap affiliate.
- Semua link affiliate diberi `rel="sponsored nofollow"` (sesuai aturan Google) dan artikelnya otomatis menampilkan catatan singkat bahwa artikel mengandung link affiliate.

**Terjemahan Bahasa Indonesia**

- Studio → Blog → **Indonesian translations** → *Create*. Isi judul, pilih **Translation of** (artikel Inggris yang diterjemahkan), ringkasan, dan isi artikel. Cover, tags, tanggal dan status draft ikut artikel aslinya.
- Terjemahan tampil di `prcuisa.com/blog/<artikel>/id`, dengan tombol **English / Bahasa Indonesia** di atas artikel, `hreflang` untuk Google, dan badge **EN · ID** di daftar blog.
- Artikel tanpa terjemahan menampilkan tombol *Baca dalam Bahasa Indonesia (Google Translate)*.

**Share ke Instagram Story**

- Setiap artikel (dan versi ID-nya) punya gambar Story 1080 × 1920 otomatis di `/blog/<artikel>/story.png`.
- Tombol **Instagram Story** di artikel: di HP membuka menu share dengan gambar tersebut (pilih Instagram → Story) dan menyalin link artikel; tempel link-nya lewat stiker **Link** di Instagram. Di desktop gambarnya diunduh.

## Carousel Instagram & TikTok

- **Studio → Social → Social carousels**: buat atau edit carousel. Pilih project (screenshot, warna dan link diambil dari situ kalau slide dibiarkan kosong), bahasa, lalu susun slide: Cover, Text, Check list, Numbered steps, Screenshot, Big number, Call to action. Tambahkan caption dan hashtag.
- Setelah Save dan deploy (±1 menit), buka **prcuisa.com/carousel** (atau tombol **Carousels** di dashboard Studio) untuk melihat semua carousel. Tiap carousel punya dua format: feed Instagram 4:5 (1080×1350) dan TikTok / Reels 9:16 (1080×1920).
- Di halaman carousel: **Bagikan** (di HP, langsung ke Instagram / TikTok), **Unduh semua (ZIP)**, unduh per slide, dan **Salin caption** (sudah termasuk link dan hashtag).
- /carousel dan gambar slide (/social/…) hanya bisa dibuka setelah login ke PRCUISA Studio dengan akun GitHub yang punya akses tulis ke repo. Kalau belum login, kamu diarahkan ke halaman login lalu kembali ke carousel. Pengunjung lain tidak bisa membukanya.

### Carousel otomatis dari artikel

- Setiap artikel yang dipublish (dan terjemahan Indonesianya) otomatis punya carousel di /carousel. Gambar slide dibuat saat pertama dibuka (beberapa detik), lalu disimpan di cache sampai deploy berikutnya, jadi Save dari CMS tetap cepat. Susunannya:
  cover (cover + judul + ringkasan) → kalimat pembuka sebagai kutipan → satu slide per subjudul (H2) → tips/catatan dari callout → ajakan baca artikel.
- Bagian dengan daftar bernomor jadi slide langkah, daftar biasa atau tabel jadi checklist, selain itu paragraf pertamanya. Daftar dengan format **Judul**: teks tampil dengan judul tebal.
- Maksimal 10 slide. Tag artikel jadi hashtag, caption berisi ringkasan dan link artikel.
- Mau versi sendiri? Buat Social carousel dan isi “Replaces the automatic carousel of” dengan artikelnya; versi otomatis untuk bahasa itu tidak dipakai lagi.

## Experiments & labs: sinkron otomatis dengan GitHub

- Setiap hari (06:17 WIB) GitHub Actions **Sync GitHub repos to Experiments** mengecek repo publik baru di github.com/prcuisa. Repo baru otomatis ditambahkan di urutan teratas Experiments & labs, lalu situs ter-deploy sendiri.
  - Data yang diisi otomatis: nama, kategori (ditebak dari nama, deskripsi dan topik repo), catatan (dari deskripsi repo), tahun, bahasa, demo (dari kolom Website repo) dan link repo.
  - Yang dilewati: fork, repo yang di-archive, repo private, repo profil, dan repo yang sudah ditautkan dari project atau experiment.
- Mau langsung tanpa menunggu besok? Buka tab **Actions** di GitHub → **Sync GitHub repos to Experiments** → **Run workflow**. Centang *include existing* untuk sekalian menambahkan repo lama yang belum ada di daftar.
- **Sembunyikan entri:** centang **Hide on the website** di entri tersebut. Entri tetap ada di CMS (ditandai 🙈 di daftar) tapi tidak tampil di situs.
- Menghapus entri juga aman: repo yang pernah dilihat sinkronisasi dicatat di `content/github-sync.json`, jadi tidak ditambahkan lagi (kecuali saat Run workflow dengan *include existing*).

## Link affiliate & disclaimer

- **Deteksi otomatis:** link di artikel otomatis ditandai affiliate (`rel="sponsored nofollow"`, aturan Google) dan diberi pemberitahuan "Link affiliate" di awal artikel kalau:
  - mengarah ke Tokopedia, Shopee, Lazada, Blibli, Involve Asia (`invol.co`) atau `amzn.to`, atau
  - berisi kode referral, misalnya `?ref=`, `?referral=`, `?REFERRALCODE=`, `?aff_id=`, `/ref/…` atau `/affiliate/…` (Hostinger, Niagahoster, Indodax, Bibit, dll.).
- **Tombol (Button):** untuk link affiliate yang tidak terdeteksi, centang **Affiliate / sponsored link**.
- **Kartu produk (Affiliate product):** selalu dianggap affiliate.
- **Disclaimer:** di setiap artikel ada pilihan **Disclaimer**: Finance, Crypto atau Health. Kotak peringatan tampil di awal artikel (versi EN dan ID). Pakai untuk topik uang, investasi, kripto dan kesehatan: Google menilai topik ini (YMYL) lebih ketat.

## Kalender konten & prompt video

- **Studio → Social → Content calendar:** rencana artikel (2× seminggu) dan posting carousel / Reels (3× seminggu).
  - Isi tiap baris: tanggal, judul, jenis, topik, status (Ide → Ditulis → Siap posting → Terposting), keyword target, program affiliate dan catatan.
  - Tautkan baris ke **Carousel** (dari Social carousels) atau ke **Article**; artikel otomatis membawa carousel-nya.
- Kalender tampil di atas **prcuisa.com/carousel**, mulai dari minggu ini. Judul yang bertautan langsung membuka carousel-nya untuk dibagikan.
- **Video Reels / TikTok (Gemini):** di halaman carousel mana pun, panel **Prompt video Gemini** berisi prompt siap salin untuk film pendek vertikal ala iklan kreatif Thailand: cerita sehari-hari yang relatable, adegan lucu yang dilebih-lebihkan, twist, lalu penutup hangat. Videonya tidak mengikuti slide dan tidak memuat teks (AI sering salah eja); tagline tampil di end card dan animasi logo.
  - Gemini membuat satu klip sekitar 10 detik. Pilih panjang film: **10 detik** (1 klip, cerita utuh), **20 detik** (2 klip: setup + makin kacau, lalu twist + penutup) atau **30 detik** (3 klip: pembuka dan setup, makin kacau, twist + penutup). Tiap klip punya prompt sendiri dengan karakter dan tampilan yang sama; buat satu per satu lalu sambung berurutan.
  - Salin prompt → buka Gemini → **Video** → tempel, lampirkan mockup → buat. Hasil tiap pembuatan berbeda: buat ulang kalau belum pas.
  - Di CapCut / Instagram / TikTok: sambung animasi logo atau end card di akhir dan tambahkan musik.
  - Suara/dialog selalu dalam bahasa Indonesia santai (logat Jakarta), termasuk untuk carousel berbahasa Inggris.
  - Tiap carousel punya cerita sendiri; carousel artikel memakai cerita produknya (Celengan, Markets, Code, QRcraft, QR Mandiri).
  - **Video idea** (di Social carousel, opsional): tulis ide ceritamu sendiri (siapa, di mana, apa masalahnya, twist, akhir bahagia). Isinya menggantikan cerita bawaan setelah deploy.
- **Aset pendukung video** (di bawah prompt): unduh satu per satu atau **Unduh semua aset (ZIP)**, lalu lampirkan ke Gemini bersama prompt.
  - **Mockup HP, laptop, tablet:** PNG transparan dengan tampilan asli aplikasinya (dari screenshot proyek). Yang pertama paling cocok untuk topik itu; carousel tanpa screenshot hanya mendapat aset logo.
  - **Logo, Logo + nama** (versi latar gelap dan terang), dan **End card 9:16** dengan tagline dan alamat situsnya.
  - **Buat animasi logo:** video 5 detik (logo tergambar, nama PRCUISA muncul huruf per huruf, lalu tagline dan alamat situs) dibuat langsung di browser. Sambung di akhir video. Chrome terbaru dan Safari menghasilkan MP4.

## Kategori artikel: Info Teknologi dan Tips & Trik

- **Setiap artikel bisa punya satu kategori:** field **Category** di Articles.
  - 📡 **Info Teknologi:** kabar dan penjelasan, misalnya modus penipuan, aturan baru, HP dan aplikasi baru.
  - ⚡ **Tips & Trik:** cara-cara, misalnya HP, WhatsApp, Wi-Fi, AI dan keamanan akun.
- **Tiap kategori punya halaman sendiri, ini link untuk bio Instagram/TikTok:**
  - prcuisa.com/blog/kategori/info-teknologi
  - prcuisa.com/blog/kategori/tips-trik
- **Di blog:** baris kategori di atas filter tag. Label kategori ada di kartu artikel dan di atas judul artikel.
- **Rencana topik:** 16 topik riset ada di Content calendar dengan topik "Info Teknologi" / "Tips & Trik", status Idea. Masing-masing berisi kata kunci Google dan hook untuk Reels/TikTok.

## Support / traktir

- **Section Support (beranda):** menu **Traktir lab-nya**. Pengunjung memilih traktiran (Es kopi susu 10K, Nasi padang 25K, Jatah server 50K, Perpanjang domain 100K, Sponsor fitur 250K) atau nominal sendiri. Pop-up donasi terbuka dengan nominal sudah terisi.
  - Di sampingnya: jumlah aplikasi gratis (dari daftar proyek), 0 iklan, 0 paywall, dan **wall supporter** langsung dari donate.prcuisa.com: nama, traktiran, pesan, dan waktunya (diperbarui tiap menit; hanya donasi yang sudah dibayar).
- **Di akhir setiap artikel** (EN dan ID): kartu "Artikel ini membantu?" dengan tombol Es kopi susu 10K, Nasi padang 25K dan Nominal lain.
- Menu traktiran diubah di `lib/support.ts`.

## Notifikasi Telegram

Setiap pagi jam 07:03 WIB, GitHub Actions **Telegram content reminder** mengirim pesan ke Telegram-mu.
- **Isinya:** jadwal hari ini dengan link ke carousel atau ke editor artikel, keyword dan affiliate-nya, jadwal besok, dan konten yang terlewat (belum berstatus Terposting).
- **Setiap Senin:** ditambah ringkasan seminggu.
- Hari tanpa jadwal tidak mengirim pesan.

**Cara menyambungkan (sekali saja):**
1. Di Telegram, buka **@BotFather** → `/newbot` → beri nama, misalnya *PRCUISA Notif*. Simpan **token** yang diberikan. Jangan bagikan token ke siapa pun.
2. Buka bot barumu dan tekan **Start** (atau kirim pesan apa saja).
3. Di GitHub, buka repo `prcuisa-page` → **Settings → Secrets and variables → Actions → New repository secret**, lalu tambahkan `TELEGRAM_BOT_TOKEN` berisi token dari langkah 1.
4. Buka **Actions → Telegram content reminder → Run workflow**, pilih mode **chat-id**. Di log job tertulis `Chat ID 123456789 — Nama`. Kalau tombol Konfirmasi di donate.prcuisa.com sudah disambungkan, mode ini tidak bisa membaca chat: kirim `/chatid@NamaBotKamu` ke bot (atau di grup), bot membalas dengan chat ID.
5. Tambahkan secret kedua, `TELEGRAM_CHAT_ID`, berisi angka itu.
6. Run workflow sekali lagi dengan mode **test**. Pesan "Notifikasi PRCUISA tersambung" akan masuk ke Telegram.

**Notifikasi lain (memakai bot dan secret yang sama):**
- 🚀 **Artikel live:** saat Save di CMS menerbitkan artikel (baru, atau centang Draft dilepas) atau menambah terjemahan Indonesia. Pesan dikirim setelah prcuisa.com selesai deploy, berisi link artikel dan link carousel/Reels-nya.
- 🆕 **Repo baru:** saat sinkronisasi harian menambahkan repo GitHub baru ke Experiments & labs.

**Pindah ke grup Telegram:**
1. Di grup: ⋮ → **Add members** → cari nama bot-mu → tambahkan.
2. Kirim `/start@NamaBotKamu` di grup. Bot hanya membaca perintah yang menyebut namanya.
3. Jalankan **Actions → Telegram content reminder → Run workflow** dengan mode **chat-id**. Di log, pilih baris yang bertanda `(group)` atau `(supergroup)`; ID grup diawali tanda minus, misalnya `-1001234567890`.
4. Ganti isi secret `TELEGRAM_CHAT_ID` dengan ID grup itu.
5. Jalankan dengan mode **test** untuk memastikan pesan masuk ke grup.

**Simulasi pengingat hari lain:** Run workflow dengan mode **daily**, lalu isi **date** dengan tanggal yang ingin dicoba (format `YYYY-MM-DD`, misalnya `2026-12-14`). Pesan pagi untuk tanggal itu langsung dikirim. Kosongkan **date** untuk hari ini.

Jika grup di-upgrade menjadi supergroup (misalnya saat diatur jadi publik), ID-nya berubah: ulangi langkah 2–4.
