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
