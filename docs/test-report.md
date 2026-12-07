# Testbericht · Xochi Explora

**Stand:** 7. Dezember 2026 um 20:42 · **Version:** 246e6af (mit noch nicht gespeicherten Änderungen)

**Gesamtergebnis: ✅ alles bestanden**

## Auf einen Blick

| Bereich | Tests | Bestanden | Fehlgeschlagen | Dauer |
|---|---:|---:|---:|---:|
| Inhalte, Stimmen, Bilder, Logik (automatisch, ohne Browser) | 610 | 610 | 0 | 449 ms |
| Echter Browser, iPad-Größen, ohne Internet | 49 | 49 | 0 | 842.0 s |
| Absichtlich eingebaute Fehler, die die Tests finden müssen | 18 | 18 | 0 | – |

Zwei Dinge werden in jedem Browser-Test geprüft: Es passiert, was ein Kind sieht, **und** die Fehlerkonsole des Browsers bleibt leer.

## 1. Automatische Tests (Inhalte und Logik)

Laufen in unter einer Sekunde, ohne Browser, und bei jedem Hochladen (siehe unten).

| Bereich | Was geprüft wird | Tests | Ergebnis |
|---|---|---:|:---:|
| **Bilder und Töne** | Alle Fotos, Aufnahmen, Geräusche, Gemälde, gezeichneten Bilder und Symbole, auf die die Inhalte zeigen, sind wirklich vorhanden. | 44 | ✅ |
| **Inhalte** | Jede Tier- und Pflanzendatei ist vollständig: Namen, Texte und Fakten auf Deutsch und Spanisch, Quellen für jeden Fakt, Elternkarte, richtige Region, Platz in der Szene; die Spiele haben genug Tiere. | 289 | ✅ |
| **Ausgraben: Brett und Sand** | Das Brett fasst jeden Dino samt der vier verstreuten Knochen, nichts überdeckt sich; der Sand wird gemalt, weggewischt und gemessen (fertig bei gut der Hälfte). | 153 | ✅ |
| **Ausgraben** | Alle 8 Skelette: genau 4 Teile, passen auf den Dino, stehen auf dem Boden, verdecken sich nicht, keine fehlerhaften Zahlen. | 63 | ✅ |
| **Puzzle** | Die Puzzleteile passen an allen Kanten zusammen (je 40 zufällige Bretter pro Größe), alle 6 Größen, saubere Umrisse. | 23 | ✅ |
| **Verdrahtung, Datenschutz, Offline** | Der Code und die Inhalte passen zusammen; alle Spiele erreichbar; keine Tracker, keine Internet-Aufrufe, keine Schlüssel im Code; Offline-Speicher und Eltern-Update eingestellt. | 13 | ✅ |
| **Sprache, Fortschritt, Einstellungen** | Sprachwahl (nur Deutsch, nur Spanisch, beide), gefundene Tiere, Sitzungszeit, Lob ohne „klug“, Umschalten zwischen Gemalt und Gezeichnet. | 18 | ✅ |
| **Stimmen** | Jeder gesprochene Satz hat eine Sprachdatei auf Deutsch und Spanisch; keine alten oder fehlenden Dateien; keine zu langen Sätze für ein 3-jähriges Kind. | 7 | ✅ |

### Code-Abdeckung

Wie viel vom geprüften Code läuft in den Tests tatsächlich mit. Geprüft wird die Logik, nicht die Bildschirm-Dateien: Die laufen im Browser-Test.

| Datei | Zeilen | Zweige | Funktionen |
|---|---:|---:|---:|
| `src/core/audio.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/content.ts` | 100 % | 70 % | 100 % |
| `src/core/i18n.ts` | 100 % | 100 % | 100 % |
| `src/core/praise.ts` | 100 % | 100 % | 100 % |
| `src/core/progress.svelte.ts` | 100 % | 75 % | 100 % |
| `src/core/pwa.svelte.ts` | 0 % | 100 % | 0 % |
| `src/core/session.svelte.ts` | 100 % | 100 % | 100 % |
| `src/core/settings.svelte.ts` | 80 % | 50 % | 100 % |
| `src/core/talker.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/together.svelte.ts` | 0 % | 0 % | 0 % |
| `src/core/viewport.ts` | 0 % | 0 % | 0 % |
| `src/games/fossils.ts` | 100 % | 85 % | 100 % |
| `src/games/puzzle.ts` | 100 % | 100 % | 100 % |
| `src/species/painted.ts` | 89 % | 100 % | 100 % |
| **Gesamt** | **43 %** | **35 %** | **43 %** |

## 2. Browser-Tests

