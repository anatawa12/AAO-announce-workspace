.SECONDEXPANSION:

# variables
DENO_FLAGS=--node-modules-dir=none --no-lock
DENO_RUN_FLAGS=--allow-read=. $(DENO_FLAGS)
DENO_CHECK_FLAGS=$(DENO_FLAGS)

DIRS := $(shell printf "%s\n" */ | sed 's:/$$::')

.SUFFIXES: .svg .png .overview.json .image-card.json .out.svg .alt.txt

.PHONY: typecheck
typecheck:
	deno check $(DENO_CHECK_FLAGS)

# SVG => PNG with rsvg
.svg.png:
	rsvg-convert $< -o $@

# .overview.json to .svg, with scripts/generate-overview-svg.ts deno script
.overview.json.out.svg: scripts/generate-overview-svg.ts
	deno run $(DENO_RUN_FLAGS) --allow-write=$@ scripts/generate-overview-svg.ts -i $< -o $@

# .image-card.json to .svg, with scripts/generate-image-card-svg.ts deno script
pc := %
%.out.svg: %.image-card.json scripts/generate-image-card-svg.ts $$(wildcard $(foreach before,.out.svg -en.out.svg -jp.out.svg,$(foreach after,.png -before.png -after.png -settings.png -left.png -right.png -center.png, $$(patsubst $$(pc)$(before),$$(pc)$(after),$$(filter $$(pc)$(before),$$@)))))
	deno run $(DENO_RUN_FLAGS) --allow-write=$@ scripts/generate-image-card-svg.ts -i $< -o $@

.overview.json.alt.txt: scripts/generate-overview-alt.ts
	deno run $(DENO_RUN_FLAGS) --allow-write=$@ scripts/generate-overview-alt.ts -i $< -o $@
%.alt.txt: %.image-card.json scripts/generate-image-card-alt.ts
	deno run $(DENO_RUN_FLAGS) --allow-write=$@ scripts/generate-image-card-alt.ts -i $< -o $@

.PHONY: $(DIRS)

$(DIRS): $$(patsubst %.overview.json,%.out.png,$$(patsubst %.image-card.json,%.out.png,$$(wildcard $$@/*.json))) $$(patsubst %.overview.json,%.alt.txt,$$(patsubst %.image-card.json,%.alt.txt,$$(wildcard $$@/*.json)))

clean:
	rm -f */*.out.svg */*.out.png *.out.svg *.out.png
