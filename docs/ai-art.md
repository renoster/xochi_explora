# Painted art (local Stable Diffusion)

The painted scenes and species are made on the PC with a local, free Stable Diffusion setup.
Nothing is generated at play time; the app only ships the finished WebP files.
The simple drawn SVG art stays in the app: parents switch between them in the parent area under 🎨 "Bilder" ("Gemalt" or "Gezeichnet").
Regions and species without a painting always use the drawing.

## Style

The style is that of classic natural history plates: fine ink lines, a light watercolour wash, true-to-life animals, and calm colours.
The style is described in words in the prompts. No book page or other artwork is given to the model as a template.

## Setup (once)

- **Software:** ComfyUI portable (NVIDIA build) in `D:\AI\ComfyUI_windows_portable`.
- **Start the server:**
  ```
  python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --listen 127.0.0.1 --port 8188 --disable-auto-launch
  ```
- **Models**, in `ComfyUI\models\`:
  | Folder | File | Source |
  |---|---|---|
  | `checkpoints` | `sd_xl_base_1.0.safetensors` | Stability AI, CreativeML Open RAIL++-M |
  | `vae` | `sdxl-vae-fp16-fix.safetensors` | madebyollin |
  | `controlnet` | `controlnet-union-sdxl-promax.safetensors` | xinsir; only used for early layout tests |
  | `background_removal` | `birefnet.safetensors` | Comfy-Org/BiRefNet, MIT |
- **Hardware:** an RTX 2070 Super (8 GB) takes about 20–30 s per 1024 px picture, and about 2 minutes for the first one after a start.

## Scripts

| Script | What it does |
|---|---|
| `scripts/ai-paint.mjs <job.json>` | Paints with ComfyUI. A job is one prompt with several seeds. |
| `scripts/paint-export.mjs` | Takes the chosen pictures listed in `art-src/painted.json` and writes `public/art/*.webp` and `content/painted.json`. |
| `scripts/render-bg.mjs` | Renders the drawn SVG scenes and species to PNG, as layout or pose templates. |

A job can do any of these:
- **Paint from nothing:** set `control: 0` and no template.
- **Cut-outs:** `cutout: true` removes the background with BiRefNet. The export then also removes leftover white paper around the edges.
- **Inpainting:** `mask` is white where the picture should change. Add `crop` to paint a small spot at full resolution and put it back; this is how the puddle, rocks, moor, chapel and village went into the Oberbayern scene.
- **Img2img:** use `denoise < 1` with a template, for example the final high-resolution pass of a scene.

The job files of the chosen pictures are copied to `art-src/jobs/`. Each one records the prompt and seed, so every picture can be made again. The small helper scripts used for sketches, compositing and fixes are in `art-src/tools/`; they expect the working folder `D:\AI\xochi`.

## Oberbayern (first region)

1. **Scene:**
   1. Painted from words only (`ob-nh-free`, seed 404).
   2. The brook with a branch was inpainted (`ob404-river`, seed 9).
   3. A puddle, a chapel and a village were added.
      - Painting a spot from nothing (denoise 1) gives "a picture in the picture", such as a plate, a book or a framed landscape.
      - What works instead: draw rough colour shapes into the scene first, then repaint them gently (denoise about 0.6). This is done by `art-src/tools/spots2.cjs`.
      - `compose.cjs` puts the chosen spots into the clean scene and draws the maypole by hand. The model only made a floating stub.
      - A moor did not work, even at 0.85, so the sundew brings its own moss cushion.
   4. Last, a high-resolution img2img pass: 2016 x 1248, denoise 0.3. The maypole was drawn on again afterwards.
2. **Species:**
   - Each species was painted alone on white, 4–6 seeds, and the most accurate picture was chosen against the real photo.
   - SDXL does not know every species. Fixes used:
     - **Capercaillie:** a false crest was erased.
     - **Bearded vulture:** recoloured in code, because the wings were orange and the head black (`geier-fix.cjs`). The head was then repainted at 0.5, and the original outline was kept.
     - **Salamander:** repainted from above, then turned 72°.
     - **Sundew:** SDXL always drew a flower. The rosette is drawn as an SVG first (`tau-sketch.cjs`), then painted over at 0.6, then at 0.45 for texture.
     - **Kingfisher:** leftover paper by the tail was erased.
   - The exact files are listed in `art-src/painted.json`.
3. **Positions:** in the painted scene they are in `art-src/painted.json` and differ from the drawn scene's positions in `content/regions/`.
   - On the iPad (4:3) only x 133–1467 is visible.
   - The axolotl covers the bottom left (x < 500, y > 780) and the buttons cover the bottom right (x 890–1440, y > 846), so keep species out of both.

## Licence

- **SDXL output:** the CreativeML Open RAIL++-M licence puts no claim on the pictures.
- **BiRefNet:** MIT.
- **Our pictures:** they are ours to use in the app.

## Cancún and Los Cabos

The jobs are written by `art-src/tools/region-jobs.cjs` (scenes and all 16 species from words) and `region-jobs2.cjs` (second round from sketches).

1. **Scenes:** 8 seeds each from words only, then a high-resolution img2img pass at 2016 x 1248, denoise 0.3.
   - Cancún is `cc-scene` seed 606, a lagoon with a Maya pyramid.
   - Los Cabos is `lc-scene` seed 505, mirrored, so the beach and desert are on the left and the open sea is on the right.
2. **Species:** 6 seeds each, painted alone on white.
   - **Painted over sketches:** SDXL invents a cardón, a devil ray, a manta, a breaching humpback, a whale shark and a hawksbill turtle from words alone. These are drawn as shaded SVG sketches first (`mx-sketches.cjs`), then painted over with ControlNet outlines (control 0.5, end 0.45).
     - **Whale shark:** a side-view sketch still gave a round grouper head. A three-quarter front view (control 0.6) shows the flat shovel head with the mouth across its front edge.
     - **Hawksbill turtle:** the sketch fixed the flippers, but the shell came out blue-grey. `karett-tint.cjs` re-maps it onto an amber tortoiseshell ramp.
   - **Fixed in code:**
     - **Motmot:** the bare "racket" gap is cut into the tail (`motmot-racket.cjs`).
     - **Xantus's hummingbird:** gets a red bill, an emerald throat and a white eye stripe (`xantus-fix.cjs`).
     - **Ocellated turkey:** gets a blue head with orange knobs and red legs (`truthuhn-fix.cjs`).
     - **Sea lion:** tinted brown.
   - Write the colour or body part to fix into the prompt. Never use the word "sepia": it turns everything brown.
3. **World map:** the three islands are round cut-outs of the region scenes (`"keep": true` in `art-src/ui.json`). This way they match the scenes.

## Dino-Zeit (dinosaurs)

The jobs are written by `art-src/tools/dino-jobs.cjs` (`sketch` mode) and `dino-scene-job.cjs`.

1. **Scene:** `dn-scene2` seed 202 (words only: an open valley with a lagoon, a volcano and araucarias), then the high-resolution pass at 2016 x 1248, denoise 0.3. Img2img over a screenshot of the drawn scene (`dn-scene3`) came out flat and was not used.
2. **Dinosaurs:** from words alone SDXL gets the anatomy wrong, so all 8 are painted over shaded SVG sketches (`dino-sketches.cjs`, control 0.55, end 0.45). The same sketches, with `app` as the argument, are the drawn-look pictures (`public/art/drawn/`).
   - **Triceratops:** the neck shield came out as a fan or sail. A bigger, solid shield in the sketch and control 0.85 (end 0.5, denoise 1) gave `dn-triceratops-c4` seed 33.
   - **Archaeopteryx:** a long-legged sketch came back as a heron. A crow-sized sketch with short legs, a toothed snout, wing claws and feather tips on the wing gave `dn-archaeopteryx-c3` seed 22.
3. **Sorting game ("plants or hunters"):** the plants picture is a fern bunch. A footprint looked like leaves and words alone gave whole T. rex heads, so the hunters picture is a fossil tooth painted over `tooth-sketch.cjs` (`ui-home-hunters4` seed 3).
4. **World map:** `dino-isle.cjs` cuts the round island from the scene and puts the Brachiosaurus into it.
5. **Asteroid story** (`src/games/Story.svelte`): the jobs are written by `art-src/tools/story-jobs.cjs`. Every picture was painted from words, 6 seeds each, and is kept calm on purpose, with no fire or lava.
   - **Stone in the sky:** `st-meteor` seed 66.
   - **Dust cloud:** from words alone SDXL only painted a calm coast. `story-impact.cjs` draws a rough dust bank onto `st-impact-44`, which is then repainted at denoise 0.6, giving `st-impact2` seed 3.
   - **Dark and cold:** SDXL never paints really dark. `story-dark.cjs` darkens and cools `st-dark-55`, adds a pale hidden sun, and cuts off the caption and the paper edge.
   - **Small birds:** `st-dawn` seed 44. The empty valley for the finale is `st-dawn` seed 66, with Archaeopteryx, Eisvogel and Kolibri placed by the app.
   - **Button:** the stone `ui-comet` seed 5. SDXL painted no tail.
   - The pictures are exported as `bg` entries in `art-src/ui.json`. The story uses them in both art styles; only the animals follow the 🎨 setting.

## The 13 bonus species (second screens)

Iguana, jaguar, manatee, spider monkey, red mangrove, Mexican blind brotula (Cancún); beaver, stag beetle, edelweiss, Apollo butterfly, golden eagle, Alpine marmot (Oberbayern); gray whale (Los Cabos).

1. **Jobs:** `art-src/tools/bonus-jobs.cjs` (6 seeds each, from words), then `bonus-jobs2.cjs` for the ones SDXL got wrong. Chosen: jaguar 22, iguana 66, mangrove 22, Apollo 22 (stray caterpillar removed with `keep-largest.cjs`), golden eagle 55, marmot 11.
2. **Sketches** (`bonus-sketches.cjs`, ControlNet 0.55–0.7) were needed for the manatee (SDXL gave legs), beaver (gave a marmot: flat tail), blind brotula (short, plump, translucent, no eyes; the eye SDXL still paints is absent in seed 66), gray whale (fish tail and spots; flukes drawn flat), stag beetle (seen from above, thick legs) and edelweiss (about 11 thick bracts; SDXL paints them green, so `whiten.cjs` turns the star white). The spider monkey hangs from a branch by one arm and its tail (`sk-bn-klammeraffe2`, `bn6-klammeraffe` seed 304, control 0.75; the crouching `bn4` seed 103 looked like an owl monkey). The loops in the sketch came out as a metal ring: `klammeraffe-ring.cjs` paints it out with branch strips, the spot is repainted at 0.5 (`bn6-klammeraffe-ring` seed 3, the tail coils round the branch), and `klammeraffe-ring.cjs alpha` takes the cut-out edge from seed 304 because a crop repaint writes no real cut-out.
3. **Reference photos** the user supplied were only used to write the sketches and prompts; they were never fed to the image AI (they carry a photographer's credit).
4. **Second screens:** `s2-oberbayern` seed 4 (alpine meadow with a stream) and `s2-cancun` seed 3 (a cenote cave) are the `src2` backgrounds in `art-src/painted.json` (`scene2-jobs.cjs`). Species with `"page": 2` in `content/regions/*.json` appear there; an arrow button switches screens.
5. Species with `"drawn": true` in `painted.json` are also written to `src/species/art/drawn.json`, so the simple "Zeichnungen" look shows their painting instead of nothing.

## 14 species everywhere (Steinbock and the Los Cabos second screen)

Alpine ibex for Oberbayern; biznaga, blue-footed booby, Sally Lightfoot crab, roadrunner and juvenile Cortez angelfish for Los Cabos. Jobs from `art-src/tools/lc-jobs.cjs`.

1. **From words:** booby 55, crab 55, roadrunner 55 (white belly, closest to the real bird), angelfish 66 (dark with yellow and blue bands like the juvenile).
2. **Round 2** (`lc2-*`): the ibex came out as grey engravings, so the prompt asks for full colour and bans monochrome: seed 505. The biznaga came out as sheets of many cacti even with "one single" in the prompt; the sketch `sk-bn-biznaga` (`bonus-sketches.cjs biznaga`, control 0.6) gave one barrel, and `lc4-biznaga` (deep green, red spines, no pale body) seed 804 was chosen.
3. **Second screen:** `s2-loscabos` seed 4 (desert lagoon with rocks and a cardón). `lc-scene-clean.cjs` covers the painted signatures in the bottom corners with soft-edged sand patches; `s2-loscabos-4-clean.png` is the `src2`.

## Cabo Pulmo story (Los Cabos)

"Das Meer ruht sich aus" (`src/games/Story.svelte`, story `pulmo`; which region tells which story: `src/games/stories.ts`). Jobs from `art-src/tools/pulmo-jobs.cjs`, all from words, exported as `bg` entries `pulmo-*` in `art-src/ui.json`:

- The first picture is the Los Cabos scene itself.
- Full reef `pm-full` 22 (and 11 for the finale "today", with kaiserfisch, golfina and mobula rising in), quiet reef `pm-empty` 55 (shown dimmed), boats resting on the village beach `pm-rest` 55, young fish `pm-small` 11.
- The big fish: the first round painted only sea turtles; `pm-big2` (groupers, jacks, a ray) seed 444. The spoken line names only groupers and rays, to match the picture.
- Button icon: `ui-fish` seed 2.

## Bartgeier story (Oberbayern)

"Der Bartgeier kommt zurück" (story `geier`). Jobs from `art-src/tools/geier-jobs.cjs`, exported as `bg` entries `geier-*`:

- SDXL cannot paint a bearded vulture: asked for one, it painted orange songbirds (`gy-past`) and crows (`gy-niche`). So the pictures have no vultures, and the story flies the species painting `bartgeier` over them as actors (several per page; the actor list is keyed by index, so one animal may appear twice).
- Mountains without birds `gy-empty`: 22 (long ago, three vultures), 44 (the empty sky, dimmed), 33 (learning to fly), 55 (today, with murmeltier, steinbock and bartgeier).
- Chick in a nest `gy-chick` 11; the rock niche with an empty nest `gy-niche2` 55, two vultures fly towards it.
- Button icon: `ui-feather` seed 1 (the model always paints several feathers).
- The facts follow the Bartgeier parent card: wrongly blamed for stealing lambs and hunted out of the Alps; bred in zoos; released since 2021 by LBV and Nationalpark Berchtesgaden from a niche in the Klausbachtal, Wally and Bavaria first, fed unseen so they stay wild. The story leaves out the children myth and shows no hunters.

## MUSA story (Cancún)

"Das Museum unter Wasser" (story `musa`). Jobs from `art-src/tools/musa-jobs.cjs`, exported as `bg` entries `musa-*`:

- Words alone never gave statues: SDXL painted beaches and courtyards full of people. `art-src/tools/musa-sketch.cjs` draws plain standing figures in three rows (sea floor `sk-musa-sea.png`, workshop yard `sk-musa-yard.png`); the `mu2-*` jobs follow it (control 0.65 until 0.6). No copy of a real MUSA artwork.
- Natural reef `mu-crowd` 11 (the snorkelers did not come out, the line tells them); workshop `mu2-workshop` 303; bare statues `mu2-bare` 606; first corals `mu2-grow` 303; the new reef `mu2-reef` 606, and 404 for the finale with karettschildkroete and walhai.
- Button icon: `ui-coral` seed 2 (the diving mask came out as gas masks).
- Facts: first statues 2009, more than 500 today, pH-neutral marine cement, meant to draw visitors away from the natural reefs (Wikipedia "Cancún Underwater Museum", underwatersculpture.com). The finale says only what is true of the sea off Cancún: hawksbills at reefs, whale sharks in summer (as on their parent cards), not that they visit the statues.

## Seasons (spec §9.3)

What each season changes is listed in `src/core/season.ts`; the pictures are exported by `scripts/paint-export.mjs` (`winter` / `winter2` in a region of `art-src/painted.json`, the cut-outs as species).

- **Winter scenes:** img2img alone kept the green meadows, even at denoise 0.65 (`w-ob1`, `w-ob2`). `art-src/tools/winterize.cjs` first turns the summer scene into a rough snow template (meadows white, spruce snow-dusted, water and rocks greyer); `w2-ob1a` (seed 1, denoise 0.42, control 0.4) and `w2-ob2a` (seed 1) repaint it as watercolour snow. The layout stays, so the species keep their places; the maypole is lost in the snow.
- **Sleeping marmot:** from words SDXL painted bears and open eyes. `se2-murmeltier-schlaf` repaints the curled-up ball of round 1 (seed 33) at 0.6; seed 2 was chosen. The eye is still open in every seed: `art-src/tools/marmot-sleep-eye.cjs` covers it with cheek fur and draws a closed lid.
- **Monarch butterfly** `se-monarch` 11 (for the autumn map), **cempasúchil** `se-cempasuchil` 44 (Día de Muertos in Cancún).
- **Hatchlings and calves:** SDXL painted adult turtles and eggs for "hatchlings", so the young are smaller copies of the species' own pictures (`kind: 'young'` in `season.ts`): hawksbill hatchlings, humpback and gray whale calves, a second whale shark. The capercaillie already displays with a fanned tail, so spring only adds music notes.

## Weltall (space island, M4 part 1)

Jobs from `art-src/tools/space-jobs.cjs` (`sp-*` for the scene, the bodies and buttons; `vn-*` for the Venus story).

- **No "astronomy book plate":** with those words SDXL painted star charts, armillary spheres and paper borders. The bodies are asked for like the animals ("classic natural history illustration of …, a single round ball on white") with chart, diagram and instrument words in the negative.
- **Saturn:** the ball template lost the rings in every seed, so Saturn has its own wide (1344×768) prompt; seed 33 chosen.
- **Chosen:** Sonne `sp2-sonne` 8 (trial run, with rays), Merkur 11, Venus 44, Erde 22, Mond 11, Mars 11, Jupiter 22, Saturn 33, Uranus 11, Neptun 33. Scene `sp-bg` 22 (other seeds had horizons, galaxies or a moon). Island `sp-isle` 44.
- **Buttons:** "Wer ist größer?" `sp-ui-scale` 11, Venus story `sp-ui-star` 11, day/night the Earth cut-out `sp-erde` 22.
- **Venus story:** the night picture of the round observatory `vn-count` 22 shows the bright star (page "venus-sky"); the Kukulcán pyramid `vn-sky` 55 with its printed caption cut off (`-crop`, page "venus-count"); codex `vn-book` 22; library `vn-dresden` 11 (no copy of the real Dresden Codex); Alpine lake at night `vn-today` 44.

## Erdteile (Weltall part 2)

Jobs from `art-src/tools/world-jobs.cjs` (`wd-*`), cut-outs like the other species. The five animals have no scene; `"drawn": true` gives the "Zeichnungen" look the same painting.

- **Chosen:** Faultier `wd-faultier` 33 (hanging, face to the viewer), Giraffe `wd-giraffe` 22, Panda `wd-panda` 11 (with bamboo), Kaiserpinguin `wd-kaiserpinguin` 44 (11 and 22 looked like king penguins), Erdteile button `wd-ui-globe` 33 (a school globe).
- **Kangaroo:** with a joey in the pouch SDXL painted deer and hares. `wd-kaenguru2` asks for the classic pose (sitting up on long hind feet, leaning on the tail, no joey); seed 303 chosen.
- **Globe outlines:** `content/world/continents.json` from Natural Earth 1:110m countries (public domain), grouped by continent; Russia is split at 60° E (the Urals), French Guiana counts as South America.

## Familienflug (Erdteile)

Jobs from `art-src/tools/flight-jobs.cjs`. Exported as UI icons (`art-src/ui.json`: `plane`, `planeTop`).

- **Plane from above** (flies over the globe, turned to its course): from words alone SDXL painted technical plates and odd shapes (`fl-plane-top`). The script also draws an outline sketch `sk-fl-plane-top.png` (nose up, swept wings, two engines); `fl2-plane-top` follows it with ControlNet 0.6. Seed 22 chosen (blue wings, clean).
- **Plane from the side** (the button): `fl-plane-side` 44 (22 had lettering, 11 a logo-like tail).
- No airline livery, no logos. In the "Zeichnungen" look the plane is a small SVG outline in `src/games/Flight.svelte`.
- The whale over the Atlantic is the humpback species painting (`buckelwal`).

## Maya & Azteken (M5)

Jobs from `art-src/tools/maya-jobs.cjs` (`my-*`, second round `my-kk2-*`). The island is cut from the scene by `art-src/tools/maya-isle.cjs`.

- **Scene:** `my-scene` 33 (a grey step pyramid with a temple in a jungle clearing, open grass, a sandy path), hi-res pass `my-scene-hires` 1. The pyramid cut-out `my-pyramide` 33 stands exactly on the painted one.
- **Chosen cut-outs:** Kakao 66, Mais 33 (stray bits removed with `keep-largest.cjs`), Vanille 66, Cempasúchil 22, Monarch 22, Quetzal 66, Xolo 22, Hängematte 66 (with posts), Huipil 55 (the closest to a Yucatec hipil), Pyramide 33.
- **Word pictures** (exported as `pics`, 512 px, for the big game cards): Tomate 22, Avocado 22, Kojote 22, Chili 22. "Schokolade" was painted but is not used (its Nahuatl origin is disputed).
- **Cacao steps:** with "cacao pod" SDXL painted papayas and oranges, and the drink came out in European porcelain cups with latte art. Round 2 (`my-kk2-*`) asks for a ribbed cacao pod and a rustic clay bowl with porcelain, saucer and handle in the negative. Chosen: tree = Kakao 66, fruit `my-kk2-frucht` 66 (button `cacao`: 22), beans `my-kk-bohnen` 55, drink `my-kk2-trinken` 55.
- **Pyramid plaza:** `my-py-bg` 33 (open grass between trees). The game draws the pyramid itself in SVG.
- **Xólotl story:** maize `my-xo-mais` 22, agave `my-xo-agave` 22, Lake Xochimilco with the volcano `my-xo-lake` 22, today's trajineras `my-xo-today` 66. The dawn picture: from words SDXL painted smooth Egyptian pyramids or terraced hills (`my-xo-sun`, `my-xo2-sun`), and img2img lost the pyramid or the dawn. `my-xo-sun-dawn.png` is the hi-res scene with a warm soft-light tint and a painted sun glow above the temple (sharp, no SDXL).
- **No hammock photo:** Commons had no free photo of a Yucatán hammock without people, so the card shows only the painting.
