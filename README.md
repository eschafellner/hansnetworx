# Hans-networX

Ein vollständiges kleines 2D-Jump-’n’-Run für den Browser: Ein Vereinsobmann,
drei viel zu beschwerdefreudige Veranstaltungsorte und ein Netzwerkkabel.
Alles ist fiktiv. Es gibt keine echten Vereinslogos, Personen oder Marken,
keine Gewaltgrafiken und keine externen Ressourcen.

## Starten

`index.html` im Browser öffnen, zum Beispiel per Doppelklick. Es gibt keinen
Build, keine Installation und keine Internetverbindung. Musik startet erst
nach einer Eingabe. Empfohlen ist ein aktueller Browser mit Canvas 2D und
WebAudio; ohne WebAudio bleibt das Spiel spielbar und stumm.

Alternativ im Projektordner `python3 -m http.server 8000` ausführen und
`http://localhost:8000` öffnen. Den gesamten Ordner zum Weitergeben kopieren;
eine einzelne HTML-Datei enthält die weiteren Skripte nicht.

## Steuerung

| Aktion | Tastatur |
| --- | --- |
| Laufen | Pfeile links/rechts oder A/D |
| Springen, Doppelsprung | Leertaste, Pfeil hoch oder W |
| Ducken | Pfeil runter oder S |
| Kabel schwingen | X, J oder Enter |
| Nach oben schlagen | Oben halten und Kabel schwingen |
| Pause | P oder Esc |
| Ton an/aus | M |
| Menüs | Pfeile, Enter/Leertaste oder anklicken |

Kurzes Drücken macht einen kleinen Sprung. Ein zweiter Sprung ist in der Luft
möglich. 100 ms Coyote-Time und 100 ms Jump-Buffering verzeihen knappes Timing.
Die Figur läuft mit 120 Pixeln/s; der Sprungimpuls ist 285 Pixel/s bei einer
Schwerkraft von 900 Pixel/s². Das ergibt etwa 45 Pixel Sprunghöhe, mit dem
Doppelsprung etwa 90 Pixel.

Touch-Buttons erscheinen nach der ersten Berührung. Bewegung, Springen und
Peitsche lassen sich gleichzeitig halten. Die kleinen zusätzlichen ↑/↓-Tasten
dienen auch zum Schlag nach oben und zum Ducken. Pause und Ton sind im HUD
rechts oben antippbar. Im Pausenmenü gibt es getrennte Regler für Musik und
Effekte. Verlässt das Spiel den Fokus, pausiert es automatisch.

## Spielregeln

- Hans hat fünf Herzen und nach einem Treffer 1,5 Sekunden Schutz.
- Ein Sturz kostet ein Herz und setzt ihn an das letzte Patchfeld zurück.
- Bei Game Over startet »Nochmal« dort mit fünf Herzen. Versuche sind unbegrenzt.
- Getroffene Gäste weinen und laufen harmlos davon. Sie geben **keine Punkte**.
  Auch auf der Flucht gelten Schwerkraft und Plattformkollision: Ein Treffer
  in der Luft unterbricht die Flugbahn nicht; Gäste landen und laufen weiter.
- Das Kabel holt kurz aus, schlägt in einer gebogenen Bewegung aus und rollt
  beim Nachschwingen zurück. Der ganze Schwung dauert 0,28 Sekunden bei
  unverändert 0,35 Sekunden Abklingzeit. Ausholen und Ausklang sind keine
  Trefferphasen; die Schlagrichtung bleibt während eines Schwungs erhalten.
- Pizza heilt ein Herz oder gibt bei voller Gesundheit 200 Punkte.
- Bier gibt 100 Punkte, ein Switch 250 Punkte.
- Alle sechs Switches eines Levels geben einmal zusätzlich 1.000 Punkte.
- Der Oberfan braucht acht Treffer. Nach jedem hat er kurz Schutz; ab vier
  verbleibenden Treffern wird er schneller. Seine Bälle lassen sich mit dem
  Kabel zurückschlagen und können ihn ebenfalls treffen.
- Nach dem besiegten Oberfan rechts in die geöffnete Kabine gehen.
  Auf dem normalen Abschlussbildschirm geht es dann zum Großmarkt weiter.
