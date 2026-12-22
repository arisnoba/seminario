import { ImageResponse } from "next/og";
import { site } from "@/data/projects";
import { brandFont } from "@/lib/server/brand-font";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#111", color: "#fff", fontFamily: "Oranienbaum", fontSize: 132 }}>
        {site.name[0]}
      </div>
    ),
    { ...size, fonts: await brandFont() },
  );
}
