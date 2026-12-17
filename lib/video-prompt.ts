import { ACCENTS } from "./og";
import type { Carousel } from "./carousel";
import { CLIP_SECONDS, type ClipCount } from "./video-clips";

/**
 * Ready-to-paste Gemini (Veo) prompts for a short vertical film about a carousel's topic,
 * in the style of a Thai creative TV commercial: an everyday, relatable story with comic
 * exaggeration that turns warm, and a twist. It does not follow the slides. Each Studio
 * carousel has its own story; article carousels use their product's story; "Video idea"
 * in the CMS overrides both. The prompt is in English, which video models follow best;
 * the spoken line is always casual Indonesian.
 */

type Story = {
  setting: string;
  cast: string;
  /** What happens in 0–3, 3–7, 7–11 and 11–15 s. */
  shots: [string, string, string, string];
  /** One short spoken line in Indonesian, and the title-card text per language. */
  line: string;
  card: { id: string; en: string };
  /** Sounds specific to the story (foley). */
  foley: string;
};

const STORIES: Record<string, Story> = {
  "anggaran-50-30-20": {
    setting: "A small rented room in Jakarta on payday, then the same room three weeks later.",
    cast: "Rina, a cheerful 25-year-old office worker in a work lanyard.",
    shots: [
      "Close-up of her phone buzzing: payday. She throws a fan of banknotes into the air like a pop star; slow motion, money raining around her grinning face.",
      "Rapid whip-pan montage: bubble tea, a flash sale, concert tickets, late-night food delivery. With each purchase the pile of banknotes on her bed visibly shrinks.",
      "Day 20: she eats plain instant noodles in the dark. The last banknote lifts off the table and drifts out of the window in slow motion; she reaches after it, devastated, like a movie tragedy.",
      "A tape-rewind effect zips back to payday. This time she calmly splits the money into three glass jars marked 50, 30 and 20; the third jar glows warmly; she smiles at the camera.",
    ],
    line: "Gajian kok kayak mimpi... cepet banget hilangnya.",
    card: { id: "Bagi dulu: 50 · 30 · 20", en: "Split it first: 50 · 30 · 20" },
    foley: "a phone buzz, a cash-register ding on each purchase, a sad trombone as the last banknote flies away, a tape rewind",
  },
  "dana-darurat": {
    setting: "A modest family home on a rainy night.",
    cast: "A tired father in his thirties, his calm wife, and their young daughter.",
    shots: [
      "A peaceful family dinner; lightning flashes and the lights flicker.",
      "Chaos montage with quick cuts: the roof starts leaking into a pot, the motorbike outside won't start, the daughter sneezes with a fever. Raindrops fall in dramatic slow motion.",
      "The father opens his wallet: a single moth flutters out. Comic beat. Then his wife steps out of the shadows holding a tin box, heroic back-light and a soft choir swell.",
      "Warm light: the family fixes the leak together, laughing; close-up of the tin box on the shelf.",
    ],
    line: "Tenang, kita udah siapin.",
    card: { id: "Dana darurat: 3–6× pengeluaran bulanan", en: "Emergency fund: 3–6× monthly spending" },
    foley: "thunder, rain drips into a metal pot, a sputtering motorbike, a tiny wallet creak",
  },
  "tagihan-sering-lupa": {
    setting: "A busy office and a small apartment over one month.",
    cast: "Dimas, a young office worker, followed by tiny cute fuzzy creatures that represent his forgotten bills (streaming, cloud storage, gym, phone plan).",
    shots: [
      "Dimas walks to work happily; behind him, small fuzzy bill-creatures quietly tiptoe after him, one by one.",
      "Throughout the day the creatures multiply around his desk while he notices nothing; a coworker stares at them, then at him.",
      "End of the month: the creatures leap into his wallet and munch banknotes like popcorn; he stares at his empty wallet in disbelief.",
      "He writes each one on a sticky note; the creatures turn into neat sticky notes lined up on his monitor, waving goodbye. He exhales, relieved.",
    ],
    line: "Perasaan nggak belanja apa-apa...",
    card: { id: "Catat tagihan kecilnya, dompet aman", en: "Track the small bills, save the wallet" },
    foley: "tiny squeaky footsteps, a munching sound, a pen scribbling",
  },
  "candlestick-pemula": {
    setting: "A busy morning chili stall at a traditional Indonesian market, intercut with a young man's dim bedroom.",
    cast: "Bu Sri, a sharp, funny chili seller, and her nephew Adit staring at a trading chart like it is ancient hieroglyphs.",
    shots: [
      "Adit squints at a chart full of red and green candles, confused, the candles reflected in his glasses.",
      "Bu Sri's day in time-lapse: chili price opens, spikes at noon, dips in the afternoon, closes at sunset. Each moment, a glowing candle bar grows beside her stall.",
      "Match cut: the candles beside her stall line up and become Adit's chart. He gasps, understanding, in slow motion.",
      "Adit and Bu Sri high-five across a pile of red chilies, both laughing.",
    ],
    line: "Buka, tutup, tertinggi, terendah... kayak dagang cabai aja.",
    card: { id: "Pahami candlestick dulu, baru indikator", en: "Learn candlesticks before indicators" },
    foley: "market chatter, a calculator clicking, chilies poured onto a scale",
  },
  "qr-tidak-bisa-discan": {
    setting: "A cosy coffee shop counter during the morning rush.",
    cast: "A nervous barista and a growing line of impatient customers.",
    shots: [
      "A customer holds up a phone to a tiny, faded QR sticker under glossy plastic. Nothing happens. Dramatic close-up of the phone screen, like a sports penalty kick.",
      "The line grows; customers lean in, tilt their phones, groan in unison. Comic slow motion of a man nearly falling over the counter.",
      "The barista pulls out a magnifying glass like a detective, inspects the faded QR, gasps.",
      "Cut to a big, sharp, high-contrast QR card on the counter. Everyone scans at once in perfect sync like a dance; cheers.",
    ],
    line: "Kok nggak kebaca-baca, sih?!",
    card: { id: "QR nggak kebaca? Cek kontras & ukurannya", en: "QR won't scan? Check contrast and size" },
    foley: "espresso machine hiss, failed-scan beeps, a happy chorus of scan chimes",
  },
  "qr-wifi-tamu": {
    setting: "A lively family gathering (arisan) in an Indonesian living room.",
    cast: "A tired host in her forties and a parade of relatives with phones.",
    shots: [
      "Relative after relative taps the host's shoulder asking for the WiFi password; quick comic cuts, each time she spells it out longer.",
      "The aunties form an actual queue, phones raised; the host spins dizzily in slow motion.",
      "She collapses onto the sofa, defeated; then an idea lights up her face.",
      "She places a framed QR card on the table. Guests scan, every phone connects with a chime, and she finally eats her plate of snacks in peace, smiling.",
    ],
    line: "Password WiFi-nya apa, Tante?",
    card: { id: "Bikin QR WiFi sekali, tamu tinggal scan", en: "Make a WiFi QR once, guests just scan" },
    foley: "chatter, a rising chorus of 'password?', a cascade of connection chimes",
  },
  "ukuran-qr-cetak": {
    setting: "A street-food stall on a busy Jakarta sidewalk at dusk.",
    cast: "A proud satay vendor and customers on the other side of the street.",
    shots: [
      "The vendor proudly unveils a huge new banner; the QR code on it is the size of a matchbox.",
      "Customers across the street squint, one uses binoculars, another climbs a ladder to scan it; comic slow motion.",
      "The vendor facepalms; smoke from the grill drifts past dramatically.",
      "Reveal of a new banner with a large, bold QR; customers scan easily from across the street and cheer.",
    ],
    line: "Scan dari situ aja, Bang!",
    card: { id: "Lebar QR ≈ jarak scan ÷ 10", en: "QR width ≈ scan distance ÷ 10" },
    foley: "sizzling satay, street traffic, a ladder creak, a cheer",
  },
  "coding-di-ipad": {
    setting: "A crowded commuter train in Jakarta, then a school classroom.",
    cast: "A determined teenage girl with only an iPad, and curious, skeptical passengers.",
    shots: [
      "On the packed train, she opens her iPad; an older man raises a skeptical eyebrow.",
      "She types; code turns into a colorful website that blooms on her screen like flowers, the glow reflected on her face.",
      "Passengers slowly lean in, fascinated; the skeptical man adjusts his glasses.",
      "In class she proudly shows a working site to her teacher; the teacher gives a thumbs up.",
    ],
    line: "Itu... ngoding pakai iPad?",
    card: { id: "Ngoding di iPad? Bisa.", en: "Coding on an iPad? You can." },
    foley: "train announcements, soft keyboard taps, a magical shimmer as the website appears",
  },
};

