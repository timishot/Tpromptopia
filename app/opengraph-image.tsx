import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Tpromptopia. Prompts for AI, with gaps for your own words.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(join(process.cwd(), "app/fonts/Gabarito-Bold.woff"));
  const word = { marginRight: 26 };
  const gap = { ...word, background: "#fff", borderRadius: 18, padding: "0 24px" };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexWrap: "wrap", alignContent: "center", padding: "0 70px", rowGap: 22, background: "#ffd62e", color: "#12382b", fontFamily: "Gabarito", fontSize: 108, lineHeight: 1.15, letterSpacing: -3 }}>
        <span style={word}>Prompts</span><span style={word}>for</span><span style={word}>AI,</span><span style={word}>with</span>
        <span style={gap}>gaps</span><span style={word}>for</span><span style={word}>your</span><span style={gap}>own words</span>
      </div>
    ),
    { ...size, fonts: [{ name: "Gabarito", data: font, weight: 700 }] }
  );
}
