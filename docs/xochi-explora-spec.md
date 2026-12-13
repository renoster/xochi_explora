# Xochi Explora – Game Design & Product Specification

**Version:** 1.0 (Draft) · **Date:** 2026-12-02 · **Platform:** iPad, offline-first web app (PWA)
**Primary player:** a 3-year-old girl, bilingual German / Mexican Spanish · **Co-players:** her parents

---

## 1. Vision & Design Pillars

**Xochi Explora** is a calm, joyful exploration game. **Xochi the axolotl** takes a young child to the places her family comes from: the moors and mountains of **Oberbayern**, the reefs and jungles of **Cancún**, and the desert coast of **Los Cabos**. Later updates add trips to **dinosaurs**, the **planets**, the **continents** and the world of the **Aztecs and Maya**.

| Pillar | What it means in practice |
|---|---|
| **Wonder over winning** | No scores, no timers, no "wrong" buzzers. Every tap reveals something. |
| **Real world first** | Real species, real names, real photos. Real outings ("Have you seen a kingfisher at the Traun?") count more than screen time. |
| **Two languages, one world** | German and Mexican Spanish are equal. Every piece of content exists in both. |
| **Better together** | The game works alone, but it is **designed to be played with a parent** and to start conversations. |
| **Grows with her** | One content base with **age stages** (3–4, 5–6, 7–9) that unlock deeper mechanics and facts. |
| **Always offline** | Works on a plane, in the mountains, on the beach. No accounts, ads, tracking or in-app purchases. |

---

## 2. Players & Personas

### 2.1 The Child (primary)
- **Age 3:** can't read yet, is building vocabulary in two languages, and has a short attention span (about 5–10 min per activity)
- **Fine motor:** can tap and do simple drags. Pinch and precise swipes are hard.
- **Loves:** animals, dinosaurs, planets, the globe, and recognizing things from real life
- **Needs:** instant feedback, repetition, a predictable structure, praise for effort

### 2.2 The Parent (co-player)
- Wants **conversation starters**, not lectures
- Needs **quick-access facts** (2–3 sentences) in their own language
- Controls settings, language, session length and which content is unlocked, behind a **parental gate**

### 2.3 Growth Stages

| Stage | Age | Child can… | Game emphasis |
|---|---|---|---|
| **Seedling** (Samen / Semilla) | 3–4 | tap, drag, listen, name | Discover, name, sounds, habitats, simple puzzles |
| **Sprout** (Spross / Brote) | 5–6 | count, sort, sequence, remember | Life cycles, counting (incl. Maya numbers), memory, maps |
| **Explorer** (Forscherin / Exploradora) | 7–9 | read, compare, reason | Reading mode, quizzes, timelines, conservation, journaling |

---

## 3. Learning Framework

The design follows the research on how young children learn through play. Each principle maps to a concrete design rule.

| Principle | Source / Concept | Design rule in Xochi Explora |
|---|---|---|
| **Four Pillars of Learning** | Hirsh-Pasek et al. (2015): *active, engaged, meaningful, socially interactive* | Every screen asks for a "minds-on" action. No passive videos longer than about 20 s. Content is linked to her real life and family. |
| **Joint Media Engagement** | Takeuchi & Stevens (2011) | **Together Mode** gives parents prompts and facts to talk about. |
| **Dialogic Reading (PEER / CROWD)** | Whitehurst | Parent prompts follow CROWD: **C**ompletion, **R**ecall, **O**pen-ended, **W**h-questions, **D**istancing (link to her life). |
| **Montessori realism** | Montessori pedagogy | Real species names (e.g. *Gelbbauchunke*, not "frog"), real photos next to illustrations, no talking-animal fantasy facts |
| **Spaced retrieval** | Cognitive psychology | Animals she has seen come back in later "Find it!" games, spread over days. |
| **Scaffolding / ZPD** | Vygotsky | Hints escalate: Xochi looks at the answer → points → the answer glows. Never fail, only hint. |
| **Low cognitive load** | Sweller, Mayer's multimedia principles | One task per screen, at most 3–4 choices, audio together with the image, no decorative clutter |
| **Self-Determination Theory** | Deci & Ryan | **Autonomy** (free exploration), **competence** (achievable tasks), **relatedness** (family, Xochi) |
| **Growth mindset** | Dweck | Praise effort and curiosity ("Du hast genau hingeschaut!"), not "smart". Xochi can grow lost limbs back, so trying again is fine. |
| **Rich bilingual input** | Bilingualism research | Equal exposure, same content in both languages, optional one-parent-one-language mode |
| **Healthy screen use** | AAP / WHO guidance for ages 2–5 | Default sessions of 10–15 min, a gentle goodbye ritual, encouragement to play together |