- Im Großmarkt rollen Einkaufswagen von rechts heran. Rattern und ein
  Hinweis am rechten Bildrand kündigen **jeden** Wagen mindestens eine
  Sekunde vorher an. »Boden« und »Regalgang« zeigen die jeweilige Spur.
  Wagen überspringen: Das Kabel kann sie nicht zerstören. Kontakt kostet
  ein Herz mit derselben Schutzzeit wie bei anderen Treffern.
- Der Kassier wartet an der Kasse des Großmarkts. Er braucht zehn Treffer,
  kündigt seine Mappenwürfe sichtbar an und wirft bei fünf verbleibenden
  Lebenspunkten schneller und mit zwei unterschiedlichen Flugbahnen.
  Mappen können zurückgeschlagen werden; reflektierte Mappen sind für Hans
  harmlos und können den Kassier treffen. Der Boss hinterlässt nach seiner
  Niederlage einen genehmigten Rechnungsabschluss auf dem Kassenband.
- Erst nach dem Kassier und dem Großmarkt-Ausgang erscheint das Finale:
  »Der Rechnungsabschluss ist durch. Hans darf endlich duschen.«

Gesammelte Gegenstände und Punkte bleiben nach einem Fehlversuch erhalten.
Gegner werden beim Neustart am Checkpoint zurückgesetzt; der noch nicht
besiegte Boss beginnt ebenfalls neu. Damit gibt es keine doppelten Punkte
durch wiederholtes Einsammeln. Der Highscore wird bei einem neuen Rekord
unter `hans-networx-highscore` gespeichert. Sämtliche Speicherzugriffe sind
gegen gesperrtes `localStorage` abgesichert; dann gilt der Rekord nur für die
laufende Sitzung. Ein kompletter Spielstand wird nicht gespeichert.

## Aufbau

```text
index.html                 Offline-Einstieg mit klassischen script-Tags
css/style.css              Letterboxing, native Regler und Touch-Buttons
js/palette.js              zentrale Farbpalette
js/sprites.js              Pixelgrafik, Bitmap-Schrift und Parallax-Hintergründe
js/input.js                Tastatur und Pointer-/Multitouch-Eingaben
js/audio.js                fünf prozedurale Musik-Loops, Effekte und Jingles
js/physics.js              gemeinsame Bewegung und Plattformkollision
js/entities/hans.js        Figur, Sprünge, Kabel und Schaden
js/entities/enemies.js     Läufer, Springer und harmlose Flucht
js/entities/items.js       Sammelobjekte und Bonus
js/entities/bubbles.js     begrenzte, umbrochene Sprechblasen
js/entities/boss.js        Oberfan, Schutzphasen und Bälle
js/entities/cashier.js     Kassier, zwei Phasen und Rechnungs-Mappen
js/entities/carts.js       wiederverwendbare Wagen und angekündigte Spawn-Wellen
js/levels/level1.js         LAN Party Halle, reine Leveldaten
js/levels/level2.js         Sportplatz, reine Leveldaten
js/levels/level3.js         Lindorfy Gastro Großmarkt, Regalwege und Wagen-Wellen
js/main.js                 60-Hz-Loop, Zustände, Kamera, HUD und Menüs
assets/manifest.js         optionale PNG-Ersetzungen
scripts/                   Geometrie-, Mechanik- und optionale Browsertests
tests/                     Browser-Prüfbericht und Screenshots
```

Der feste Zeitschritt beträgt 1/60 s. Ein Akkumulator entkoppelt die Simulation
von der Bildschirmfrequenz; Nachholen nach längeren Unterbrechungen ist begrenzt.
Die Spielwelt wird nur im Kameraumfeld gezeichnet und Gegner werden nur in
der Nähe simuliert. Die interne Auflösung bleibt immer 480 × 270.

Bei ausreichendem Platz wird ganzzahlig mit Letterboxing skaliert. **Bewusste
Ausnahme:** Auf Hochformat-Displays unter 480 CSS-Pixel Breite wird auf die
Fensterbreite verkleinert, damit die gesamte Spielfläche sichtbar bleibt.
Volle Sichtbarkeit, ganzzahlige Skalierung und 480 interne Pixel sind dort
gleichzeitig nicht möglich. Das Hochformat-HUD nutzt größere Schrift und
zwei Zeilen. Querformat bietet den größeren Spielausschnitt auf dem Display.