Die fertig gebaute App läuft in einem echten Chrome (Chrome/158.0.8127.108), im iPad-Format, und wird wie von einem Kind bedient: antippen, wischen, ziehen. Die Seite wird von einem eigenen kleinen Server ausgeliefert; im Offline-Test wird dieser Server abgeschaltet.


### Start und Karte

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Der Startbildschirm erscheint und führt zur Karte mit 4 Inseln | 3.4 s | Oberbayern, Cancún, Los Cabos, Dino-Zeit |
| ✅ | Die Karte zeigt die Sterne für gefundene Tiere | 1.5 s |  |
| ✅ | Die Seite hat einen Titel, eine Sprache und ein Manifest für den Home-Bildschirm | 1.4 s | {"title":"Xochi Explora","lang":"de","manifest":true,"icon":true,"vp":"width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no"} |

### Regionen und Tiere entdecken

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: alle 7 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 7.1 s |  |
| ✅ | Cancún: alle 8 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 5.7 s |  |
| ✅ | Los Cabos: alle 8 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 5.7 s |  |
| ✅ | Dino-Zeit: alle 8 Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch | 5.7 s |  |
| ✅ | Gefundene Tiere bleiben nach dem Neuladen erhalten | 3.6 s |  |

### Suchspiel

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden bis zum Ende, dann „Zurück“ | 16.2 s | 12 clicks |
| ✅ | Cancún: fünf Runden bis zum Ende, dann „Zurück“ | 15.7 s | 11 clicks |
| ✅ | Los Cabos: fünf Runden bis zum Ende, dann „Zurück“ | 17.1 s | 14 clicks |
| ✅ | Dino-Zeit: fünf Runden bis zum Ende, dann „Zurück“ | 16.2 s | 12 clicks |

### Geräusch-Spiel

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden bis zum Ende | 12.4 s | 8 clicks |
| ✅ | Cancún: fünf Runden bis zum Ende | 12.4 s | 8 clicks |
| ✅ | Los Cabos: fünf Runden bis zum Ende | 13.7 s | 11 clicks |
| ✅ | Dino-Zeit hat (noch) kein Geräusch-Spiel, denn kein Dino hat eine echte Aufnahme | 2.4 s |  |

### „Wer wohnt wo?“

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Oberbayern: fünf Runden, falsche Antworten kosten nichts | 17.9 s | 3 Zuhause, 17 clicks |
| ✅ | Cancún: fünf Runden, falsche Antworten kosten nichts | 17.1 s | 2 Zuhause, 16 clicks |
| ✅ | Los Cabos: fünf Runden, falsche Antworten kosten nichts | 18.8 s | 3 Zuhause, 19 clicks |
| ✅ | Dino-Zeit: fünf Runden, falsche Antworten kosten nichts | 18.8 s | 2 Zuhause, 18 clicks |

### Puzzle

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | 6 Teile: ziehen, einrasten, Bild fertig, Xochi lobt | 6.9 s |  |
| ✅ | 25 Teile: das größte Puzzle lässt sich ebenfalls lösen | 5.7 s |  |
| ✅ | Ein Puzzleteil, das zu weit weg losgelassen wird, rastet nicht ein | 2.8 s |  |

### Fossilien ausgraben

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Alle 8 Dinos: Sand wegwischen, Knochen zusammensetzen, der Dino erwacht | 73.2 s | 8 verschiedene Dinos |
| ✅ | Ein Knochen, der falsch losgelassen wird, geht an seinen Platz zurück (nichts geht kaputt) | 6.2 s |  |
| ✅ | Das Sand-Wischen funktioniert nur im Sand-Feld und endet bei ungefähr der Hälfte | 3.3 s |  |

### Der Stein aus dem Weltall (Geschichte)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Die Geschichte läuft durch alle 7 Bilder und bietet „Nochmal“ und „Zurück“ an | 92.1 s | dauert in Echtzeit 75 Sekunden |
| ✅ | Die Geschichte ist nur in der Dino-Zeit zu finden | 7.3 s |  |

### Elternbereich

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Der Zugang braucht 3 Sekunden Halten: ein kurzes Tippen öffnet nichts | 5.0 s |  |
| ✅ | Nach 3 Sekunden Halten öffnet sich der Bereich; alle Reiter und beide Sprachen funktionieren | 7.5 s | Elternbereich / Área de papás |
| ✅ | Die Elternkarte zeigt für jedes Tier Fakten und Quellen (alle 31, in beiden Sprachen) | 5.6 s |  |
| ✅ | Die Spracheinstellung (Spanisch) wird gespeichert und überlebt das Neuladen | 5.6 s |  |

