import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { filesFrom } from "@/lib/uploads";

// Pictures drawn on the server: the link preview and the certificate. Only
// flexbox and inline styles work here, and every box needs display: flex.

const [medium, heavy, logo] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/fonts/inter-latin-500-normal.woff")),
  readFile(join(process.cwd(), "src/assets/fonts/inter-latin-800-normal.woff")),
  readFile(join(process.cwd(), "public/logos/leadforearth-logo.png"), "base64"),
]);
const LOGO = `data:image/png;base64,${logo}`;

const draw = (element: React.ReactElement, width: number, height: number, headers: Record<string, string> = {}) =>
  new ImageResponse(element, {
    width,
    height,
    fonts: [
      { name: "Inter", data: medium, weight: 500, style: "normal" },
      { name: "Inter", data: heavy, weight: 800, style: "normal" },
    ],
    // Short, so a report that is edited or taken down doesn't linger.
    headers: { "Cache-Control": "public, max-age=0, s-maxage=300", ...headers },
  });

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const sizeFor = (s: string, steps: [upTo: number, size: number][], least: number) => steps.find(([upTo]) => s.length <= upTo)?.[1] ?? least;

// The first photo, cropped, or null. The preview must still work without it.
async function photoOf(files: unknown): Promise<string | null> {
  const photo = filesFrom(files).find((f) => f.resourceType === "image");
  if (!photo || !URL.canParse(photo.url) || new URL(photo.url).hostname !== "res.cloudinary.com") return null;
  try {
    const res = await fetch(photo.url.replace("/upload/", "/upload/c_fill,g_auto,w_520,h_630,q_auto,f_jpg/"), { signal: AbortSignal.timeout(5000) });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/jpeg")) return null;
    return `data:image/jpeg;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function previewImage(report: { projectTitle: string; schoolName: string; documentationFiles: unknown }) {
  const photo = await photoOf(report.documentationFiles);
  const title = clip(report.projectTitle, 110);
  return draw(
    <div style={{ display: "flex", width: "100%", height: "100%", backgroundColor: "#0f3d1f", color: "#fff", fontFamily: "Inter" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: 64 }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 800 }}>
          <div style={{ display: "flex", padding: 6, marginRight: 18, borderRadius: 40, backgroundColor: "#fff" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={LOGO} width={52} height={52} />
          </div>
          #LEADforEarth
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: sizeFor(title, [[28, 80], [60, 62]], photo ? 46 : 54), fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5, wordBreak: "break-word" }}>{title}</div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 32, fontWeight: 500, lineHeight: 1.3, color: "#cfe8d3" }}>{clip(report.schoolName, 90)}</div>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      {photo && <img src={photo} width={520} height={630} />}
    </div>,
    1200,
    630,
  );
}

export function certificateImage(report: { projectTitle: string; schoolName: string; dateImplemented: Date | null }, filename: string) {
  const school = clip(report.schoolName, 120);
  const title = clip(report.projectTitle, 160);
  const date = report.dateImplemented?.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  // A4 on its side, sharp enough to print.
  return draw(
    <div style={{ display: "flex", width: "100%", height: "100%", padding: 60, backgroundColor: "#0f3d1f", fontFamily: "Inter" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", flex: 1, padding: "90px 130px", borderRadius: 36, backgroundColor: "#fbfdf9", color: "#0f3d1f", textAlign: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={LOGO} width={210} height={210} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 46, fontWeight: 500, color: "#3d5a45" }}>Certificate of participation</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 36, fontSize: sizeFor(school, [[30, 124], [60, 96]], 70), fontWeight: 800, lineHeight: 1.1, letterSpacing: -2, wordBreak: "break-word" }}>{school}</div>
          <div style={{ display: "flex", marginTop: 48, fontSize: 42, fontWeight: 500, color: "#3d5a45" }}>took part in #LEADforEarth with</div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 24, fontSize: sizeFor(title, [[50, 64], [100, 52]], 44), fontWeight: 800, lineHeight: 1.2, wordBreak: "break-word" }}>{title}</div>
          {date && <div style={{ display: "flex", marginTop: 30, fontSize: 38, fontWeight: 500, color: "#3d5a45" }}>{date}</div>}
        </div>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 500, color: "#3d5a45" }}>LEADForEarth, Lasallian East Asia District</div>
      </div>
    </div>,
    2338,
    1654,
    { "Content-Disposition": `attachment; filename="${filename}"` },
  );
}
