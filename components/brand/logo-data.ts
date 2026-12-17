import { LOGO_PATH } from "./logo-path";

/** The mark as a base64 SVG data URI (dark-surface colours), for OG and app icons rendered by next/og. */
export const LOGO_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0.18" y1="0.12" x2="0.86" y2="0.9"><stop offset="0.35" stop-color="#00E5FF"/><stop offset="0.72" stop-color="#FFFFFF"/></linearGradient></defs><path fill="url(#g)" fill-rule="evenodd" d="${LOGO_PATH}"/></svg>`
).toString("base64")}`;
