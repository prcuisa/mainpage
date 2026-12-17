/**
 * The "treat the lab" menu: the donation presets as things people already buy each other,
 * each with what it helps with. Shared by the Support section and the nudge under articles.
 */
export type Treat = { amount: number; emoji: string; name: { en: string; id: string }; note: { en: string; id: string } };

export const TREATS: Treat[] = [
  { amount: 10_000, emoji: "☕", name: { en: "Iced coffee", id: "Es kopi susu" }, note: { en: "Fuel for a late-night bug fix", id: "Bensin buat begadang benerin bug" } },
  { amount: 25_000, emoji: "🍛", name: { en: "Nasi padang", id: "Nasi padang" }, note: { en: "Lunch on a build day", id: "Makan siang di hari ngoding" } },
  { amount: 50_000, emoji: "🖥️", name: { en: "Server time", id: "Jatah server" }, note: { en: "Helps keep the apps online", id: "Bantu aplikasi tetap online" } },
  { amount: 100_000, emoji: "🌐", name: { en: "Domain renewal", id: "Perpanjang domain" }, note: { en: "Helps keep a domain alive", id: "Bantu domain tetap hidup" } },
  { amount: 250_000, emoji: "🚀", name: { en: "Feature sponsor", id: "Sponsor fitur" }, note: { en: "Backs the next feature on the roadmap", id: "Dukung fitur berikutnya di roadmap" } },
];

/** The biggest treat a donation covers, to say what someone treated the lab to. */
export const treatFor = (amount: number) => [...TREATS].reverse().find((t) => amount >= t.amount) ?? null;

export const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
export const shortRupiah = (n: number) => (n >= 1000 ? `${n / 1000}K` : String(n));

/** One paid donation as shown on the wall (only public fields). */
export type Supporter = { name: string; message: string; amount: number; paidAt: number };
export type SupportFeed = { count: number; recent: Supporter[] };