**Avoided on purpose (dark patterns):** streaks, loot boxes, random rewards, countdown timers, "come back or lose" pressure, autoplay of the next item, red error sounds.

---

## 4. Bilingual Concept

### 4.1 Language Modes (parent setting)

| Mode | Behavior | Use case |
|---|---|---|
| **Deutsch** | All narration in German | The German-speaking parent plays along |
| **Español (MX)** | All narration in Mexican Spanish | The Spanish-speaking parent or family plays along |
| **Beide / Ambos** | Name in both languages, then the fact in the session's primary language | Building vocabulary pairs |

- A **big flag toggle** (🇩🇪 / 🇲🇽) is visible in Together Mode, so a parent can switch with one tap.
- **Mexican Spanish** wording and voice, not Castilian: e.g. "¡Qué padre!", "¡Órale!", "alberca", "papalote".
- **Bavarian touches** where they fit: "Servus!", "Griaß di!" from Xochi in Oberbayern.

### 4.2 Audio Strategy

| Phase | Source | Notes |
|---|---|---|
| **MVP** | **Pre-generated voice files** (Azure AI Speech: Amala `de-DE`, Larissa `es-MX`), on-device speech only as fallback | Decided after M0: the iOS voices sounded robotic and mispronounced Xochi/Axolotl, and silent mode mutes them. Files play offline and in silent mode. |
| **Later** | **Family recordings** (parents, grandparents) | The same audio keys, recorded as files, take precedence over text-to-speech |
| **Always** | Real animal sounds and sound effects | From open sound archives (see §13.4) |

**Key rule:** every spoken line has an **audio key** (e.g. `eisvogel.fact.1`). The app checks for a recorded file first and falls back to text-to-speech. This way family voices can be added later without changing the content.

*Built (2026-12-13):* every line the game speaks is listed in `src/core/spoken.ts` (grouped: Xochi, each region with its animals, games, stories) and can be recorded by every person in the parent area. A recording always replaces the generated voice; when several people recorded the same line, they take turns. Only family members say the hello. A unit test keeps the list and the generated voice files identical, and the browser test checks that every line heard while playing is on the list.

---

## 5. The Mascot: Xochi

### 5.1 Who Xochi Is
- **Species:** axolotl (*Ambystoma mexicanum*), a salamander found in the wild only in the lakes and canals of **Xochimilco**, Mexico City. **Critically endangered.**
- **Name:** from Nahuatl *xōchitl* = "flower", the language of the Aztecs, still spoken today
- **Look:** pink (leucistic) with feathery **gill-crowns**, a big smile, a small explorer's backpack
- **Personality:** curious, gentle, a little silly, never scary. Xochi asks questions instead of lecturing.

### 5.2 Xochi's Real Superpowers (true science, easy to tell)
- **Regrows** legs, tail and even parts of the heart, which is the basis for the "mistakes are okay" theme
- **Stays young:** keeps baby features (gills) its whole life (neoteny)
- **Breathes three ways:** through gills, skin and lungs

### 5.3 Xochi's Role in the Game

| Function | Example |
|---|---|
| **Guide** | Points at hidden animals and gives hints when she hesitates (after about 5 s) |
| **Emotional anchor** | Cheers, giggles, gets sleepy at the end of the session |
| **Bridge to other species** | "The Alpensalamander is my cousin! We are both salamanders." |
| **Bridge to culture** | Tells the legend of **Xólotl**, the Aztec god who turned into an axolotl (gentle retelling) |

### 5.4 Travel Device
Xochi travels in a **magic water bubble** that floats over the world map. The bubble can later fly to the planets (space helmet) and to the past (dino bubble).

---

## 6. World Map & Content Modules

The **hub** is an illustrated world map. Her three home regions are glowing islands. Later modules appear as new places on the map.

