# Instruksi untuk asisten AI

Repo ini adalah situs **prcuisa.com** (Next.js 14 + Keystatic CMS, deploy di Vercel). Konten (artikel, carousel, kalender) adalah file di `content/`.

- **Membuat atau mengubah artikel, infografis, cover, carousel, kalender atau link affiliate:** ikuti [`docs/AI-CONTENT-GUIDE.md`](docs/AI-CONTENT-GUIDE.md).
- **Cara kerja CMS untuk manusia:** [`docs/CMS.md`](docs/CMS.md).

Aturan singkat:

1. Artikel baru selalu `draft: true`. Jangan menerbitkan, merge PR atau push ke `main` tanpa izin pemilik.
2. Audiens utama Indonesia: versi Bahasa Indonesia (`content/posts-id/`) lengkap, versi English (`content/posts/`) boleh ringkas.
3. Fakta harus benar dan bisa dicek; jangan mengarang angka, aturan, harga atau link affiliate.
4. Jangan commit rahasia (token, API key, email pribadi).
5. Sebelum PR: `npx tsc --noEmit` dan `npx next build`, lalu cek `/preview/<slug>`.
