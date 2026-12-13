# Testbericht · Xochi Explora

**Stand:** 13. Dezember 2026 um 14:12 · **Version:** f7096e7 (mit noch nicht gespeicherten Änderungen)

**Gesamtergebnis: ✅ alles bestanden**

## Auf einen Blick

| Bereich | Tests | Bestanden | Fehlgeschlagen | Dauer |
|---|---:|---:|---:|---:|
| Inhalte, Stimmen, Bilder, Logik (automatisch, ohne Browser) | 1256 | 1256 | 0 | 2.1 s |
| Echter Browser, iPad-Größen, ohne Internet | 85 | 85 | 0 | 1724.8 s |
| Absichtlich eingebaute Fehler, die die Tests finden müssen | 23 | 23 | 0 | – |

Zwei Dinge werden in jedem Browser-Test geprüft: Es passiert, was ein Kind sieht, **und** die Fehlerkonsole des Browsers bleibt leer.

## 1. Automatische Tests (Inhalte und Logik)

Laufen in unter einer Sekunde, ohne Browser, und bei jedem Hochladen (siehe unten).

| Bereich | Was geprüft wird | Tests | Ergebnis |
|---|---|---:|:---:|
| **adapt.test.ts** |  | 12 | ✅ |
| **Bilder und Töne** | Alle Fotos, Aufnahmen, Geräusche, Gemälde, gezeichneten Bilder und Symbole, auf die die Inhalte zeigen, sind wirklich vorhanden. | 87 | ✅ |
| **Inhalte** | Jede Tier- und Pflanzendatei ist vollständig: Namen, Texte und Fakten auf Deutsch und Spanisch, Quellen für jeden Fakt, Elternkarte, richtige Region, Platz in der Szene; die Spiele haben genug Tiere. | 687 | ✅ |
| **continents.test.ts** |  | 17 | ✅ |
| **Ausgraben: Brett und Sand** | Das Brett fasst jeden Dino samt der vier verstreuten Knochen, nichts überdeckt sich; der Sand wird gemalt, weggewischt und gemessen (fertig bei gut der Hälfte). | 153 | ✅ |
| **family.test.ts** |  | 16 | ✅ |
| **flight.test.ts** |  | 10 | ✅ |
| **Ausgraben** | Alle 8 Skelette: genau 4 Teile, passen auf den Dino, stehen auf dem Boden, verdecken sich nicht, keine fehlerhaften Zahlen. | 63 | ✅ |
| **games.test.ts** |  | 5 | ✅ |
| **globeRender.test.ts** |  | 15 | ✅ |
| **maya.test.ts** |  | 12 | ✅ |
| **oceans.test.ts** |  | 41 | ✅ |
| **orbits.test.ts** |  | 18 | ✅ |
| **Puzzle** | Die Puzzleteile passen an allen Kanten zusammen (je 40 zufällige Bretter pro Größe), alle 6 Größen, saubere Umrisse. | 23 | ✅ |
| **season.test.ts** |  | 25 | ✅ |
| **Verdrahtung, Datenschutz, Offline** | Der Code und die Inhalte passen zusammen; alle Spiele erreichbar; keine Tracker, keine Internet-Aufrufe, keine Schlüssel im Code; Offline-Speicher und Eltern-Update eingestellt. | 14 | ✅ |
| **spoken.test.ts** |  | 8 | ✅ |
| **Sprache, Fortschritt, Einstellungen** | Sprachwahl (nur Deutsch, nur Spanisch, beide), gefundene Tiere, Sitzungszeit, Lob ohne „klug“, Umschalten zwischen Gemalt und Gezeichnet. | 18 | ✅ |
| **stored.test.ts** |  | 13 | ✅ |
| **sun.test.ts** |  | 7 | ✅ |
| **talker.test.ts** |  | 5 | ✅ |
| **Stimmen** | Jeder gesprochene Satz hat eine Sprachdatei auf Deutsch und Spanisch; keine alten oder fehlenden Dateien; keine zu langen Sätze für ein 3-jähriges Kind. | 7 | ✅ |

### Code-Abdeckung