/** Per product, for article carousels and new Studio carousels without their own story. */
const PRODUCTS: Record<string, Story> = {
  celengan: {
    setting: "A family kitchen table at the end of the month.",
    cast: "A family of four: parents, a teenage son, and a sharp-tongued grandma.",
    shots: [
      "Everyone empties their pockets onto the table; receipts burst out like confetti in slow motion.",
      "Arguing montage: who paid for groceries, who paid for the internet; the son hides a bubble tea receipt behind his back.",
      "Grandma slams the table; silence; everyone freezes.",
      "Twist: all four phones light up showing the same shared cash book; the family syncs, nods, and high-fives over the table.",
    ],
    line: "Jadi uangnya ke mana aja?",
    card: { id: "Satu buku kas untuk sekeluarga", en: "One cash book for the whole family" },
    foley: "rustling receipts, a table slam, four phone chimes in harmony",
  },
  markets: {
    setting: "A neon-lit bedroom at night, then a calm sunlit morning.",
    cast: "A young man glued to a group chat full of hype.",
    shots: [
      "A flood of hype notifications with rocket and money emojis bursts out of his phone like fireworks; his eyes spin, hypnotized.",
      "He is about to put everything in; slow motion, his finger hovering over the button, dramatic heartbeat.",
      "A friend snaps her fingers; the neon chaos shatters like glass, revealing calm charts with clear rules on a tablet.",
      "Morning light: he sips coffee calmly, reading the chart, the group chat muted.",
    ],
    line: "Sinyal pasti cuan, katanya...",
    card: { id: "Baca pasar pakai aturan, bukan hype", en: "Read the market with rules, not hype" },
    foley: "notification spam, firework whistles, a heartbeat, glass shattering, birds in the morning",
  },
  code: STORIES["coding-di-ipad"],
  qrcraft: {
    setting: "A cute pastel bakery shopfront.",
    cast: "A young bakery owner proud of her shop.",
    shots: [
      "She steps back to admire her pastel shop; a plain black-and-white QR sticker on the window looks completely out of place; comic zoom on it.",
      "She frowns; even the cat in the window looks judgmental.",
      "She designs on a laptop; the QR on screen blooms into her brand colours with a little croissant logo in the middle.",
      "The new QR on the window matches the shop perfectly; customers stop to photograph it and scan it, smiling.",
    ],
    line: "QR-nya kok nggak ikut lucu?",
    card: { id: "Desain QR code sesuai brand-mu", en: "Design QR codes that match your brand" },
    foley: "a shop bell, a disapproving meow, a sparkle as the QR changes",
  },
  "qr-mandiri": {
    setting: "A rooftop hangout at night with string lights.",
    cast: "A guy trying to share his long referral code with three friends.",
    shots: [
      "He reads his referral code aloud letter by letter; friends lean in, squinting.",
      "Telephone-game montage: each friend mishears it, one writes it on a napkin completely wrong, another types gibberish.",
      "He sighs dramatically in slow motion, then grins with an idea.",
      "He holds up his phone showing a QR; everyone scans instantly and clinks glasses.",
    ],
    line: "Kodenya... A, B, eh bukan, D...",
    card: { id: "Kode referral jadi QR, tinggal scan", en: "Turn your referral code into a QR" },
    foley: "city ambience, phone keyboard taps, a scan chime, glasses clinking",
  },
};

