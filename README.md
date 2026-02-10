# AAO announcement workspace

This directory is a self-contained workspace for generating announcement images and post drafts for AAO (Avatar Optimizer) posts (Twitter/Mastodon/Misskey/Discord/VRChat/etc.).

It’s designed so both humans and automation can:
- edit a small JSON file per image,
- build SVG/PNG outputs reproducibly via `make`,
- maintain platform-specific post copy alongside each release.

## Directory layout

- `Makefile`
  - Build entry point.
  - Converts JSON → SVG (Deno scripts) and SVG → PNG (`rsvg-convert`).

- `scripts/`
  - `generate-overview-svg.ts`: overview card generator (title/subtitle + bullet list).
  - `generate-image-card-svg.ts`: “embedded image card” generator (screenshot/image + overlay text).
  - `svg-common.ts`: shared SVG helpers (escaping, sizing, font-backed text width estimation).
  - `overview.schema.json` / `image-card.schema.json`: JSON schemas.

- `1.9.0/`, `1.8.0/`, ...
  - Version folders.
  - Image inputs: `*.overview.json`, `*.image-card.json`.
  - Post text drafts (platform-specific): `tweet-*.md`, `misskey-*.md`, `discord-*.md`, `vrchat-*.md`, etc.
  - Outputs are generated next to them as `*.out.svg` and `*.out.png`.

- `examples/`
  - Misc. examples / experiments.

## Prerequisites

- Deno (used to run the generators)
- librsvg / `rsvg-convert` (used to rasterize SVG → PNG)

The Makefile runs Deno with:
- restricted read access: `--allow-read=.`
- write access only to the output being generated: `--allow-write=<output>`
- `--node-modules-dir=none --no-lock`

## Quick start

Build all images for a version folder:

```sh
cd Packages/AvatarOptimizer/.tweet/images
make 1.9.0
```

Clean generated outputs:

```sh
cd Packages/AvatarOptimizer/.tweet/images
make clean
```

### What gets generated

For each JSON in `1.9.0/*.json`:
- Input: `*.overview.json` → Output: `*.overview.json.out.svg` → `*.overview.json.out.png`
- Input: `*.image-card.json` → Output: `*.out.svg` → `*.out.png`

(These are implemented as Makefile pattern rules; see `Makefile` for the exact mapping.)

## Authoring inputs

### Overview card (`*.overview.json`)

Use this for the “highlights / main new features” summary card.

Minimal fields:
- `title`: top title
- `subtitle`: second line
- `bullets`: array of bullet strings

Optional:
- `pill.text`: text inside the pill (defaults to `Highlights`)
- `footer.label` + `footer.url`: footer text shown outside the card

Schema: `scripts/overview.schema.json`

### Embedded image card (`*.image-card.json`)

Use this for a card that shows a screenshot/image with a semi-transparent overlay and text.

Important fields:
- `subtitle`: main overlay text (title is intentionally not rendered)
- `pill.text`: small pill label (e.g. `AAO 1.9`)
- `image.path`: path to the PNG file (usually next to the JSON)

Optional:
- `image.fit`: `cover` (default), `contain`, `stretch`
- `image.dim`: 0..1 black overlay amount
- `image.embed`: if true, embed the image as a data: URI (otherwise referenced by relative path)
- `overlayCaption.text`: small caption chip
- `overlayCaption.position`: `topLeft` / `topRight` / `bottomLeft` / `bottomRight`
- `footer.*`: footer text outside the card
- `size.width` / `size.height`: output canvas size (defaults 1600x900)

Schema: `scripts/image-card.schema.json`

## Fonts (important)

There are two different font concerns:

1) **SVG rendering fonts (visual output)**
- The generated SVG uses CSS like:
  - `font: ... "Gen Jyuu Gothic", sans-serif;`
- For the final PNG to look correct, the system where you rasterize must have `Gen Jyuu Gothic` installed.

2) **Text width estimation (layout)**
- The generators estimate text widths to size pills / caption boxes.
- `scripts/svg-common.ts` loads a bundled TTF for measurement:
  - `scripts/GenJyuuGothic-Bold.ttf`
- This is *only* for sizing math (using `opentype.js`).

If output looks like text overlaps/pills are too small:
- check that rasterization machine has `Gen Jyuu Gothic` installed,
- and check that the bundled `scripts/GenJyuuGothic-Bold.ttf` matches the installed font you rasterize with.

## Troubleshooting

### `rsvg-convert: command not found`
Install librsvg.

### Deno cannot import `npm:opentype.js@...`
- Ensure your Deno version supports npm imports.
- Run once with network enabled so Deno can cache the dependency.

### Image-card build doesn’t rerun when PNG changes
The Makefile rule for image cards includes `$(wildcard %.png)` as a dependency.
Ensure your PNG filename matches the JSON basename (for example `foo.image-card.json` + `foo.png`), or update the Makefile if you use different conventions.

## Adding a new version

1) Create a directory, e.g. `2.0.0/`.
2) Add `*.overview.json` and/or `*.image-card.json` files.
3) Place referenced `*.png` images next to `*.image-card.json` inputs.
4) Run:

```sh
make 2.0.0
```

## Notes for AIs / automation

- Treat each `X.Y.Z/` directory as an independent build unit.
- Do not rewrite generated `*.out.svg` / `*.out.png`.
- Prefer editing only the input JSON files and (rarely) the scripts.
- When changing scripts, keep Makefile pattern rules stable if possible.

## Drafting post copy

- Use the Markdown drafts inside each version folder (for example `1.9.0/tweet-1.9.0.md`, `1.9.0/misskey-mastodon-1.9.0.md`, `1.9.0/discord-1.9.0.md`, `1.9.0/vrchat-group-1.9.0.md`) as the source of truth for post text.
- Keep JP/EN (or other locales) in sync with the image highlights so the release message stays consistent.
- Prefer editing draft files before running `make`, so the text and images evolve together.
