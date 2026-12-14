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
  renderWatermark,
  type Watermark,
} from "./svg-common.ts";

// ---- Config ----
type ImageSpec = string | {
  path: string;
  fit?: "cover" | "contain" | "stretch";
  cornerRadius?: number;
  dim?: number;
  /** If true, embed the image bytes as a data URI instead of referencing by relative path */
  embed?: boolean;
};

type NormalizedImageSpec = {
  path: string;
  fit?: "cover" | "contain" | "stretch";
  cornerRadius?: number;
  dim?: number;
  embed?: boolean;
};

const normalizeImageSpec = (spec: ImageSpec): NormalizedImageSpec => {
  return typeof spec === "string" ? { path: spec } : spec;
};

const getImagePath = (spec?: ImageSpec): string | undefined => {
  if (!spec) return undefined;
  return typeof spec === "string" ? spec : spec.path;
};

type Config = {
  // title is kept for backward compatibility but no longer rendered
  title?: string;
  subtitle?: string;
  pill?: { text?: string; color?: string };
  footer?: { label: string; url: string };
  layout?: "single" | "split" | "triple";
  image?: ImageSpec;
  compare?: {
    left: ImageSpec;
    right: ImageSpec;
    gap?: number;
    arrows?: Array<{ offsetX?: number; offsetY?: number; scale?: number; color?: string }>;
  };
  settings?: ImageSpec;
  overlayCaption?: { text?: string; position?: "topLeft" | "topRight" | "bottomLeft" | "bottomRight" };
  size?: { width?: number; height?: number };
  watermark?: Watermark;
  output?: string;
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

const layout = cfg.layout ?? "single";

if (layout === "single") {
  if (!getImagePath(cfg?.image)) throw new Error("input.image.path is required");
} else if (layout === "split") {
  if (!getImagePath(cfg?.compare?.left) || !getImagePath(cfg?.compare?.right)) {
    throw new Error("input.compare.left.path and input.compare.right.path are required for split layout");
  }
} else if (layout === "triple") {
  if (!getImagePath(cfg?.compare?.left) || !getImagePath(cfg?.compare?.right) || !getImagePath(cfg?.settings)) {
    throw new Error("input.compare.left.path, input.compare.right.path, and input.settings.path are required for triple layout");
  }
} else {
  throw new Error(`Unknown layout: ${layout}`);
}

const outputFromJson = cfg?.output;
const outputPath = outputOverride ?? outputFromJson;
if (!outputPath) throw new Error("Output path is required: provide -o/--output or set input.output");

// Require subtitle since we no longer render title.
if (!cfg?.subtitle) throw new Error("input.subtitle is required (title is no longer rendered)");

const outW = cfg.size?.width ?? 1600;
const outH = cfg.size?.height ?? 900;

const outputAbs = absFrom(outputPath, Deno.cwd());
const outputDir = dirname(outputAbs);

const resolveImageHref = async (spec: NormalizedImageSpec) => {
  const abs = absFrom(spec.path, configDir);
  return spec.embed ? await fileToDataUri(abs) : toPosixPath(relative(outputDir, abs));
};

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

const getPreserveAspectRatio = (fit?: "cover" | "contain" | "stretch") => {
  const mode = fit ?? "cover";
  return mode === "stretch" ? "none" : (mode === "contain" ? "xMidYMid meet" : "xMidYMid slice");
};

const compareGap = cfg.compare?.gap ?? 16;

// Pill under panel (outside)
const pillH = 48;
const pillRx = 24;
const pillPadX = 22;
const pillMinW = 140;
const pillMaxW = 420;

// Rough text width estimate: 0.62em per char for this font weight.
const pillFontSize = 28;
const pillTextW = estimateTextWidth(cfg.pill?.text ?? "", pillFontSize);
const pillW = clamp(pillTextW + pillPadX * 2, pillMinW, pillMaxW);

// Align with caption's left margin
const capMargin = 18;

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

// Subtitle panel layout
const subtitleLines = cfg.subtitle.split("\n");
const subtitleFontSize = 54;
const subtitleLineGap = 10;
const subtitlePadX = 28;
const subtitlePadY = 18;
const subtitleTextW = Math.max(...subtitleLines.map((line) => estimateTextWidth(line, subtitleFontSize)), 0);
const panelW = clamp(subtitleTextW + subtitlePadX * 2, 360, card.w - capMargin * 2);
const panelH = subtitlePadY * 2 + subtitleLines.length * subtitleFontSize + (subtitleLines.length - 1) * subtitleLineGap;
const panel = {
  x: card.x + 34,
  y: card.y + 30,
  w: panelW,
  h: panelH,
  r: 22,
};
const subtitleX = panel.x + subtitlePadX;
const subtitleStartY = panel.y + subtitlePadY + subtitleFontSize * 0.9;

// Place pill just below subtitle panel
const pillX = panel.x + subtitlePadX;
const pillY = panel.y + panel.h + 8;

const footerText = cfg.footer
  ? `${cfg.footer.label ?? ""} ${cfg.footer.url ?? ""}`.trim()
  : "";

type ImageBlock = { id: string; area: { x: number; y: number; w: number; h: number }; spec: NormalizedImageSpec; radius: number };
const imageBlocks: ImageBlock[] = [];

if (layout === "single" && cfg.image) {
  const image = normalizeImageSpec(cfg.image);
  imageBlocks.push({ id: "imgClip", area: imgArea, spec: image, radius: image.cornerRadius ?? card.r });
} else if (layout === "split" && cfg.compare) {
  const leftW = Math.floor((card.w - compareGap) / 2);
  const rightW = card.w - compareGap - leftW;
  const leftImage = normalizeImageSpec(cfg.compare.left);
  const rightImage = normalizeImageSpec(cfg.compare.right);
  imageBlocks.push({
    id: "imgLeft",
    area: { x: card.x, y: card.y, w: leftW, h: card.h },
    spec: leftImage,
    radius: leftImage.cornerRadius ?? 20,
  });
  imageBlocks.push({
    id: "imgRight",
    area: { x: card.x + leftW + compareGap, y: card.y, w: rightW, h: card.h },
    spec: rightImage,
    radius: rightImage.cornerRadius ?? 20,
  });
} else if (layout === "triple" && cfg.compare && cfg.settings) {
  const colW = Math.floor((card.w - compareGap * 2) / 3);
  const rightW = card.w - compareGap * 2 - colW * 2;
  const leftImage = normalizeImageSpec(cfg.compare.left);
  const rightImage = normalizeImageSpec(cfg.compare.right);
  const settingsImage = normalizeImageSpec(cfg.settings);
  imageBlocks.push({
    id: "imgLeft",
    area: { x: card.x, y: card.y, w: colW, h: card.h },
    spec: leftImage,
    radius: leftImage.cornerRadius ?? 20,
  });
  imageBlocks.push({
    id: "imgMid",
    area: { x: card.x + colW + compareGap, y: card.y, w: colW, h: card.h },
    spec: rightImage,
    radius: rightImage.cornerRadius ?? 20,
  });
  imageBlocks.push({
    id: "imgRight",
    area: { x: card.x + colW * 2 + compareGap * 2, y: card.y, w: rightW, h: card.h },
    spec: settingsImage,
    radius: settingsImage.cornerRadius ?? 20,
  });
}

const clipDefs = await Promise.all(imageBlocks.map(async (block) => {
  return `<clipPath id="${block.id}">
      <rect x="${block.area.x}" y="${block.area.y}" width="${block.area.w}" height="${block.area.h}" rx="${block.radius}"/>
    </clipPath>`;
}));

const imageSvgs = await Promise.all(imageBlocks.map(async (block) => {
  const href = await resolveImageHref(block.spec);
  const preserveAspectRatio = getPreserveAspectRatio(block.spec.fit);
  const dim = clamp(block.spec.dim ?? 0, 0, 1);
  return `
  <g clip-path="url(#${block.id})">
    <image href="${escapeHref(href)}" x="${block.area.x}" y="${block.area.y}" width="${block.area.w}" height="${block.area.h}" preserveAspectRatio="${preserveAspectRatio}"/>
    ${dim > 0 ? `<rect x="${block.area.x}" y="${block.area.y}" width="${block.area.w}" height="${block.area.h}" fill="#000" opacity="${dim.toFixed(3)}"/>` : ""}
  </g>`;
}));

const arrowSvg = (() => {
  const arrows = cfg.compare?.arrows ?? [];
  if (arrows.length === 0 || layout === "single") return "";

  const baseCenterY = card.y + (card.h / 2);
  const baseCenterX = (() => {
    if (layout !== "triple") return card.x + (card.w / 2);
    const colW = Math.floor((card.w - compareGap * 2) / 3);
    return card.x + colW + compareGap / 2;
  })();
  const baseArrowW = layout === "triple" ? 80 : 120;

  const renderArrow = (centerX: number, centerY: number, scale: number, color: string) => {
    const arrowW = baseArrowW * scale;
    const arrowStroke = 8 * scale;
    const x1 = centerX - arrowW / 2;
    const x2 = centerX + arrowW / 2;
    const y = centerY;
    const head = 22 * scale;

    return `
  <g filter="url(#textShadow)">
    <line x1="${x1}" y1="${y}" x2="${x2 - head}" y2="${y}" stroke="${escapeAttr(color)}" stroke-width="${arrowStroke}" stroke-linecap="round"/>
    <path d="M ${x2 - head} ${y - head} L ${x2} ${y} L ${x2 - head} ${y + head} Z" fill="${escapeAttr(color)}"/>
  </g>`;
  };

  return arrows.map((arrow) => {
    const scale = arrow.scale ?? 1;
    const color = arrow.color ?? "#ffffff";
    const centerX = baseCenterX + (arrow.offsetX ?? 0);
    const centerY = baseCenterY + (arrow.offsetY ?? 0);
    return renderArrow(centerX, centerY, scale, color);
  }).join("\n");
})();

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
${clipDefs.join("\n")}
    <style>
      .subtitle { font: 800 54px "Gen Jyuu Gothic", sans-serif; fill: #e9eefc; }
      .pill { font: 800 28px "Gen Jyuu Gothic", sans-serif; fill: #0b1220; }
      .footer { font: 600 26px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: #8fa0c9; }
      .capText { font: 800 36px "Gen Jyuu Gothic", sans-serif; fill: #ffffff; }
    </style>
  </defs>

  <rect x="0" y="0" width="${outW}" height="${outH}" fill="url(#bg)"/>

  <!-- Card image (fills whole card) -->
${imageSvgs.join("\n")}

${arrowSvg}

  <!-- Subtitle panel -->
  <rect x="${panel.x}" y="${panel.y}" width="${panel.w}" height="${panel.h}" rx="${panel.r}" fill="#3A3A3A" opacity="0.78" filter="url(#shadow)"/>
  <g filter="url(#textShadow)">
  ${subtitleLines.map((line, i) => {
    const y = subtitleStartY + i * (subtitleFontSize + subtitleLineGap);
    return `<text x="${subtitleX}" y="${y}" class="subtitle">${escapeXml(line)}</text>`;
  }).join("\n  ")}
  </g>

  ${cfg.pill?.text ? `
  <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="${pillRx}" fill="${escapeAttr(cfg.pill.color ?? "#8ED1C2")}"/>
  <text x="${pillX + pillW / 2}" y="${pillY + 34}" text-anchor="middle" class="pill">${escapeXml(cfg.pill.text)}</text>
  ` : ""}

  ${capSvg}

  ${cfg.footer ? `<text x="110" y="${outH - 35}" class="footer">${escapeXml(footerText)}</text>` : ""}

${renderWatermark(cfg.watermark, outW, outH)}
</svg>
`;

//await Deno.mkdir(outputDir, { recursive: true }); // avoid permission error
await Deno.writeTextFile(outputAbs, svg);
console.log(`Wrote ${outputAbs}`);
