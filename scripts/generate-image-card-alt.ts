// deno-lint-ignore-file no-explicit-any
/**
 * Generate alt text for image cards from JSON input.
 */

import { parseArgs } from "jsr:@std/cli/parse-args";

type ImageSpec = string | {
  path: string;
  fit?: "cover" | "contain" | "stretch";
  cornerRadius?: number;
  dim?: number;
  embed?: boolean;
};

type Config = {
  title?: string;
  subtitle?: string;
  pill?: { text?: string; color?: string };
  footer?: { label: string; url?: string };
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
  output?: string;
};

const args = parseArgs(Deno.args, {
  string: ["input", "output"],
  boolean: ["help"],
  alias: { i: "input", o: "output", h: "help" },
});

if (args.help || !args.input || !args.output) {
  console.log(`Usage:
  deno run -A generate-image-card-alt.ts -i <input.json> -o <output.txt>

Notes:
- The output path in JSON is ignored; only -o/--output is used.
`);
  Deno.exit(args.help ? 0 : 2);
}

const inputPath = String(args.input);
const outputPath = String(args.output);

const cfg = JSON.parse(await Deno.readTextFile(inputPath)) as Config;

if (!cfg?.subtitle) {
  throw new Error("input.subtitle is required");
}

const layout = cfg.layout ?? "single";

const sentences: string[] = [];

sentences.push(`[${cfg.subtitle}]`);

if (cfg.pill?.text) {
  sentences.push(`(${cfg.pill.text})`);
}

if (cfg.overlayCaption?.text) {
  sentences.push(`${cfg.overlayCaption.text}`);
}

if (cfg.footer?.label) {
  sentences.push(`${cfg.footer.label}${cfg.footer.url ? ` ${cfg.footer.url}` : ""}.`);
}

const altText = sentences.join("\n").trim();

await Deno.writeTextFile(outputPath, altText + "\n");