### Gemalt und Gezeichnet

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Gemalter Stil: jede Region, jedes Spiel öffnet sich ohne Fehler | 40.8 s |  |
| ✅ | Gezeichneter Stil: jede Region, jedes Spiel öffnet sich ohne Fehler | 40.7 s |  |
| ✅ | Gezeichnet: das Ausgraben funktioniert auch hier (der Stegosaurus schaut richtig herum) | 10.8 s |  |

### Bildschirmgrößen (iPad)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | iPad 9 (1024×768): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 52.9 s |  |
| ✅ | iPad 10 / Air (1180×820): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 52.9 s |  |
| ✅ | iPad Pro 11 (1194×834): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 52.9 s |  |
| ✅ | iPad Pro 12,9 (1366×1024): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen | 53.0 s |  |
| ✅ | Hochformat (iPad gedreht): die App stürzt nicht ab und bleibt bedienbar | 2.5 s |  |

### Ohne Internet (Flugzeugmodus)

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Nach dem ersten Laden steckt alles im Zwischenspeicher: Seite, Bilder, Stimmen, Geräusche | 1.6 s | 767 Dateien vorgehalten |
| ✅ | Server aus, Internet weg: die App startet trotzdem und alle Spiele laufen mit Bild und Ton | 10.2 s | 767 Dateien offline verfügbar |

### Robustheit

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Kaputter Speicher (ungültige Daten) lässt die App nicht abstürzen | 1.5 s |  |
| ✅ | Wildes Drauftippen: 60 schnelle Tipps auf Tiere, Knöpfe und Xochi | 6.0 s |  |
| ✅ | Mitten im Spiel zurück und gleich wieder hinein: keine hängenden Stimmen, keine Fehler | 5.7 s |  |
| ✅ | Der Elternbereich lässt sich mitten in einer Geschichte öffnen und schließen | 7.5 s |  |
| ✅ | Die Sitzungszeit: nach Ablauf kommt Xochis Abschied, nur Eltern können weiterspielen | 66.6 s |  |

### Layout-Vergleich

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Alle Knöpfe, Sterne und Bretter sitzen wie im Referenzstand (±3 Pixel) | 5 ms | 255 Elemente auf 35 Bildschirmen |

### Kennzahlen

| | Test | Dauer | Anmerkung |
|:-:|---|---:|---|
| ✅ | Größe und Ladezeit sind im Rahmen | 2.2 s | App 27.4 MB (Offline-Paket), Programm 180 kB gepackt, Start nach 709 ms |

## 3. Kennzahlen

| Was | Wert | Grenze im Test |
|---|---:|---:|
| Offline-Paket (alles, was aufs iPad geladen wird) | 27.4 MB | 60 MB |
| Programmcode, gepackt | 180 kB | 400 kB |
| Start bis zum Startbildschirm | 709 ms | 4000 ms |
| Dateien im Paket | 784 | – |

## 4. Haben die Tests Zähne?

Ein Test, der nie fehlschlägt, beweist nichts. Deshalb baut `npm run test:mutation` der Reihe nach absichtlich Fehler ein, lässt die Tests laufen und macht jeden Fehler wieder rückgängig. Ein Fehler gilt nur als „gefunden“, wenn mindestens ein Test anschlägt.

| | Eingebauter Fehler | Anschlagende Tests |
|:-:|---|---:|
| ✅ | Ein Tier-Geräusch wird falsch geschrieben (wäre stumm) | 1 |
| ✅ | Ein Fakt verliert seine Quelle | 3 |
| ✅ | Eine Zeile der Geschichte bekommt einen falschen Namen | 4 |
| ✅ | Eine Sprachdatei fehlt im Verzeichnis | 3 |
| ✅ | Ein Skelett verliert seine Beine | 1 |
| ✅ | Puzzleteile passen nicht mehr zusammen | 6 |
| ✅ | Das 6er-Puzzle hat plötzlich 9 Teile | 2 |
| ✅ | Ein Tracker (Analyse) schleicht sich ein | 1 |
| ✅ | Ein Dino steht außerhalb der Szene | 1 |
| ✅ | Lob heißt plötzlich „klug“ statt Anstrengung zu loben | 1 |
| ✅ | Die Sitzungszeit startet auf 0 (Timer aus) | 1 |
| ✅ | Ein gemaltes Bild fehlt | 1 |
| ✅ | Eine spanische Zeile ist leer | 3 |
| ✅ | Updates würden sich selbst einspielen (statt Eltern fragen) | 1 |
| ✅ | Der Geschichten-Bildschirm ist nicht mehr erreichbar | 1 |
| ✅ | Ein Fakt hat keinen Schlüssel mehr | 3 |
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
