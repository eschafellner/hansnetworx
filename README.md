# Hans-networX

Ein vollständiges kleines 2D-Jump-’n’-Run für den Browser: Ein Vereinsobmann,
drei viel zu beschwerdefreudige Veranstaltungsorte und ein Netzwerkkabel.
Alles ist fiktiv. Es gibt keine echten Vereinslogos, Personen oder Marken,
keine Gewaltgrafiken und keine externen Ressourcen.

## Starten

`index.html` im Browser öffnen, zum Beispiel per Doppelklick. Es gibt keinen
Build, keine Installation und keine Internetverbindung. Musik startet erst
nach einer Eingabe (mobil nach dem ersten Tippen). Empfohlen ist ein aktueller Browser mit Canvas 2D und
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
| Nur nach oben zielen (ohne Sprung) | U |
| Rutschen | Im Lauf Pfeil runter / S |
| Pause | P oder Esc |
| Ton an/aus | M |
| Menüs | Pfeile, Enter/Leertaste oder anklicken |

Kurzes Drücken macht einen kleinen Sprung. Ein zweiter Sprung ist in der Luft
möglich. 100 ms Coyote-Time und 100 ms Jump-Buffering verzeihen knappes Timing.
Die Figur läuft mit 120 Pixeln/s; der Sprungimpuls ist 285 Pixel/s bei einer
Schwerkraft von 900 Pixel/s². Das ergibt etwa 45 Pixel Sprunghöhe, mit dem
Doppelsprung etwa 90 Pixel.

Auf Smartphones/Touch-Geräten erscheint eine eigene mobile Oberfläche. Die
Spielsteuerung erscheint beim ersten Touch und verschwindet bei jeder
Tastatureingabe; die nächste Berührung blendet sie wieder ein. Es wird kein
User-Agent ausgewertet. Die mobile Oberfläche erkennt Fähigkeiten über
`matchMedia('(pointer: coarse)')` und tatsächliche Pointer-/Touch-Ereignisse.

- Links erscheint der schwebende Stick am Berührungspunkt: links/rechts laufen,
  unten ducken, oben zielen. **Oben + Peitsche** schlägt nach oben, ohne zu springen.
- Rechts liegen **Springen** (größer) und **Peitsche**. Zweimaliges Tippen auf
  Springen ergibt den Doppelsprung. Mehrere Finger funktionieren gleichzeitig.
- Oben liegen getrennte Tasten für Pause, Ton und Vollbild. Pause wird erst beim
  Loslassen innerhalb der Taste ausgelöst; ein abgebrochener Kontakt pausiert nicht.
- Im Pausenmenü: Stick oder festes Steuerkreuz, Links-/Rechtshänder, Tastengröße,
  Deckkraft und Vibration; außerdem getrennte Musik-/Effektlautstärken.
  Touch-Einstellungen bleiben in `hans-networx-touch` gespeichert;
  bei gesperrtem Speicher funktionieren sie für die laufende Sitzung.

Das Spiel ist Querformat-First. Im Hochformat erscheint während des Spielens
»Bitte Gerät drehen« und die gesamte Simulation samt Musik hält an. Beim
Zurückdrehen geht es weiter. Titel, Steuerung, Pause und Ergebnis-Menüs bleiben
auch im Hochformat lesbar und bedienbar. Nach Fokusverlust, ausgeblendetem Tab,
Seitenwechsel oder Audio-Unterbrechung bleibt dagegen das Pausenmenü stehen;
zum Weiterspielen bewusst **Weiter** wählen. Der erste Pausentitel pro Level
bleibt »Auch der Obmann braucht mal Pause«.

## Optionen, Wertung und Fortschritt

- **Optionen** (Titel und Pause): Schwierigkeit *Leicht* (7 Herzen), *Normal*
  (5 Herzen) oder *Profi* (3 Herzen, keine Patchfelder), reduzierte Effekte
  (kein Wackeln, kein Hit-Stop, kein Aufblitzen; folgt `prefers-reduced-motion`),
  hoher Kontrast (ruhigerer, dunklerer Hintergrund), Speedrun-Uhr mit Bestzeit
  und frei belegbare Tasten (Pfeile, Enter, P/Esc und M bleiben immer gültig).