### 6.1 Module A – Heimat Oberbayern (Chiemgau / Traunstein) · **MVP**
**Habitats:** Alpine meadows (Chiemgauer Alpen), mountain forest, moors (e.g. Kendlmühlfilzen near Chiemsee), rivers (Traun, Alz)

| Species (DE / ES) | Why it's special | Kid hook (Seedling) |
|---|---|---|
| **Alpensalamander** / salamandra alpina | Black, lives high in the Alps, gives birth to live young after 2+ years of pregnancy | "Xochi's cousin. Its babies are born without water!" |
| **Gelbbauchunke** / sapito de vientre amarillo | Rare, protected toad | Shows her yellow belly to say "Don't eat me!" |
| **Eisvogel** / martín pescador | "Flying jewel" of the rivers | Dives head-first into water to catch fish |
| **Auerhuhn** / urogallo | Largest grouse, rare in mountain forests | Puffs up and does a funny dance in spring |
| **Frauenschuh** / zapatito de dama | Rare, protected orchid | The flower looks like a little shoe. Bees slip inside! |
| **Sonnentau** / rocío del sol (drosera) | Carnivorous moor plant | Sticky shiny drops catch tiny bugs |
| **Bartgeier** / quebrantahuesos | Brought back to the Bavarian Alps (Berchtesgaden National Park) after more than 100 years. Wingspan of about 2.8 m. | It eats bones! It drops them on rocks to crack them open. |

*Bonus / later:* Biber (beaver), Hirschkäfer (stag beetle), Edelweiß, Apollofalter (Apollo butterfly), Steinadler (golden eagle), Murmeltier (marmot)

### 6.2 Module B – Cancún & Yucatán · **MVP**
**Habitats:** Caribbean coral reef (Mesoamerican Reef), beach, mangroves, cenotes, jungle

| Species (DE / ES) | Why it's special | Kid hook |
|---|---|---|
| **Walhai** / tiburón ballena | Biggest fish in the world (off Holbox and Isla Mujeres in summer) | So big, but it eats only tiny food! |
| **Echte Karettschildkröte** / tortuga carey | Critically endangered sea turtle | Has a beak like a bird |
| **Pfauentruthuhn** / pavo ocelado | Lives **only** on the Yucatán peninsula | Has shiny "eyes" on its feathers |
| **Brauenmotmot** / momoto cejiturquesa ("pájaro reloj", *toh* in Maya) | Bird with a pendulum tail, nests in cenote walls | Swings its tail like a clock: tick-tock! |
| **Kubaflamingo** / flamenco (Ría Lagartos) | Pink flocks | It's pink because of what it eats. It sleeps on one leg. |
| **Ceiba** / ceiba (*yaxché*) | Sacred tree of the Maya | Roots go deep down, branches touch the sky |
| **Sac Nicté** (Frangipani / Plumeria) / flor de mayo | "White flower" in Maya, symbol of Yucatán, subject of a Maya love legend | Smells sweet, and night moths visit it |
| **Kolibri** (e.g. Mexikanischer Scherenschwanzkolibri) / colibrí tijereta mexicano | Rare hummingbird found almost only on the coast of Yucatán | Its wings hum and it can fly backwards! (link to the Maya hummingbird legend, §6.7) |

*Bonus / later:* Jaguar (*balam*), Karibik-Manati (manatí), spider monkey, mangrove, blind cave fish in cenotes, Iguana

### 6.3 Module C – Los Cabos & Baja California Sur · **MVP**
**Habitats:** Sea of Cortez, desert, rocky coast (El Arco), Cabo Pulmo reef

