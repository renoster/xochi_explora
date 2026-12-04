// Paints scene backgrounds and species with a local ComfyUI + Stable Diffusion XL (see docs/ai-art.md).
// Run on the PC with ComfyUI running on 127.0.0.1:8188, never at play time.
//
//   node scripts/ai-paint.mjs <job.json>
//
// job.json:
//   { "name": "ob-bg", "template": "D:/AI/xochi/ob-layout.png", "out": "D:/AI/xochi/out",
//     "prompt": "...", "negative": "...", "width": 1280, "height": 800,
//     "seeds": [1, 2], "steps": 30, "cfg": 6,
//     "denoise": 1,            // 1 = paint from scratch (layout from the ControlNet only), < 1 = repaint the template
//     "control": 0.55, "controlEnd": 0.6,   // how strongly / how long the template's edges are followed
//     "cutout": false,         // true: also write <name>-<seed>-cutout.png with a transparent background (BiRefNet)
//                              // control 0 = no template at all; vae null = the checkpoint's own VAE
//     "blur": 0,               // blur the template first (px): with denoise < 1 only the rough layout and colors survive
//     "mask": null,            // inpainting: a PNG the size of the template, white = repaint here (with "control": 0).
//                              // Only the white area changes; it is blended back into the untouched template.
//     "crop": null }           // inpainting a small spot: [x, y, w, h] of the template is cut out, painted at
//                              // width x height (more detail), and put back; the output is the whole template.
//
// Writes <out>/<name>-<seed>.png (and -cutout.png). Prompts and seeds stay in the job file, so every
// picture can be made again.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const HOST = 'http://127.0.0.1:8188';
const job = JSON.parse(await readFile(process.argv[2], 'utf8'));
const {
  name, template, out, prompt, negative = '', width = 1024, height = 1024, seeds = [1], steps = 30, cfg = 6,
  denoise = 1, control = 0.55, controlEnd = 0.6, cutout = false, blur = 0, mask = null, crop = null,
  ckpt = 'sd_xl_base_1.0.safetensors', vae = 'sdxl-vae-fp16-fix.safetensors',
  controlnet = 'controlnet-union-sdxl-promax.safetensors'
} = job;
await mkdir(out, { recursive: true });

/** The template (or mask) as painted: the crop box if there is one, at the painting size. */
async function prepare(file) {
  let img = sharp(file);
  if (crop) img = sharp(await img.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] }).png().toBuffer());
  return img.resize(width, height, { fit: 'fill' }).png().toBuffer();
}

async function upload(file, isMask = false) {
  let img = sharp(await prepare(file));
  if (blur && !isMask) img = sharp(await img.png().toBuffer()).blur(blur);
  const png = await img.png().toBuffer();
  const form = new FormData();
  form.append('image', new Blob([png], { type: 'image/png' }), `${name}-${basename(file)}`);
  form.append('overwrite', 'true');
  const r = await fetch(`${HOST}/upload/image`, { method: 'POST', body: form });
  if (!r.ok) throw new Error(`upload: ${r.status} ${await r.text()}`);
  return (await r.json()).name;
}

