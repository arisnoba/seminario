import { ImageResponse } from "next/og";
import { site } from "@/data/projects";
import { seo } from "@/data/seo";
import { SHARE_IMAGE } from "@/lib/seo";
import { brandFont } from "@/lib/server/brand-font";

export const dynamic = "force-static";

/** Shown when a page without a cover of its own is shared. */
export async function GET() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#fff", color: "#111", fontFamily: "Oranienbaum" }}>
        <div style={{ fontSize: 220, letterSpacing: "-0.03em", lineHeight: 1 }}>{site.name}</div>
        <div style={{ marginTop: 24, fontSize: 36, color: "#6b6b6b" }}>{seo.person.jobTitle}</div>
      </div>
    ),
    { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height, fonts: await brandFont() },
  );
}
