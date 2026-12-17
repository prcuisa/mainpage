import type { Lang } from "./blog";

/** Interface text around an article, in English and Indonesian. */
export const t = {
  en: {
    minRead: (n: number) => `${n} min read`,
    updated: "Updated",
    draft: "Draft · not public",
    onThisPage: "On this page",
    share: "Share",
    shareArticle: "Share this article",
    ad: "Advertisement",
    buyOn: "Buy on",
    older: "← Older",
    newer: "Newer →",
    keepReading: "Keep reading",
    allArticles: "All articles",
    language: "Language",
    translate: "Baca dalam Bahasa Indonesia (Google Translate)",
    affiliate: (site: string) => (
      <>
        <strong>Affiliate links.</strong> This article contains affiliate links. If you buy or sign up through them, {site} may earn a small
        commission at no extra cost to you. Recommendations are not paid for.
      </>
    ),
    disclaimer: {
      finance: { title: "Not financial advice", body: "This article is for education only. Every investment carries risk; do your own research and decide based on your own situation." },
      crypto: {
        title: "High risk, not financial advice",
        body: "Crypto prices are very volatile and you can lose all of your money. This article is for education only; use exchanges licensed in your country and never invest money you can't afford to lose.",
      },
      health: { title: "Not medical advice", body: "This article is general information. For your own health, talk to a doctor or a qualified professional." },
    },
    shareLabels: {
      copy: "Copy link",
      copied: "Link copied",
      share: "Share",
      story: "Instagram Story",
      making: "Preparing…",
      storyHint: "Story image ready. The link is copied: add it in Instagram with the Link sticker.",
      storySaved: "Story image downloaded. Post it to your Instagram Story and add the link (copied) with the Link sticker.",
      sheetTitle: "Share to your Instagram Story",
      sheetLead: "A ready-made Story card for this article.",
      step1: "Tap Share to Instagram, then pick Instagram → Story.",
      step1Desktop: "Download the image and send it to your phone.",
      step2: "Add the Link sticker and paste the link. It's already copied.",
      step3: "Post it. Taps on the sticker open the article.",
      shareIg: "Share to Instagram",
      download: "Download image",
      close: "Close",
    },
  },
  id: {
    minRead: (n: number) => `${n} menit baca`,
    updated: "Diperbarui",
    draft: "Draf · belum publik",
    onThisPage: "Di halaman ini",
    share: "Bagikan",
    shareArticle: "Bagikan artikel ini",
    ad: "Iklan",
    buyOn: "Beli di",
    older: "← Sebelumnya",
    newer: "Berikutnya →",
    keepReading: "Baca juga",
    allArticles: "Semua artikel",
    language: "Bahasa",
    translate: "",
    affiliate: (site: string) => (
      <>
        <strong>Link affiliate.</strong> Artikel ini berisi link affiliate. Jika kamu membeli atau mendaftar lewat link tersebut, {site} bisa
        mendapat komisi kecil tanpa biaya tambahan untukmu. Rekomendasi tidak dibayar.
      </>
    ),
    disclaimer: {
      finance: { title: "Bukan saran keuangan", body: "Artikel ini hanya untuk edukasi. Setiap investasi punya risiko; lakukan riset sendiri dan putuskan sesuai kondisimu." },
      crypto: {
        title: "Risiko tinggi, bukan saran keuangan",
        body: "Harga kripto sangat fluktuatif dan kamu bisa kehilangan seluruh modal. Artikel ini hanya untuk edukasi; gunakan exchange yang terdaftar di Bappebti/OJK dan jangan pakai uang yang tidak siap hilang.",
      },
      health: { title: "Bukan saran medis", body: "Artikel ini informasi umum. Untuk kesehatanmu, konsultasikan dengan dokter atau tenaga ahli." },
    },
    shareLabels: {
      copy: "Salin link",
      copied: "Link disalin",
      share: "Bagikan",
      story: "Instagram Story",
      making: "Menyiapkan…",
      storyHint: "Gambar Story siap. Link sudah disalin: tempel di Instagram lewat stiker Link.",
      storySaved: "Gambar Story terunduh. Unggah ke Instagram Story dan tempel link (sudah disalin) lewat stiker Link.",
      sheetTitle: "Bagikan ke Instagram Story",
      sheetLead: "Kartu Story siap pakai untuk artikel ini.",
      step1: "Ketuk Bagikan ke Instagram, lalu pilih Instagram → Story.",
      step1Desktop: "Unduh gambarnya lalu kirim ke HP kamu.",
      step2: "Tambahkan stiker Link dan tempel link-nya. Sudah otomatis disalin.",
      step3: "Posting. Yang mengetuk stiker langsung masuk ke artikel.",
      shareIg: "Bagikan ke Instagram",
      download: "Unduh gambar",
      close: "Tutup",
    },
  },
} satisfies Record<Lang, unknown>;

export type ShareLabels = (typeof t)["en"]["shareLabels"];
