# Fact check, December 2026

Web research by Claude on 2026-12-04, one report per region. Every species file now lists its sources in `factChecked` (shown under "Quellen" on the parent card). **A parent review is still pending**, and the Spanish should be read by a native Mexican speaker.

Each report lists every changed fact (old → new, why, source), the new facts, claims that could not be verified and what happened to them, and points for a parent to check.


---

## Fact check Oberbayern – Bartgeier, Alpensalamander, Auerhuhn, Frauenschuh, Gelbbauchunke, Sonnentau, Eisvogel

Date: 2026-12-04 · By: Claude web research, parent review pending
Files edited (only these): `content/species/{bartgeier,alpensalamander,auerhuhn,frauenschuh,gelbbauchunke,sonnentau,eisvogel}.json`
All 7 files parse as JSON. Each one now has 4 kid facts and 5 parent facts, and every fact key plus `profile.size` and `profile.status` appears in at least one `factChecked.sources[].supports`.

## Overview

| Species | Confirmed as-is | Corrected / softened | Added | Unverifiable (kept, flagged) |
|---|---|---|---|---|
| Bartgeier | 9 | 7 (size, status, parent.1, .2, .3, .4, realWorld) + 1 connection added | 1 kid fact | 0 |
| Alpensalamander | 6 | 7 (size, status, parent.1, .2, .3, .4, realWorld) | 1 kid fact | 1 (`active: night`, sources disagree) |
| Auerhuhn | 6 | 7 (size, status, parent.1, .2, .3, .4, .5) + 1 connection added | 1 kid fact | 1 (parent.1 deafness: only older literature) |
| Frauenschuh | 6 | 6 (size, status, parent.1, .3, .4, .5) + realWorld | 1 kid fact | 0 |
| Gelbbauchunke | 7 | 6 (size, status, parent.1, .2, .3, .4, .5) + realWorld | 1 kid fact | 0 |
| Sonnentau | 6 | 6 (size, status, parent.1, .2, .3, .5) + realWorld, 1 connection added | 1 kid fact | 0 |
| Eisvogel | 6 | 7 (fact.3, size, status, parent.1–5 deeper text) | 1 kid fact | 0 |

"Confirmed" counts kid facts, parent facts and profile fields that were already right. No new parent facts were needed: every species already had 5.

---

## Bartgeier

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | Spannweite 2,6–2,9 m → **2,3–2,9 m** (5–7 kg unchanged) | NP Berchtesgaden and NABU give 2.3–2.9 m | https://nationalpark-berchtesgaden.bayern.de/forschung/monitoring/bartgeier/index_2021.htm , https://www.nabu.de/tiere-und-pflanzen/voegel/portraets/bartgeier/ |
| profile.status | "ausgerottet; seit 1986 … in Bayern seit 2021" → adds "Anfang des 20. Jh." and "weltweit potenziell gefährdet (IUCN)" | The region (Alps / Bavaria / global) was not stated. IUCN has listed it as Near Threatened since 2014. | https://datazone.birdlife.org/species/factsheet/bearded-vulture-gypaetus-barbatus , WWF factsheet |
| parent.1 deeper | "Rund drei Viertel … Knochen … löst Knochen in etwa einem Tag" → "Rund 85–90 % … Knochen bis 25–30 cm schluckt er ganz … extrem saure Magensäure löst sie fast vollständig auf" | NP Berchtesgaden gives ~85 %, WWF ~90 %. I found no reliable source for "in about one day" (only a student webpage), so I removed it. | NP 2021 page, https://www.wwf.ch/sites/default/files/doc-2017-06/2016-07-factsheet-bartgeier.pdf , NABU (pH 0.7) |
| parent.2 deeper | "50 Meter und höher" → "50 bis 80 Meter" | WWF gives 50–80 m | WWF factsheet |
| parent.3 deeper | "Brust weiß … eisenhaltigem Schlamm oder Quellwasser … vielleicht als Zeichen von Stärke" → "hell, fast weiß … eisenoxidhaltigem Schlamm … dominante Tiere oft kräftiger gefärbt" | Made more precise. The status-signal hypothesis is documented by WWF; the mechanism is still debated (PeerJ 2019). | WWF factsheet, https://peerj.com/articles/6783 |
| parent.4 deeper | "bis er um 1900 … verschwunden … völlig harmlos – frisst nur, was schon tot ist" → "gejagt, vergiftet, in Fallen gefangen, bis Anfang des 20. Jh. … für Menschen harmlos – frisst Aas und Knochen" | NABU dates extinction in the Alps to 1913 and LBV to the early 20th century, so "um 1900" was imprecise. Added the causes (traps and poison, per WWF). | NABU, LBV https://www.lbv.de/naturschutz/artenschutz/voegel/bartgeier/ , WWF |
| parent.5 deeper | "jedes Jahr junge Bartgeier …" → "LBV und NP wildern jedes Jahr zwei bis drei … (mit ein paar Tagen Verzögerung)" | Made more precise. Positions are published with a 3-day delay. | LBV, NP 2021 page |
| parent.5 connection | null → "Das Klausbachtal bei Ramsau ist von Traunstein aus ein schöner Tagesausflug." | Content rule: link to family places | (geography, no claim needing a source) |
| realWorld | "An der Infostelle gibt es Fernrohre zur Bartgeier-Nische" → "Vom Klausbachhaus sieht man die Felsnische; am Bartgeier-Infopunkt Halsgrube (gut 1 h zu Fuß) beantworten NP-Leute bei gutem Wetter Fragen" | I could not confirm the "Fernrohre" claim on any Nationalpark page. The NP does confirm the niche is visible from the Klausbachhaus and that the Halsgrube info point is staffed daily 10–16 h in good weather until mid-October. | https://nationalpark-berchtesgaden.bayern.de/infostellen/einrichtungen/beobachtungspunkt/index.htm , https://nationalpark-berchtesgaden.bayern.de/infostellen/einrichtungen/info2go/kbt_01.htm |

### Added
| Key | Text | Source |
|---|---|---|
| bartgeier.fact.4 | DE "Er hat gelbe Augen mit einem roten Ring." / ES "Tiene ojos amarillos con un anillo rojo." | WWF factsheet ("Augen gelb, von einem roten Kreis umrandet") |