/** Studio carousels named after a product (e.g. "celengan-tur-tampilan") use that product's story. */
function storyFor(c: Carousel): Story | null {
  if (STORIES[c.slug]) return STORIES[c.slug];
  if (c.project && PRODUCTS[c.project.slug]) return PRODUCTS[c.project.slug];
  const slug = c.source.kind === "article" ? c.source.slug : c.slug;
  const key = Object.keys(PRODUCTS).find((k) => slug.startsWith(`${k}-`));
  return key ? PRODUCTS[key] : null;
}

/** Every video is voiced in Indonesian, whatever the carousel's language. */
const VOICE = "spoken in casual everyday Indonesian (Bahasa Indonesia) with a natural Jakarta accent, clear and expressive, lip-synced to the character";

const clean = (s: string) => s.replace(/["“”]/g, "'").replace(/\s+/g, " ").trim();

/** The line under the logo on the end card and in the logo animation. */
export function videoTagline(c: Carousel) {
  const story = storyFor(c);
  const cover = c.slides[0];
  return clean(story ? story.card[c.lang] : cover && "heading" in cover && cover.heading ? cover.heading : c.title);
}


export type VideoPrompts = {
  /** For a film of 1, 2 or 3 clips: one prompt per clip, in order. */
  clips: Record<ClipCount, string[]>;
  /** Title-card line, shown on the end card and the logo animation. */
  tagline: string;
};

type Shot = [string, string];
/** What one clip shows: its shots (or, with a "Video idea", which part of the story). */
type ClipPlan = { role: string; shots: Shot[]; idea: string; dialogue: boolean; end: "cliff" | "payoff" };

/**
 * The story has four beats: setup, escalation, twist, payoff. One clip plays all four in
 * 10 seconds; two clips play two beats each; three clips give the setup and escalation a
 * clip each, with room for an establishing shot and reactions, and the twist and payoff
 * share the last. Clips carry no overlaid text (AI video misspells it) and the last one
 * ends on the payoff: the brand end card or logo animation, which carry the tagline, are
 * added after it in editing. Every clip repeats the cast and look so they cut together.
 */
function plans(n: ClipCount, b: [string, string, string, string]): ClipPlan[] {
  const S = CLIP_SECONDS;
  if (n === 1)
    return [
      {
        role: "the whole story: setup, escalation, twist and a warm payoff",
        shots: [["0–2.5 s", b[0]], ["2.5–5 s", b[1]], ["5–7.5 s", b[2]], [`7.5–${S} s`, `${b[3]} Hold the final smile for the last second.`]],
        idea: `as four quick beats: setup 0–2.5 s, escalation 2.5–5 s, twist 5–7.5 s, warm payoff 7.5–${S} s`,
        dialogue: true,
        end: "payoff",
      },
    ];
  if (n === 2)
    return [
      { role: "the setup and the escalation; it ends on a cliffhanger", shots: [["0–5 s", b[0]], [`5–${S} s`, `${b[1]} End on a frozen comic beat.`]], idea: `show only the setup (0–5 s) and the escalation (5–${S} s), ending on a cliffhanger`, dialogue: true, end: "cliff" },
      { role: "the twist and the heartfelt payoff", shots: [["0–5 s", b[2]], [`5–${S} s`, `${b[3]} Hold the final smile for the last second.`]], idea: `show only the twist (0–5 s) and the warm payoff (5–${S} s)`, dialogue: false, end: "payoff" },
    ];
  return [
    {
      role: "the setup: introduce the place and the character, then the problem starts",
      shots: [["0–3 s", "An establishing shot of the setting with life and small funny details, then a push-in to the main character going about their day."], [`3–${S} s`, `${b[0]} Let the comic moment play out with close-ups and reactions.`]],
      idea: `show only the setup: an establishing shot (0–3 s), then the problem begins (3–${S} s)`,
      dialogue: false,
      end: "cliff",
    },
    {
      role: "the escalation: everything gets comically worse; it ends on a cliffhanger",
      shots: [["0–6 s", b[1]], [`6–${S} s`, "The character's dramatic reaction in slow motion, ending on a frozen comic beat."]],
      idea: `show only the escalation: it gets comically worse (0–6 s), then a slow-motion dramatic reaction (6–${S} s)`,
      dialogue: true,
      end: "cliff",
    },
    { role: "the twist and the heartfelt payoff", shots: [["0–5 s", b[2]], [`5–${S} s`, `${b[3]} Hold the final smile for the last second.`]], idea: `show only the twist (0–5 s) and the warm payoff (5–${S} s)`, dialogue: false, end: "payoff" },
  ];
}

export function videoPrompts(c: Carousel, device?: "phone" | "tablet" | "laptop"): VideoPrompts {
  const accent = (ACCENTS[c.accent] ?? ACCENTS.teal).main;
  const story = storyFor(c);
  const cover = c.slides[0];
  const hook = clean(cover && "heading" in cover && cover.heading ? cover.heading : c.title);
  const tagline = videoTagline(c);
  const idea = c.videoIdea ? clean(c.videoIdea) : "";
  const topic = clean(c.title);

  const look = [
    `Look: shot on 35mm film, warm natural light, rich but soft colours with small touches of the brand colour ${accent}, shallow depth of field, real Indonesian locations and people, expressive faces and comic timing.`,
    "Camera and editing: handheld close-ups, quick whip pans, one dramatic slow-motion moment, a smooth push-in on the payoff; snappy cuts on the beat.",
  ];
  const sound = story
    ? `Sound: playful plucked strings and light percussion that swell warmly at the end, with ${story.foley}.`
    : "Sound: playful plucked strings and light percussion that swell warmly at the end, crisp comedic foley.";
  const cast = story
    ? [`Setting: ${story.setting}`, `Characters: ${story.cast}`]
    : idea
      ? []
      : ["Setting: an everyday Indonesian home or street, chosen to fit the topic.", "Characters: one relatable young person facing the problem in the topic."];
  const beats: [string, string, string, string] = story
    ? story.shots
    : [
        `the problem '${hook}' shown as an exaggerated, funny everyday moment.`,
        "it gets comically worse, with one slow-motion beat.",
        "a twist: someone close to them, or a simple idea, changes everything.",
        "a warm, satisfying payoff.",
      ];
  const line = story ? `Dialogue: one short line, ${VOICE}: "${clean(story.line)}" (no other speech).` : `Dialogue: at most one short line, ${VOICE}.`;
  const deviceName = device === "phone" ? "smartphone" : device;
  const refs = device
    ? ["", `Reference image (if attached): the ${deviceName} mockup is the app. Whenever a ${deviceName} screen is visible, it shows exactly this interface, same layout and colours.`]
    : [];
  const style = "in the style of a Thai creative TV commercial: an everyday, relatable story told with comic exaggeration that turns heartfelt, with a clever twist";

  const build = (n: ClipCount) =>
    plans(n, beats).map((plan, i) => {
      const head =
        n === 1
          ? `A ${CLIP_SECONDS}-second vertical (9:16) cinematic short film ${style}. Fast-paced, every second counts. Topic: "${topic}".`
          : `Part ${i + 1} of ${n}${i ? `, continuing directly from part ${i}` : ""}: a ${CLIP_SECONDS}-second vertical (9:16) cinematic short film ${style}. This part is ${plan.role}. Topic: "${topic}".`;
      return [
        head,
        ...look,
        ...(n > 1 ? [`Keep the same characters (faces, hair, clothes), location, lighting and colour grade in all ${n} parts so they cut together as one film.`] : []),
        "",
        ...(idea ? [`Story (follow this idea, ${plan.idea}): ${idea}`] : [...cast, "", "Shots:", ...plan.shots.map(([t, d]) => `${t}: ${d}`)]),
        "",
        plan.dialogue ? line : "Dialogue: none, only natural reactions (a gasp, a laugh, a sigh).",
        sound,
        ...refs,
        "",
        plan.end === "payoff"
          ? "On-screen text: no overlaid text at all. No titles, subtitles, captions, logos or watermarks; end on the payoff shot (the brand end card is added later in editing)."
          : "On-screen text: no overlaid text at all. No titles, subtitles, captions, logos or watermarks.",
      ].join("\n");
    });

  return { clips: { 1: build(1), 2: build(2), 3: build(3) }, tagline };
}