Wie viel vom geprüften Code läuft in den Tests tatsächlich mit. Geprüft wird die Logik, nicht die Bildschirm-Dateien: Die laufen im Browser-Test.

| Datei | Zeilen | Zweige | Funktionen |
|---|---:|---:|---:|
| `src/core/adapt.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/adapt.ts` | 100 % | 100 % | 100 % |
| `src/core/audio.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/content.ts` | 100 % | 80 % | 100 % |
| `src/core/continents.ts` | 100 % | 100 % | 50 % |
| `src/core/family.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/familyVoices.ts` | 100 % | 97 % | 100 % |
| `src/core/flight.ts` | 100 % | 86 % | 100 % |
| `src/core/games.ts` | 100 % | 100 % | 100 % |
| `src/core/globeRender.ts` | 100 % | 88 % | 100 % |
| `src/core/i18n.ts` | 100 % | 100 % | 100 % |
| `src/core/oceans.ts` | 100 % | 94 % | 100 % |
| `src/core/persisted.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/praise.ts` | 100 % | 100 % | 100 % |
| `src/core/progress.svelte.ts` | 100 % | 88 % | 100 % |
| `src/core/pwa.svelte.ts` | 0 % | 100 % | 0 % |
| `src/core/season.ts` | 100 % | 100 % | 100 % |
| `src/core/seasonNow.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/session.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/settings.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/spoken.ts` | 100 % | 64 % | 100 % |
| `src/core/stored.ts` | 100 % | 98 % | 100 % |
| `src/core/sun.ts` | 100 % | 67 % | 100 % |
| `src/core/talker.svelte.ts` | 100 % | 92 % | 100 % |
| `src/core/together.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/viewport.ts` | 0 % | 0 % | 0 % |
| `src/games/fossils.ts` | 100 % | 85 % | 100 % |
| `src/games/puzzle.ts` | 100 % | 100 % | 100 % |
| `src/species/painted.ts` | 89 % | 100 % | 100 % |
| **Gesamt** | **65 %** | **65 %** | **60 %** |

## 2. Browser-Tests

Die fertig gebaute App läuft in einem echten Chrome (Chrome/158.0.8127.108), im iPad-Format, und wird wie von einem Kind bedient: antippen, wischen, ziehen. Die Seite wird von einem eigenen kleinen Server ausgeliefert; im Offline-Test wird dieser Server abgeschaltet.


### Start und Karte

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Der Startbildschirm erscheint und führt zur Karte mit 6 Inseln | 4.4 s | Oberbayern, Cancún, Los Cabos, Dino-Zeit, Weltall, Maya & Azteken |
| ✅ | Die Karte ist aufgeräumt: gleich große Inseln in 2 Reihen, nichts überlappt, in vier iPad-Größen | 8.3 s | 1180x820 ok (Inseln 248 px), 1366x1024 ok (Inseln 287 px), 1024x768 ok (Inseln 215 px), 1210x834 ok (Inseln 254 px) |
| ✅ | Die Karte zeigt die Sterne für gefundene Tiere | 1.5 s |  |
| ✅ | Die Seite hat einen Titel, eine Sprache und ein Manifest für den Home-Bildschirm | 1.4 s | {"title":"Xochi Explora","lang":"de","manifest":true,"icon":true,"vp":"width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no"} |

### Regionen und Tiere entdecken

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: alle 14 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 10.2 s |  |
| ✅ | Cancún: alle 14 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 8.4 s |  |
| ✅ | Los Cabos: alle 14 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 8.5 s |  |
| ✅ | Dino-Zeit: alle 8 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 5.8 s |  |
| ✅ | Weltall: alle 10 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 6.7 s |  |
| ✅ | Maya & Azteken: alle 10 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 6.6 s |  |
| ✅ | Gefundene Tiere bleiben nach dem Neuladen erhalten | 3.6 s |  |