| Species (DE / ES) | Why it's special | Kid hook |
|---|---|---|
| **Buckelwal** / ballena jorobada | Comes to Cabo in winter to have babies | Whales sing songs! |
| **Kalifornischer Seelöwe** / lobo marino | Lives at El Arco | Barks like a dog: "Ort! Ort!" |
| **Teufelsrochen** / mantarraya (mobula) | Jumps out of the sea in huge groups | Rays that "fly" out of the water |
| **Oliv-Bastardschildkröte** / tortuga golfina | Nests on Los Cabos beaches | Baby turtles run to the sea at night |
| **Cardón** / cardón | The world's tallest cactus | Taller than a house and full of water inside |
| **Xantus-Kolibri** / colibrí de Xantus | Lives **only** in southern Baja | Tiny bird whose wings hum. Compare it with its cousin in Cancún! |
| **Riesenmanta** / manta gigante | Giant ocean manta of the Pacific, famous at the Revillagigedo Islands (boat trips leave from Cabo) | As wide as a car, and it "flies" through the water. Compare it with its small jumping cousins, the mobulas! |
| **Orca (Schwertwal)** / orca | Seen now and then in the Sea of Cortez, a rare and exciting sighting | Orcas live in families and "talk" to each other with clicks and whistles |

*Bonus / later:* gray whale (lagoons of Baja), barrel cactus (biznaga), Cabo Pulmo fish comeback story

### 6.4 Module D – Dinosaurs & Fossils · *planned*
**Concept:** "Science is detective work." The game shows **how** we know things, not just what we know.

| Activity | Seedling | Sprout / Explorer |
|---|---|---|
| **Fossil dig** | Swipe to brush sand away and reveal a bone | Use different tools (brush, hammer) and log the finds |
| **Skeleton puzzle** | Drag 3–5 big bones onto a silhouette | Full skeletons, compare to living animals |
| **Bring it to life** | Skeleton → muscles → skin animation | Then vs. now: feathers, colors from melanosomes |
| **We don't know yet!** | Xochi: "Nobody knows what it sounded like!" | Open questions in science and how theories change |

**Home connections (unique to her):**
- 🇩🇪 **Archaeopteryx**, found in Oberbayern (Altmühltal, around Eichstätt), the "first bird"
- 🇲🇽 **Chicxulub crater**, Yucatán. The asteroid that ended the dinosaur era hit close to Cancún.
- 🇲🇽 Mexican dinosaurs from Coahuila, e.g. *Coahuilaceratops* and *Velafrons*
- 🐔 Birds are living dinosaurs, so the Eisvogel and the Kolibri link back to the modules above

### 6.5 Module E – Planets & Space · *planned*
- Tap the Sun, the 8 planets and the Moon: name, color, one fun fact
- **Size game:** "Which one is bigger?" Jupiter vs. Earth
- **Day & night:** "When you go to bed in Traunstein, it's lunchtime in Cancún!" (6 h difference; Los Cabos 8 h; the exact gap shifts with summer time)
- **Culture bridge:** the Maya watched **Venus** very closely. Their oldest surviving book, the **Dresden Codex**, is in **Germany**.

### 6.6 Module F – Earth & Continents · *planned*
- **Puzzle globe:** drag the 7 continents into place
- **Animal of each continent:** kangaroo, penguin, elephant…
- **Family flight:** an animated plane from Munich to Cancún. "This is the plane you fly in!"
- **Oceans:** whales migrate across them (links to Los Cabos)

### 6.7 Module G – Aztecs & Maya · *planned*
**Tone:** **living cultures, not just ruins**. Maya people live in Yucatán today and Nahuatl is still spoken. Violent themes (e.g. sacrifice) are left out for young children.

| Topic | Activity |
|---|---|
| **Nahuatl words she already knows** | *xocolatl* → Schokolade / chocolate, *tomatl* → Tomate, *ahuacatl* → Avocado / aguacate, *coyotl* → Kojote / coyote |
| **Maya numbers** | Dots and bars for counting. The shell means zero. (Sprout stage) |
| **Cacao** | From bean to chocolate: a sequence game |
| **Pyramids** | Build Chichén Itzá block by block. The serpent of light at the equinox. |
| **Legends (gentle retellings)** | Xólotl and the axolotl. How the hummingbird got its colors. Why the motmot's tail is short. The legend of Sac Nicté, the white flower. |
| **Glyphs** | Draw your own name glyph (Explorer stage) |
| **Celebrations** | Día de Muertos as remembering family, with marigolds (*cempasúchil*). **Monarch butterflies** arrive in Mexico around the same time (nature link). |

---

## 7. Game Modes

### 7.1 Solo Explore (child alone)
- Fully **audio-guided**, no reading needed
- Free exploration of the region scenes plus short mini-games
- Xochi gives hints. There are no exits to the settings or the internet.
- Ends with a **goodbye ritual** when the session time is up (see §15)