### Confirmed unchanged
fact.1 (bones, dropping them on rocks), fact.2 (wingspan of at least 2.3 m is more than a dad's height), fact.3 (bristle "beard"), parent.1 hook, parent.2 hook plus the quebrantahuesos etymology, parent.3 hook, parent.4 hook plus the "Lämmergeier/Kinderräuber" myth, parent.5 (Wally and Bavaria, GPS, Klausbachtal niche). `status: reintroduced`, attributes, habitats and seasons are fine.

### For the parent to double-check
- **Wally, one of the two first birds, was found dead in May 2022** (Raintal near the Zugspitze). The fact only gives the names, but your child may ask about her.
- The Halsgrube walk is about 60 min one way with some steep sections. With a 3-year-old, the view of the niche from the Klausbachhaus may be enough.

---

## Alpensalamander

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | 11–16 cm → **ca. 9–16 cm, Weibchen etwas größer** | Sources range from 9–15 cm (karch/BN) to 12–16 cm (NABU) | https://www.waldwissen.net/de/lebensraum-wald/tiere-im-wald/reptilien-amphibien/der-alpensalamander , https://www.nabu.de/natur-und-artenwissen/amphibien-und-reptilien/portraets-amphibien-und-reptilien/der-alpensalamander-ist-lurch-des-jahres-2026 |
| profile.status | "Streng geschützt (FFH IV)" → adds BNatSchG, **Rote Liste D 2020: ungefährdet**, in Germany only in the Bavarian Alps and the far SE of Baden-Württemberg, Lurch des Jahres 2026 | Regional status was missing | DGHT press release 2025, NABU |
| parent.1 deeper | "eine der längsten Tragzeiten im Tierreich, länger als beim Elefanten (knapp zwei Jahre)" → altitude steps (<1000 m ≈ 2 years, up to 2000 m ≈ 3, highest sites ≈ 4) plus "**längste Tragzeit aller Landwirbeltiere** – länger als beim Elefanten (rund 22 Monate)" | DGHT states it outright. Added the karch altitude figures. | DGHT, karch/waldwissen, Oxford (elephant 22 months) |
| parent.2 deeper | "Fast alle Lurche … meist nur zwei auf einmal" → "Die meisten Lurche … Larven fressen erst die übrigen unbefruchteten Eier, dann Nährgewebe der Gebärmutter … **ein oder zwei** Junge, 4–5 cm" | DGHT, NABU and DAV all say 1–2 young. The "Hochgebirge, darum" causal wording was softened. | DGHT, karch |
| parent.3 hook | "In Bayern heißt er „Regenmandl“ oder „Tattermandl“" → "In seiner Heimat heißt er „Bergmandl“ oder „Regenmandl“" | I found no source for "Tattermandl" for this species; the name is mostly used for the Feuersalamander. DGHT gives "Berg- oder Regenmandl". | DGHT, berchtesgaden.de |
| parent.3 deeper | "nach Regen oder bei Nebel, oft in großer Zahl" → "bei Gewitterregen, manchmal kurz davor, und morgens bei nassem Boden – dann oft zu mehreren" | karch observations | waldwissen/karch |
| parent.4 hook/deeper | "Er schläft mehr als das halbe Jahr. Von etwa Oktober bis Mai … Spalten und Löchern" → "Er verschläft einen großen Teil des Jahres. Ab September … unterirdische Verstecke … im Hochgebirge bis zu acht Monate … Asseln, Schnecken, Spinnen, Insektenlarven" | I could not confirm "Oktober bis Mai". karch says activity usually ends in early September and that little is known about overwintering. wissen.de gives up to 8 months at altitude. | karch, DAV, wissen.de |
| parent.5 deeper | "bitteres, giftiges Sekret" → "giftiges Sekret" | I found no source for "bitter" | DAV, berchtesgaden.de |
| realWorld | "(z. B. Hochfelln, Untersberg)" → "(z. B. Chiemgauer oder Berchtesgadener Alpen, meist oberhalb von 800 m)" | I could not confirm occurrence on these specific peaks. The general range (Bavarian limestone Alps, mostly above 800 m) is confirmed. | DGHT, NABU |

### Added
| Key | Text | Source |
|---|---|---|
| alpensalamander.fact.4 | DE "Im Winter schläft er versteckt unter der Erde." / ES "En invierno duerme escondida bajo la tierra." | https://www.alpenverein.de/artikel/der-alpensalamander_24c6bd5a-d8b5-4cf8-bf86-316168f48f57 (Winterstarre in unterirdischen Verstecken) |

### Unverifiable / disputed
- `attributes.active: "night"`: DAV and berchtesgaden.de say mostly nocturnal, but the karch expert (waldwissen) says it is hard to find in the evening or early night and most active during thunderstorm rain and on wet mornings. **I left it as "night".** The kid fact ("kommt raus, wenn es regnet") is correct either way.

### For the parent to double-check
- The axolotl connection is correct (AmphibiaWeb, NHM London: lifelong larval form with gills). Strictly speaking, the axolotl is in a different salamander family (Ambystomatidae). "Cousin" in fact.1 is fine for a 3-year-old.

---

## Auerhuhn

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Hahn bis ca. 1 m und 5 kg, Henne etwa halb so schwer" → "Hahn 85–100 cm, meist 4–5 kg (bis 6,5 kg); Henne 55–70 cm, 1,5–2,5 kg" | Exact ranges | Steckbrief LJV BW / Vorarlberg, ADW |
| profile.status | "In Deutschland vom Aussterben bedroht" → "**In Bayern und in Deutschland** vom Aussterben bedroht (RL Bayern 2016, D 2020); **weltweit nicht gefährdet (IUCN)**" | Regional precision. Bavaria 2016 = category 1 (600–900 pairs). | LfU xlsx 2016, NABU, ADW |
| parent.1 hook/deeper | "für ein paar Sekunden taub" → "fast taub"; adds "drei bis vier Sekunden langen Schleifen" | Supported only by older ornithological literature, so softened slightly | Ornithologische Monatsschrift 29, Z. wiss. Zool. 41 (zobodat) |
| parent.2 deeper | "Im Herbst Hornstifte … Im Frühling fallen sie wieder ab" → "Im Winter … Hornstifte … wie Schneeschuhe. Jäger nennen sie „Balzstifte“, mit der Balz haben sie nichts zu tun." | I could not confirm the exact timing (autumn growth, spring shedding). Bavarian LfL confirms the winter pins and their snowshoe function. | lwg.bayern.de Raufußhühner Teil 1 |
| parent.3 ES hook | "Es el urogallo más grande del mundo" → "Es el más grande de su familia, los urogallos y gallos de monte, en todo el mundo" | The Spanish said "largest capercaillie", which is circular; DE says "größtes Raufußhuhn" | ADW ("largest of the grouse family") |
| parent.3 deeper | "bis zu 5 kg … Henne nur halb so schwer … Küken fressen Insekten und Ameisen" → "meist 4–5 kg … Henne höchstens ~2,5 kg, rund halb so viel … Küken in den ersten Wochen vor allem Insekten" | Precision | LJV Steckbrief, waldwissen/WSL, ADW |
| parent.4 hook/deeper | "lebt von Kiefernnadeln … besonders lange Blinddärme" → "lebt fast nur von Nadeln … am liebsten Kiefer, sonst Tanne oder Fichte … Steinchen im Muskelmagen … in langen Blinddärmen helfen Bakterien … sitzt viel still in den Bäumen" | Diet is not pine-only (LfU: pine and fir). Added the gut bacteria, an energy-saving point. | LfU Natura 2000, LJV, waldwissen, Condor 85 |
| parent.5 deeper | "können sie verhungern … Wildschutzgebiete" → "kann das ihre knappen Reserven aufbrauchen … Wald-Wild-Schongebiete" | "Verhungern" was too absolute. "Wald-Wild-Schongebiete" is the Bavarian term (DAV). | waldwissen/WSL, LfU, DAV |
| parent.5 connection | null → "Auch im Geigelstein-Gebiet im Chiemgau lebt noch das Auerhuhn." | Family place. LfU lists the "Rotwand- und Geigelsteingebiet" as an occurrence. | LfU Natura 2000 PDF (2007) |

### Added
| Key | Text | Source |
|---|---|---|
| auerhuhn.fact.4 | DE "Der Hahn hat rote Augenbrauen!" / ES "¡El macho tiene cejas rojas!" | LfU ("roten nackten Hautstellen über den Augen"), LJV Steckbrief ("Balzrosen") |

### Unverifiable / weakly sourced
- parent.1 (deafness while "Schleifen"): this is a long-standing hunting and ornithology claim, but my sources are 19th/early 20th-century papers. I kept it with the softened wording.

### For the parent to double-check
- The Geigelstein occurrence is from an LfU document dated 2007. The current status may have changed.

---

## Frauenschuh

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Blüte bis ca. 9 cm" → "Blüte bis ca. 8 cm, gelbe Schuh-Lippe 3–4 cm" | No source for 9 cm. Berchtesgaden gives up to 8 cm; LfU gives a lip of 3–4 cm. | LfU Merkblatt 43, berchtesgaden.de |
| profile.status | "Besonders geschützt, FFH-Art (II und IV)" → "**Streng geschützt** (FFH II und IV); Rote Liste D: gefährdet" | Annex IV makes it strictly protected | LfU Merkblatt 43 |
| parent.1 deeper | "durch einen engen Ausgang … Biene fliegt unverletzt weiter" → "über zwei schmale Ausgänge hinten … passende Biene fliegt weiter. Nur zu große Insekten bleiben manchmal stecken." | LfU: two hair-lined exits. Berchtesgaden: insects that are too large can die inside. | LfU, berchtesgaden.de, zh.ch, HLNUG |
| parent.3 hook/deeper | "oft über sechs Jahre" → "**rund acht bis zwölf Jahre**"; "Bodenpilz" → "Wurzelpilz (Mykorrhiza)"; "wachsen im Garten fast nie an" → "überleben das Verpflanzen fast nie" | Bavarian LfU gives 8–12 years | LfU Merkblatt 43 |
| parent.4 deeper | "rund 60 Arten … jahrzehntelang an derselben Stelle" → "gut 60 Arten … klonale Gruppen nach Modellrechnungen 110–350 Jahre alt" | Upgraded the wording and added a surprising, well-sourced number | LfU (Kull 1999), dpa/t-online |
| parent.5 deeper | "geführte Frauenschuh-Wanderungen in den Alpen" → "heute schaden ihm vor allem zu dunkle Wälder … In der Martinauer Au im Tiroler Lechtal gibt es einen Rundweg durch ein großes Frauenschuh-Gebiet" | I could not confirm guided walks. A themed trail is confirmed. Added the main current threat. | Naturpark Tiroler Lech, NABU, LfU |
| realWorld | "Berchtesgadener Land" → "Kalkboden … Nationalpark Berchtesgaden, etwa im Klausbachtal … auf dem Weg bleiben" | Specific sites named by berchtesgaden.de (Klausbachtal, Almbachklamm, Jenner). LfU: main flowering is late May to early June. | berchtesgaden.de, LfU |

### Added
| Key | Text | Source |
|---|---|---|
| frauenschuh.fact.4 | DE "Ihre Samen sind so winzig wie Staubkörnchen." / ES "Sus semillas son chiquititas, como polvito." | LfU Merkblatt 43 ("staubfeine Samen") |

### Confirmed
fact.1–3, parent.2 (no nectar, deceptive flower; zh.ch). The Sac Nicté / Plumeria connection is supported: Plumeria produces no nectar and deceives sphinx moths (Haber 1984, Oxford Plants400). parent.4 hook ("größte Blüte aller wilden Orchideen in Deutschland") is supported by berchtesgaden.de ("unsere größte heimische Orchidee").

### For the parent to double-check
- That Sac Nicté is a Plumeria species. That is how the existing Mexico content links it; I did not re-check the Sac Nicté file.
- The "größte heimische Orchidee" source is a tourism page (berchtesgaden.de), not an authority.

---

## Gelbbauchunke

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | 4–5 cm → "meist 4–5 cm, selten über 5,5 cm" | DGHT | DGHT flyer 2014 |
| profile.status | "in Bayern stark gefährdet" → "stark gefährdet in **Bayern (RL 2019) und Deutschland (RL 2020)**" | Both regions confirmed | BN Gelbbauchunken-Projekt, Rote-Liste-Zentrum, HLNUG |
| parent.1 deeper | "waagrechten Pupillen der Kröten" → "bei Helligkeit … quer-ovale Pupillen der Kröten" | Precision | HLNUG, DGHT |
| parent.2 deeper | "Sekret, das in Schleimhäuten brennt und Fressfeinde niesen lässt" → "Kopf und Hinterteil nach oben (Kahnstellung) … Haut enthält Gifte, darum nur wenige Fressfeinde" | I found no reliable source for the "sneezing" | DGHT, HLNUG |
| parent.3 deeper | adds natural sites (flood pools, **wild-boar wallows**), then puddles in ruts; "kaum Räuber wie Fische" | DGHT. Puddles on paved paths → "befestigte Wege". | DGHT, BN |
| parent.4 deeper | "über 15 Jahre" → "**bis zu 19 Jahre**" | DGHT | DGHT |
| parent.5 deeper | "oft nachts … galt als schlechtes Omen" → "leise, melodisch, dumpf, oft minutenlang … nach diesem traurig klingenden Ruf nennen wir pessimistische Vorhersagen Unkenrufe" | I found no source for "oft nachts" or the "omen" folklore. DWDS confirms both meanings of "Unkenruf". | DGHT, DWDS |
| realWorld | "Im Frühsommer … abends" → "Von Mai bis Juli … sonnige Pfützen" | DGHT: spawning from late April/May into July/August. Removed "abends". | DGHT |

### Added
| Key | Text | Source |
|---|---|---|
| gelbbauchunke.fact.4 | DE "Sie legt ihre Eier in Pfützen und Reifenspuren." / ES "Pone sus huevitos en charcos y huellas de llantas." | DGHT flyer |

### Confirmed
fact.1–3 and all hooks.

---

## Sonnentau

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Rosette 2–5 cm, Blütenstiel bis 20 cm" → "Rosette 2–10 cm, Blütenstiel bis ca. 20–25 cm" | BAFU factsheet | BAFU 2007 |
| profile.status | "Besonders geschützt (BArtSchV)" → "… alle heimischen Sonnentau-Arten" | Confirmed in BArtSchV Anlage 1 ("Drosera spp., alle heimischen Arten"). I could not confirm the German Red List category, so none is stated. | gesetze-im-internet.de |
| parent.1 deeper | "sehr arm an Stickstoff. Andere Pflanzen kümmern dort … holt sich die fehlenden Nährstoffe" → "sehr arm an Nährstoffen … gleicht einen Teil … aus … Wurzeln nur wenige cm tief, vor allem zum Festhalten" | "Ein Teil" is more accurate (BAFU) | BAFU |
| parent.2 deeper | "innerhalb von Minuten … das ganze Blatt rollt sich in einigen Stunden ein" → "**schon nach Sekunden** beginnen sie sich zu biegen, deutlich oft in unter einer Minute … nach einigen Stunden krümmt sich oft auch das Blatt … Verdauung über mehrere Tage, übrig bleibt der Panzer" | Darwin: a tentacle starts bending within 10 s, strong inflection in under 1 min, blade often inflected after a few hours. "Rolls up" was too strong. | Darwin 1875 (archive.org), BAFU |
| parent.3 deeper/connection | "Kendlmühlfilzen am Chiemsee" moved into a connection: "bei Grassau, eines der größten Hochmoore Bayerns … wird wieder vernässt" | Location made precise (UBA: between Grassau and Rottau). Added peat extraction and rewetting. | Planet Wissen (1 mm/year), NABU (carbon), UBA |
| parent.4 deeper | "fütterte ihn mit … Glas … In einem Brief" → "legte … winzige Glassplitter auf … 1860 schrieb er an Charles Lyell … mehr als der Ursprung aller Arten der Welt" | Glass is not feeding. Letter confirmed: 24 Nov 1860 to Lyell. | Darwin Correspondence Project DCP-LETT-2996, Darwin 1875 |
| parent.5 deeper | "kaum größer als ein Zwei-Euro-Stück … bei Sonne, wenn die Tropfen funkeln – deshalb der Name" → "oft nur wenige cm – etwa so groß wie ein Keks … Tropfen erinnern an Morgentau; Name = Übersetzung von lat. „ros solis“" | Rosettes are often larger than a €2 coin (2.6 cm). The name comes from "ros solis" and the drops looking like dew. | BAFU |
| realWorld | "Moor-Bohlenweg (z. B. Kendlmühlfilzen bei Grassau)" → "Moorerlebnisweg in den Kendlmühlfilzen (zwischen Grassau und Rottau) … Sommertag" | The leaves die back from early autumn and reappear from May (BAFU) | UBA, BAFU |

### Added
| Key | Text | Source |
|---|---|---|
| sonnentau.fact.4 | DE "Seine weißen Blüten gehen nur bei Sonne auf." / ES "Sus florecitas blancas solo se abren cuando hay sol." | BAFU ("Blüten, die sich nur bei ausreichendem Sonnenschein öffnen") |

### For the parent to double-check
- The Kendlmühlfilzen sources (UBA, Grassau) mention Sonnentau in the central raised bog. Whether you can see it from the boardwalk on a given day is down to luck.

---

## Eisvogel

### Changed
| Key | Old → New | Why | Source |
|---|---|---|---|
| eisvogel.fact.3 | "Er wohnt in einem Tunnel im Flussufer." / "Vive en un túnel…" → "**Seine Babys wachsen in einem Tunnel im Flussufer auf.**" / "Sus pollitos crecen en un túnel en la orilla del río." | The tunnel is only the nest; outside the breeding season it does not live there | NABU, waldwissen/LWF |
| profile.size | "ca. 16 cm, ca. 40 g" → "ca. 16–19 cm, ca. 35–45 g" | NABU 17–19.5 cm; 35–45 g | NABU, LWF |
| profile.status | "Streng geschützt (BNatSchG)" → adds VSRL Anhang I, **Rote Liste Bayern 2016: gefährdet (3)**, Deutschland 2020: ungefährdet | Regional precision (checked in the LfU 2016 xlsx: category 3, 1,600–2,200 pairs) | LfU xlsx, NABU, VSW Hessen |
| parent.1 deeper/connection | adds "schwammartige Strukturen" and "Orange kommt von echtem Farbstoff"; hummingbird connection "durch Lichtstrukturen statt Farbstoff" → "durch winzige Strukturen in den Federn" | Stavenga 2011: blue is structural, orange is pigment. Hummingbird iridescence comes from structured melanosomes (melanin is present), so "statt Farbstoff" was too absolute. | Stavenga et al. 2011, Cambridge, Cornell, Giraldo et al. 2018 |
| parent.2 deeper | "beim Einfahren in Tunnel" → "beim Ausfahren aus Tunneln … Baureihe 500 (1997)" | The tunnel boom is heard at the exit portal | Trellis/GreenBiz |
| parent.3 hook/deeper | "bis zu 1 Meter … sicher vor Räubern und Hochwasser … nur an naturnahen Flüssen" → "**fast** 1 Meter … beide Eltern … Erde mit den Füßen hinaus … sicher vor Räubern … vor allem an naturnahen Flüssen" | NABU: "knapp ein Meter", LWF: up to 90 cm. I could not confirm "Hochwasser" (floods can in fact destroy burrows). LWF says it also uses gravel pits, so "nur" was too absolute. | NABU, LWF |
| parent.4 deeper | "betäubt" → "So stirbt der Fisch … Gewölle unter einem Ast verraten den Lieblingsplatz" | RSPB: beating kills the fish | RSPB |
| parent.5 deeper | "Strenge Winter, in denen Gewässer zufrieren … findet kein Futter" → "jagt vom Ansitz … Fische meist 4–7 cm … nach strengen Wintern finden viele nicht genug Futter, Zahl schwankt stark" | LWF and VSW Hessen say losses follow harsh winters; the "zufrieren" mechanism is plausible but not stated in my sources | LWF, VSW Hessen |

### Added
| Key | Text | Source |
|---|---|---|
| eisvogel.fact.4 | DE "Er ruft ganz hoch und hell: Tiiiet!" / ES "¡Llama muy agudito: tiiii!" | NABU (call "ziii", bright and piercing), LWF |

### Confirmed
fact.1, fact.2, all hooks except parent.3 (softened), the Shinkansen story (Nakatsu, 500 series, quieter, less power; Trellis reports ~13 % less power).

### For the parent to double-check
- The Shinkansen source is a business/environment magazine (Trellis/GreenBiz), not a JR West primary source.

---

## General notes for the developer / parent
1. **New voice lines needed:** the seven new kid facts (`<id>.fact.4`) have no audio yet (`audio/voice/{de,es}/<id>.fact.4.mp3`). I did not run any npm or voice scripts, as instructed.
2. **Type mismatch:** `src/core/content.ts` declares `factChecked.sources: string[]`, but this task uses objects `{url,title,supports}`. JSON imports are not type-checked at runtime, but the interface should be updated to match.
3. **Spanish** follows Mexican usage (café, pollitos, huevitos, chiquititas, llantas). The spec asks for a native Mexican speaker to review it.
4. The `status` enums (`critically-endangered` for Auerhuhn, `endangered` for Gelbbauchunke) are **regional** (Germany/Bavaria). Globally both are less threatened: Auerhuhn is IUCN Least Concern (ADW, and stated in profile.status). For the Gelbbauchunke, DGHT says it is "noch nicht vom Aussterben bedroht" across Europe; I did not look up its IUCN category, so profile.status only gives the Bavarian and German status.
5. Some sources are tourism pages (berchtesgaden.de) or secondary (wissen.de, t-online/dpa, Trellis). Wherever possible I paired them with an authority (LfU, NP Berchtesgaden, DGHT, BAFU, NABU).

---

## Fact check: Cancún & Yucatán species (2026-12-04)

Files edited (only these): `content/species/{ceiba,kolibri,pfauentruthuhn,sacnicte,motmot,flamingo,walhai,karettschildkroete}.json`.
All 8 parse as valid JSON. Each now has 4 kid facts and 5 parent facts. Every fact key plus `profile.size` and `profile.status` is listed in at least one `factChecked.sources[].supports` entry (checked by script). Every kid fact is 12 words or fewer in both languages.

The NOM-059 categories were read directly from the official text (NOM-059-SEMARNAT-2010, Anexo III, https://paot.mx/centro/normas_a/2014/NOM-059-SEMARNAT-2010.pdf):
- *Doricha eliza*: P (en peligro), endemic
- *Meleagris ocellata*: A (amenazada)
- *Phoenicopterus ruber*: A
- *Rhincodon typus*: A
- *Eretmochelys imbricata*: P
- *Eumomota superciliosa*: not listed

Status texts now always say whether they mean Mexico (NOM-059) or the world (IUCN).

General notes:
- **Structural fix:** `links` pointed to ids that do not exist. `walhai` had "riesenmanta", which is now "manta". `karettschildkroete` had "olivbastardschildkroete", which is now "golfina". New links were added for new connections: ceiba→sacnicte, sacnicte→ceiba, flamingo→buckelwal.
- **habitats:** left unchanged because the sorting game depends on them. Notes are in the per-species sections.

---

## Ceiba (*Ceiba pentandra*)

**Confirmed:**
- fact.1, fact.2, fact.3 (NMAI Smithsonian, INPI, NParks, ICRAF)
- status (sacred tree; national tree of Guatemala since 1955, AGN)
- parent.3 (kapok in life jackets: NParks, ICRAF)
- parent.4 (night-opening flowers, bats: NParks, ICRAF)
- talkPrompts, seasons, attributes

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "bis 60–70 m hoch, Stamm bis 3 m" → "meist 20–30 m, in Ausnahmefällen bis 60–70 m; Stamm bis 3–4 m" | The old text read as typical size; 60–70 m is exceptional | https://www.gob.mx/cms/uploads/attachment/file/762466/Libro-Yaaxche-Ceiba-INPI.pdf, https://www.nparks.gov.sg/florafaunaweb/flora/2/7/2797 |
| profile.status | Yaxché → Yaaxché | Spelling used by INPI | INPI |
| parent.1 deeper | "Darum ließ man Ceibas beim Roden stehen" → "in manchen Gemeinden danken Holzfäller dem Baum mit einer Zeremonie, bevor sie eine Ceiba fällen"; "Krone trägt den Himmel" → "reicht in den Himmel" | "left standing when clearing" was not found in any source; the ceremony is documented by INPI | INPI; https://maya.nmai.si.edu/sites/default/files/resources/site-glossary-es.pdf |
| parent.2 deeper | "schützen den jungen Stamm vor Tieren" removed. Added: trunk becomes smooth, young twigs keep spines. "Maya-Gefäße mit diesen Stacheln" → "Räuchergefäße aus Ton mit Stacheln, die die Ceiba-Rinde nachahmen" | The protective function was unsourced; the museum record names censers | NParks; https://collections.mfa.org/objects/36226/human-effigy-cache-vessel-incense-burner |
| parent.3 deeper | Added "schwimmen" and "vor allem in der ersten Hälfte des 20. Jh." | Precision | NParks, ICRAF |
| parent.4 deeper | Added: flowers open after dusk, smell strong; moths and bees visit too. New connection to Sac Nicté (scent without nectar vs. real nectar) | Completeness; the content rule asks for at least one link | ICRAF (Orwa 2009), NTBG |
| parent.5 | "sind höher als" → "können höher sein als". Removed "Tropenböden sind oft flach" and "Tiere finden Schutz". Added "bilden sich, wenn der Baum älter wird" | Unsourced claims removed | NMAI, NParks |
| realWorld | "an Ruinen wie Cobá" → "auf dem Hauptplatz eines Dorfes … oder an einer Maya-Stätte" | No source for ceibas specifically at Cobá; plaza ceibas are documented | INPI, NMAI |

**Added:**

| Key | Text | Source |
|---|---|---|
| ceiba.fact.4 | DE: "Ihre Samen fliegen mit weicher Watte durch die Luft." ES: "Sus semillas vuelan por el aire con algodoncito suave." | NParks (seeds dispersed by wind on floss), ICRAF |

**Unverified:** none left in the text.

**Parent check:**
- Academics debate whether the *Classic* Maya world tree was a ceiba (one botanical paper argues for a water lily). The text uses the living-tradition framing ("Die Maya sagen…"), which INPI and NMAI support.
- "Xibalbá" is the K'iche' (Popol Vuh) name; INPI uses it for the Yucatec Maya context too.

---

## Mexikanischer Scherenschwanzkolibri (*Doricha eliza*)

**Confirmed:**
- fact.1, fact.2, fact.3
- parent.1 (endemic to Mexico, two populations, coastal development)
- parent.4 (hovering, backward flight)
- kid.hint, realWorld

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "ca. 9 cm, 3 g" → "ca. 8,5–10 cm, nur etwa 2,3–2,7 g" | Measured values | https://birdsoftheworld.org/bow/historic/nb/mexshe1/1.0/appearance |
| profile.status | "Küste von Yucatán und Veracruz; in Mexiko als gefährdet" → "Nordküste Yucatáns und Zentral-Veracruz; in Mexiko 'in Gefahr des Aussterbens' (NOM-059: P); weltweit potenziell gefährdet (IUCN: NT)" | The Veracruz population is in central-Veracruz dry forest, not on the coast. Mexico vs. global status was not separated | NOM-059 PDF; https://datazone.birdlife.org/species/factsheet/mexican-sheartail-doricha-eliza; https://news.mongabay.com/2025/01/birdwatchers-rally-behind-endemic-hummingbird-spurring-conservation-movement-in-mexico/ |
| parent.1 deeper | Added the habitats (coastal scrub, mangrove edge, Veracruz dry forest) and population estimates (6,000–10,000 in Yucatán, fewer than 2,500 in Veracruz). Connection: "auch er gibt es" → "auch ihn gibt es" | Precision; grammar | Wikipedia (cites BirdLife); Mongabay |
| parent.2 | Hook "Sein Herz schlägt über 1000-mal" → "Ein Kolibriherz kann über 1000-mal pro Minute schlagen". "schnellster Stoffwechsel aller Vögel" → "einer der schnellsten im Tierreich (für seine Größe)". "alle paar Minuten" → "sehr oft" | The heart-rate figures come from other hummingbird species, not measured in *D. eliza*. Wording made less absolute | https://www.smithsonianmag.com/blogs/national-museum-of-natural-history/2022/09/02/four-reasons-why-there-is-more-to-hummingbirds-than-meets-the-eye/ |
| parent.3 deeper | Added "nicht durch Farbstoff". "Das Männchen dreht sich beim Balzen genau so…" → "Bei einer anderen Kolibri-Art haben Forschende gemessen, wie die Kehle beim Balzflug … aufleuchtet und wieder dunkel wird" | The courtship-orientation claim has not been studied in this species; it was measured in Broad-tailed Hummingbird | https://pmc.ncbi.nlm.nih.gov/articles/PMC6299134 |
| parent.4 deeper | "fast wie einen Propeller … Vor- und Rückschlag" → "beim Abschlag und Aufschlag (Abschlag etwa drei Viertel)". "Das schafft sonst kein Vogel so gut" → "Kein anderer Vogel kann so ausdauernd auf der Stelle schweben" | Matches the published aerodynamics | https://www.nature.com/articles/nature03647 |
| parent.5 | Hook "Ts'unu'un" → "ts'unu'um – wie sein Summen". Legend: "aus kleinen Resten – einer Jadeperle und einer Feder" → "schnitzten aus einem Stück Jade einen winzigen Pfeil und bliesen ihn an" | Correct spelling and the documented version of the legend; the name imitates the wing hum | https://www.mexicodesconocido.com.mx/la-leyenda-maya-del-colibri.html; https://unamglobal.unam.mx/global_revista/colibris-solo-aves-o-mensajeros-de-los-dioses/ |

**Added:**

| Key | Text | Source |
|---|---|---|
| kolibri.fact.4 | DE: "Das Männchen hat einen Schwanz wie eine kleine Schere." ES: "El macho tiene la cola como unas tijeritas." | BOW (male tail long and deeply forked) |

**Unverified:**
- The legend is a popular retelling (México Desconocido and others). I found no academic Maya source for it.
- Kept and phrased as "eine bekannte Maya-Legende"; the saying is phrased as "man sagt".

**Parent check:**
- `status: "endangered"` and kid-level "endangered" refer to Mexico's NOM-059 (P). Globally the species is only NT. Mongabay says "vulnerable", which conflicts with BirdLife's NT; I used BirdLife.
- `habitats: ["jungle"]`: the real habitat is coastal scrub and mangrove edge (Yucatán) and dry forest (Veracruz). "lagoon" would arguably fit better for Yucatán. Left unchanged because of the sorting game.

---

## Pfauentruthuhn (*Meleagris ocellata*)

**Confirmed:**
- fact.1, fact.2, fact.3
- parent.1 (only two turkey species; endemic to the Yucatán Peninsula region)
- parent.2 (ocelli)
- parent.3 (strong short flights, roosts in trees)
- status NT, seasons, attributes, talkPrompts

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Hahn ca. 90 cm, bis 5 kg" → "Hahn ca. 90 cm und rund 4,5–5 kg, Henne ca. 3 kg" | Breeding males can exceed 5 kg, so "bis 5 kg" was wrong; hen weight added | https://animaldiversity.org/accounts/Meleagris_ocellata/ |
| profile.status | Added "in Mexiko bedroht (NOM-059: A)" and the countries (Mexiko, Belize, Guatemala) | Mexico vs. global | NOM-059; https://abcbirds.org/birds/ocellated-turkey |
| parent.1 deeper / connection | "Truthahn aus Nordamerika" → "aus Nordamerika und Mexiko". Connection: "Ein Verwandter" → "Ein entfernter Verwandter … auch der Auerhahn stellt bei der Balz den Schwanz auf" (dropped "aufgefächert") | Domestic turkeys originate from Mexico. A fanned tail is documented for the black grouse, not clearly for the capercaillie | https://www.floridamuseum.ufl.edu/science/earliest-use-of-mexican-turkeys-by-ancient-maya/; NABU; schule-bw.de |
| parent.2 deeper | Added "mit goldener Spitze". "blau" removed from the body sheen (green and bronze) | ADW / ABC description | ADW |
| parent.3 deeper | "Jaguar und Ozelot" → "nachts jagende Räuber wie der Jaguar". "rennt zuerst" → "meist zuerst" | Ocelot not in sources | ADW, Mesoweb (UNAM authors) |
| parent.4 | Hook "klingt wie ein startender Motor" → "beginnt wie ein startender Motor". "gurgelnder Ruf" → "hoher Ruf". Removed "spreizt den Schwanz und lässt die Flügel schleifen". Added "leiser als sein Vetter" | Sources describe low drumming followed by a high-pitched gobble. The display details were not found | ADW; Wikipedia (motor comparison) |
| parent.5 | Rewritten. Hook → "Schon die alten Maya malten es in ihre Bücher." Deeper → Dresden and Madrid codices (Maya: kutz), messenger of the gods / New Year rituals, never domesticated, observable in protected areas at Tikal or Calakmul | "Bones show it was an important food" is contradicted: zooarchaeology finds turkey only sporadically, mostly in ritual contexts. Calakmul and Tikal are not "Maya-Ruinen wo viele umherlaufen, weil geschützt" but protected areas with Maya sites | https://www.mesoweb.com/pari/publications/journal/1604/OcellatedTurkey.pdf; Florida Museum; ABC (Tikal); https://datazone.birdlife.org/site/factsheet/calakmul-iba-mexico/details |
| realWorld | "Cobá oder Calakmul … oft erstaunlich zutraulich" → "Maya-Stätte im Wald (z. B. Calakmul) … oft gut beobachten" | Cobá was supported only by Wikipedia; "zutraulich" was unsourced | BirdLife IBA Calakmul |

**Added:**

| Key | Text | Source |
|---|---|---|
| pfauentruthuhn.fact.4 | DE: "Seine Küken können gleich nach dem Schlüpfen laufen." ES: "Sus pollitos pueden caminar en cuanto nacen." | ADW (precocial, walk and feed soon after hatching) |

**Unverified:**
- The "small motor starting" comparison comes only from Wikipedia (its sources are Branton & Berryhill). Kept as an image in the hook. ADW independently confirms the low drumming.

**Parent check:**
- The Auerhuhn connection is now deliberately loose ("entfernter Verwandter"). Please check that the auerhuhn.json text does not contradict it.

---

## Sac Nicté (*Plumeria*, mainly *P. rubra*)

**Confirmed:**
- fact.1, fact.2 ("sak nikte'" = white flower)
- fact.3 (hawkmoths)
- parent.1 (no nectar, pollination by deceit)
- parent.3 (flowers on leafless branches in the dry season, "flor de mayo")
- seasons, attributes, talkPrompts

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "3–8 m" → "Strauch oder kleiner Baum, meist 1–5 m" | NTBG gives 0.9–5 m | https://ntbg.org/database/plants/detail/plumeria-rubra |
| profile.status | "Symbolblume Yucatáns; nicht gefährdet" → "In Yucatán heimisch (die weißblühende Form) und in Gärten sehr beliebt; weltweit nicht gefährdet (IUCN: LC, P. rubra)" | No source found for an official "symbol flower of Yucatán". CICY says only the white form is native to the peninsula | https://cicy.repositorioinstitucional.mx/jspui/bitstream/1003/2217/1/2012-08-09-Carnevali-Plumeria-rubra.pdf; https://musei.unipa.it/en/node/388 |
| parent.1 deeper | "Nachts verströmen die Blüten ihren stärksten Duft" → "Abends und nachts locken die duftenden Blüten…". "Botaniker nennen das Täuschblume" → "Bestäubung durch Täuschung". Connection now explains the Frauenschuh "Kesselfalle ohne Nektar" | "Strongest at night" was not found in sources | NTBG; Haber 1984 Biotropica; NABU; LfU Merkblatt 43 |
| parent.2 | Hook "Maya-Liebesgeschichte" → "Liebeslegende aus Yucatán". Deeper: "obwohl ihre Städte verfeindet waren" → "doch die Prinzessin war dem Prinzen von Uxmal versprochen"; removed "Seitdem blüht die weiße Blume als Zeichen…". Added: made famous by Antonio Mediz Bolio's 1922 book, plus the scene with the flower in the drinking bowl | Checked against the full text of Mediz Bolio 1922: the cities had an alliance, and she was promised to Ulil of Uxmal. The "symbol of love" line was not in sources. The legend in this form is a literary retelling | https://archive.org/details/latierradelfaisa00medi; https://crane.osu.edu/files/2020/01/libro-7-La-leyenda-de-Mayapan.pdf |
| parent.3 | "Sie blüht, wenn…" → "Oft blüht sie, wenn…". "Weil die Blüte im Mai ihren Höhepunkt hat, heißt sie…" → "In der Trockenzeit blüht sie am üppigsten; in Yucatán heißt sie 'flor de mayo'" | CICY: flowers mostly in the dry season but can flower all year. The May-peak explanation was not sourced | CICY; NTBG |
| parent.4 | Hook "Hawaiianische Blumenketten stammen oft aus Mexiko" → "Die Blumen hawaiianischer Blütenketten stammen aus Amerika". Deeper: "Seefahrer brachten sie in alle Tropen", "Tempel in Südostasien" → reached Hawaii in 1860; temples in India and Sri Lanka; national flower of Nicaragua | NTBG names India and Sri Lanka; the sailors claim was unsourced. "aus Mexiko" was too narrow (native range is tropical America) | NTBG; CICY |
| parent.5 | Hook "Ihr weißer Milchsaft ist giftig" → "kann die Haut reizen". Deeper: removed "schützt die Pflanze vor Fraß"; added "verschluckt kann er Bauchweh machen" | Too absolute; the defence function was unsourced | https://hort.extension.wisc.edu/articles/plumeria/; https://www.poisonsinfo.health.qld.gov.au/plants-and-mushrooms/frangipani-plumeria |
| realWorld | Added "In Gärten" | CICY: one of the most cultivated trees | CICY |

**Added:**

| Key | Text | Source |
|---|---|---|
| sacnicte.fact.4 | DE: "Ihre Blüte hat fünf Blätter, wie ein kleines Windrad." ES: "Su flor tiene cinco pétalos, como un rehilete." | https://chalk.richmond.edu/flora-kaxil-kiuic/p/plumeria_rubra.html (five corolla lobes) |

**Unverified:**
- The "Symbolblume Yucatáns" claim was removed.

**Parent check:**
- Which *Plumeria* is meant? In Yucatán both *P. rubra* and the native *P. obtusa* are called "flor de mayo" (CICY).
- The Maya dictionary form is nikte' (flower), so "sak nikte'" = white flower. The legend's "Sac Nicté" spelling follows Mediz Bolio.
- `habitats: ["jungle"]`: wild *P. rubra* grows in tropical dry forest. In Cancún it is mostly a garden and hotel plant.

---

## Brauenmotmot (*Eumomota superciliosa*)

**Confirmed:**
- fact.1 (wag display), fact.3 (turquoise brow)
- parent.1 (pursuit-deterrent signal, Murphy 2006)
- parent.3 (tunnels in cenotes, quarries and wells, about 1 m long; Eisvogel connection)
- status LC, national bird of El Salvador (Decree 735/1999) and Nicaragua, seasons, attributes

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| fact.2 | "Er wohnt in einem Loch in der Wand vom Cenote." → "Sein Nest baut er oft in die Wand vom Cenote." / "Muchas veces hace su nido en la pared del cenote." | It nests in burrows (often in cenotes) but does not "live" in the hole | https://doi.org/10.1093/beheco/arj064; Wikipedia |
| profile.size | "ca. 34 cm, davon mehr als die Hälfte Schwanz" → "ca. 34 cm (ein großer Teil davon Schwanz), ca. 65 g" | "More than half" was unsourced | Wikipedia, ADW/EOL |
| profile.status | Added "(IUCN: LC)" and the local names Torogoz / Guardabarranco | Precision | BirdLife; https://faolex.fao.org/docs/pdf/els19816.pdf |
| parent.1 deeper | "Schlange oder Greifvogel" → "einen Räuber". "Forschende" → "Ein Forscher". Added why both sides benefit | Precision | Murphy 2006 |
| parent.2 | Hook "macht er sich selbst" → "entstehen von ganz allein". Deeper: the barbs lack melanin; they fall off through preening and abrasion; it was once thought the bird plucked them | Murphy 2007 showed the barbs are weakly attached; plucking is an old myth | https://digitalcommons.trinity.edu/bio_faculty/18 |
| parent.3 deeper | Removed "sogar Maya-Ruinen". Added "alte Brunnen" and the tunnel length "im Schnitt gut 1 m, manchmal über 2 m" | Ruins were not sourced; burrow lengths are 0.4–2.2 m | Murphy 2006 |
| parent.4 | Hook "Auf Maya heißt er Toh" → "In Yucatán heißt er 'Toh'". Removed "Der Name ahmt seinen tiefen Ruf nach" and "gilt als Glücksbringer". Legend retold: hides and sleeps during the storm, tail left sticking out and ruined, two feathers left; afterwards shows the way to cenotes | The onomatopoeia and good-luck claims were not found. The fable versions in sources match the new text | https://yucatantoday.com/en/blog/the-maya-legend-of-the-toh-bird; Wikipedia |
| parent.5 | Hook "Wo ein Motmot sitzt, ist oft Wasser in der Nähe" → "In Yucatán sagt man: Der Toh zeigt den Weg zum Wasser". Prey "Insekten, Eidechsen oder kleine Frösche" → "Insekten, Spinnen oder kleine Eidechsen"; added perches on fences and wires | Frogs were not sourced; the belief is now framed as a saying | https://animaldiversity.org/accounts/Eumomota_superciliosa/; Wikipedia |
| realWorld | "sitzt oft am Eingang" → "oft in der Nähe des Eingangs" | Softer wording | Yucatán Today |

**Added:**

| Key | Text | Source |
|---|---|---|
| motmot.fact.4 | DE: "Am Schwanzende hat er zwei kleine Paddel." ES: "Al final de la cola tiene dos paletitas." | Murphy 2007 (racket tips) |

**Unverified:**
- The Toh fable and the "shows the way to cenotes" belief come from popular sources (Yucatán Today, a resort blog, Wikipedia). I found no academic or INAH source.
- Kept, clearly framed as a fable or saying.
- Nicaragua's national-bird status is supported by secondary sources only.

**Parent check:**
- Is "Toh" (also spelled "toj") the form the family knows?

---

## Kubaflamingo / Flamenco americano (*Phoenicopterus ruber*)

**Confirmed:**
- fact.2, fact.3
- parent.1 (grey chicks, carotenoids, carrot connection)
- parent.2 (ankle vs. knee; one leg needs little muscle force and loses less heat)
- parent.3 (upside-down filter feeding)
- parent.4 (crop milk from both parents)
- status LC, seasons, habitats, kid.hint

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| fact.1 | "Er ist rosa, weil er kleine rosa Krebschen frisst." → "Er wird rosa durch sein Futter: kleine Krebschen und Algen." / "Se pone rosa por lo que come: camaroncitos y algas." | The pigments come from algae and the crustaceans that eat them; the crustaceans themselves are not necessarily pink | https://nationalzoo.si.edu/animals/news/why-are-flamingos-pink-and-other-flamingo-facts |
| profile.size | "120–145 cm hoch, 2–3 kg" → "120–145 cm lang, ca. 2–4 kg" | The figure is body length, not height; the weight range is wider | https://animaldiversity.org/accounts/Phoenicopterus_ruber/ |
| profile.status | Added "weltweit (IUCN: LC); in Mexiko bedroht (NOM-059: A)" | The old text said "nicht gefährdet" without saying where; in Mexico it is listed A | NOM-059; https://rsis.ramsar.org/RISapp/files/RISrep/MX332RISformer2001_EN.pdf |
| parent.1 deeper | "nach zwei bis drei Jahren" → "nach etwa drei Jahren"; "Salzkrebschen" → "kleine Krebschen" | ADW: about 3 years, some birds up to 5 | ADW |
| parent.2 deeper | "entspricht unserer Ferse" → "ist ihr Fußgelenk"; "rastet fast von selbst ein" → "kostet kaum Muskelkraft"; "Bein bleibt warm" → "weniger Wärme verloren" | Matches the sources' wording | Smithsonian Zoo; Chang & Ting 2017 |
| parent.3 | "funktioniert nur verkehrt herum" → "arbeitet kopfüber". "Lamellen … wie bei einem Bartenwal" → "kammartige Plättchen"; the whale comparison moved to a new connection with the Buckelwal in Los Cabos | Less absolute; the cross-species link meets the content rule | Smithsonian Zoo; NOAA humpback |
| parent.4 deeper | "verlieren etwas" → "verblassen in der Brutzeit; später wieder rosa" | Sources: parents look almost white by the end of the season and regain colour later | https://www.discoverwildlife.com/animal-facts/birds/facts-about-flamingo; ADW |
| parent.5 | Hook "um sich zu verlieben" → "bevor sie brüten". "Erst wenn genug mitmachen, beginnt die ganze Kolonie zu brüten" → "Größere Gruppen tanzen mehr und brüten besser" | The threshold claim was too absolute; studies show group size stimulates displays and nesting | https://seaworld.org/animals/all-about/flamingos/behavior/; Bird Conservation International 2004 (decoy study) |
| realWorld | "(beste Zeit: Winter bis Frühling)" → "wo viele Flamingos leben und fressen" | The best-season claim was not verifiable | Ramsar RIS; https://en.unesco.org/biosphere/lac/ria-celestun |

**Added:**

| Key | Text | Source |
|---|---|---|
| flamingo.fact.4 | DE: "Seine Babys sind grau und flauschig." ES: "Sus bebés son grises y peluditos." | Smithsonian National Zoo; ADW |

**Unverified:**
- Whether Ría Lagartos is *the largest* colony in Mexico: one source says so, but not an official one. The text says only "große Brutkolonie".

**Parent check:**
- The best season for boat tours (the flamingo nesting season at Ría Lagartos is roughly April–July). You may want to add a month range from CONANP or local operators.

---

## Walhai (*Rhincodon typus*)

**Confirmed:**
- fact.1, fact.2, fact.3
- parent.1 (fish with gills, filter feeder)
- parent.3 (individual spot patterns, star-pattern algorithm, photo submissions; Gelbbauchunke belly patterns per BfN)
- status EN (2016), seasons ["summer"], habitats

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "meist 5–12 m, selten bis ca. 18 m" → "meist 5,5–10 m; das größte gemessene Tier war 18,8 m lang" | Georgia Aquarium figures (18–32.8 ft common; largest measured 61.7 ft) | https://www.georgiaaquarium.org/animal/whale-shark/ |
| profile.status | Added "(IUCN: EN, seit 2016); in Mexiko bedroht (NOM-059: A)". "etwa Juni–September" → "vom 15. Mai bis 17. September darf man mit ihm schwimmen" | Official season | https://dof.gob.mx/nota_detalle_popup.php?codigo=5399983; NOM-059 |
| parent.1 deeper | "über einen Meter breit" → "kann über einen Meter breit sein"; added small fish to the diet; "könnte gar nichts Großes schlucken" → "Schlund so eng, dass er nur kleine Happen schlucken kann" | Precision | Georgia Aquarium |
| parent.2 | "rund 3000 Zähne – und benutzt sie nicht" → "Tausende winzige Zähnchen – und braucht sie wohl nicht"; "300 Reihen pro Kiefer, vermutlich keine Rolle"; eyes: "fast 3000 zahnähnliche Schuppen" plus the ability to retract the eyes | "3000 teeth" was not found in reliable sources (Georgia Aquarium gives about 300 rows). The tooth function is "thought to play no role" | Georgia Aquarium; https://pmc.ncbi.nlm.nih.gov/articles/PMC7323965 |
| parent.3 deeper | "Software, die für Sternbilder entwickelt wurde" → "Rechenverfahren, das Astronomen für Sternmuster entwickelt haben"; "Online-Datenbank" | Precision (Groth algorithm, Hubble era) | https://ntrs.nasa.gov/citations/20050242953 |
| parent.3 connection | "in Oberbayern" → "in Bayern" | No Upper-Bavaria-specific source | https://www.bfn.de/sites/default/files/2021-05/Bombina_variegata_Merkm.pdf |
| parent.4 | Hook "Auf Holbox heißt er 'pez dominó'" → "In Mexiko nennt man ihn auch 'pez dominó'". Added: CONANP's "Proyecto Dominó"; 2009 count of 420 sharks, the largest aggregation ever recorded. "Hunderte … eine der größten" made concrete | Sources describe "domino" as a Mexico-wide nickname, not Holbox-specific | Live Science; https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0018994 |
| parent.5 deeper | "wenige Schwimmer pro Tier, kein Blitz, Schleimschicht" → "höchstens zwei Schwimmer pro Guide, mindestens 2 m Abstand, nie berühren". "bringen mehr ein als der Fischfang" → Holbox fishermen knew the sharks for generations and did not hunt them; since 2003 tourism turned the fishing village into an ecotourism destination | Flash and mucus were not in the official rules. The income comparison was unsourced; the PLoS paper describes the shift in the economy | DOF Programa de Manejo; PLoS ONE 2011 |
| realWorld | "(ab ca. 6–8 Jahren gut machbar)" → "(eher für größere Kinder, ab ca. 6–8 Jahren)" | This is an opinion, phrased softer. Please judge it yourself | – |

**Added:**

| Key | Text | Source |
|---|---|---|
| walhai.fact.4 | DE: "Er kann so lang werden wie ein Bus!" ES: "¡Puede llegar a ser tan largo como un camión!" | Georgia Aquarium (up to 18.8 m; a city bus is about 12 m) |

**Unverified:**
- "Schleimschicht wird durch Berührung beschädigt" was removed (no reliable source found quickly).
- The flash ban was not found in the DOF rules and was removed.

**Parent check:**
- The minimum age for whale-shark tours (operators' rules vary).

---

## Echte Karettschildkröte (*Eretmochelys imbricata*)

**Confirmed:**
- fact.1, fact.2, fact.3
- parent.1 (glass spicules, reef space)
- parent.3 (hatchlings head to the brightest horizon; lighting)
- parent.4 (tortoiseshell; CITES)
- parent.5 (natal-area homing; nest and egg numbers)
- status CR, NOM-059 P, realWorld

**Changed:**

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Panzer 60–90 cm, 40–80 kg" → "ca. 60–105 cm lang, meist 45–70 kg" | NOAA: 2–3.5 ft, 100–150 lb | https://www.fisheries.noaa.gov/species/hawksbill-turtle |
| profile.status | Added "weltweit (IUCN: CR); in Mexiko 'in Gefahr des Aussterbens' (NOM-059: P)" | Mexico vs. global | NOM-059; https://www.iucnredlist.org/species/8005/12881238 |
| parent.1 deeper | "manche sind sogar giftig" → "schützen sich mit Abwehrstoffen". "kommt in Spalten im Riff" → "knackt die zähe Außenschicht". "haben Korallen mehr Platz" → "wird Platz frei für Korallen und andere Riffbewohner" | Matches the sources | https://seaturtlestatus.org/articles/2008/1/29/the-hawksbills-distinctive-diet; Meylan 1988 |
| parent.2 deeper | "schlüpfen fast nur noch Weibchen" → "schlüpfen mehr Weibchen – an manchen Stränden der Welt schon heute fast nur noch Weibchen" | The old text was too absolute. The extreme case is documented for green turtles at Raine Island | National Geographic; Blechschmidt 2020 |
| parent.3 deeper | "Darum gibt es in Quintana Roo Regeln für gedämpftes, rotes Licht" → "eine mexikanische Norm (NOM-162) schreibt vor: Licht nach unten und weg vom Strand richten, abschirmen oder gelbes bzw. rotes Licht". New connection: the same rule protects Golfina hatchlings on Pacific beaches | The rule is national. NOM-162 5.4.4–5.4.5 checked in the official text | https://dof.gob.mx/normasOficiales/5030/semarnat12_C/semarnat12_C.html |
| parent.4 | Hook "wurde sie fast ausgerottet" → "wurde sie lange gejagt". "Handel weltweit verboten … illegal" → "internationaler Handel verboten (CITES), in Mexiko streng geschützt" | CITES bans international trade; domestic laws vary by country | NOAA; NOM-059 |
| parent.5 | Hook: "an ihren Geburtsstrand" → "in die Nähe ihres Geburtsstrands". "Nach 20 bis 30 Jahren" → "mit etwa 20 bis 35 Jahren erwachsen"; "mehrere Nester mit je über 100 Eiern" → "meist drei bis fünf Nester mit durchschnittlich 130 bis 160 Eiern"; magnetic field kept as "vermutlich" | NOAA figures | NOAA; Brothers & Lohmann 2015 (loggerheads; doi 10.1016/j.cub.2014.12.035) |

**Added:**

| Key | Text | Source |
|---|---|---|
| karettschildkroete.fact.4 | DE: "Ihr Panzer hat Platten wie Dachziegel." ES: "Su caparazón tiene placas como tejas." | NOAA (overlapping scutes; *imbricata*) |

**Unverified:**
- A Yucatán-specific hawksbill sex-ratio study was mentioned in search results, but I could not retrieve it, so it is not cited. The text uses general wording.

**Parent check:**
- "Freilassungen der Jungtiere" at campamentos: these are legal only under NOM-162 rules. Choose a certified campamento.

---

## Summary counts

"Confirmed" counts the fact keys (kid + parent, 8 existing per species) confirmed without text changes. "Corrected" counts existing fact keys plus profile fields whose text changed. "Added" counts new kid facts. "Unverifiable" counts claims removed or kept as clearly framed folklore.

| Species | Confirmed | Corrected | Added | Unverifiable |
|---|---|---|---|---|
| ceiba | 3 | 7 (parent.1, .2, .3, .4, .5, profile.size, profile.status) | 1 | 2 removed (leaving ceibas when clearing; "Tropenböden flach / Tiere finden Schutz") |
| kolibri | 3 | 7 (parent.1–.5, profile.size, profile.status) | 1 | 1 kept as folklore (jade legend popular source) + 1 removed (courtship orientation in this species) |
| pfauentruthuhn | 3 | 7 (parent.1–.5, profile.size, profile.status) | 1 | 2 removed ("wichtige Nahrung", wing-dragging display) + Cobá/"zutraulich" |
| sacnicte | 3 | 7 (parent.1–.5, profile.size, profile.status) | 1 | 3 removed ("Symbolblume Yucatáns", "Seefahrer", "stärkster Duft nachts") |
| motmot | 2 | 8 (fact.2, parent.1–.5, profile.size, profile.status) | 1 | 3 removed (name imitates call, Glücksbringer, Maya ruins) + fable kept as folklore |
| flamingo | 2 | 8 (fact.1, parent.1–.5, profile.size, profile.status) | 1 | 2 removed ("beste Zeit", colony threshold) |
| walhai | 3 | 7 (parent.1–.5, profile.size, profile.status) | 1 | 3 removed (mucus layer, flash rule, "mehr Geld als Fischfang") |
| karettschildkroete | 3 | 7 (parent.1–.5, profile.size, profile.status) | 1 | 0 (all claims sourced after rewording) |

---

## Fact check: Los Cabos species (8 files)

Date: 2026-12-04. Checked by Claude using web research. A parent still needs to review it.
Files: `content/species/{cardon,xantuskolibri,golfina,mobula,buckelwal,seeloewe,manta,orca}.json`

**How it was done**
- I read every kid fact, parent fact (hook, deeper, connection), profile size and profile status. I also checked hint, talkPrompts, realWorld, status, attributes, habitats and seasons.
- I fixed claims that were wrong, too absolute or not sourced, in both German and Spanish.
- I added a 4th kid fact (`<id>.fact.4`) to every species. All eight species already had 5 parent facts, so I added no parent facts. I corrected and sourced the existing ones instead.
- Every file now has a filled `factChecked` block. Every fact key, `profile.size` and `profile.status` appears in at least one source's `supports`. All files parse as valid JSON. The formatting is unchanged: 2-space indentation, CRLF line endings, and the inline `sortHomes`.
- **Mexican status** comes from the official NOM-059-SEMARNAT-2010 list, Anexo III, as modified in DOF 14/11/2019 (https://dof.gob.mx/nota_detalle.php?codigo=5578808&fecha=14/11/2019). I downloaded it and searched it directly:
  - Orcinus orca: **Pr**
  - Megaptera novaeangliae: **Pr**
  - Zalophus californianus: **Pr**
  - Lepidochelys olivacea: **P** (en peligro de extinción)
  - Mobula birostris: **Pr**
  - Mobula munkiana: **Pr**
  - Doricha eliza: listed as endemic
  - Xantus's hummingbird and the cardón: **not listed**

## Summary counts

| Species | Confirmed | Corrected | Added (kid fact 4) | Unverifiable (removed or flagged) |
|---|---|---|---|---|
| orca | 3 | 7 | 1 | 0 removed; 1 flagged (attribute `active`) |
| buckelwal | 3 | 7 | 1 | 1 removed ("calves practise breaching many times in a row") |
| seeloewe | 5 | 5 | 1 | 1 removed ("they cannot sweat" is contradicted by sources); 1 flagged |
| golfina | 6 | 4 | 1 | 0; 1 flagged (only news sources for the Los Cabos programme) |
| mobula | 3 | 8 | 1 | 4 removed (spinning in the air, parasites, "dark carpet", "sounds like applause") |
| manta | 3 | 7 | 1 | 0; 2 flagged (diver curiosity is anecdotal; mirror test is disputed) |
| xantuskolibri | 4 | 6 | 1 | 1 removed ("two chicks" taken out of the nest fact; true in general, but no species source) |
| cardon | 3 | 7 | 1 | 2 removed ("several tonnes", "first arms only after decades") |

Each count covers 4 kid facts, 5 parent facts and the 2 profile fields. A fact counts as "Corrected" when the hook, deeper text or connection changed, including softening or adding nuance.

---

## Orca (`orca.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| orca.fact.2 | "Sie sprechen mit Klicken und Pfeifen." / "Hablan con clics y silbidos." → "Sie rufen einander mit Klicks und Pfiffen." / "Se llaman con clics y silbidos." | "Sprechen" (speak) suggests language, which the no-talking-animal rule forbids. The fact itself is correct. | https://www.fisheries.noaa.gov/species/killer-whale |
| profile.size | "6–8 m lang, bis 6 Tonnen" → "meist 5–7 m lang und 1,5–5,5 Tonnen; die größten Männchen bis fast 10 m und rund 10 Tonnen" (ES the same) | NOAA gives up to 32 ft (9.8 m) and 11 short tons. Typical adults (Aquarium of the Pacific) are 4.9–6.7 m and 1.4–5.4 t. "Bis 6 t" was too low. | NOAA; https://www.aquariumofpacific.org/onlinelearningcenter/species/killer_whale_orca |
| profile.status | "Zu wenig Daten …; in Mexiko geschützt; im Meer von Cortés selten zu sehen" → "Weltweit: zu wenig Daten (IUCN); in Mexiko unter besonderem Schutz (NOM-059: Pr); im Meer von Cortés nicht häufig, aber fast jedes Jahr zu sehen" | Added the NOM category. "Selten" undersold it: orcas are recorded in the Gulf almost every year, in any month. | NOM-059 DOF 2019; https://iucn-csg.org/red-list-status-of-cetaceans/; https://www.elfinanciero.com.mx/ciencia/2021/09/09/las-orcas-mexicanas-son-mas-bravas-y-devoran-delfines/ |
| orca.parent.1 deeper | "fast zwei Meter" → "bis zu 1,8 Meter" (old males) | Sources give a maximum of about 1.8 m (6 ft). | Aquarium of the Pacific; https://home.nps.gov/kefj/learn/nature/orca.htm |
| orca.parent.2 deeper | "über 80 Jahre … Söhne bleiben oft ihr ganzes Leben bei der Mutter" → "80 bis 90 Jahre … Bei den gut erforschten fischfressenden Orcas vor Kanada und den USA … Söhne und Töchter bleiben ihr ganzes Leben bei der Mutter" | Grandmother leadership and lifelong staying with the mother are documented for the *resident* (fish-eating) orcas of the NE Pacific, not for all orcas. Mammal-eating orcas disperse more. | NOAA; https://ore.exeter.ac.uk/repository/handle/10871/16488 (Brent et al. 2015); https://link.springer.com/doi/10.1007/s00265-021-02992-8 |
| orca.parent.4 deeper | Echolocation stated for all orcas → added that orcas hunting marine mammals often stay silent and only listen | Accuracy. Transient (Bigg's) orcas mostly hunt by passive listening. | Aquarium of the Pacific; https://fisheries.noaa.gov/feature-story/sound-strategy-hunting-southern-residents-part-2 |
| orca.parent.5 deeper | "Das Schwarz-Weiß-Muster macht die Umrisse … schwer erkennbar, eine Art Tarnung." → "Forscher vermuten …" plus a possible signalling role | Camouflage is a hypothesis, not a fact. The eye position is confirmed. | https://seaworld.org/animals/all-about/killer-whale/characteristics/ |

### Confirmed without change
- orca.fact.1 (families). Source: NOAA.
- orca.fact.3 and orca.parent.1 hook (largest dolphin). Source: NOAA.
- orca.parent.3 (learned dialects, "family badges"). Source: NOAA.
- Hint, talkPrompts, realWorld.
- habitats `sea`.
- seasons: all year (Gulf sightings in any month).

### Added

| Key | Text | Source |
|---|---|---|
| orca.fact.4 | "Schon ein Orca-Baby ist länger als Papa!" / "¡Una orca bebé ya es más larga que papá!" | Newborns are 2.1–2.5 m long (https://www.aquariumofpacific.org/onlinelearningcenter/species/killer_whale_orca) |

### Unverifiable or open
- `attributes.active: "day"`: orcas are active day and night. "day" only reflects when people see them. I left it unchanged.
- `attributes.diet: "fish"`: Gulf of California orcas eat many rays and sharks, which are fish, but also dolphins and whales. That is acceptable.

### Parent should double-check
- orca.fact.4 assumes Papa is under about 2.1 m tall.
- **Optional extra fact, sourced but not added:** in the Gulf of California, some orcas specialise in hunting rays, including the Munk's devil ray (the app's `mobula`), and even whale sharks (https://frontiersin.org/articles/10.3389/fmars.2024.1448254/full). It would link nicely to `mobula` and `walhai`, but it is a predation topic. Swap it in for a current parent fact if you want it.

---

## Buckelwal (`buckelwal.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "12–16 m lang, bis 30 Tonnen" → "meist 12–16 m lang, bis etwa 18 m und 40 Tonnen" | NOAA gives up to about 60 ft and about 40 tons. | https://www.fisheries.noaa.gov/species/humpback-whale |
| profile.status | "Weltweit nicht gefährdet; alle Wale sind in Mexiko geschützt" → "Weltweit nicht gefährdet (IUCN); in Mexiko unter besonderem Schutz (NOM-059: Pr); seit 2002 sind alle Meeresgebiete Mexikos ein Schutzgebiet für Großwale" | More precise. The 2002 Acuerdo made all Mexican marine zones a refuge for large cetaceans. (The Mexico DPS is "threatened" under the US ESA. That is not stated in the app.) | https://iucn-csg.org/red-list-status-of-cetaceans/; NOM-059 DOF 2019; https://dof.gob.mx/normasOficiales/4526/SEMARNAT/SEMARNAT.htm |
| buckelwal.parent.1 deeper | "über 20 Minuten … alle ändern es gemeinsam" → "bis zu etwa 20 Minuten … es verändert sich mit der Zeit, Jahr für Jahr ein bisschen" | NPS gives up to 20 min; some sources give 4–33 min. "Über 20" was too strong. | https://www.nps.gov/sajh/learn/nature/humpback-whale.htm; https://dosits.org/nrvl |
| buckelwal.parent.2 deeper | Feeding "vor Kanada und Alaska"; "fressen kaum etwas" → "von Kalifornien bis Alaska … auch nach Los Cabos … leben vor allem von ihren Fettreserven" | The Mexico DPS feeds from California to the Aleutians. Many Baja whales feed off California and Oregon. | NOAA humpback page |
| buckelwal.parent.3 deeper | "über Jahrzehnte" → "über viele Jahre" | No Los Cabos source for "decades". The photo-ID method itself is confirmed. | NOAA; https://marinemammalscience.org/wp-content/uploads/2024/05/Melvin-Report-SMM-2023-MC.pdf |
| buckelwal.parent.4 deeper | "bis zu 5 Meter" → "etwa 4,5 Meter … Kleine Höcker an der Vorderkante helfen …" | NPS gives about 15 ft (4.6 m), roughly 1/3 of body length. The tight turns are explained by the leading-edge tubercles. | NPS; DOSITS; https://openpolar.no/Record/crwiley:10.1002%2Fjmor.1052250105/Description (Fish & Battle 1995) |
| buckelwal.parent.5 deeper | "Kälber üben das Springen oft viele Male hintereinander" → "Kälber springen besonders oft – vielleicht trainiert das ihre Muskeln" | The "practice" claim had no source. The replacement is sourced (Cartwright; Kavanagh et al. 2017). | https://hakaimagazine.com/news/why-whales-leap-air/; https://amp.cbc.ca/radio/quirks/quirks-quarks-for-feb-27-2016-1.3465782/bouncing-baby-humpback-whales-1.3466216 |

### Confirmed
- fact.1 (song). Only males sing; the kid fact is fine as a simplification.
- fact.2: Los Cabos is a breeding and calving ground, with mothers and calves recorded there.
- fact.3 (breaching).
- Hooks of parent.1–5.
- Connection in parent.3: unique belly pattern of the Gelbbauchunke and spots of the whale shark. This relies on those species' own files.
- Seasons winter/spring; realWorld "Dezember bis April".

### Added

| Key | Text | Source |
|---|---|---|
| buckelwal.fact.4 | "Das Walbaby trinkt Milch bei seiner Mama." / "La ballenita toma leche de su mamá." | NOAA (calves stay with the mother up to a year before weaning); Hakai (fat-rich milk) |

### Parent should double-check
- The official Los Cabos whale-watching season is often given as 15 Dec – 15 Apr. I only found that date range in news articles, so I left "Dezember bis April".

---

## Seelöwe (`seeloewe.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "Männchen bis 2,4 m und 350 kg, Weibchen bis 1,8 m und 100 kg" → "Männchen bis etwa 2,3 m und 350 kg, Weibchen bis 1,8 m und 110 kg" | NOAA: males 7.5 ft and 700 lb. MMC: males 600–850 lb; females 200–250 lb and 6 ft. | https://www.fisheries.noaa.gov/species/california-sea-lion; https://www.marinemammalcenter.org/animal-care/learn-about-marine-mammals/pinnipeds/california-sea-lion |
| profile.status | "Nicht gefährdet; in Mexiko geschützt" → "Weltweit nicht gefährdet (IUCN); in Mexiko unter besonderem Schutz (NOM-059: Pr)" | More precise | https://www.eopugetsound.org/node/15561; NOM-059 DOF 2019 |
| seeloewe.parent.3 hook | "Am Arco … lebt eine ganze Kolonie." → "Am Arco von Cabo San Lucas ruhen Seelöwen auf den Felsen." | Land's End is a resting site (haul-out). I found no reliable source that it is a breeding colony. | https://programadestinosmexico.com/es/maravillas-naturales/observacion-de-lobos-marinos-en-los-cabos/; https://atlasobscura.com/places/the-arch-of-cabo-san-lucas-cabo-san-lucas-mexico |
| seeloewe.parent.3 deeper | "tauchen dafür mehrere Minuten lang" → "Die meisten Tauchgänge dauern nur ein, zwei Minuten, manche aber über zehn Minuten." | Tagging data: 83% of dives are under 2 min; the maximum is over 13 min. | https://repository.library.noaa.gov/view/noaa/13646/noaa_13646_DS1.pdf |
| seeloewe.parent.5 hook + deeper | "Sie können nicht schwitzen." → "Bei Hitze kühlen sie sich über ihre Flossen." (plus rafting with a flipper raised) | **Wrong.** Otariids (sea lions) have sweat glands, including in flipper skin. Heat is lost mainly through the well-supplied flippers. NOAA confirms "rafting" with flippers in the air for rest and temperature control. | https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3502088/; NOAA sea lion page; https://aquariumofpacific.org/blogs/comments/thermoregulation |

### Confirmed
- fact.1–3.
- parent.1 (ear flaps, walking vs. seals wriggling). Source: https://www.fisheries.noaa.gov/feature-story/it-seal-or-sea-lion
- parent.2: the mother finds her pup by its call, then checks by smell. NOAA wording is almost identical.
- parent.4: males are about 3× heavier, have a sagittal crest, and females are lighter in colour. Source: MMC.
- Hint, talkPrompts, seasons (all year).

### Added

| Key | Text | Source |
|---|---|---|
| seeloewe.fact.4 | "Mit seinen Schnurrhaaren spürt er Fische im Wasser." / "Con sus bigotes siente a los peces en el agua." | https://pmc.ncbi.nlm.nih.gov/articles/PMC3172597 (Gläser et al. 2011: California sea lions follow fish wakes with their whiskers) |

### Parent should double-check
- parent.4: "verteidigen bellend ihren Strandabschnitt" (males defend their stretch of beach by barking). Territorial barking of breeding males is textbook knowledge, but none of my sources says it explicitly. I kept it.
- The Land's End sources are a government tourism programme and Atlas Obscura. No scientific census was found.

---

## Golfina (`golfina.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.status | "Gefährdet (Rote Liste: verletzlich); in Mexiko streng geschützt" → "Weltweit gefährdet (IUCN: verletzlich); in Mexiko vom Aussterben bedroht (NOM-059: P) und streng geschützt" (ES the same) | Separates the global and Mexican status. NOM-059 lists the golfina as P (in danger of extinction). | https://www.fisheries.noaa.gov/species/olive-ridley-turtle; NOM-059 DOF 2019 |
| golfina.parent.1 deeper | "von Juli bis Dezember" → "vor allem von Juni bis November" | The Los Cabos municipal programme gives June–November as the high season. Nesting happens in smaller numbers all year. | https://www.posta.com.mx/mexico/inicia-temporada-alta-de-anidacion-de-tortuga-marina-en-los-cabos/vl1603147 |
| golfina.parent.2 deeper | "Die Sonne brütet sie etwa 45 bis 55 Tage" → "Der von der Sonne gewärmte Sand brütet sie etwa sieben bis acht Wochen" | Incubation is 45–58 days depending on the source. It is the sand, not the sun, that incubates the eggs. | https://threatenedtaxa.org/index.php/JoTT/article/download/6878/7496?inline=1; https://www.nationalgeographic.com/environment/article/california-olive-ridley-sea-turtle-baby-hatchlings-el-nino |
| golfina.parent.4 hook | "fast rund" → "herzförmig" | NOAA describes the carapace as "heart-shaped", olive/grayish-green | NOAA olive ridley page |

### Confirmed
- fact.1–3. fact.3 "smallest sea turtle here": NOAA says olive and Kemp's ridleys are the smallest sea turtles, and Kemp's ridley does not occur in the Pacific.
- parent.1 hook: arribadas at La Escobilla, Oaxaca (NOAA).
- parent.2 hook: about 100 eggs; egg diameter 3.2–4.5 cm, about a ping-pong ball (https://sealifebase.se/Summary/SpeciesSummary.php?id=67020).
- parent.3: 21 nesting corrals of the Los Cabos programme. The connection (hatchlings disoriented by artificial light) is confirmed by NOAA.
- parent.5: the total ban of 31 May 1990, and La Escobilla nestings rising from under 300,000 to over 1 million (CONANP).
- Profile size.
- Seasons summer/autumn; realWorld (autumn releases are concentrated August–November).

### Added

| Key | Text | Source |
|---|---|---|
| golfina.fact.4 | "Im Meer frisst sie gern Krebse." / "En el mar le gusta comer cangrejos." | NOAA (omnivore: crustaceans, mollusks, algae, tunicates) |

### Parent should double-check
- The Los Cabos season and corral figures come from local news (Posta), quoting the municipal programme coordinator. No official PDF was found.

---

## Mobula / Teufelsrochen (`mobula.json`, *Mobula munkiana*)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| mobula.fact.3 | "Er schwimmt mit ganz vielen Freunden zusammen." / "…muchísimos amigos." → "Er schwimmt mit ganz vielen anderen Rochen zusammen." / "Nada junto con muchísimas otras mantarrayas." | "Friends" is anthropomorphic. The schooling fact is true. | https://mantatrust.org/mobula-munkiana |
| profile.size | "bis 1,1 m Spannweite" → "meist knapp 1 m, bis 1,3 m Spannweite; bis 25 kg" | Manta Trust: average 89–100 cm, max 130 cm, up to 25 kg. Other sources say 110 cm. | Manta Trust; https://sharksandrays.com/munks-devil-ray/ |
| profile.status | "Gefährdet (Rote Liste: verletzlich)" → "Weltweit gefährdet (IUCN: verletzlich); in Mexiko unter besonderem Schutz (NOM-059: Pr)" | Added the Mexican status | https://www.fishbase.org/summary/Mobula-munkiana; NOM-059 DOF 2019 |
| mobula.parent.1 deeper | Removed "drehen sich manchmal sogar in der Luft" and "oder sie schütteln Parasiten ab"; added "Teil … der gemeinsamen Jagd" | No source for spinning in this species. NHM lists communication, mating display and group hunting as hypotheses. The 2 m leap height is confirmed. | https://www.nhm.ac.uk/discover/the-spectacular-display-of-the-mobula-ray.html |
| mobula.parent.2 hook | "Im Frühling" → "Im Frühling und Frühsommer" | The aggregations and courtship peak from about April to June | https://research.mantatrust.org/palacios-et-al-2023-2; https://divernet.com/world-dives/north-central-america/devil-rays-la-ventana/ |
| mobula.parent.2 deeper | "dunkler Teppich", "klingt wie Applaus" → "Zehntausende Rochen … springen stundenlang … über hundert Rochen bei der Balz im Kreis" | The carpet and applause images had no source. The replacement is sourced: tens of thousands (Manta Trust), hours of leaping (NHM), a courtship vortex of 122 rays (NatGeo / Palacios 2023). | Manta Trust; NHM; https://www.nationalgeographic.com/animals/article/devil-ray-courtship-vortex-behavior-mobulas |
| mobula.parent.3 deeper | "kleine Krebschen und Larven" → "vor allem winzige Garnelen" | The diet is mainly mysid shrimps | https://sharksandrays.com/munks-devil-ray/ |
| mobula.parent.4 deeper | "bis zu siebenmal breiter" → "etwa fünfmal so breit" | Giant manta is 4–5 m on average (max 6.8 m) vs. about 1–1.3 m | https://mantatrust.org/mobula-birostris; Manta Trust munkiana |
| realWorld | "Im Frühsommer … vom Ufer der Ostkap-Küste" → "Im späten Frühling (etwa April bis Juni) … zum Beispiel bei La Ventana südlich von La Paz" | The documented aggregation and courtship sites are La Ventana and Ensenada de Muertos. "East Cape shore" was not sourced. | Palacios et al. 2023; Divernet |

### Confirmed
- fact.1 (jumps), fact.2 (flies like a bird; a metaphor).
- parent.1 hook (up to about 2 m; reasons unknown).
- parent.3 hook and connection (filter feeding like the whale shark).
- parent.4 hook: same genus *Mobula* (White et al. 2017).
- parent.5 (cartilage skeleton; gill slits underneath). Sources: Florida Museum, Britannica. "Wie in unserer Nase und unseren Ohren" is basic human anatomy and was kept.

### Added

| Key | Text | Source |
|---|---|---|
| mobula.fact.4 | "Er frisst winzige Tierchen, die im Wasser schweben." / "Come animalitos diminutos que flotan en el agua." | NHM (filter-feeds plankton); SharksAndRays (mysids) |

### Parent should double-check
- The Spanish name "mantarraya voladora" is colloquial. In Mexico the species is also called "manta pigmea", "raya diablo pigmea" or "tortilla" (NOM-059 list). I did not change the names, since they are outside fact scope.

---

## Manta (`manta.json`, *Mobula birostris*)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| manta.fact.1 | "Sie ist so breit wie ein Auto!" → "Sie ist breiter als ein Auto!" / "¡Es más ancha que un coche!" | Average width is 4–5 m, which is wider than a car is long or wide. "So breit wie" understated it. | https://mantatrust.org/mobula-birostris |
| manta.fact.3 | "Sie frisst nur winzig kleines Futter." → "Sie frisst winzig kleines Futter." (ES "Solo come…" → "Come…") | "Nur" (only) was too absolute. Some studies report small fish in the diet. | https://www.fisheries.noaa.gov/species/giant-manta-ray |
| profile.size | "bis 7 m Spannweite, bis 2 Tonnen" → "meist 4–5 m, bis knapp 7 m Spannweite; bis etwa 2 Tonnen" | Manta Trust max is 6.8 m and 2,000 kg. NOAA gives up to 26 ft and 5,300 lb. | Manta Trust; NOAA |
| profile.status | "Stark gefährdet (Rote Liste)" → "Stark gefährdet (IUCN); in Mexiko unter besonderem Schutz (NOM-059: Pr)" | Added the Mexican status | https://www.cms.int/sites/default/files/publication/Factsheet_Mobulids.pdf; NOM-059 DOF 2019 |
| manta.parent.1 hook | "das größte Gehirn aller Fische" → "eines der größten Gehirne aller Fische" | The claim is "largest of fish species studied so far" and largest brain-to-body ratio. Hedged. | https://www.mantapacific.org/manta-brains; https://oceana.org/?p=11808 |
| manta.parent.1 deeper | "schwimmen oft neugierig auf Taucher zu … Manche Forscher vermuten sogar, dass sie sich im Spiegel erkennen" → "Taucher berichten … Ein Versuch mit einem Spiegel deutet an … das ist unter Forschern aber umstritten" | Diver approaches are anecdotal (DAN). The mirror study (Ari & D'Agostino 2016) is disputed by Stewart et al. 2016. | https://dan.org/alert-diver/article/the-revillagigedos-islands/; Ari & D'Agostino 2016; https://research.mantatrust.org/stewart-et-al-2016-3 |
| manta.parent.2 deeper | "über Jahre" → "bei den Revillagigedo-Inseln manche über mehr als 30 Jahre" | The Pacific Manta Research Group resighting record is 33 years | https://www.mantatrust.org/mexico-pacific |
| manta.parent.3 deeper | Added: three pairs of "appendages" (pectoral fins, pelvic fins, cephalic lobes), unique among vertebrates | A surprising, sourced extension | NOAA giant manta page |
| manta.parent.5 deeper | Added "Meist gibt es nur alle zwei bis drei Jahre ein Junges" | Precision (NOAA). A birth width above 1 m is confirmed: 122–190 cm. | NOAA; https://doc.govt.nz/nature/native-animals/marine-fish-and-reptiles/sharksrays/giant-manta-ray |

### Confirmed
- fact.2 (metaphor).
- parent.2 hook (unique belly spots; NOAA).
- parent.3 (cephalic lobes).
- parent.4 (cleaning stations; return to the same sites; NOAA and PMRG).
- parent.5 hook.
- realWorld: liveaboard trips to Revillagigedo leave from Cabo (DAN).

### Added

| Key | Text | Source |
|---|---|---|
| manta.fact.4 | "Jede Manta hat andere Flecken am Bauch." / "Cada manta tiene manchas distintas en la panza." | NOAA (spot patterns distinct, used for ID); Manta Trust/PMRG |

### Parent should double-check
- seasons = all year. Mantas occur at Revillagigedo year-round, but I found no Los Cabos-specific seasonality. Left unchanged.
- NOAA says oceanic mantas spend less time at cleaning stations than reef mantas. The claim is still true, just less typical for this species.

---

## Xantus-Kolibri (`xantuskolibri.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| profile.size | "ca. 8–9 cm, 3–4 g" → "ca. 8,5–9,5 cm, 3–4 g" | Length 8.5–9.5 cm; mass about 3–3.5 g | BirdLife DataZone; Wikipedia (lead only) |
| profile.status | "Endemisch: lebt nur im Süden der Baja California" → "Endemisch: lebt nur auf der Halbinsel Baja California, vor allem im Süden; weltweit nicht gefährdet (IUCN)" | The range runs from central Baja to the tip. IUCN: Least Concern. Not in NOM-059. | https://datazone.birdlife.org/species/factsheet/xantuss-hummingbird-basilinna-xantusii; https://audubon.org/field-guide/bird/xantuss-hummingbird; NOM-059 |
| xantuskolibri.parent.1 hook + deeper | "nur im Süden der Baja California" + an evolution sentence → "nur auf der Halbinsel Baja California"; range from mid-peninsula to Los Cabos; nearest relative is the White-eared Hummingbird on the mainland; habitats | Range precision. The "separated by sea and desert, evolved its own species" sentence was speculative and has been replaced. | Audubon; https://ebird.org/species/xanhum |
| xantuskolibri.parent.2 deeper | "um 1860" → "von 1859 bis 1861 … an die Smithsonian Institution" | Precision | https://siarchives.si.edu/collections/siris_sic_3633; https://sandiegohistory.org/journal/1988/july/br-xantus |
| xantuskolibri.parent.3 deeper | "Pflanzenwolle … die zwei Küken" → "Pflanzenfasern und kleinen Federn … die Küken" | Nest materials taken from a species-specific source (Condor 1925). "Two chicks" is generic hummingbird knowledge, not species-sourced. | https://sora.unm.edu/sites/default/files/journals/condor/v027n03/p0089-p0092.pdf; https://www.usgs.gov/media/images/female-black-chinned-hummingbird-nest |
| xantuskolibri.parent.4 deeper | "weißen Streifen hinter dem Auge, glänzend grüne Kehle, zimtfarbenen Bauch und Schwanz" → "breiten weißen Streifen über dem Auge, glitzernd grünes Gefieder, hellbraunen Bauch, rötlich-zimtfarbenen Schwanz" | Matches the Audubon description: white eyebrow, buff belly, reddish tail | Audubon field guide |
| xantuskolibri.parent.5 deeper | "Füße" → "Beine und Füße" (otherwise the same) | Small wording fix | https://www.audubon.org/magazine/birds-that-cant-walk |

### Confirmed
- fact.1: endemic to Baja. Rare vagrants have reached California and British Columbia; see below.
- fact.2: the hum comes from the wings (NIEHS).
- fact.3: nest bound with spider silk.
- parent.1 connection: Doricha eliza is endemic to Mexico (NOM-059 marks it "endémica").
- Hint, talkPrompts, realWorld, attributes, seasons (resident all year).

### Added

| Key | Text | Source |
|---|---|---|
| xantuskolibri.fact.4 | "Das Männchen hat einen roten Schnabel mit schwarzer Spitze." / "El macho tiene el pico rojo con la punta negra." | Audubon field guide |

### Parent should double-check
- fact.1 "sonst nirgends auf der Welt" (nowhere else in the world) is right for its home range. Single stray birds have turned up in California and British Columbia (Audubon). That is fine for a child.

---

## Cardón (`cardon.json`)

### Changed

| Key | Old → New | Why | Source |
|---|---|---|---|
| cardon.fact.2 | "Innen ist er voller Wasser." / "Por dentro está lleno de agua." → "In seinem dicken Stamm speichert er Wasser." / "En su tronco gordo guarda agua." | "Full of water" was exaggerated. The stem stores water in its tissue. | NPS saguaro (pleat/water storage of columnar cacti); Univ. Edinburgh cardón page |
| profile.size | "bis zu 19 m hoch, mehrere Tonnen schwer" → "meist um 10 m, bis knapp 20 m hoch; Stamm bis 1,5 m dick" | No reliable source for the weight. Trunk width and typical height are sourced. | https://www.sdnhm.org/oceanoasis/fieldguide/pach-pri.html; https://archive.bio.ed.ac.uk/jdeacon/desbiome/cardon.htm |
| profile.status | "Nicht gefährdet; wächst nur in Baja California und Sonora" → "Nicht gefährdet (IUCN); wächst nur im Nordwesten Mexikos: … Halbinsel Baja California, Inseln im Golf von Kalifornien und Küste von Sonora" | Precision. IUCN Least Concern (2013, amended 2017). Not in NOM-059. | SDNHM; https://www.iucnredlist.org/species/151996/121574684 |
| cardon.parent.1 hook | "Er ist der größte Kaktus der Welt." → "Er gilt als der größte Kaktus der Welt." | Hedged: it is the tallest *living* cactus (19.2 m). A fallen saguaro once measured 23.8 m. | Univ. Edinburgh ("largest cactus in the world"); Wikipedia (lead) |
| cardon.parent.1 deeper | "mehrere hundert Jahre … Die ersten Arme … erst nach Jahrzehnten" → "meist etwa 10 Meter … Rekord über 19 Meter … wachsen im Schnitt nur etwa 10 Zentimeter im Jahr … wohl bis zu 200 Jahre" | "Several hundred years" is not supported; Edinburgh says about 200 years. No source for the age of the first arms. Added the radiocarbon growth rate (0.098 m/yr). | https://www.cambridge.org/core/journals/radiocarbon/article/abs/on-the-age-and-growth-rate-of-giant-cacti-radiocarbon-dating-of-the-spines-of-cardon-pachycereus-pringlei/DD90138528213FF829A67CC508892607; Edinburgh |
| cardon.parent.2 deeper | Framed as cardón-specific → "Wie beim verwandten Saguaro …" | The accordion mechanism is documented for the saguaro (NPS). I found no cardón-specific source, so I made the analogy explicit. | https://webarchive.library.unt.edu/eot2008/20080923210122/http://www.nps.gov/sagu/naturescience/why_pleated.htm |
| cardon.parent.3 deeper | "öffnen sich am Abend … stachelige Früchte, die Vögel und Menschen gern essen" → "am späten Nachmittag … bis zum nächsten Mittag … tagsüber Bienen und Vögel … borstige Früchte: Die Ureinwohner der Halbinsel aßen sie, und Vögel fressen die Samen" | Precision. The SDNHM describes the fruits as bristly ("tan bristly fruits"), a staple food of native people, with seeds eaten by birds. | SDNHM; https://ezcurralab.ucr.edu/sites/default/files/2020-05/19_pollination.pdf |
| cardon.parent.5 deeper | "später ziehen dort Eulen … Greifvögel nutzen die Spitzen als Aussichtsturm" → "leere Höhlen nutzen später andere Tiere, zum Beispiel kleine Eulen. Greifvögel wie der Karakara und der Fischadler bauen ihre Nester oben auf den Armen." | More concrete and sourced. 76% of caracara nests in Baja California Sur are on cardón; ospreys also nest on cardón. | https://sora.unm.edu/sites/default/files/journals/auk/v115n01/p0119-p0126.pdf; https://ru.dgb.unam.mx/bitstream/20.500.14330/TES01000190107/3/0190107.pdf; https://www.usgs.gov/publications/osprey-distribution-abundance-and-status-western-north-america-iii-baja-california-and; https://www.nwf.org/Magazines/National-Wildlife/2001/Spine-Tingling-Story |

### Confirmed
- fact.1 (taller than a house; typically about 10 m).
- fact.3 (birds nest in it: Gila woodpecker, gilded flicker, caracara).
- parent.2 hook (pleats; 11–17 ribs).
- parent.3 hook and connection: bat pollination by Leptonycteris yerbabuenae. The Ceiba connection relies on the ceiba file.
- parent.4: rock-dissolving root bacteria (Puente, Bashan et al. 2004, Plant Biology).
- Hint, talkPrompts, realWorld, habitats, seasons.

### Added

| Key | Text | Source |
|---|---|---|
| cardon.fact.4 | "Seine großen weißen Blüten öffnen sich am Abend." / "Sus grandes flores blancas se abren al atardecer." | SDNHM (white flowers open late afternoon, March–June); Ezcurra lab (bat pollination) |

### Parent should double-check
- `kid.intro` still says "der größte Kaktus der Welt" / "el cactus más grande del mundo". That is commonly said and backed by the Edinburgh source, but it is debatable: a saguaro once measured 23.8 m. You could soften it to "einer der größten Kakteen" if you prefer.
- The IUCN URL for the cardón is built from the official citation ID (e.T151996A121574684). The IUCN site could not be loaded directly.
- The owls in empty woodpecker holes are documented for the saguaro (NWF). For the cardón, I only found the woodpecker nesting directly confirmed.
- In the Spanish of parent.5, "quelele" is the Mexican name for the caracara. Please check that it reads naturally.

---

## Asteroid story in Dino-Zeit (`content/lines/story.json`)

Checked by Claude web research on 2026-12-07. Parent review is still pending.

The story is told for a 3-year-old, so it simplifies on purpose. It contains no fire and nobody in danger, and the big dinosaurs simply "were not there any more".

| Line | Claim | Source |
|---|---|---|
| story.dinos | T. rex and Triceratops lived until the end of the dinosaur era | Both are known from the Hell Creek Formation, the last layers before the impact |
| story.stone | A stone from space, "as big as a mountain" | About 10 km across: [Brugger et al. 2017, PNAS (PMC5594694)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5594694) |
| story.fell | It fell into the sea at Yucatán, where Cancún is too; the crater is now hidden underground | The Chicxulub crater lies under the Yucatán Peninsula (Cancún is on the same peninsula, about 300 km from the crater centre). The impact was in a shallow sea. The crater is buried under younger rock. |
| story.dark | Dust hid the sun, and it was dark and cold for a long time | [Brugger et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5594694) (darkness for 1–2 years, cold for 3–4 years); [Smithsonian 2023, fine dust](https://www.smithsonianmag.com/smart-news/dust-may-have-triggered-the-global-winter-that-killed-the-dinosaurs-180983165/) (no photosynthesis for about 620 days) |
| story.gone | Plants stopped growing well, so the big dinosaurs found too little food | Same sources: photosynthesis collapsed and the food chains broke down |
| story.birds | A few small feathered dinosaurs survived by eating seeds | [Audubon: how birds survived](https://www.audubon.org/news/how-birds-survived-asteroid-impact-wiped-out-dinosaurs) (small ground-living birds); [Larson et al. 2016, via CS Monitor](https://www.csmonitor.com/Science/2016/0421/Did-seeds-help-birds-become-the-only-living-dinosaurs) (seed eaters) |
| story.today | Birds are the dinosaurs of today | Birds are living theropod dinosaurs (scientific consensus) |

### Parent should double-check
- "da, wo heute auch Cancún ist" means "on the same peninsula". The crater centre lies near Chicxulub Puerto on the north coast, about 300 km from Cancún.
- Scientists still discuss whether soot or fine dust darkened the sky more. The story only says "Staub" (dust).
- "Ihre Enkel sind die Vögel" is a picture for "descendants". The Urvogel (Archaeopteryx) in the last picture is a relative, not the direct ancestor of today's birds.

---

## General notes for the parent
- Spanish text was written as Mexican Spanish (tecolotitos, chapuzón, gis, banqueta, etc.). A native speaker review is still recommended under the spec.
- Wikipedia is listed twice (cardón, Xantus) only as a lead. Each of those claims also has another source.
- Some sources are news or tourism pages: Posta (golfina season), El Financiero (orca sightings), Programa Destinos México (sea lions at El Arco), Divernet (mobula season). They are marked as such in `factChecked`. In each case they back up a scientific source or cover purely local information.
- Other species files in `content/species/` also show changes in `git status`. Those changes are not mine: I only edited the eight files listed above.

---

## Maya & Azteken (M5), 2026-12-12

Date: 2026-12-12 · By: Claude web research, **parent review and native es-MX review pending**. Because this island is about the family's own roots, someone from the Mexican side of the family should read the texts.
Files: `content/species/{pyramide,quetzal,xolo,kakao,mais,vanille,cempasuchil,monarchfalter,haengematte,huipil}.json`, `content/lines/maya.json`, the `xo*` lines in `content/lines/story.json`.

### Choices made on purpose
| Topic | What the app says | Why |
|---|---|---|
| Living cultures | The arrival line says Maya families live in Yucatán today. The hipil and the hammock are shown as things in use now. | Spec §6.7: living cultures, not just ruins. |
| "Schokolade" from Nahuatl | Not in the word game. The game uses cacahuatl (Kakao), tomatl, ahuacatl, coyotl, chilli and axolotl. | The origin of *chocolate* is disputed (xocolatl / chicolatl); the other six are clear (Merriam-Webster, Dictionary.com, OED list). |
| Pyramid steps | Nine terraces (certain). "91 steps per staircase, 365 in all" is told as "it is often said" and "the counts differ by source". | NASA gives 91 × 4 + 1; UC Berkeley counts differently. |
| Serpent of light | Light triangles on the north balustrade around the equinoxes, reaching the stone head. "Whether the Maya planned it is open." | Exploratorium: intent unknown. |
| Xólotl story | Gods had to "go away" so the Sun could move. Xólotl hid as a maize plant, then a maguey, then became an axolotl in the water. Nobody dies. No god is painted; Xólotl appears as the Xolo dog. | Florentine Codex (via World History Encyclopedia and Wikipedia). The sources differ on who chased him and end with his death; a 3-year-old version leaves both out. |
| "Axolotl = Wasser-Xólotl" | atl (water) + xolotl. | World History Encyclopedia. Other translations ("water dog", "water monster") exist. |
| Xolo age | "more than 3,000 years" | Sources give 3,500, 5,500 or 7,000 years; the lowest safe figure is used. |
| Vanilla pollinator | "Which bees do it is not settled." | 2024 studies doubt the popular *Melipona* story. |
| Hammock | The word is Taíno (Caribbean); the Maya of Yucatán took it up and refined the weaving. | DLE / CICY. One popular source claims a Maya origin of the word; not used. |
| Hipil | Still worn daily in many villages, in Mérida mostly for festivities. | Península (UNAM), Gaceta UNAM. |
| Día de Muertos | Only on the parent cards of cempasúchil and monarch: an "Erinnerungsfest", petal paths, Mazahua belief about monarchs. No skulls in pictures or kid lines. | Spec §6.7: gentle; fuller seasonal event later. |
| Maya numbers | Only as dots and bars on the pyramid terraces (1–9) and one line "a bar is five". | Spec puts full Maya numbers at the Sprout stage (5–6). |

### Not verified / for the parent to check
- Quetzal tail length: sources give 31 cm to 1 m; the card says "often up to about 65 cm, sometimes longer".
- Monarch distance: 3,000–4,500 km depending on the start; the card gives the range.
- Cacao drink with "Mais" and the "one bean = one tamal, 100 = a turkey" prices: one 16th-century document, quoted by Smithsonian.
- Popol Vuh: people made of maize dough after mud and wood; Wikipedia summary only.
- The es-MX wording ("milpa", "guajolote", "aguacatillo", "beneficiado" of vanilla) should be read by a native speaker.