### Suchspiel

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden bis zum Ende, dann „Zurück“ | 16.7 s | 13 clicks |
| ✅ | Cancún: fünf Runden bis zum Ende, dann „Zurück“ | 16.7 s | 13 clicks |
| ✅ | Los Cabos: fünf Runden bis zum Ende, dann „Zurück“ | 16.2 s | 12 clicks |
| ✅ | Dino-Zeit: fünf Runden bis zum Ende, dann „Zurück“ | 17.5 s | 15 clicks |
| ✅ | Weltall: fünf Runden bis zum Ende, dann „Zurück“ | 16.7 s | 13 clicks |
| ✅ | Maya & Azteken: fünf Runden bis zum Ende, dann „Zurück“ | 15.2 s | 10 clicks |

### Geräusch-Spiel

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden bis zum Ende | 11.9 s | 7 clicks |
| ✅ | Cancún: fünf Runden bis zum Ende | 12.9 s | 9 clicks |
| ✅ | Los Cabos: fünf Runden bis zum Ende | 13.3 s | 10 clicks |
| ✅ | Maya & Azteken: fünf Runden bis zum Ende | 12.8 s | 9 clicks |
| ✅ | Dino-Zeit hat (noch) kein Geräusch-Spiel, denn kein Dino hat eine echte Aufnahme | 2.5 s |  |

### „Wer wohnt wo?“

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden, falsche Antworten kosten nichts | 16.5 s | 3 Zuhause, 14 clicks |
| ✅ | Cancún: fünf Runden, falsche Antworten kosten nichts | 19.3 s | 3 Zuhause, 20 clicks |
| ✅ | Los Cabos: fünf Runden, falsche Antworten kosten nichts | 17.0 s | 3 Zuhause, 15 clicks |
| ✅ | Dino-Zeit: fünf Runden, falsche Antworten kosten nichts | 18.9 s | 2 Zuhause, 18 clicks |

### Puzzle

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | 6 Teile: ziehen, einrasten, Bild fertig, Xochi lobt | 7.0 s |  |
| ✅ | 25 Teile: das größte Puzzle lässt sich ebenfalls lösen | 5.7 s |  |
| ✅ | Ein Puzzleteil, das zu weit weg losgelassen wird, rastet nicht ein | 2.9 s |  |

### Fossilien ausgraben

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Alle 8 Dinos: Sand wegwischen, Knochen zusammensetzen, der Dino erwacht | 73.1 s | 8 verschiedene Dinos |
| ✅ | Ein Knochen, der falsch losgelassen wird, geht an seinen Platz zurück (nichts geht kaputt) | 6.3 s |  |
| ✅ | Das Sand-Wischen funktioniert nur im Sand-Feld und endet bei ungefähr der Hälfte | 3.4 s |  |

### Der Stein aus dem Weltall (Geschichte)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Die Geschichte läuft durch alle 7 Bilder und bietet „Nochmal“ und „Zurück“ an | 92.0 s | dauert in Echtzeit 75 Sekunden |

### Das Meer ruht sich aus (Cabo Pulmo)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Die Cabo-Pulmo-Geschichte läuft durch alle 7 Bilder und endet mit 3 Tieren am vollen Riff | 32.0 s |  |

### Das Museum unter Wasser (Cancún)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Die MUSA-Geschichte läuft durch alle 7 Bilder und endet mit Schildkröte und Walhai am neuen Riff | 34.2 s |  |

### Der Bartgeier kommt zurück (Oberbayern)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Die Bartgeier-Geschichte läuft durch alle 7 Bilder und endet mit 3 Tieren in den Bergen | 34.3 s |  |

### Weltall

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | „Wer ist größer?“: fünf Runden, der kleinere schrumpft auf seine echte Größe | 22.2 s | 28 clicks |
| ✅ | Tag und Nacht: die Erde mit drei Orten, ein Tipp sagt Tag oder Nacht, die Erde dreht sich einmal | 19.3 s |  |
| ✅ | Die Venus-Geschichte läuft durch alle 6 Bilder | 23.5 s |  |

### Erdteile

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Erdteile: die Erde in sieben Farben, ein Tipp auf Afrika zeigt die Giraffe, die Karte schließt sich wieder, die Erde dreht sich mit dem Finger | 18.5 s |  |
| ✅ | Erdteile „Wo wohnt …?“: fünf Runden, die Erde dreht sich zum Erdteil, dann die Sterne | 22.7 s |  |
| ✅ | Erdteile-Puzzle: sieben Teile an ihren Platz ziehen (einer erst falsch), dann die Meere antippen | 30.9 s |  |
| ✅ | Familienflug: München → Cancún mit dem Wal, weiter nach Los Cabos, zurück nach Cancún und heim nach München | 110.3 s |  |

