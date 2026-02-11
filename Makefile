.SECONDEXPANSION:

# dummy target to avoid exexuting first rule
dummy:
	@echo

# variables
DENO_FLAGS=--allow-read=. --node-modules-dir=none --no-lock

DIRS := $(shell printf "%s\n" */ | sed 's:/$$::')

.SUFFIXES: .svg .png .overview.json .image-card.json .out.svg

# SVG => PNG with rsvg
.svg.png:
	rsvg-convert $< -o $@

# .overview.json to .svg, with scripts/generate-overview-svg.ts deno script
.overview.json.out.svg: scripts/generate-overview-svg.ts
	deno run $(DENO_FLAGS) --allow-write=$@ scripts/generate-overview-svg.ts -i $< -o $@

# .image-card.json to .svg, with scripts/generate-image-card-svg.ts deno script
pc := %
%.out.svg: %.image-card.json scripts/generate-image-card-svg.ts $$(wildcard $(foreach before,.out.svg -en.out.svg -jp.out.svg,$(foreach after,.png -before.png -after.png -settings.png -left.png -right.png -center.png, $$(patsubst $$(pc)$(before),$$(pc)$(after),$$(filter $$(pc)$(before),$$@)))))
	deno run $(DENO_FLAGS) --allow-write=$@ scripts/generate-image-card-svg.ts -i $< -o $@

.PHONY: $(DIRS)

$(DIRS): $$(patsubst %.overview.json,%.out.png,$$(patsubst %.image-card.json,%.out.png,$$(wildcard $$@/*.json)))

clean:
	rm -f */*.out.svg */*.out.png *.out.svg *.out.png