- **Gamepad:** Stick oder Steuerkreuz laufen, A/Y springen, B/X Kabel,
  Start Pause, Select Ton. Funktioniert auch in allen Menüs.
- **Wertung:** Am Levelende gibt es bis zu drei Sterne (alle Switches, ohne
  Schaden, unter 2:10) und Boni: *Fehlerfrei* +1.000, *Gastfreundlich* +500
  (kein Gast getroffen) und einen Zeitbonus (10 Punkte je Sekunde unter 2:30).
- **Fortschritt:** Geschaffte Level, Sterne, Bestzeiten und gefundene goldene
  Stecker werden in `hans-networx-progress` gespeichert. Ab dem ersten
  geschafften Level gibt es im Titel **Level wählen**.
- **Geheimnisse:** In jedem Level liegt ein goldener Stecker (+500) auf einer
  hohen Plattform abseits des Hauptwegs.
- **Neue Hindernisse:** Bierwerfer stehen still, kündigen jeden Wurf mit
  erhobener Dose und »!« an; Dosen lassen sich zurückschlagen. Kabelsalat am
  Boden bremst Hans auf halbe Geschwindigkeit, schadet aber nicht.
- **Bosse:** Vor jedem Boss gibt es einen kurzen Dialog (Enter/Tippen
  überspringt). Wurfzeichen bleiben auch während der Schutzzeit sichtbar,
  Phase zwei zeigt Dampf und ein Aufblitzen, die Lebensleiste ist in
  Treffer-Segmente geteilt, zurückgeschlagene Geschosse tragen einen Pfeil.
  Rückstoß wirft Hans immer vom Treffer weg.
- Sportplatz und Großmarkt haben ein drittes Patchfeld in der Mitte; Etappen-
  schilder gliedern die Level.

## Spielregeln