### Maya & Azteken

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Wörter von früher: sechs Nahuatl-Wörter (eins erst falsch), dann alle Wörter auf einen Blick | 24.9 s | cacahuatl, tomatl, ahuacatl, coyotl, chilli, axolotl |
| ✅ | Vom Kakao zum Getränk: ein Bild zu früh fliegt zurück, vier Bilder in die Reihe, dann dreimal schäumen | 16.3 s | 23 Schaumblasen |
| ✅ | Pyramide bauen: neun Stufen mit Maya-Zahlen, der Tempel, die Treppe, die Lichtschlange und Kukulcán | 20.9 s | Zahlen 1,2,3,4,5,6,7,8,9 |
| ✅ | Die Xólotl-Geschichte läuft durch alle 7 Bilder, der Xolo spielt mit | 27.9 s |  |

### Elternbereich

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Der Zugang braucht 3 Sekunden Halten: ein kurzes Tippen öffnet nichts | 5.0 s |  |
| ✅ | Nach 3 Sekunden Halten öffnet sich der Bereich; alle Reiter und beide Sprachen funktionieren | 7.8 s | Elternbereich / Área de papás |
| ✅ | Die Elternkarte zeigt für jedes Tier Fakten und Quellen (alle 75, in beiden Sprachen) | 5.8 s |  |
| ✅ | Die Spracheinstellung (Spanisch) wird gespeichert und überlebt das Neuladen | 5.6 s |  |

### Familienstimmen

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Am Anfang gibt es Mama, Papa, Xochi (DE) und Xochi (MX); neue Personen lassen sich hinzufügen | 5.2 s | 5 Personen, Xochi (MX) 746 Sätze |
| ✅ | Aufnehmen, neu laden: die Aufnahmen bleiben, und Mama sagt nach Xochis Begrüßung Hallo | 10.0 s | Mama nach 1.4 s |
| ✅ | Sichern und Zurückholen: gelöschte Aufnahmen kommen aus der Sicherungsdatei wieder | 7.9 s | Sicherung 40 KB |
| ✅ | Mama spricht einen Tier-Satz ein: im Spiel spricht dann sie (mit Namen), „Nächster Satz“ findet den ersten freien | 12.0 s | Mama nach 2.2 s |

### Jahreszeiten

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Winter: Schnee in Oberbayern, das Murmeltier schläft (Zzz) und sagt es, Xochi erzählt es nur einmal | 24.8 s |  |
| ✅ | Winter: in Los Cabos schwimmen zwei Walbabys neben Buckelwal und Grauwal | 2.8 s |  |
| ✅ | Frühling: kein Schnee, der Auerhahn singt (Noten) | 2.8 s |  |
| ✅ | Sommer: in Cancún ein zweiter Walhai und Schildkrötenbabys am Strand | 2.8 s |  |
| ✅ | Herbst: Monarchfalter fliegen über die Karte, Cempasúchil in Cancún | 9.4 s |  |
| ✅ | „Bewegung reduzieren“ am iPad: Falter, Noten und Schnee bleiben sichtbar stehen | 8.8 s |  |
| ✅ | Gezeichneter Stil im Winter: Schnee und Walbabys gibt es auch dort, ohne Fehler | 3.5 s |  |

### Sanfte Anpassung

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Wo ist …? Ohne Hilfe zum dritten Mal: die nächste Runde hat 4 Bilder, alles passt auf den Bildschirm | 5.9 s |  |
| ✅ | Wo ist …? Zweimal hintereinander Hilfe gebraucht: die nächste Runde hat ein Bild weniger | 6.5 s |  |
| ✅ | Geräusche: ohne Hilfe zum dritten Mal gibt es 3 Bilder, alles passt auf den Bildschirm | 6.0 s |  |
| ✅ | Elternbereich: zeigt den Stand, „Zurück auf Anfang“ und der Schalter „Aus“ wirken | 9.8 s |  |

