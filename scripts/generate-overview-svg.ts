// deno-lint-ignore-file no-explicit-any
/**
 * Generate overview SVG from a JSON input.
 *
 * Design goals:
 * - Reusable across versions: title/subtitle/footer/bullets all come from JSON.
 * - Bullet count can vary: we auto-compute line spacing to fit inside the card.
 * - Output is pure SVG (no external assets).
 */

import { parseArgs } from "jsr:@std/cli/parse-args";
import { escapeXml, clamp, estimateTextWidth, renderWatermark, type Watermark } from "./svg-common.ts";

type OverviewInput = {
  lang?: "jp" | "en";
  title: string;
  subtitle: string;
  pill?: { text?: string };
  footer?: { label: string; url: string };
  bullets: string[];
  watermark?: Watermark;
  scales?: {
    headingArea?: number;
    title?: number;
    subtitle?: number;
    pill?: number;
  }
};

const args = parseArgs(Deno.args, {
  string: ["input", "output"],
  boolean: ["help"],
  alias: { i: "input", o: "output", h: "help" },
});

if (args.help || !args.input || !args.output) {
  console.log(`Usage:
  deno run -A generate-overview-svg.ts -i <input.json> -o <output.svg>

Notes:
- Bullets are rendered inside the card.
- Footer is rendered outside the card.
`);
  Deno.exit(args.help ? 0 : 2);
}

const inputPath = String(args.input);
const outputPath = String(args.output);

const data = JSON.parse(await Deno.readTextFile(inputPath)) as OverviewInput;

if (!data?.title || !data?.subtitle || !Array.isArray(data?.bullets) || data.bullets.length === 0) {
  throw new Error("Invalid input JSON: required fields are title, subtitle, bullets[] (non-empty)");
}

const pillText = data.pill?.text ?? "Highlights";
const footerText = data.footer ? `${data.footer.label}: ${data.footer.url}` : "";

const headingAreaScale = data.scales?.headingArea ?? 1;
const titleScale = data.scales?.title ?? headingAreaScale;
const subtitleScale = data.scales?.subtitle ?? headingAreaScale;
const pillScale = data.scales?.pill ?? 1;

// Pill sizing (auto)
const pillH = 48 * pillScale;
const pillRx = 24 * pillScale;
const pillFontSize = 28 * pillScale;
const pillTextOffsetY = 34 * pillScale; // baseline from pill top
const pillPadX = 22;
const pillMinW = 140;
const pillMaxW = 520;
const pillTextW = estimateTextWidth(pillText, pillFontSize);
const pillW = clamp(pillTextW + pillPadX * 2, pillMinW, pillMaxW);

// --- Layout constants (tuned for 1600x900, card 720px tall) ---
const W = 1600;
const H = 900;
const card = { x: 110, y: 90, w: 1380, h: 720, r: 28 };

// Header block
const subtitleLines = data.subtitle.split("\n");

const titleFontSize = 86 * titleScale;
const subtitleFontSize = 38 * subtitleScale;
const subtitleLineHeight = 38 * subtitleScale + 10; // font size + line gap

const titleY = 90 + 40 + 80 * titleScale;
const subtitleY = titleY + 25 * headingAreaScale + 35 * subtitleScale;
const pillY = subtitleY + 35 * headingAreaScale + (subtitleLines.length - 1) * subtitleLineHeight;
const bulletsTopY = pillY + pillH + 27 * headingAreaScale; // group translate Y

// Bullets area inside card: from bulletsTopY to card bottom with some padding.
const bulletsAreaTop = bulletsTopY;
const bulletsAreaBottom = card.y + card.h - 60; // inside-card bottom padding
const bulletsAreaHeight = bulletsAreaBottom - bulletsAreaTop;

// Bullet baseline positions are relative to group.
const n = data.bullets.length;

// Choose spacing to fit; keep it in a nice range.
const maxSpacing = 72;
const spacing = clamp(Math.floor(bulletsAreaHeight / Math.max(1, n - 1)), 0, maxSpacing);

// With chosen spacing, compute total height; if too tall (can happen when n is huge), reduce font size.
let bulletFontSize = 40;
let bulletYOffset = 30; // baseline from circle center-ish

// Hard safety: if n is very large, also reduce spacing a bit more.
if (n > 10) {
  bulletFontSize = 34;
}
if (n > 14) {
  bulletFontSize = 30;
}

const bulletsSvg = renderBullets(data.bullets, {
  dotColor: "#9BB8FF",
  dotR: 10,
  // positions
  startCy: 16,
  step: spacing,
  textX: 45,
  textBaselineOffset: bulletYOffset,
});

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2D2D2D"/>
      <stop offset="1" stop-color="#242424"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
    <style>
      .title { font: 700 ${titleFontSize}px "Gen Jyuu Gothic", sans-serif; fill: #e9eefc; }
      .subtitle { font: 600 ${subtitleFontSize}px "Gen Jyuu Gothic", sans-serif; fill: #b9c3de; }
      .pill { font: 700 ${pillFontSize}px "Gen Jyuu Gothic", sans-serif; fill: #0b1220; }
      .bullet { font: 700 ${bulletFontSize}px "Gen Jyuu Gothic", sans-serif; fill: #e9eefc; }
      .footer { font: 600 26px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: #8fa0c9; }
    </style>
  </defs>

  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="${card.r}" fill="#3A3A3A" opacity="0.92" filter="url(#shadow)"/>

  <text x="170" y="${titleY}" class="title">${escapeXml(data.title)}</text>
  ${
    subtitleLines.map((_, idx) => {
      const y = subtitleY + idx * subtitleLineHeight;
      return `<text x="170" y="${y}" class="subtitle">${escapeXml(subtitleLines[idx])}</text>`;
    }).join("\n")
  }

  <rect x="170" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillRx}" fill="#8ED1C2"/>
  <text x="${170 + pillW / 2}" y="${pillY + pillTextOffsetY}" text-anchor="middle" class="pill">${escapeXml(pillText)}</text>

  <g transform="translate(170, ${bulletsTopY})">
${bulletsSvg}
  </g>

  ${footerText ? `<text x="110" y="865" class="footer">${escapeXml(footerText)}</text>` : ""}

${renderWatermark(data.watermark, W, H)}
</svg>
`;

await Deno.writeTextFile(outputPath, svg);

function renderBullets(lines: string[], opts: {
  dotColor: string;
  dotR: number;
  startCy: number;
  step: number;
  textX: number;
  textBaselineOffset: number;
}): string {
  return lines.map((line, idx) => {
    const cy = opts.startCy + idx * opts.step;
    const ty = cy + (opts.textBaselineOffset - opts.startCy);
    // Note: no XML comments containing "--".
    let lineSvg = ''
    if (!line.startsWith("nodot:")) {
      lineSvg += `    <circle cx="16" cy="${cy}" r="${opts.dotR}" fill="${opts.dotColor}"/>\n`;
    } else {
      line = line.substring("nodot:".length)
    }
    lineSvg += `    <text x="${opts.textX}" y="${ty}" class="bullet">${escapeXml(line)}</text>`;
    return lineSvg;
  }).join("\n\n");
}