- Hans hat (auf *Normal*) fünf Herzen und nach einem Treffer 1,5 Sekunden Schutz.
  Ducken oder Rutschen verkleinert die Trefferfläche gegen Gäste und Geschosse.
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
css/style.css              Desktop-Letterboxing, Safe-Areas und mobile DOM-Oberfläche
js/palette.js              zentrale Farbpalette
js/sprites.js              Pixelgrafik, Bitmap-Schrift und Parallax-Hintergründe
js/input.js                Tastatur, schwebender Stick und Pointer-/Multitouch-Eingaben
js/mobile.js               mobile Menüs, HUD, Einstellungen, Haptik und Vollbild
js/pwa.js                  optionale Registrierung auf sicheren HTTP(S)-Ursprüngen
manifest.webmanifest       Installation, Querformat und App-Icons
service-worker.js          versionierter Offline-Cache
assets/icons/              reproduzierbare Pixel-Icons ohne echte Logos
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
tests/                     Desktop-/Mobile-Prüfberichte und Screenshots
```

Der feste Zeitschritt beträgt 1/60 s. Ein Akkumulator entkoppelt die Simulation
von der Bildschirmfrequenz; Nachholen nach längeren Unterbrechungen ist begrenzt.
Die Spielwelt wird nur im Kameraumfeld gezeichnet und Gegner werden nur in
der Nähe simuliert.

Die Desktop-Auflösung bleibt 480 × 270, bei ausreichendem Platz ganzzahlig
mit Letterboxing skaliert. Mobil wird gebrochen nach der verfügbaren Höhe
skaliert und gegebenenfalls auf die Breite eingepasst. Der Pixelpuffer ist
höchstens **576 × 270**, unabhängig vom Device-Pixel-Ratio; auch DPR 3 erzeugt
keinen riesigen Renderpuffer. Breite Displays zeigen bis zu 96 zusätzliche
Weltpixel hinter Hans. Die ursprüngliche 480-Pixel-Referenzkamera steuert
Gegneraktivierung, Flucht und Wagen-Spawns über Weltpositionen; die zusätzliche
Sicht verändert keine Begegnungen. Direkt am Levelanfang wird die Kamera bei
x=0 begrenzt.

`100dvh`, `viewport-fit=cover` und Safe-Area-Abstände berücksichtigen die
Adressleiste, Notch und Gestenleiste. Resize, Orientation und Visual-Viewport-
Änderungen passen die Darstellung neu an. Die Seite scrollt nicht; Browser-
Zoom, Pull-to-Refresh, Kontextmenü und Textmarkierung werden unterdrückt.
DOM-Trefferflächen hängen nicht von der Canvas-Skalierung ab und sind mindestens
48 × 48 CSS-Pixel groß. Das mobile DOM-HUD bleibt bei mindestens 12 CSS-Pixeln;
Sprechblasen werden bei Bedarf größer und erscheinen weiterhin nur einzeln.

Statische Hintergrund-Farbschichten liegen in wiederverwendeten separaten
Canvases. Partikel werden begrenzt und wiederverwendet, entfernte Partikel ohne
neue Filter-Arrays aussortiert; Sprechblasen-/Hinweistexte werden zwischengespeichert.
Nach zwei aufeinanderfolgenden Messfenstern von je zwei Sekunden unter 50 FPS
reduziert das Spiel ausschließlich Partikel und Hintergrundanimationen für die
laufende Sitzung. Physik, Gegner, Kollisionen und Schwierigkeit bleiben gleich.
Der 60-Hz-Akkumulator bleibt auch bei 90-/120-Hz-Displays unabhängig von der
Renderfrequenz. Das ist keine Garantie für 60 FPS auf jedem Gerät.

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
Grastönen. Keine externen Spielgrafiken, Webfonts, Verläufe, Filter oder Leuchteffekte.
Nur die installierbaren App-Icons sind lokal erzeugte PNGs.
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
Boss-Abschluss, Speicherung sowie die bestehenden Spielregeln.
Alle drei Levels werden mit echter Tastatureingabe geprüft; außerdem beide
Levelwechsel, Einkaufswagen-Ankündigung und Kontakt,
Kassier-Phasen, seine Sprechblase und das abschließende Finale.
Für gezielte Zustandsprüfungen positioniert er Figuren über `HN.Game`; er ist
kein kompletter menschlicher Durchlauf. Er schreibt `tests/browser-results.json`
und Screenshots von Titel, allen drei Levels, Pause, beiden Bossen, Warnung,
Einkaufswagen, Speisekarte, Rechnungsabschluss und Ende. Aktuelle Mobile-
Screenshots erzeugt die separate Playwright-Prüfung weiter unten.
Es wurde in Chromium getestet, nicht auf echten iOS-/Android-Geräten.


## Installation und Offline-Betrieb (PWA)

Der gesamte Projektordner lässt sich ohne Build auf einem statischen
HTTPS-Webserver bereitstellen. Das Manifest heißt `manifest.webmanifest`,
der App-Name **Hans-networX**, Anzeigemodus `fullscreen`, bevorzugte Ausrichtung
`landscape`. Creme/Dunkelbraun und Orange `#f8ab2d` folgen der Spielpalette.
Manche Browser ignorieren Ausrichtungs-/Vollbildwünsche; der Drehhinweis bleibt
als Fallback aktiv. Der Vollbildknopf verwendet die verfügbare Fullscreen API.
Ohne Unterstützung erscheint der Hinweis: im Browsermenü/Teilen-Menü
»Zum Home-Bildschirm« hinzufügen und von dort starten.

