import { ImageResponse } from "next/og";
import { LOGO_DATA_URI as logo } from "@/components/brand/logo-data";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the mark on brand ink, since iOS ignores transparent SVG icons. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d1314" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={128} height={128} alt="" />
      </div>
    ),
    size
  );
}