### 7.2 Together Mode (child + parent)
Turned on by a parent behind the parental gate. Each animal or plant then gets a **parent card** (slide-in panel):

| Card section | Content | Example (Eisvogel) |
|---|---|---|
| **Surprising Facts** (4–5) | Interesting, surprising, true. Each one can be opened to "go deeper". | see the example below |
| **Talk Prompt (CROWD)** | A question to ask her | "What color is the Eisvogel? Where could it live near us?" |
| **Real-World Link** | Something to do offline | "Next walk along the Traun: look for a flash of blue!" |
| **Profile** | Key data for the parent | Scientific name, size, conservation status, sources |

**Fact structure: 3 layers per fact**
1. **Hook** (1 sentence): the surprising headline you can read out loud
2. **Go deeper** (2–3 sentences, tap to open): the "why" and "how", for follow-up questions from her or the parent
3. **Connection** (optional): a link to another species, a region, Xochi or her own life

**Example: Eisvogel parent card (5 facts)**
| # | Hook | Go deeper |
|---|---|---|
| 1 | **Its blue isn't really blue.** | It has no blue pigment. Tiny structures in the feathers reflect light, like a soap bubble. |
| 2 | **A Japanese high-speed train got its nose from the Eisvogel.** | Engineers copied the beak shape for the Shinkansen so the train is quieter in tunnels and uses less energy. |
| 3 | **It digs a tunnel up to 1 m long into the riverbank.** | The nest chamber is at the end, safe from predators and floods. |
| 4 | **It beats its fish on a branch, then swallows it head first.** | Head first means the scales and fins don't get stuck in its throat. |
| 5 | **Where the Eisvogel lives, the river is clean.** | It hunts by sight, so it needs clear water with many small fish. It is an indicator of a healthy river. |

**Content rule:** each of the 23 MVP species gets **4–5 facts**, ordered from "wow" to "think deeper". At least one fact links to another species or to her family's places.

Facts and prompts appear in **the parent's chosen language**, independent of the narration language.

### 7.3 Calm / Bedtime Mode *(later)*
Slow animations, soft music, Xochi "visits" sleeping animals. No tasks. The session ends after 5 minutes.

### 7.4 Expedition Mode *(later)*
A **real-world sighting journal**. When she sees an animal outside, a parent confirms it and a **golden sticker** appears in her journal (optionally with a photo taken on the iPad and stored only on the device).

---

## 8. Core Mechanics per Stage

| Mechanic | Seedling (3–4) | Sprout (5–6) | Explorer (7–9) |
|---|---|---|---|
| **Discover** | Tap a hidden animal → it animates, says its name, plays its sound | Same, plus "tell me more" | Read the fact card yourself |
| **Find it!** (Wo ist…? / ¿Dónde está…?) | Find 1 of 3 big animals | Find in a busy scene | Find by description |
| **Who's that sound?** | 2 choices | 3–4 choices | Bird calls only |
| **Habitat home** | Drag animal to water / tree / mountain | Sort by region (Bayern / Cancún / Cabos) | Sort by diet or adaptation |
| **Puzzle** | 6–25 pieces (she already does 25-piece real puzzles). The parent sets the starting size. | 25–48 pieces | 48–100 pieces, round-the-world puzzles |
| **Bigger / smaller** | Whale shark vs. hummingbird | Order 3 by size | Real measurements |
| **Life cycle** | — | Egg → baby → adult (3 steps) | 4–5 steps, metamorphosis |
| **Counting** | Count 1–3 turtles (spoken) | 1–10, Maya numbers | Simple adding |
| **Memory** | — | 4–6 pairs (picture to photo) | Picture to name (reading) |
| **Day / season switch** | Tap the sun / moon to see who wakes up | Seasons: whales in winter, turtles in summer | Migration maps |

**Interaction rules (Seedling):** only **tap** and **simple drag**. Generous drop zones (snap when within about 60 px). No double-taps, long-presses or pinches for the child.

---

## 9. Progression & Rewards

### 9.1 Xochi's Field Journal (Forschertagebuch / Diario de Exploradora)
- Every discovered species gets a **sticker** (illustration). Tapping it turns it into the **real photo**.
- Pages by region, so she sees her "worlds" fill up
- **No empty "locked" slots that cause frustration:** undiscovered animals show as soft silhouettes with a "?"