### Gemalt und Gezeichnet

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Gemalter Stil: jede Region, jedes Spiel öffnet sich ohne Fehler | 74.7 s |  |
| ✅ | Gezeichneter Stil: jede Region, jedes Spiel öffnet sich ohne Fehler | 74.7 s |  |
| ✅ | Gezeichnet: das Ausgraben funktioniert auch hier (der Stegosaurus schaut richtig herum) | 11.0 s |  |

### Bildschirmgrößen (iPad)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | iPad 9 (1024×768): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 97.0 s |  |
| ✅ | iPad 10 / Air (1180×820): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 97.0 s |  |
| ✅ | iPad Pro 11 (1194×834): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 96.9 s |  |
| ✅ | iPad Pro 12,9 (1366×1024): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 97.0 s |  |
| ✅ | Hochformat (iPad gedreht): die App stürzt nicht ab und bleibt bedienbar | 2.5 s |  |

### Ohne Internet (Flugzeugmodus)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Nach dem ersten Laden steckt alles im Zwischenspeicher: Seite, Bilder, Stimmen, Geräusche | 1.8 s | 1908 Dateien vorgehalten |
| ✅ | Server aus, Internet weg: die App startet trotzdem und alle Spiele laufen mit Bild und Ton | 17.8 s | 1908 Dateien offline verfügbar |

### Robustheit

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Kaputter Speicher (ungültige Daten) lässt die App nicht abstürzen | 1.6 s |  |
| ✅ | Falsch aufgebauter Speicher (gültiges JSON, falsche Typen) lässt die App nicht abstürzen, Tiere lassen sich entdecken | 4.7 s |  |
| ✅ | Wildes Drauftippen: 60 schnelle Tipps auf Tiere, Knöpfe und Xochi | 5.9 s |  |
| ✅ | Mitten im Spiel zurück und gleich wieder hinein: keine hängenden Stimmen, keine Fehler | 5.6 s |  |
| ✅ | Der Elternbereich lässt sich mitten in einer Geschichte öffnen und schließen | 7.5 s |  |
| ✅ | Die Sitzungszeit: nach Ablauf kommt Xochis Abschied, nur Eltern können weiterspielen | 66.7 s |  |

### Layout-Vergleich

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Alle Knöpfe, Sterne und Bretter sitzen wie im Referenzstand (±3 Pixel) | 1 ms | 406 Elemente auf 55 Bildschirmen |

### Kennzahlen

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Größe und Ladezeit sind im Rahmen | 2.4 s | App 72.4 MB (Offline-Paket), Programm 382 kB gepackt (davon beim Start 267 kB), Start nach 713 ms |

### Familienstimmen: alles einsprechbar

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Jeder Satz, der in diesem Testlauf gesprochen wurde, hat eine Sprachdatei und steht auf der Aufnahmeseite | 1 ms | 305 verschiedene Sätze gehört, alle einsprechbar |

## 3. Kennzahlen

| Was | Wert | Grenze im Test |
|---|---:|---:|
| Offline-Paket (alles, was aufs iPad geladen wird) | 72.4 MB | 60 MB |
| Programmcode, gepackt | 382 kB | 400 kB |
| Start bis zum Startbildschirm | 713 ms | 4000 ms |
| Dateien im Paket | 1925 | – |

## 4. Haben die Tests Zähne?

Ein Test, der nie fehlschlägt, beweist nichts. Deshalb baut `npm run test:mutation` der Reihe nach absichtlich Fehler ein, lässt die Tests laufen und macht jeden Fehler wieder rückgängig. Ein Fehler gilt nur als „gefunden“, wenn mindestens ein Test anschlägt.