## Level und Entscheidungen

Alle drei Levels sind 12.000 Pixel breit. Der direkte Weg vom Start bis zur Tür
beträgt bei 120 Pixel/s rechnerisch **98,6 Sekunden**; mit Plattformwegen,
Sammeln und Begegnungen sind etwa **115–135 Sekunden** vorgesehen. Das ist
eine geometrische Zeitplanung, keine gemessene menschliche Durchschnittszeit.
Die Bosskämpfe können Level 2 und 3 verlängern. Jeder Level hat zwei
Checkpoints und sechs Switches. Halle und Sportplatz haben je fünf
64-Pixel-Gruben und 55 erreichbare Boden-/Plattformflächen; der Großmarkt
hat drei solche Gruben und 36 erreichbare Flächen. Der Einstieg ist sicher;
höher gelegene Sammelwege sind optional.

Der Ablauf ist **LAN Party Halle → Sportplatz mit Oberfan → Lindorfy Gastro
Großmarkt mit Kassier → Feierabend**. Es gibt keine Levelauswahl. Gesamtpunkte
werden zwischen den Levels übernommen; die bestehende Highscore-Speicherung
bleibt erhalten. Das Titelbild und beide HUD-Varianten zeigen drei Levels.

Der Großmarkt ist eine fiktive Lagerhalle mit Paletten- und Kühlregalen,
Gemüsekisten, Gabelstaplern, Hallenlicht, Aktionspreisen und Betonboden.
Die Kunden tragen Einkaufslisten und schimpfen aus einer eigenen Textliste.
Die Schwierigkeit ist auf etwa 5–6/10 ausgelegt: Erst kommt ein einzelner
langsamer Wagen (62 Pixel/s), später folgen Reihen bis 124 Pixel/s und
zusätzlich Wagen auf einem optionalen Regalgang. Die obere Fahrspur liegt
80 Pixel über dem Boden, damit ein voller einfacher Sprung darunter passt.
Wagen-Begegnungen liegen auf durchgehenden Wegen ohne gleichzeitig
patrouillierende Boden-Gegner. In der Boss-Arena werden Wagen und noch
ausstehende Warnungen beendet, damit dort nur der Kassier gefährlich ist.

Zu den bestehenden Musikstücken kommen eine eigene fröhliche Großmarkt-Melodie
(`market`, 138 BPM) und eine schnellere Boss-Variation für den Kassier
(`cashier`, 176 BPM). Neue Effekte heißen `cartRattle` (vier trockene
Radschläge zur Ankündigung), `cartImpact`, `folderThrow` und `folderHit`.

Easter Eggs sind eigene Einträge mit eindeutigen IDs in `easterEggs`:

- `wlan`: »WLAN-Passwort: haag2016«, Level 1 im ersten Drittel.
- `montag`: »Turniere starten am Montag«, Level 1 im letzten Drittel.
- `kalte-naechte`: »Das Internet ist Nachts wegen der kalten Temperaturen nicht verfügbar«,
  Level 2 in der Mitte.
- `speisekarte`: Level 3, einmal als Hintergrundtafel mit den drei Zeilen
  »Käsekrainer 2€«, »Käsekrainer 1€«, »Käsekrainer -ausverkauft-«.

Sie werden ausschließlich aus diesen vier Dateneinträgen gezeichnet.
Der erste Pausentitel ist pro Level »Auch der Obmann braucht mal Pause«,
danach »Pause«. Ein Checkpoint-Neustart setzt diesen Zähler nicht zurück;
ein neuer Levelstart oder eine neue Runde schon.

Die gesamte Grafik entsteht aus Rechtecken, Linien und einer eingebetteten
5×7-Bitmap-Schrift samt Kleinbuchstaben und Umlauten. Orange hebt Hans und
wichtige Elemente hervor; der Rest bleibt bei warmen Holz-, Beton- und
Grastönen. Keine Bilddateien, Webfonts, Verläufe, Filter oder Leuchteffekte.
Musik und Effekte entstehen im Browser aus Oszillatoren und Rauschen.

## Inhalte ändern und erweitern