`js/pwa.js` registriert den Service Worker nur über HTTPS bzw. localhost.
Nach erfolgreich abgeschlossenem ersten Laden und installierter Offline-Shell
funktionieren alle drei Levels ohne Netz, einschließlich Musik und Grafiken.
`file://` startet weiterhin über klassische Script-Tags ohne Service Worker.
Eine lokale unverschlüsselte WLAN-IP reicht zum Spielen, gilt aber gewöhnlich
**nicht** als sicherer Ursprung für Service Worker, Installation und Wake Lock.
Der Wake Lock hält den Bildschirm nur während aktiven Spielens wach, soweit
Browser und Energiesparmodus dies erlauben; fehlende APIs werfen keinen Fehler.

Bei **jedem Asset-Update** `CACHE_VERSION` in `service-worker.js` erhöhen
(z. B. `mobile-v1` → `mobile-v2`) und den gesamten Ordner gemeinsam hochladen.
Der neue Worker installiert die komplette Shell, übernimmt dann die Seiten
und entfernt ältere Spiel-Caches. Die bereits geöffnete Runde behält ihre
laufenden Skripte; nach dem Update neu laden. Zum gezielten Zurücksetzen im
Browser unter Entwicklertools → Application/Speicher den Service Worker
abmelden und den Cache `hans-networx-*` löschen, danach online neu laden.
Leitet der Webserver `index.html` auf `./` um (oder umgekehrt), speichert der
Worker eine bereinigte Kopie ohne Weiterleitung. Sonst verweigern Browser den
Start mit »Response served by service worker has redirections«. Das prüft
`node scripts/test-pwa-redirect.mjs` (optional, benötigt Playwright).
Optional eingetragene Sprite-PNGs werden beim Abrufen gecacht und müssen für
Offline-Verfügbarkeit mindestens einmal geladen worden sein.

Die neun Icon-Größen 72, 96, 128, 144, 152, 180, 192, 384 und 512 Pixel entstehen
reproduzierbar mit Python 3 ohne Zusatzpakete:

```sh
python3 scripts/generate-icons.py
```

Das Motiv ist ein erfundener Pixel-Switch mit Kabel aus der zentralen Palette,
kein echtes Logo; 192/512 sind auch als maskierbare Icons verwendbar.

## Deployment auf den Webserver

Das Spiel besteht nur aus statischen Dateien: kein Build, keine Datenbank, kein
PHP oder Node auf dem Server. Auf den Server gehören genau diese Einträge:

```text
index.html  manifest.webmanifest  service-worker.js  css/  js/  assets/
```

`analyse/`, `tests/`, `scripts/`, `README.md` und `.git/` nicht hochladen.

**Voraussetzungen am Server**

- HTTPS mit gültigem Zertifikat, sonst gibt es weder Installation noch Offline-Betrieb.
- `service-worker.js` muss direkt mit Status 200 kommen. Leitet der Server diese
  Datei um, verweigern Browser das Update.
- Eine Weiterleitung zwischen `index.html` und `./` ist ab `features-v5` unproblematisch.
- Adresse beibehalten: Spielstand und Salzamt-Code hängen an der Domain. Auch
  `www.` und die Variante ohne `www.` zählen als verschiedene Adressen.

**Neue Version veröffentlichen**

1. `CACHE_VERSION` in `service-worker.js` erhöhen, sobald sich eine Spieldatei
   geändert hat. Neue Dateien zusätzlich in die Liste `SHELL` eintragen.
2. Prüfungen ausführen und Änderungen committen:

   ```sh
   node scripts/check-levels.js && node scripts/test-mechanics.js && node scripts/test-market.js
   ```

3. Upload-Paket aus dem letzten Commit erzeugen:

   ```sh
   git archive --format=zip -o ../hans-networx.zip HEAD index.html manifest.webmanifest service-worker.js css js assets
   ```

4. Paket entpacken und in den Spielordner am Server hochladen. Zuerst `assets/`,
   `css/`, `js/`, `manifest.webmanifest` und `index.html`, **`service-worker.js`
   zuletzt**. So speichert kein Gerät eine halb hochgeladene Version.
5. Falls vorhanden, den Cache von CDN oder Hoster leeren.

**Kontrolle danach** (Adresse anpassen)

