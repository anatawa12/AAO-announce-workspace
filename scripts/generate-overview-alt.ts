// deno-lint-ignore-file no-explicit-any
/**
 * Generate alt text for overview images from JSON input.
 */

import { parseArgs } from "jsr:@std/cli/parse-args";

type OverviewInput = {
  lang?: "jp" | "en";
  title: string;
  subtitle: string;
  pill?: { text?: string };
  footer?: { label: string; url?: string };
  bullets: string[];
};

const args = parseArgs(Deno.args, {
  string: ["input", "output"],
  boolean: ["help"],
  alias: { i: "input", o: "output", h: "help" },
});

if (args.help || !args.input || !args.output) {
  console.log(`Usage:
  deno run -A generate-overview-alt.ts -i <input.json> -o <output.txt>

Notes:
- The output path in JSON is ignored; only -o/--output is used.
`);
  Deno.exit(args.help ? 0 : 2);
}

const inputPath = String(args.input);
const outputPath = String(args.output);

const data = JSON.parse(await Deno.readTextFile(inputPath)) as OverviewInput;

if (!data?.title || !data?.subtitle || !Array.isArray(data?.bullets) || data.bullets.length === 0) {
  throw new Error("Invalid input JSON: required fields are title, subtitle, bullets[] (non-empty)");
}

const sentences: string[] = [];

sentences.push(`[${data.title}]`);
sentences.push(`${data.subtitle}`);

if (data.pill?.text) {
  sentences.push(`(${data.pill.text})`);
}

const bullets = data.bullets.map((b) => b.trim()).filter(Boolean);
if (bullets.length > 0) {
  for (const bullet of bullets) {
    sentences.push(`- ${bullet.trim()}`);
  }
}

if (data.footer?.label) {
  sentences.push(`${data.footer.label}${data.footer.url ? `: ${data.footer.url}` : ""}.`);
}

const altText = sentences.join("\n").trim();

await Deno.writeTextFile(outputPath, altText + "\n");