Leveldateien registrieren Objekte in `HN.Levels`. Plattformen haben
`{x,y,w,h,type,oneWay?}`, Gegner `{x,y,kind,left,right}`. Sammelobjekte brauchen
`{id,kind,x,y}`; Checkpoints und Dekorationen ebenfalls eindeutige `id`s.
Die Figur ist 16×24 Pixel groß, der Boden beginnt bei y=240. Tische und Bänke
sind von unten durchlässige Plattformen (`oneWay:true`). Neue Ebenen zunächst
unterhalb von etwa 76 Pixeln sicherem Doppel-Sprung-Höhenabstand planen und
mit `check-levels.js` prüfen. Der Spielablauf verwendet `HN.Levels.length`:
Zwischen allen Levels erscheint die Zusammenfassung, nur nach dem letzten
der Endbildschirm. Bei zusätzlichen Levels die Skript-Tags ergänzen und die
Texte von Titel, Abschluss und Steuerung in `main.js` passend weiterführen.
Das optionale `boss.kind:'cashier'` wählt `HN.Cashier`, sonst `HN.Boss`.

### Einkaufswagen datengetrieben planen

`HN.CartSpawner` arbeitet auch in anderen Levels; eine leere `cartSpawns`-Liste
erzeugt keine Wagen. Ein Eintrag beschreibt eine angekündigte Welle:

```js
cartSpawns: [{
  id: 'meine-wagenreihe',
  triggerX: 4200,    // bei Erreichen dieser Weltposition, alternativ atTime in Sekunden
  speed: 102,       // Pixel/s nach links
  y: 224,           // Wagen-Oberkante: 224 auf Boden y=240
  warning: 1.2,     // Sekunden Warnzeit pro Wagen, mindestens 1
  count: 2,
  interval: 1.8,    // Sekunden zwischen den einzelnen Ankündigungen
  spawnX: 4750,     // optionaler gewünschter Welt-Startpunkt
  endX: 3950,       // Bereich, nach dem der Wagen abgeräumt werden kann
  lane: 'Boden'     // sichtbare Bezeichnung, z. B. auch 'Regalgang'
}]
```

Ohne `spawnX` entsteht der Wagen rechts außerhalb der Kamera. Eine feste
Position wird bei Bedarf nach rechts verschoben, damit sie außerhalb der
Kamera und mindestens 220 Pixel vor Hans bleibt. Der vollständige Wagen muss
dabei auf einer passenden Boden-/Regalfläche stehen; andernfalls entfällt
dieser Spawn. So kann ein schneller Spieler eine Reihe auf einem kurzen
Regalgang hinter sich lassen, ohne dass ein Wagen unerwartet von oben fällt.
Bereits fahrende Wagen verwenden die gemeinsame Schwerkraft und Kollision.

`atTime` zählt nur aktive Spielzeit des Spawners. Ein Checkpoint-Neustart
initialisiert ihn mit `checkpointX`; ältere und unmittelbar benachbarte
Positionsevents werden übersprungen. Für Zeitevents dient die direkte Laufzeit
bis zum Checkpoint als Zeitversatz. Bei Pause bleiben Timer und Warnungen
stehen. Für exakt komponierte Begegnungen werden Positionsevents empfohlen.

Beschwerden stehen in `complaints` pro Level. Einträge auf höchstens 28 Zeichen
begrenzen; Sprechblasen umbrechen automatisch und erscheinen nur bei nahen,
sichtbaren Gegnern. Es gibt höchstens eine gleichzeitig. Texte und Positionen
der Easter Eggs lassen sich direkt in den Leveldaten ändern.

## Grafiken ersetzen

Eine PNG-Datei mit transparentem Hintergrund nach `assets/<name>.png` legen
und ihren Namen in `assets/manifest.js` eintragen, zum Beispiel:

```js
HN.SpriteAssets = ['hans', 'walker', 'pizza'];
```

`get(name)` prüft diese lokale Liste, lädt registrierte Bilder und verwendet
sonst den Code-Platzhalter. Die Liste vermeidet bewusst Anfragen nach nicht
vorhandenen Bildern: automatische Existenzprüfungen funktionieren unter
`file://` nicht überall zuverlässig und erzeugen sonst Konsolenfehler.
Der eigentliche Spielcode muss für Ersetzungen nicht verändert werden.