```sh
curl -sI https://example.org/spiel/service-worker.js | head -n 1
curl -s https://example.org/spiel/service-worker.js | grep "CACHE_VERSION ="
```

Erwartet werden Status 200 und die neue Versionsnummer. Danach das Spiel am Handy
öffnen, kurz warten, schließen und erneut öffnen; anschließend im Flugmodus testen.

**Auf Geräten mit installierter App** kommt das Update beim Öffnen mit
Internetverbindung im Hintergrund an und ist meist ab dem nächsten Start aktiv.
Die App dafür nicht löschen: Dabei können Spielstand und Salzamt-Code verloren gehen.

**Zurück zur vorherigen Version:** die alten Dateien hochladen, aber mit einer neuen,
noch nie verwendeten `CACHE_VERSION`. Für Stände vor `features-v5` den aktuellen
`service-worker.js` behalten, sonst kehrt der Weiterleitungsfehler zurück. Seine
`SHELL`-Liste muss zu den hochgeladenen Dateien passen.

## Auf dem echten Handy testen

1. Rechner und Handy mit demselben WLAN verbinden. Im Projektordner
   `python3 -m http.server 8000 --bind 0.0.0.0` starten.
2. Die lokale IPv4-Adresse des Rechners feststellen (Linux z. B. `hostname -I`)
   und auf dem Handy `http://192.168.x.y:8000` mit dieser Adresse öffnen.
   Falls nötig den lokalen Port 8000 in der Firewall für das eigene WLAN erlauben.
3. Im Querformat starten: gleichzeitig Stick, Sprung und Peitsche halten,
   Doppelsprung, Ducken und Hochschlag prüfen. Danach Steuerkreuz, gespiegeltes
   Layout, Größe und Deckkraft ausprobieren und neu laden.
4. Während eines Sprungs drehen: Im Hochformat darf nichts weiterlaufen;
   zurückdrehen setzt fort. Titel-/Pausenmenüs auch hochkant prüfen.
5. Ton nach erstem Tippen, Musik-/Effektregler, Stummschalten und kurze
   Vibration bei Sprung, Schlag und Schaden prüfen. App wechseln, Bildschirm
   sperren und einen echten Anruf/Systemdialog testen: Rückkehr ins Pausenmenü,
   Musik erst nach **Weiter** fortsetzen.
6. Für PWA/Wake Lock eine HTTPS-Bereitstellung mit gültigem Zertifikat verwenden.
   Vollbildknopf bzw. »Zum Home-Bildschirm«/»App installieren« testen. Nach
   abgeschlossenem ersten Laden Flugmodus aktivieren und die installierte App
   neu starten; alle drei Levels und Musik müssen verfügbar bleiben. Den
   Bildschirm im aktiven Spiel auf automatisches Ausschalten prüfen.

Die Browseremulation kann echte iOS-/Android-Regeln für Ton, Vibration,
Notch/Gestenleiste, Akku-Wake-Lock, Vollbild, Installation und Anrufe nicht
vollständig nachbilden. Diese Punkte wurden **nicht auf physischen Geräten**
geprüft. Vibration fehlt beispielsweise in manchen Browsern vollständig;
Vollbild und Wake Lock können vom Betriebssystem verweigert werden. Die App
bleibt dabei spielbar. Es gibt weiterhin keinen gespeicherten Spielstand.

## Mobile-Prüfung und Annahmen

Der zusätzliche Test verwendet **Playwright** mit einer vorhandenen
Chromium-Installation; keine dieser Abhängigkeiten wird vom Spiel geladen:

```sh
node scripts/mobile-smoke.mjs
node scripts/test-mobile-runtime.mjs
```