function workflow(image, seed, maskImage) {
  const w = {
    ckpt: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: ckpt } },
    vae: { class_type: 'VAELoader', inputs: { vae_name: vae } },
    pos: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['ckpt', 1] } },
    neg: { class_type: 'CLIPTextEncode', inputs: { text: negative, clip: ['ckpt', 1] } },
    img: { class_type: 'LoadImage', inputs: { image } },
    cnl: { class_type: 'ControlNetLoader', inputs: { control_net_name: controlnet } },
    cnt: { class_type: 'SetUnionControlNetType', inputs: { control_net: ['cnl', 0], type: 'canny/lineart/anime_lineart/mlsd' } },
    edges: { class_type: 'Canny', inputs: { image: ['img', 0], low_threshold: 0.15, high_threshold: 0.4 } },
    cn: {
      class_type: 'ControlNetApplyAdvanced',
      inputs: { positive: ['pos', 0], negative: ['neg', 0], control_net: ['cnt', 0], image: ['edges', 0], strength: control, start_percent: 0, end_percent: controlEnd, vae: ['vae', 0] }
    },
    lat: denoise < 1 || maskImage
      ? { class_type: 'VAEEncode', inputs: { pixels: ['img', 0], vae: ['vae', 0] } }
      : { class_type: 'EmptyLatentImage', inputs: { width, height, batch_size: 1 } },
    ks: {
      class_type: 'KSampler',
      inputs: { model: ['ckpt', 0], positive: ['cn', 0], negative: ['cn', 1], latent_image: ['lat', 0], seed, steps, cfg, sampler_name: 'dpmpp_2m', scheduler: 'karras', denoise }
    },
    dec: { class_type: 'VAEDecode', inputs: { samples: ['ks', 0], vae: ['vae', 0] } },
    save: { class_type: 'SaveImage', inputs: { images: ['dec', 0], filename_prefix: `xochi/${name}-${seed}` } }
  };
  if (cutout) {
    w.bgm = { class_type: 'LoadBackgroundRemovalModel', inputs: { bg_removal_name: 'birefnet.safetensors' } };
    w.mask = { class_type: 'RemoveBackground', inputs: { bg_removal_model: ['bgm', 0], image: ['dec', 0] } };
    w.mimg = { class_type: 'MaskToImage', inputs: { mask: ['mask', 0] } };
    w.msave = { class_type: 'SaveImage', inputs: { images: ['mimg', 0], filename_prefix: `xochi/${name}-${seed}-mask` } };
  }
  if (maskImage) {
    w.mload = { class_type: 'LoadImage', inputs: { image: maskImage } };
    w.mch = { class_type: 'ImageToMask', inputs: { image: ['mload', 0], channel: 'red' } };
    w.nlat = { class_type: 'SetLatentNoiseMask', inputs: { samples: ['lat', 0], mask: ['mch', 0] } };
    w.ks.inputs.latent_image = ['nlat', 0];
  }
  if (!vae) {
    delete w.vae;
    for (const n of Object.values(w)) for (const [k, v] of Object.entries(n.inputs)) if (Array.isArray(v) && v[0] === 'vae') n.inputs[k] = ['ckpt', 2];
  }
  if (!control) {
    for (const k of ['cnl', 'cnt', 'edges', 'cn']) delete w[k];
    w.ks.inputs.positive = ['pos', 0];
    w.ks.inputs.negative = ['neg', 0];
    if (denoise >= 1 && !maskImage) delete w.img;
  }
  return w;
}

async function run(wf) {
  const r = await fetch(`${HOST}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: wf }) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(`prompt: ${JSON.stringify(j.error ?? j).slice(0, 800)}`);
  for (;;) {
    await new Promise((res) => setTimeout(res, 2000));
    const h = (await (await fetch(`${HOST}/history/${j.prompt_id}`)).json())[j.prompt_id];
    if (!h) continue;
    if (h.status?.status_str === 'error') throw new Error(`ComfyUI: ${JSON.stringify(h.status.messages).slice(0, 800)}`);
    if (h.status?.completed) return h.outputs;
  }
}

const fetchImage = async (i) =>
  Buffer.from(await (await fetch(`${HOST}/view?${new URLSearchParams({ filename: i.filename, subfolder: i.subfolder, type: i.type })}`)).arrayBuffer());

const image = template ? await upload(template) : null;
const maskImage = mask ? await upload(mask, true) : null;
for (const seed of seeds) {
  const t = Date.now();
  const outputs = await run(workflow(image, seed, maskImage));
  let pic = await fetchImage(outputs.save.images[0]);
  if (mask) {
    // keep everything outside the mask exactly as it was; soften the seam
    const soft = await sharp(await prepare(mask)).extractChannel(0).blur(crop ? 10 : 6).raw().toBuffer();
    const painted = await sharp(pic).joinChannel(soft, { raw: { width, height, channels: 1 } }).png().toBuffer();
    if (crop) {
      const back = await sharp(painted).resize(crop[2], crop[3], { fit: 'fill' }).png().toBuffer();
      pic = await sharp(template).composite([{ input: back, left: crop[0], top: crop[1] }]).png().toBuffer();
    } else {
      pic = await sharp(await prepare(template)).composite([{ input: painted }]).png().toBuffer();
    }
  }
  const file = join(out, `${name}-${seed}.png`);
  await writeFile(file, pic);
  if (cutout) {
    const mask = await sharp(await fetchImage(outputs.msave.images[0])).extractChannel(0).raw().toBuffer({ resolveWithObject: true });
    await sharp(pic) // the picture has no alpha yet (and removeAlpha() would run after joinChannel)
      .joinChannel(mask.data, { raw: { width: mask.info.width, height: mask.info.height, channels: 1 } })
      .png()
      .toFile(join(out, `${name}-${seed}-cutout.png`));
  }
  console.log(`${file} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
}