| Name | Größe in Pixeln |
| --- | --- |
| `hans`, `walker`, `jumper`, `fan`, `customer` | 16×24 |
| `boss`, `cashier` | 32×40 |
| `pizza`, `beer`, `switch` | 12×12 |
| `checkpoint` | 16×28 |
| `heart` | 9×8 |
| `ball` | 10×10 |
| `cart` | 24×16 |
| `folder` | 12×10 |

Die einfache PNG-Ersetzung verwendet ein einzelnes Bild pro Namen. Für echte
animierte Sheets später `Sprites.draw()` um Frame-Rechtecke erweitern.

## Prüfungen

Ohne zusätzliche Pakete, mit Node.js:

```sh
node scripts/check-levels.js
node scripts/test-mechanics.js
node scripts/test-market.js
```

Die Geometrieprüfung liest die tatsächlichen Physikkonstanten, nutzt einen
Sicherheitsabstand von 15 %, prüft Plattform-/Pickup-Erreichbarkeit, alle
Gruben, Objekt-IDs, Checkpoints und die exakten einmaligen Easter Eggs.
Für den Großmarkt prüft sie zusätzlich die Wagen-Höhe, Warnzeit, den
Bewegungsabstand zwischen Reihen, ein komplettes Sprungfenster mit Reserve,
Kopffreiheit unter dem Regalgang und unterstützte Spawn-Positionen selbst
bei voller Laufgeschwindigkeit. Alle drei Levels werden berücksichtigt.
Fünfzehn Mechaniktests führen die echten Module aus: Sprungvarianten, Coyote-Time,
Buffering, alle Gruben mit 60-Hz-Physik, Schaden, Gegnerflucht, Patrouillen,
Sammelbonus sowie acht Boss-Treffer und Ballreflexion. Dazu kommen die
Schwerkraft auf der Flucht (Gäste und Oberfan), Plattformlandungen und die
Trefferphasen und feste Richtung des Kabelschwungs.
Vierzehn zusätzliche Großmarkt-Tests prüfen zehn Boss-Treffer, Schutzphasen,
Wurfankündigung und Doppelwürfe, Mappenreflexion, harmlose Boss-Flucht,
Wagen-Warnzeiten, Zeit- und Positions-Trigger, Unzerstörbarkeit, Schwerkraft,
Checkpoint-Sicherheit, Sprungfreiheit unter der oberen Wagenspur, verworfene
unpassende Spawns, die lesbare Boss-Sprechblase und die Pause-/Boss-Regeln
des Spawn-Systems.

Der optionale `scripts/browser-smoke.mjs` benötigt eine vorhandene Puppeteer-
und Chromium-Installation. Mit `PUPPETEER_MODULE` (Modulname oder Datei-URL)
und `CHROMIUM_PATH` lassen sich deren Pfade setzen; auf der Entwicklungsmaschine
werden die vorhandenen Installationen erkannt. Sie sind keine Spielabhängigkeiten.

```sh
node scripts/browser-smoke.mjs
```

Er startet das Spiel direkt per `file://` mit deaktiviertem Netz, prüft echte
Tastatureingaben, Pause, Menüregler, Kampf, Checkpoint-Neustart, Levelwechsel,
Boss-Abschluss, Speicherung und emuliertes Multitouch in beiden Ausrichtungen.
Alle drei Levels werden mit echter Tastatur- und emulierter Touch-Eingabe
geprüft; außerdem beide Levelwechsel, Einkaufswagen-Ankündigung und Kontakt,
Kassier-Phasen, seine Sprechblase und das abschließende Finale.
Für gezielte Zustandsprüfungen positioniert er Figuren über `HN.Game`; er ist
kein kompletter menschlicher Durchlauf. Er schreibt `tests/browser-results.json`
und Screenshots von Titel, allen drei Levels, Pause, beiden Bossen, Warnung,
Einkaufswagen, Speisekarte, Rechnungsabschluss, Ende und Mobilansichten.
Es wurde in Chromium getestet, nicht auf echten iOS-/Android-Geräten.

Als nächste Ausbaustufe bieten sich eigene Sprite-Sheets, ein kurzer Testabend
zum Abstimmen der Schwierigkeit und statisches Hosting des unveränderten Ordners an.
# hansnetworx
# hansnetworx
