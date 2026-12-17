/**
 * Support / donation settings (content/donation.json, edited from the CMS).
 * - `donateUrl`: the donation site (https). Its embed.js opens it as a pop-up from any Support button;
 *   when empty, the section shows the static QRIS instead.
 * - The QRIS image is uploaded from the CMS into public/assets/donation/.
 * - `merchantName`: the exact name printed on the QRIS, so people can verify it in their banking app.
 * - `details`: copyable entries (e.g. a bank account) shown only when present.
 * - `links`: optional external platforms (e.g. Saweria, Ko-fi, GitHub Sponsors).
 */
import json from "@/content/donation.json";

/* The CMS leaves out fields that are empty, so optional values may be missing. */
const data = json as { donateUrl?: string | null; qrisImage?: string | null; downloadName?: string; merchantName?: string; details?: DonationDetail[]; links?: DonationLink[] };

export type DonationDetail = { label: string; value: string };
export type DonationLink = { label: string; href: string };

const ext = (src: string) => src.match(/\.[a-z0-9]+$/i)?.[0] ?? ".png";

const https = (v?: string | null) => (v && /^https:\/\/\S+$/.test(v.trim()) ? v.trim().replace(/\/+$/, "") : null);

export const donation: {
  donateUrl: string | null;
  qris: { src: string; downloadName: string };
  merchantName: string | null;
  details: DonationDetail[];
  links: DonationLink[];
} = {
  donateUrl: https(data.donateUrl),
  qris: {
    src: data.qrisImage || "",
    downloadName: (data.downloadName || "PRCUISA-QRIS").replace(/\.[a-z0-9]+$/i, "") + ext(data.qrisImage || ""),
  },
  merchantName: data.merchantName?.trim() || null,
  details: (data.details ?? []).filter((d) => d.label && d.value),
  links: (data.links ?? []).filter((l) => l.label && l.href),
};
