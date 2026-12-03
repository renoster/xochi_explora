# Xochi Explora

Offline, bilingual (🇩🇪 Deutsch / 🇲🇽 Español) nature exploration game for young children, guided by Xochi the axolotl.
Full specification: [docs/xochi-explora-spec.md](docs/xochi-explora-spec.md)

**Current state: M0 – Tech Spike.** One scene ("An der Traun"), one animal (Eisvogel), Xochi as guide, parent area.
Goal: prove that the platform works on the iPad in airplane mode.

## Develop (Windows)

```bash
npm install
npm run dev        # http://localhost:5173 (and on your LAN, but without offline support there)
npm run check      # type check
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173 (offline/service worker works here)
npm run assets     # regenerate icons + placeholder sounds (outputs are committed)
```

## Deploy to GitHub Pages

1. Create a repository on GitHub (e.g. `xochi-explora`) and push this folder to the `main` branch.
   - A free GitHub account can only publish Pages from a **public** repository. The code contains no personal data, but **never commit family photos or voice recordings** (spec §13.2).
2. In the repository: **Settings › Pages › Build and deployment › Source: GitHub Actions**.
3. Every push to `main` builds and publishes to `https://<your-user>.github.io/xochi-explora/`.

## Install on the iPad (one-time, needs internet)

1. Open the GitHub Pages URL in **Safari**.
2. Share button › **Add to Home Screen** › Add.
3. Open **Xochi** from the home screen once while online and wait ~10 s (everything is cached).
4. Download the voices: **Settings › Accessibility › Spoken Content › Voices**
   - German › e.g. "Anna" (choose an *Enhanced/Premium* version)
   - Spanish (Mexico) › e.g. "Paulina" (*Enhanced/Premium*)
5. **Turn off silent mode** (bell icon in Control Center). iOS mutes the speech voices in silent mode, even though sound effects can still play.
6. For trips: **Settings › Accessibility › Guided Access** on → in the app triple-click to lock the child into the game.

## M0 acceptance test (on the real iPad)

Parent area: hold the ⚙ button in the top-right corner for **3 seconds**.

| # | Test | Expected |
|---|---|---|
| 1 | Tap Xochi on the start screen | Scene appears, Xochi greets (speech audible) |
| 2 | Wait ~8 s without tapping | Xochi gives a hint, Eisvogel glows |
| 3 | Tap the Eisvogel | Chirp sound, dive + splash, Xochi praises and says name + fact |
| 4 | Tap it again (several times) | Hop/dive alternate, a different fact each time |
| 5 | Parent area › Sprache & Stimmen › switch 🇲🇽 / Beide | Xochi speaks Spanish / both; test buttons work |
| 6 | Tech-Check | "Home-Bildschirm ✅", "Offline bereit ✅", "es-MX ✅" |
| 7 | **Airplane mode on**, swipe the app closed, reopen from home screen | Everything above still works |
| 8 | iPad silent mode on | Known: speech is muted by iOS (sound effects may still play). Keep silent mode off while playing |
| 9 | Rotate to portrait | "Please rotate" screen |
| 10 | Quick tap on ⚙ | Nothing happens (only a 3 s hold opens it) |
| 11 | Push a new version, open the app online | Parent area shows "Neue Version verfügbar"; nothing reloads during play |

Note your results (and how the voices sound to your daughter) — they decide whether M1 keeps the on-device voices or switches to pre-generated audio files.

## Troubleshooting: no voice

1. **Silent mode** (bell in Control Center) is the usual cause: iOS mutes speech synthesis in silent mode. Confirmed on the iPad, 2026-12-02.
2. Parent area › Technik-Check › **Sprach-Diagnose**: the log shows whether speech starts (`▶ start`), is blocked (`not-allowed`), or fails.
3. **RAW** buttons test speech without any voice selection.
4. "Audio-Modus" switch: *Automatisch* (default) or *Wiedergabe* (sound files ignore silent mode, speech does not).

## Project structure

```
content/species/     one JSON per species (bilingual facts, parent card)
content/voice-manifest.json  generated / recorded voice files per line ("<lang>/<key>")
src/core/            audio + speech service, settings, i18n, PWA registration
src/scenes/          Splash, RiverScene, ParentPanel
src/ui/, src/species/  Xochi, parental gate, animal artwork (SVG)
scripts/             asset generator (icons, placeholder sounds)
```

## Voice lines (Azure AI Speech)

All spoken lines are generated once on the PC as MP3 files and shipped with the app (they play offline and even in silent mode). Without a file, the app falls back to the iPad's built-in voice.

**One-time setup**
1. In the Azure portal create a **Speech service** resource, pricing tier **Free F0**, region e.g. *West Europe*.
2. Under *Keys and Endpoint* copy **Key 1** and the **Location/Region**.
3. Create the file `.env.local` in the project folder (it is git-ignored, never commit it):
   ```
   AZURE_SPEECH_KEY=<key 1>
   AZURE_SPEECH_REGION=westeurope
   ```

**Workflow**
```bash
npm run voice:list      # available de-DE / es-MX voices and styles
npm run voice:samples   # comparison page -> public/voice-samples/ (published at <site>/voice-samples/)
# pick a voice per language in content/voice/config.json
npm run voice           # generate all lines (only changed lines are regenerated)
```

- Spoken texts: `content/lines/*.json` (Xochi) and `content/species/*.json` (`kid.intro`, `kid.hint`, `facts`).
- Pronunciation fixes (Xochi, Axolotl, later Nahuatl names): `content/voice/lexicon.json` (IPA or respelling).
- The app reads `content/voice-manifest.json` (`"<lang>/<key>" → file`).

**Family recordings later:** save e.g. `public/audio/voice/es/eisvogel.intro.m4a` and add `"es/eisvogel.intro": "audio/voice/es/eisvogel.intro.m4a"` to `content/voice-manifest.json`. The generator never overwrites entries it didn't create. Keep personal recordings out of public repositories.