### 9.2 Celebrations
- Xochi does a **happy dance** with a gentle sound. No fireworks overload.
- Completing a region page: Xochi gets a **costume item** (sombrero, Lederhosen, diving mask, space helmet)

### 9.3 Seasonal Surprises (based on the device date, works offline)
| Season | Event |
|---|---|
| Spring | Auerhuhn dances, Frauenschuh blooms |
| Summer | Whale sharks at Holbox, turtles nest |
| Autumn | Día de Muertos, monarch butterflies |
| Winter | Humpback whales at Cabo, snow in the Alps |

---

## 10. Adaptive Growth System

### 10.1 Parent-Controlled Settings
| Setting | Options |
|---|---|
| **Stage** | Seedling / Sprout / Explorer (can be mixed per module) |
| **Narration language** | DE / ES-MX / Both |
| **Parent card language** | DE / ES-MX |
| **Session length** | 5 / 10 / 15 / 20 min / off |
| **Modules** | Turn regions or modules on and off |
| **Fact depth** | Simple / More / Deep |
| **Sound** | Separate volume for music, voice and effects |

### 10.2 Soft Adaptivity (automatic, on-device)
- If she solves 3 tasks in a row without hints, offer **one more choice** next time
- If she needs hints twice, **reduce choices** and repeat familiar animals
- Spaced repetition: animals she found earlier come back after **1, 3 and 7 days**

### 10.3 Parent Overview *(later)*
A simple page showing which animals she discovered, which ones she knows in which language, and her favorite (most visited) species. **Stays on the device.**

---

## 11. UX / UI Guidelines for Toddlers

