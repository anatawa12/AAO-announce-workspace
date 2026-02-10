// deno-lint-ignore-file no-explicit-any
/**
 * Generate an overview-like SVG card that embeds a PNG inside the card area.
 *
 * Key points
 * - Overview-like frame (#2D2D2D background + card)
 * - Title/subtitle/pill at top
 * - Embedded image area inside the card (rounded clip)
 * - Optional dim overlay for text readability
 * - Optional overlay caption on the embedded image (simple chip)
 *
 * Output SVG references the base image by relative path.
 */

import { parseArgs } from "jsr:@std/cli/parse-args";
import { dirname, relative } from "jsr:@std/path";
import {
  escapeXml,
  escapeAttr,
  clamp,
  toPosixPath,
  escapeHref,
  absFrom,
  fileToDataUri,
  renderCaption,
  computeCaptionPlacement,
  estimateTextWidth,
} from "./svg-common.ts";

// ---- Config ----
type Config = {
  // title is kept for backward compatibility but no longer rendered
  title?: string;
  subtitle?: string;
  pill?: { text?: string; color?: string };
  footer?: { label: string; url: string };
  image: {
    path: string;
    fit?: "cover" | "contain" | "stretch";
    cornerRadius?: number;
    dim?: number;
    /** If true, embed the image bytes as a data URI instead of referencing by relative path */
    embed?: boolean;
  };
  overlayCaption?: { text?: string; position?: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" };
  size?: { width?: number; height?: number };
  output: string;
};

// ---- Main ----
const args = parseArgs(Deno.args, {
  string: ["input", "output"],
  boolean: ["help"],
  alias: { i: "input", o: "output", h: "help" },
});

if (args.help || !args.input) {
  console.log(`Usage:
  deno run -A generate-image-card-svg.ts -i <input.json> [-o <output.svg>]

Notes:
- If -o/--output is omitted, input JSON must include \"output\".
`);
  Deno.exit(args.help ? 0 : 2);
}

const inputPath = String(args.input);
const outputOverride = args.output ? String(args.output) : null;

const configPath = inputPath;
const configDir = dirname(configPath);

const cfg = JSON.parse(await Deno.readTextFile(configPath)) as Config;

if (!cfg?.image?.path) throw new Error("input.image.path is required");

const outputFromJson = cfg?.output;
const outputPath = outputOverride ?? outputFromJson;
if (!outputPath) throw new Error("Output path is required: provide -o/--output or set input.output");

// Require subtitle since we no longer render title.
if (!cfg?.subtitle) throw new Error("input.subtitle is required (title is no longer rendered)");

const outW = cfg.size?.width ?? 1600;
const outH = cfg.size?.height ?? 900;

const outputAbs = absFrom(outputPath, Deno.cwd());
const outputDir = dirname(outputAbs);

const baseImageAbs = absFrom(cfg.image.path, configDir);
//assertFile(baseImageAbs); // not necessary to exist at this point

const baseHref = cfg.image.embed
  ? await fileToDataUri(baseImageAbs)
  : toPosixPath(relative(outputDir, baseImageAbs));

// ---- Layout (1600x900 tuned) ----
// Reduce outer margins. Also make the bottom margin depend on footer presence.
const sideMargin = 70;
const topMargin = 55;
// If footer exists, reserve extra space for it; otherwise keep margins symmetric.
const bottomMargin = cfg.footer ? 70 : topMargin;
const card = {
  x: sideMargin,
  y: topMargin,
  w: outW - sideMargin * 2,
  h: outH - topMargin - bottomMargin,
  r: 28,
};

// Image fills entire card
const imgArea = { x: card.x, y: card.y, w: card.w, h: card.h };

const dim = clamp(cfg.image.dim ?? 0, 0, 1);

const fit = cfg.image.fit ?? "cover";
const preserveAspectRatio = fit === "stretch"
  ? "none"
  : (fit === "contain" ? "xMidYMid meet" : "xMidYMid slice");

const pillText = cfg.pill?.text ?? "";
const pillColor = cfg.pill?.color ?? "#8ED1C2";

const footerText = cfg.footer ? `${cfg.footer.label}: ${cfg.footer.url}` : "";

// Subtitle panel (semi-transparent)
const panelPaddingX = 18;
const panelPaddingTop = 14;
const panelPaddingBottom = 13;

// Keep font size as-is; only tighten spacing
const subtitleFontSize = 54;
const subtitleLineGap = 10;
const subtitleLines = String(cfg.subtitle).split(/\r?\n/);
const subtitleBlockH = subtitleLines.length * subtitleFontSize + (subtitleLines.length - 1) * subtitleLineGap;

const panel = {
  x: card.x + 20,
  y: card.y + 20,
  w: card.w - 40,
  h: panelPaddingTop + subtitleBlockH + panelPaddingBottom,
  r: 22,
};

const subtitleX = panel.x + panelPaddingX;
const subtitleStartY = panel.y + panelPaddingTop + Math.round(subtitleFontSize * 0.86);

// Pill under panel (outside)
const pillH = 48;
const pillRx = 24;
const pillPadX = 22;
const pillMinW = 140;
const pillMaxW = 420;

// Rough text width estimate: 0.62em per char for this font weight.
const pillFontSize = 28;
const pillTextW = estimateTextWidth(pillText, pillFontSize);
const pillW = clamp(pillTextW + pillPadX * 2, pillMinW, pillMaxW);

// Align with caption's left margin
const capMargin = 18;
const captionLeft = imgArea.x + capMargin;
const pillX = captionLeft;
const pillY = panel.y + panel.h + 8;

// Overlay caption chip (on top of embedded image)
const capText = cfg.overlayCaption?.text ?? "";
const capPos = cfg.overlayCaption?.position ?? "bottomLeft";
const cap = computeCaptionPlacement(capPos, imgArea);

// Pre-render caption to know its height so we can bottom-align without extra gap.
let capSvg = "";
if (capText) {
  const capOpts = {};
  const capRendered = renderCaption(capText, cap.x, 0, cap.anchor, capOpts);
  const boxY = (cap as any).bottom ? (cap.y - capRendered.boxH) : 0;
  capSvg = renderCaption(capText, cap.x, boxY, cap.anchor, capOpts).svg;
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}" viewBox="0 0 ${outW} ${outH}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2D2D2D"/>
      <stop offset="1" stop-color="#242424"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
    <filter id="textShadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#000" flood-opacity="0.75"/>
    </filter>
    <clipPath id="imgClip">
      <rect x="${imgArea.x}" y="${imgArea.y}" width="${imgArea.w}" height="${imgArea.h}" rx="${card.r}"/>
    </clipPath>
    <style>
      .subtitle { font: 800 54px "Gen Jyuu Gothic", sans-serif; fill: #e9eefc; }
      .pill { font: 800 28px "Gen Jyuu Gothic", sans-serif; fill: #0b1220; }
      .footer { font: 600 26px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: #8fa0c9; }
      .capText { font: 800 36px "Gen Jyuu Gothic", sans-serif; fill: #ffffff; }
    </style>
  </defs>

  <rect x="0" y="0" width="${outW}" height="${outH}" fill="url(#bg)"/>

  <!-- Card image (fills whole card) -->
  <g clip-path="url(#imgClip)">
    <image href="${escapeHref(baseHref)}" x="${imgArea.x}" y="${imgArea.y}" width="${imgArea.w}" height="${imgArea.h}" preserveAspectRatio="${preserveAspectRatio}"/>
    ${dim > 0 ? `<rect x="${imgArea.x}" y="${imgArea.y}" width="${imgArea.w}" height="${imgArea.h}" fill="#000" opacity="${dim.toFixed(3)}"/>` : ""}
  </g>

  <!-- Subtitle panel -->
  <rect x="${panel.x}" y="${panel.y}" width="${panel.w}" height="${panel.h}" rx="${panel.r}" fill="#3A3A3A" opacity="0.78" filter="url(#shadow)"/>
  <g filter="url(#textShadow)">
  ${subtitleLines.map((line, i) => {
    const y = subtitleStartY + i * (subtitleFontSize + subtitleLineGap);
    return `<text x="${subtitleX}" y="${y}" class="subtitle">${escapeXml(line)}</text>`;
  }).join("\n  ")}
  </g>

  ${pillText ? `
  <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillRx}" fill="${escapeAttr(pillColor)}"/>
  <text x="${pillX + pillW / 2}" y="${pillY + 34}" text-anchor="middle" class="pill">${escapeXml(pillText)}</text>
  ` : ""}

  ${capSvg}

  ${footerText ? `<text x="110" y="${outH - 35}" class="footer">${escapeXml(footerText)}</text>` : ""}
</svg>
`;

//await Deno.mkdir(outputDir, { recursive: true }); // avoid permission error
await Deno.writeTextFile(outputAbs, svg);
console.log(`Wrote ${outputAbs}`);
