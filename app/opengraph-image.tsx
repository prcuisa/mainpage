import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { LOGO_DATA_URI as logo } from "@/components/brand/logo-data";

export const alt = `${site.name} — ${site.identity}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d1314",
          backgroundImage:
            "linear-gradient(to bottom, rgba(0,194,204,0.10) 1px, transparent 1px), linear-gradient(to right, rgba(0,194,204,0.10) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          color: "#f5f4f0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={64} height={64} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>PRCUISA</span>
            <span style={{ fontSize: 20, color: "#00c2cc" }}>{site.identity}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: -3 }}>
          <span>{site.headline[0]}</span>
          <span style={{ color: "#00c2cc" }}>{site.headline[1]}</span>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#c8f169" }}>{site.tagline}</div>
      </div>
    ),
    size
  );
}