`PLAYWRIGHT_MODULE` und `CHROMIUM_PATH` können auf bestehende Installationen
zeigen. Der Test startet einen lokalen HTTP-Server und prüft iPhone SE
(667 × 375), iPhone Pro Max (932 × 430), Pixel 7 (915 × 412), Tablet (1024 × 768)
sowie die jeweiligen Hochformate. Screenshots für Titel, Level, Pause und
Drehhinweis liegen in `tests/screenshots-mobile/`, Messdaten und Einzelprüfungen
in `tests/mobile-results.json`. Zusätzlich bleiben die Node-Mechanikprüfungen
und der umfassende Desktop-/Level-Browsertest erhalten.

Stand **3. November 2026**: Alle drei Geometrieprüfungen, **15 Mechaniktests**,
**14 Großmarkt-Tests**, **42 Desktop-Browserprüfungen**, **140 mobile
Playwright-Prüfungen** und **19 ergänzende Laufzeitprüfungen** bestanden. Kein Konsolenfehler in den Browserläufen.
Geprüft wurden unter anderem alle drei Levels mit Touch, dreifaches Multitouch,
48-Pixel-Bedienelemente einschließlich Reglern, persistente Einstellungen,
Hybrid-Wechsel, alle mobilen Menüs, Hochformat-/Hintergrundpause, verzögerter
Audiostart sowie AudioContext-Suspendierung, Offline-Neuladen über den Service
Worker, `file://` und gesperrter lokaler Speicher. Haptik wurde anhand der
API-Aufrufe mit einem Stub geprüft, nicht durch fühlbare Vibration.

Bei **4× CPU-Drosselung** in Chromium, Level 3 bei x=6050 und 915 × 412 CSS-Pixeln,
über fünf Sekunden: **60,07 FPS**, 95. Perzentil der Frame-Abstände **16,7 ms**;
Simulation plus Zeichnen im separaten 180-Schritte-Mittel **0,63 ms**. Das ist eine
Messung auf dem Entwicklungsrechner mit Emulation, kein Handy-Benchmark.
Kontrollierte 30-/60-/90-/120-Hz-Renderzeitstempel ergaben in zehn Sekunden
599–600 feste Logikschritte (höchstens ein Schritt Rundungsabweichung); nur
bei 30 FPS wurde automatisch die visuelle Qualität reduziert. 18 Screenshots
wurden visuell geprüft, einschließlich aktivem Stick und Boss-Sprechblase.

Die ergänzende Playwright-Prüfung `scripts/test-mobile-runtime.mjs` protokolliert
in `tests/mobile-runtime-results.json` identische Gegner-/Wagenabläufe bei
480 und 576 Pixeln Sichtbreite. API-Stubs prüfen Wake-Lock-Anforderung und
Freigabe bei Pause, Drehen, Hintergrund und Titel sowie Vollbild-Ein-/Ausstieg
und den Home-Bildschirm-Hinweis bei fehlender API. Diese Stubs belegen die
Programmlogik; tatsächliches Wachhalten und Vollbild auf Hardware bleiben
Teil der oben beschriebenen Handy-Prüfung.

Annahmen: Die bestehende Canvas-/Classic-Script-Struktur ohne Build bleibt
erhalten. Touch-Einstellungen werden lokal, kein Spielstand gespeichert. Der
zusätzliche Kameraausschnitt bleibt überwiegend hinter Hans, damit Welt-Trigger
und Schwierigkeit identisch bleiben. Automatisches Zurückdrehen setzt nur die
Orientierungsunterbrechung fort; Hintergrund-/Audio-Unterbrechungen verlangen
**Weiter**. Haptik, Vollbild, Wake Lock und PWA-Installation sind optionale
Browserfähigkeiten mit Fallback. Bestehende Leveldaten, Bosswerte, Sammelregeln
und Easter-Egg-Texte wurden nicht verändert.

Geändert wurden die mobile Eingabe mit schwebendem Stick und Steuerkreuz,
mobile HUD-/Menü-Oberflächen und gespeicherte Bedienoptionen, Safe-Area-/
Orientierungsverhalten, Unterbrechungs-/Audiobehandlung, optionale System-APIs,
Offline-Installation mit Pixel-Icons und die beschriebenen Render-Optimierungen.