| Area | Rule |
|---|---|
| **Orientation** | Landscape only |
| **Touch targets** | At least **2 × 2 cm** (about 88 pt) for the child, generous spacing |
| **Text** | No text needed for the child. Icons and audio only. |
| **Feedback** | Visual and audio response within 100 ms of every touch |
| **Choices** | At most 3–4 per screen (Seedling) |
| **Navigation** | One big "home" button (Xochi's bubble). No hidden menus for the child. |
| **Parental gate** | Hold a corner button for **3 seconds** (Seedling-proof). Later: a simple math question. |
| **Locking the app** | Recommend iPad **Guided Access** (Settings → Accessibility) on trips |
| **Accessibility** | Color-blind-safe palette, no flashing above 3 Hz, captions in Together Mode |
| **Idle** | After 10 s of no input Xochi waves softly. No nagging. |

---

## 12. Art, Animation & Sound Direction

### 12.1 Visual Style: **Illustrated world + real photos**
- **World and characters:** soft, rounded, flat illustration with gentle gradients and a warm palette
  - Oberbayern: greens, alpine blue, morning mist
  - Cancún: turquoise, coral, jungle green
  - Los Cabos: sand, terracotta, deep ocean blue
- **Animals in scenes:** illustrated, but **anatomically correct** (Montessori realism)
- **Field journal and parent card:** a **real photo** next to every illustration
- **Animation:** subtle idle loops (breathing, blinking, tail wiggle). Animations use CSS/SVG or Lottie.

### 12.2 Sound
- Real animal sounds wherever the animal makes one; otherwise a soft musical motif
- Calm music for each region (zither touch for Bavaria, marimba for Mexico)
- Speech volume is always above the music (automatic ducking)

---

## 13. Technical Architecture

### 13.1 Stack

| Layer | Choice | Reason |
|---|---|---|
| **App type** | **Progressive Web App (PWA)**, installed via "Add to Home Screen" | Built on Windows, no Mac or App Store needed, fully offline |
| **Build** | **Vite + TypeScript** | Fast, simple, modern |
| **UI framework** | **Svelte** | Lightweight, good for animation-heavy UI |
| **Animation** | CSS/SVG animations, **Lottie** for Xochi | Smooth on iPad, small files |
| **Offline** | **vite-plugin-pwa (Workbox)** precaches all assets | Everything works without a network after install |
| **Speech** | **Web Speech API** (`speechSynthesis`, `de-DE` / `es-MX`) behind an audio service | Uses the iOS voices on the device. Recorded files override it later. |
| **Storage** | **IndexedDB** (progress, settings, later family recordings and photos) | Persistent and on-device only |
| **Hosting (install only)** | Static HTTPS host (e.g. Cloudflare Pages / Netlify), unlisted URL | Needed once to install, and again for updates |

### 13.2 iOS / PWA Constraints & Mitigations
| Constraint | Mitigation |
|---|---|
| Audio needs a user gesture to start | A "Tap Xochi to start" splash screen unlocks audio. Xochi's first sentence must start **synchronously inside that tap**. |
| **Silent mode mutes speech synthesis** (confirmed in M0) | Setup checklist: silent mode off. Pre-recorded voice files (family or pre-generated) can play regardless of silent mode. |
| Text-to-speech offline needs installed voices | Setup checklist: download the German and Mexican Spanish (Enhanced) voices in iOS settings |
| Storage may be cleared for websites not on the home screen | **Always install to the home screen**, and request persistent storage |
| App size | Keep the MVP **under about 150 MB**: WebP images, AAC/MP3 audio |
| Updates | The app checks for a new version when online and asks the parent before updating |
| Personal media (family voices and photos) | **Never uploaded to the host.** They are imported on the iPad and stored in IndexedDB only. |

### 13.3 Project Structure (proposed)
```
xochi-explora/
├─ src/
│  ├─ core/        (audio service, i18n, storage, adaptivity, session timer)
│  ├─ scenes/      (hub map, region scenes, journal, parent panel)
│  ├─ games/       (discover, find-it, sound-match, habitat-sort, puzzle)
│  └─ ui/          (Xochi component, buttons, parental gate)
├─ content/
│  ├─ species/     (one JSON file per species)
│  ├─ regions/     (scene layouts, habitats)
│  └─ i18n/        (UI phrases de / es-MX)
├─ public/assets/  (illustrations, photos, sounds, lottie)
└─ docs/           (this spec, content guidelines, credits)
```

### 13.4 Asset Sources & Licensing
| Asset | Source | Note |
|---|---|---|
| Photos | Wikimedia Commons, iNaturalist (CC0 / CC-BY), own travel photos | Store credits in the data |
| Animal sounds | xeno-canto, Tierstimmenarchiv (Museum für Naturkunde Berlin) | Check the license of each file |
| Illustrations | Commissioned, self-made, or AI-generated with one consistent style guide | One style guide for all |
| Voices | iOS on-device voices → family recordings later | — |

---

## 14. Content Data Model

Each species is **one JSON file**. New animals can be added without code changes.

```json
{
  "id": "eisvogel",
  "region": "oberbayern",
  "habitats": ["river"],
  "status": "protected",
  "names": {
    "de": "Eisvogel",
    "es": "Martín pescador",
    "sci": "Alcedo atthis"
  },
  "media": {
    "illustration": "species/eisvogel.webp",
    "photo": "species/eisvogel_photo.webp",
    "photoCredit": "Name, CC BY-SA 4.0, Wikimedia Commons",
    "sound": "sounds/eisvogel.mp3",
    "lottie": "anim/eisvogel_idle.json"
  },
  "attributes": { "size": "small", "colors": ["blue", "orange"], "diet": "fish", "active": "day" },
  "seasons": ["spring", "summer", "autumn", "winter"],
  "facts": [
    { "stage": 1, "key": "eisvogel.fact.1",
      "de": "Der Eisvogel taucht kopfüber ins Wasser und fängt Fische!",
      "es": "¡El martín pescador se clava de cabeza en el agua para atrapar peces!" },
    { "stage": 2, "key": "eisvogel.fact.2",
      "de": "Er baut sein Nest in einem Tunnel im Flussufer.",
      "es": "Hace su nido en un túnel en la orilla del río." }
  ],
  "parentCard": {
    "facts": [
      { "key": "eisvogel.parent.1",
        "hook":   { "de": "Sein Blau ist gar nicht blau.", "es": "Su azul en realidad no es azul." },
        "deeper": { "de": "Winzige Strukturen in den Federn brechen das Licht – wie bei einer Seifenblase.",
                    "es": "Pequeñas estructuras en las plumas reflejan la luz, como una burbuja de jabón." },
        "links": [] }
    ],
    "talkPrompts": {
      "de": ["Welche Farben hat der Eisvogel?", "Wo könnte er bei uns wohnen?"],
      "es": ["¿De qué colores es el martín pescador?", "¿Dónde podría vivir cerca de nosotros?"]
    },
    "realWorld": {
      "de": "Beim nächsten Spaziergang an der Traun nach einem blauen Blitz Ausschau halten!",
      "es": "En el próximo paseo por el río Traun, ¡busquen un destello azul!"
    }
  },
  "links": ["kolibri-xantus"],
  "factChecked": { "by": "", "date": "", "sources": [] }
}
```

**Content quality rules**
- Every fact needs **at least one reliable source** (e.g. LBV, Bayerisches Landesamt für Umwelt, CONABIO, IUCN) recorded in `factChecked`
- Stage 1 facts are **max. 12 words**, concrete and about something she can see or hear
- Spanish text is reviewed by a native Mexican speaker. Cultural content is reviewed with family or a knowledgeable person.

---

## 15. Privacy, Safety & Wellbeing

| Topic | Rule |
|---|---|
| **Data** | No accounts, analytics, cookies or network calls during play |
| **Ads / purchases** | None, ever |
| **External links** | None in the child area |
| **Personal media** | Stays on the iPad (IndexedDB) and is never uploaded |
| **Session length** | Default **10–15 min**, set by the parent |
| **Goodbye ritual** | Xochi yawns, waves, swims into her bubble: "Bis bald! / ¡Hasta pronto!" Then a calm end screen (no "play more" button for the child). |
| **Content safety** | No scary predation scenes. Danger and extinction are explained gently (Explorer stage: conservation stories with hope). |

---

## 16. Roadmap

| Milestone | Scope | Goal |
|---|---|---|
| **M0 – Tech Spike** | PWA shell, offline install on the iPad, TTS test in de-DE and es-MX, audio unlock, one tap-to-discover scene | Prove the platform works in airplane mode |
| **M1 – MVP "Xochis Welt / El mundo de Xochi"** | Hub map, **3 regions, 23 species** (Oberbayern 7, Cancún 8, Los Cabos 8), mechanics: Discover, Find it!, Who's that sound?, Habitat home. Field journal, Together Mode parent cards, parental gate, settings, session timer | First real playtests with her |
| **M2 – Polish & Family** | Bonus species, seasonal events, family voice recordings, soft adaptivity | Make it personal |
| **M3 – Dinosaurs & Fossils** | Dig, skeleton puzzle, Archaeopteryx, Chicxulub | Second big theme |
| **M4 – Earth & Space** | Continents puzzle, family flight, planets, day/night | Big-picture world knowledge |
| **M5 – Aztecs & Maya** | Nahuatl words, cacao, pyramids, legends, Maya numbers | Cultural roots |
| **M6 – Sprout Stage (5–6)** | Life cycles, counting, memory, Expedition Mode | Grows with her |
| **M7 – Explorer Stage (7–9)** | Reading mode, quizzes, timelines, glyph name, parent overview | Long-term companion |

### 16.1 Playtesting Protocol (with her)
- Short sessions (5–10 min), **observe before helping**
- Note where she hesitates, what she repeats, what she talks about afterwards
- Iterate one mechanic at a time. Her joy and her questions are the success metric.

---

## 17. Risks & Open Questions

| Risk / Question | Mitigation / Next step |
|---|---|
| Quality of the iOS text-to-speech voices for a 3-year-old | Test in M0. If too robotic, pre-generate audio files with a better TTS and bundle them. |
| Illustration workload is the biggest effort | Define the style guide early. Reuse scene backgrounds. Use AI-assisted drafts plus manual cleanup. |
| Safari PWA quirks (audio, storage) | M0 tech spike on the real iPad, in airplane mode |
| Fact accuracy | `factChecked` field, trusted sources only, review by a parent |
| Cultural sensitivity (Aztec/Maya) | Family input, living-culture framing, no sacred-symbol misuse |
| Scope creep | Strict MVP = nature only. Other modules stay in the roadmap. |
| **Open:** names for the family (Oma/Opa, Abuela/Abuelo) to personalize lines | Decide before recording family voices (M2) |

