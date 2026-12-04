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