| | Eingebauter Fehler | Anschlagende Tests |
|:-:|---|---:|
| ✅ | Ein Tier-Geräusch wird falsch geschrieben (wäre stumm) | 1 |
| ✅ | Ein Fakt verliert seine Quelle | 5 |
| ✅ | Eine Zeile der Geschichte bekommt einen falschen Namen | 6 |
| ✅ | Eine Sprachdatei fehlt im Verzeichnis | 4 |
| ✅ | Ein Skelett verliert seine Beine | 1 |
| ✅ | Puzzleteile passen nicht mehr zusammen | 6 |
| ✅ | Das 6er-Puzzle hat plötzlich 9 Teile | 2 |
| ✅ | Ein Tracker (Analyse) schleicht sich ein | 1 |
| ✅ | Ein Dino steht außerhalb der Szene | 1 |
| ✅ | Lob heißt plötzlich „klug“ statt Anstrengung zu loben | 1 |
| ✅ | Die Sitzungszeit startet auf 0 (Timer aus) | 2 |
| ✅ | Ein gemaltes Bild fehlt | 1 |
| ✅ | Eine spanische Zeile ist leer | 4 |
| ✅ | Updates würden sich selbst einspielen (statt Eltern fragen) | 1 |
| ✅ | Der Geschichten-Bildschirm ist nicht mehr erreichbar | 1 |
| ✅ | Der Globus zeigt die Welt um 180° verdreht | 10 |
| ✅ | Wer „als Xochi“ spricht, sagt plötzlich auch das Familien-Hallo | 1 |
| ✅ | Die Tier-Fakten fehlen auf der Aufnahmeseite | 2 |
| ✅ | Kaputte Einträge im Tagebuch werden nicht mehr aussortiert | 1 |
| ✅ | Ein Spiel öffnet mit dem falschen Satz | 1 |
| ✅ | Ein Fakt hat keinen Schlüssel mehr | 5 |
| ✅ | Der Offline-Speicher vergisst die Sprachdateien | 1 |
| ✅ | Die App lädt etwas aus dem Internet nach | 1 |

## Was die Tests gefunden haben

| Fund | Folge |
|---|---|
| Die gemalten Hintergründe wurden auf der echten Seite nicht geladen (falscher Bildpfad, 404) | behoben in `src/App.svelte`, noch nicht veröffentlicht |
| Drei Tier-Fakten (Archaeopteryx, Compsognathus, Triceratops) hatten keine Quelle | geprüfte Quellen eingetragen |
| Coahuilaceratops und Velafrons haben nur 2 statt 3 Fakten in der Elternkarte | dritter, belegter Fakt ergänzt, der Test verlangt jetzt überall mindestens 3 |
| Die Wiederholen-Taste im Hörspiel hatte nicht den gemalten Stil | behoben (`paper-btn`) |

## Was die Tests nicht prüfen können

- **Ton und Sprechtempo:** Die Browser-Tests laufen ohne echten Lautsprecher und mit 8-fach schnellen Stimmen. Wie sich die Geschichte oder Xochis Stimme anhören, muss ein Mensch prüfen.
- **Veraltete Stimmen:** Wird ein Text geändert, aber die MP3 nicht neu erzeugt, merkt das kein Test.
- **Aussehen:** Geprüft werden nur Fehlermeldungen, Größen und Positionen der Knöpfe, nicht ob ein Bild schön aussieht.
- **Echtes iPad:** Getestet wird mit Chrome ohne Kopf auf Windows, nicht mit Safari auf dem iPad.

## So führst du die Tests aus

| Befehl | Was passiert | Dauer |
|---|---|---|
| `npm test` | Inhalte, Stimmen, Bilder, Logik | 1 Sekunde |
| `npm run test:coverage` | wie oben, mit Code-Abdeckung | 5 Sekunden |
| `npm run build` danach `npm run test:e2e` | Browser-Tests mit der gebauten App | etwa 15 Minuten |
| `npm run test:e2e -- --only dig` | nur ein Teil der Browser-Tests (hier: Ausgraben) | je nach Teil |
| `npm run test:mutation` | absichtliche Fehler einbauen | 1 Minute |
| `npm run test:report` | alles zusammen, schreibt diesen Bericht neu | etwa 20 Minuten |
| `npm run test:report -- --quick` | nur Unit-Tests, schreibt den Bericht | 10 Sekunden |

Beim Hochladen (GitHub) laufen die automatischen Tests mit. Schlägt einer an, wird die App **nicht** veröffentlicht.
