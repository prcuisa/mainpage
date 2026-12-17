/** Gemini makes one clip of about 10 seconds; a film is 1–3 clips cut together. Shared by server and client. */
export const CLIP_SECONDS = 10;
export const CLIP_COUNTS = [1, 2, 3] as const;
export type ClipCount = (typeof CLIP_COUNTS)[number];
