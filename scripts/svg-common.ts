// Common SVG helper utilities used by the generators

import { isAbsolute, join, normalize, fromFileUrl } from "jsr:@std/path";
import * as opentype from "npm:opentype.js@1.3.4";

export function escapeXml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function escapeAttr(s: string): string {
  return escapeXml(s);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function toPosixPath(p: string): string {
  return p.replaceAll("\\", "/");
}

export function escapeHref(href: string): string {
  const p = href.replaceAll("\\", "/");
  return p.split("/").map(encodeURIComponent).join("/");
}

export function absFrom(p: string, baseDir: string): string {
  const np = normalize(p);
  return isAbsolute(np) ? np : normalize(join(baseDir, np));
}

export async function fileToDataUri(path: string): Promise<string> {
  const bytes = await Deno.readFile(path);
  // infer mime from extension
  const ext = path.split('.').pop()?.toLowerCase() ?? 'png';
  const mime = ext === 'svg' ? 'image/svg+xml' : (ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png');
  return `data:${mime};base64,${b64(bytes)}`;
}

export function b64(bytes: Uint8Array): string {
  let s = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(s);
}

const _font: opentype.Font = opentype.parse(Deno.readFileSync(fromFileUrl(import.meta.resolve("./GenJyuuGothic/GenJyuuGothic-Bold.ttf"))).buffer)
export function estimateTextWidth(text: string, fontSize: number, opts?: { factor?: number }): number {
  if (!text) return 0;

  let font = _font
  const unitsPerEm = (font.unitsPerEm) ? font.unitsPerEm : 1000;
  const scale = fontSize / unitsPerEm;
  const glyphs = font.stringToGlyphs ? font.stringToGlyphs(text) : [];
  let sum = 0;
  if (glyphs && glyphs.length > 0) {
      for (const g of glyphs) {
          const adv = (g.advanceWidth != null) ? g.advanceWidth : (font.tables && (font.tables.hhea && font.tables.hhea.advanceWidthMax) ? font.tables.hhea.advanceWidthMax : unitsPerEm * 0.5);
          sum += adv * scale;
      }
  } else {
      for (const ch of text) {
          const glyph = font.charToGlyph ? font.charToGlyph(ch) : null;
          const adv = glyph && glyph.advanceWidth != null ? glyph.advanceWidth : unitsPerEm * 0.5;
          sum += adv * scale;
      }
  }
  const baseWidth = Math.ceil(sum);
  if (opts?.factor) return Math.ceil(baseWidth * opts.factor);
  return baseWidth;
}

export function renderCaption(text: string, x: number, y: number, anchor: "start" | "end", opts?: { factor?: number }) {
  const lines = text.split(/\r?\n/);
  const fontSize = 36;
  const lineGap = 10;
  const padX = 20;
  const padY = 14;

  // Use estimateTextWidth for each line, take the longest
  const boxW = Math.max(...lines.map((l) => estimateTextWidth(l, fontSize, opts))) + padX * 2;
  const boxH = lines.length * fontSize + (lines.length - 1) * lineGap + padY * 2;

  const rx = 18;
  const boxX = anchor === "start" ? x : x - boxW;
  const boxY = y;

  const textX = anchor === "start" ? boxX + padX : boxX + boxW - padX;
  const textAnchor = anchor === "start" ? "start" : "end";

  const firstBaseline = boxY + padY + Math.round(fontSize * 0.86);

  const svg = `\n  <g>\n    <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${rx}" fill="rgba(0,0,0,0.55)"/>\n    ${lines.map((l, i) => {
    const yy = firstBaseline + i * (fontSize + lineGap);
    return `<text x="${textX}" y="${yy}" text-anchor="${textAnchor}" class="capText">${escapeXml(l)}</text>`;
  }).join("\n    ")}\n  </g>`;

  return { svg, boxW, boxH };
}

export function computeCaptionPlacement(pos: string, a: { x: number; y: number; w: number; h: number }) {
  const m = 18;
  switch (pos) {
    case "topLeft":
      return { x: a.x + m, y: a.y + m, anchor: "start" as const };
    case "topRight":
      return { x: a.x + a.w - m, y: a.y + m, anchor: "end" as const };
    case "bottomRight":
      return { x: a.x + a.w - m, y: a.y + a.h - m, anchor: "end" as const, bottom: true as const };
    case "bottomLeft":
    default:
      return { x: a.x + m, y: a.y + a.h - m, anchor: "start" as const, bottom: true as const };
  }
}

export type Watermark = "draft";

const watermarkTexts: Record<Watermark, string> = {
  draft: "DRAFT",
};

export function renderWatermark(watermark: Watermark | undefined, w: number, h: number): string {
  if (!watermark) return "";
  const text = watermarkTexts[watermark];
  if (!text) throw new Error(`Unknown watermark: ${watermark}`);
  const fontSize = 64;
  const angle = -20;
  const stepX = estimateTextWidth(text, fontSize) + 160;
  const stepY = 220;
  const diag = Math.ceil(Math.hypot(w, h));
  const rows: string[] = [];
  for (let row = 0, y = -diag / 2; y <= diag / 2; row++, y += stepY) {
    const offset = (row % 2) * (stepX / 2);
    for (let x = -diag / 2 - offset; x <= diag / 2; x += stepX) {
      rows.push(`    <text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${escapeXml(text)}</text>`);
    }
  }
  return `  <g transform="translate(${w / 2}, ${h / 2}) rotate(${angle})" opacity="0.18" fill="#ff6b6b" font-family="&quot;Gen Jyuu Gothic&quot;, sans-serif" font-weight="800" font-size="${fontSize}" pointer-events="none">
${rows.join("\n")}
  </g>`;
}
