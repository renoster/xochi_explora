"""Cuts the real animal recordings into short, gentle clips for the app.

Reads content/media-sources.json (call.start / call.end in seconds) and the originals that
scripts/fetch-media.mjs downloaded to .media-cache/, writes public/audio/calls/<id>.mp3:
mono, fade in / fade out, peak normalized to -2 dBFS (no sudden loud sounds for small ears).

Needs Python 3 with:  pip install soundfile numpy   (libsndfile reads Ogg/FLAC/WAV and writes MP3)
iNaturalist recordings in .m4a (AAC) also need:  pip install av
"""
import glob
import json
import os
import sys

try:
    import numpy as np
    import soundfile as sf
except ImportError:
    sys.exit('cut-calls.py needs: pip install soundfile numpy')

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FADE_IN, FADE_OUT, PEAK_DB = 0.25, 0.8, -2.0

sources = json.load(open(os.path.join(ROOT, 'content', 'media-sources.json'), encoding='utf8'))
os.makedirs(os.path.join(ROOT, 'public', 'audio', 'calls'), exist_ok=True)

for sid, src in sources.items():
    call = src.get('call') if isinstance(src, dict) else None
    if not call:
        continue
    raw = glob.glob(os.path.join(ROOT, '.media-cache', f'{sid}.*'))
    if not raw:
        sys.exit(f'{sid}: original missing in .media-cache/ - run node scripts/fetch-media.mjs first')
    if raw[0].endswith('.m4a'):  # AAC: libsndfile cannot read it, PyAV (bundled FFmpeg) can
        try:
            import av
        except ImportError:
            sys.exit(f'{sid}: the .m4a recording needs: pip install av')
        with av.open(raw[0]) as c:
            stream = c.streams.audio[0]
            sr = stream.rate
            frames = [f.to_ndarray() for f in c.decode(stream)]
        x = np.concatenate([f.reshape(f.shape[0], -1).mean(axis=0) if f.ndim == 2 else f for f in frames]).astype(np.float64)
    else:
        x, sr = sf.read(raw[0], always_2d=True)
        x = x.mean(axis=1)
    a, b = int(call.get('start', 0) * sr), int(call.get('end', 8) * sr)
    x = x[a:b].copy()
    x -= x.mean()  # remove DC offset
    if sr > 48000:  # MP3 stops at 48 kHz: resample in the frequency domain (fine for a short clip)
        n = int(len(x) * 48000 / sr)
        x, sr = np.fft.irfft(np.fft.rfft(x)[: n // 2 + 1], n) * n / len(x), 48000
    n_in, n_out = int(FADE_IN * sr), int(FADE_OUT * sr)
    x[:n_in] *= np.linspace(0, 1, n_in) ** 2
    x[-n_out:] *= np.linspace(1, 0, n_out) ** 2
    x *= 10 ** (PEAK_DB / 20) / (np.abs(x).max() + 1e-9)
    out = os.path.join(ROOT, 'public', 'audio', 'calls', f'{sid}.mp3')
    sf.write(out, x.astype(np.float32), sr, format='MP3', subtype='MPEG_LAYER_III')
    print(f'cut {sid}: {len(x) / sr:.1f} s -> {os.path.relpath(out, ROOT)} ({os.path.getsize(out) // 1024} KB)')
