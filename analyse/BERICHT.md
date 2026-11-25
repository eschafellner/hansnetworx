# Hans-networX · Spielanalyse

Stand 7. November 2026 · Revision `b648c8d` · 12 Befunde

## 1. Zusammenfassung

Hans-networX ist vom Titel bis zum Rechnungsabschluss spielbar. Im vollständigen Bot-Lauf waren alle 18 Switches erreichbar. Sprungvarianten, Mehrfingerbedienung und beide Offline-Einstiege funktionierten in Chromium.

1. **UX-01** Wagenwarnung und Bossleiste auf dem Handy von Tasten und Textmeldungen trennen.
2. **BAL-01** Wurfzeichen und Rückstoß der Bosse so gestalten, dass sich Angriffe lesen und beantworten lassen.
3. **UX-02** Seitliches Ziehen am Stick vom Ducken und Hochschlag trennen. Am Rechner im Stand nach oben zielen können.
4. **LD-01** Die langen Bodenpassagen in erkennbare Abschnitte gliedern und die Patchfelder in Level 2 und 3 gleichmäßiger verteilen.
5. **UX-03** Sichtbaren Fokus und tatsächliche Tastaturaktion in den Menüs zusammenführen.

Die drei Schauplätze sind visuell klar unterscheidbar. Für eine Vereinswebsite sollte außerdem der Offline-Cache auf den Spielpfad begrenzt werden.

## 2. Messwerte und Soll-Abgleich

### Was vorliegt

Drei datengetriebene Levels mit zwei Bossen, sechs Switches und zwei Patchfeldern je Level, zwei Gasttypen, Wagenwellen, Ergebnismenüs und lokalem Punkterekord. Classic Scripts laden die Module in Reihenfolge. Canvas zeichnet die Spielwelt in 480×270 Pixeln und auf breiten Handys mit bis zu 576 Pixeln Breite. Mobile Menüs, HUD und Tasten nutzen DOM-Elemente. Das Projekt enthält fünf prozedurale Musik-Loops, Effekte, Installationsmanifest, Service Worker und Prüfskripte. Die Grafik wird aus Pixelprimitiven gezeichnet. Registrierbare PNG-Ersatzgrafiken sind vorgesehen, die Liste ist leer. Mehrbild-Sheets für Ersatzsprites und weitere Levels sind Erweiterungsmöglichkeiten aus der README. Die README beschreibt außerdem 115–135 Sekunden als Planwert mit Sammelwegen und Begegnungen. [README · README.md:105](../README.md#L105) · [Einstieg und Ladefolge · index.html:52](../index.html#L52) · [Grafikliste · manifest.js:1](../assets/manifest.js#L1)

### Durchlauf

Chromium 153.0.8010.12 über lokalen HTTP-Server. Der Bot schickt synthetische Tastaturereignisse an die vorhandene Eingabelogik. Er treibt den originalen 60-Hz-Loop über kontrollierte `requestAnimationFrame`-Zeitstempel an, liest Weltpositionen und ändert während des Laufs weder Leben noch Bosswerte oder Positionen. Der Direktlauf hält den Bodenweg und geht im Nahkampf dichter an die Bosse heran. Der Lernlauf nimmt Switches mit Doppelsprüngen und hält mehr Abstand. Die Laufzeit ist die aktive Simulationszeit einschließlich spielbarer Wiederholungsstrecken. Die Audio-API ist in diesem beschleunigten Lauf deaktiviert. Audio und echte Eingaben wurden getrennt geprüft. [Bot-Skript](werkzeuge/bot.mjs) · [Zeit, Wegpunkte, Treffer und Wiederholungen](messungen/bot.json)

| Level | Direktlauf | Schaden / Neustarts | Lernlauf | Schaden / Neustarts | Switches im Lernlauf |
| --- | ---: | ---: | ---: | ---: | ---: |
| LAN Party Halle | 98,82 s · geschafft | 0 / 0 | 98,90 s · geschafft | 1 / 0 | 6/6 |
| Sportplatz | 105,45 s · geschafft | 3 / 0 | 106,37 s · geschafft | 3 / 0 | 6/6 |
| Lindorfy Gastro Großmarkt | 289,75 s · Zeitlimit erreicht | 77 / 15 | 110,65 s · Finale erreicht | 6 / 0 | 6/6 |
| Gesamt | 2 von 3 Levels geschafft | 80 / 15 | 315,92 s aktiv | 10 / 0 | 18/18 |

- Im Lernlauf verloren Springer vier Herzen, der Oberfan-Körper zwei, ein Läufer eines, ein Wagen im Regalgang eines und der Kassier durch Mappe und Körper je eines. Es gab keinen Grubensturz. Die Engstelle im Regalgang lag bei x≈9.696, als Hans den oberen Switch mitnahm. Der Kassier fiel bei 106,12 s. Hans erreichte das Ende mit einem Herz. [Trefferlog](messungen/bot.json) · [Tatsächlich erreichtes Finale](screenshots/bot-lernlauf-finale.png)
- Der Direktlauf wiederholte am Kassier dieselbe Folge aus Mappe und vier Körpertreffern in 15 Versuchen. Er nahm auf dem Weg zwei Springer-Treffer und am Oberfan drei Körpertreffer. Die Schleife zeigt, wie empfindlich der Kampf auf einen zu kleinen Abstand reagiert. Sie liefert wegen der festen Bot-Regel keine menschliche Ausfallquote. [Treffer und Boss-LP](messungen/bot.json)
- Die drei erfolgreichen Levelzeiten unterschreiten den unteren README-Planwert um 16,10 s, 8,63 s und 4,35 s. Der Bot kennt Gruben und Switch-Positionen und sucht keine Wege. Die ~2 Minuten und Schwierigkeit 5/10 bleiben menschliche Spieltest-Ziele. Meine vorläufige Einordnung ist Halle 3–4/10, Sportplatz 5/10 und Großmarkt 6–7/10. Ausschlaggebend sind der sichere direkte Hallenweg, die ersten Boss-Körpertreffer am Sportplatz und die geringe Reserve beim Kassier. [Zeitplanung · README.md:168](../README.md#L168) · [Laufprotokoll](messungen/bot.json)

### Eingaben, Leistung und Offline

| Profil | Stichprobe | FPS aus Frame-Abständen | P95-Frame-Abstand | Frames über 25 ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop 1280×800, 1× CPU | 185 s | 60,00 | 16,7 ms | 0 |
| Desktop 1280×800, 4× CPU-Drosselung | 14 s | 60,00 | 16,8 ms | 0 |
| 667×375 CSS-Pixel, DPR 3, 1× CPU | 14 s | 60,00 | 16,7 ms | 0 |
| 667×375 CSS-Pixel, DPR 3, 4× CPU-Drosselung | 14 s | 60,00 | 16,7 ms | 0 |

Leistungsprofil in der laufenden Kassier-Arena. Hans stand für konstante Last an x≈11.380 mit instrumentiertem Trefferschutz. Der Boss blieb aktiv. Die Messung verwendet echte Browserzeit und Frame-Abstände aus `requestAnimationFrame`. Der Qualitätsmodus blieb in allen Läufen auf Standard. Im 185-s-Lauf lagen die JS-Heap-Stichproben bei 2,48–3,23 MiB, mit 3,15 MiB am Ende und 2,31 MiB nach erzwungener Garbage Collection. DOM-Knoten gingen von 305 über 308 auf 274 zurück. Die Reihe zeigt im JS-Heap über diese Dauer keinen stetigen Anstieg. GPU-Speicher, Audio-Puffer außerhalb des Heaps und Laufzeit auf schwacher Hardware sind damit offen. [Rohdaten](messungen/leistung.json)

- Echte Leertasten-Eingaben ergaben 24,2 Pixel für einen kurzen Sprung (55 ms gehalten), 42,8 für einen vollen Sprung (320 ms) und 85,5 für den Doppelsprung. Bei den drei Proben vergingen vom Tastaturereignis im Browser bis zur ersten gemessenen Bewegung 12,4–12,5 ms. Das ist Browserzeit bis zum nächsten Abtasten des Spielzustands. A/D, Ducken, Kabel, Pause und Menüwechsel reagierten. `Pfeil hoch + X` schlug nach oben und hob Hans gleichzeitig vom Boden ab. [Eingabeprotokoll](messungen/eingabe-offline.json)
- Echte Chromium-Touchkontakte funktionierten bei 667×375, 932×430, 568×320 und 640×280. Halten von rechts, Sprung und Kabel mit drei Fingern, Doppelsprung, Hochschlag im Stand und Abbruch eines Kontakts waren erfolgreich. Die sichtbaren Tasten und Formfelder im Pause-Test lagen innerhalb des Viewports und waren mindestens 48×48 CSS-Pixel groß. Im Hochformat stand die Simulationszeit still. Das API-Protokoll erfasste 12-ms-Vibrationsanfragen. [Eingabeprotokoll](messungen/eingabe-offline.json) · [Kompakte Pause](screenshots/pause-640x280.png)
- Der Desktop startete und lief ohne Netz per `file://`. Der HTTP-Start lud keine externen Ressourcen und blieb nach Service-Worker-Installation offline spielbar. Die Bildmatrix, Leistungsmessung und Tastatur-/Touch-Tests meldeten 0 Seiten- oder Konsolenfehler und 0 Warnungen. Im Bot erschienen zwei erwartete Warnungen, weil die Worker-Registrierung für diesen Test ausdrücklich blockiert war. Der separate Hosting-Gegentest reproduzierte einen fehlgeschlagenen Offline-Aufruf nach Versionswechsel in einem anderen Unterordner. [Offline und Konsole](messungen/eingabe-offline.json) · [Bot-Konsole](messungen/bot.json) · [Hosting-Gegentest](messungen/randfaelle.json)
- Neu gelaufen sind alle drei Geometrieprüfungen, 15/15 Mechaniktests und 14/14 Großmarkt-Tests. Die Geometrieprüfung findet alle 13 Gruben mit maximal 64 Pixeln, sechs erreichbare Switches je Level und zwei Checkpoints je Level. Die mitgelieferten Browser-Suiten liefen in einer temporären Kopie erneut durch. Ergebnis sind 42/42 Desktop-, 140/140 Mobile- und 19/19 Laufzeitprüfungen ohne gemeldete Fehler. Darunter waren gesperrter Speicher, dauerhaft gespeicherte Touch-Optionen, Hintergrundpause, 30–120-Hz-Zeitstempel und API-Stubs für Wake Lock und Vollbild. Der separate Aufwandstest im Markt bei 915×412 und 4× CPU-Drosselung ergab 60,24 FPS bei rund 5 s und 0,63 ms durchschnittliche Zeit pro Update plus Render im synthetischen 180-Schritte-Lauf. [Geometrie](messungen/check-levels.log) · [Mechanik](messungen/test-mechanics.log) · [Großmarkt](messungen/test-market.log) · [Desktop-Suite](messungen/repo/browser-results.json) · [Mobile-Suite](messungen/repo/mobile-results.json) · [Laufzeit-Suite](messungen/repo/mobile-runtime-results.json)

### Bildmatrix und Vorgaben

130 frische Screenshots in fünf Ansichten. Die Matrix zeigt Titel, Steuerung, mehrere Positionen je Level, beide Bossphasen und Projektile im Flug, erste und zweite Pause, Spielende, beide Level-Abschlüsse und Finale. In den Hochformaten ist bei laufendem Level einschließlich Bosskampf der vorgesehene Drehhinweis zu sehen. Für reproduzierbare Aufnahmen setzt das Szenenskript Positionen, Phase oder Menüzustand gezielt. Nur die eigentliche Bot-Endaufnahme belegt einen durchgehenden Sieg. [Bildübersicht](screenshots/index.html) · [Aufnahmeparameter](messungen/bildmatrix.json)

| Vorgabe | Befund |
| --- | --- |
| Fiktiv, Titel und Deutsch | Titel exakt. Gezeichnete Spielfiguren, fiktiver Großmarkt und lokale Pixel-Icons. Keine Fotos oder erkennbaren fremden Logos in den geprüften Ansichten. Deutsch dominiert. Sichtbare Anglizismen wie „Game Over“, „Highscore“ und „Touch-Steuerung“ weichen bei strenger Auslegung von der Vorgabe ab. [Spiel vorbei](screenshots/desktop/spiel-vorbei.png) · [Titel](screenshots/desktop/titel.png) |
| Warm, flach, zentrale Palette | Holz, Creme, Beton und Orange `#f8ab2d`, mit Hellblau und Grün im Sportplatz. Keine großen Verläufe, Scanlines oder Leuchteffekte im Spielbild. Titel und normale Hallenszene hatten im Pixeltest keine Fremdfarben. Die stabile Desktop-Pause enthielt in der Stichprobe 45.194 von 129.600 Pixeln außerhalb der Palette durch Alpha-Mischung. CSS- und Manifestfarben werden zusätzlich gepflegt. [Pixelprobe](messungen/eingabe-offline.json) · [Palette · palette.js:5](../js/palette.js#L5) · [Menüüberblendung · main.js:250](../js/main.js#L250) |
| Tastatur, Touch und Sprunggefühl | Bewegung, Sprung, Doppelsprung, variable Höhe, Ducken und beide Schlagrichtungen vorhanden. Coyote-Time und Puffer nominal je 100 ms, durch Mechaniktests abgesichert. Unterschiede und Zielkonflikte siehe UX-02. [Hans · hans.js:72](../js/entities/hans.js#L72) · [Mechanik](messungen/test-mechanics.log) |
| Herzen und Sammeln | Fünf Herzen, Pizza heilt oder gibt bei vollen Herzen 200 Punkte, Bier 100, Switch 250, Satzbonus 1.000. Patchfelder und Erhalt der bereits gesammelten Objekte nach einem Fehlversuch sind implementiert. [Punkte und Bonus · items.js:7](../js/entities/items.js#L7) · [Wiederholung · main.js:48](../js/main.js#L48) |
| Gegner und Bosse | Läufer und Springer sprechen, ein Kabeltreffer macht Gäste harmlos. Sie weinen, laufen weiter und geben keine Punkte. Oberfan und Kassier haben wie in der README beschrieben 8 bzw. 10 Trefferpunkte, zweite Phasen und reflektierbare Projektile. [Gäste · enemies.js:8](../js/entities/enemies.js#L8) · [Oberfan · boss.js:15](../js/entities/boss.js#L15) · [Kassier · cashier.js:23](../js/entities/cashier.js#L23) |
| Dauer und Fairness | Der Lernlauf belegt alle drei Ziele. Markt hat die engste Lebensreserve. Die Schadensursachen zeigen konkrete Stellen zur Nachprüfung, siehe UX-01, BAL-01 und LD-01. |
| Easter Eggs | Je ein exakter Eintrag für WLAN und Montag ausschließlich in der Halle, für die kalten Nächte ausschließlich am Sportplatz. Das dortige Schild hat Holzfarben und verwendet den Typ `sign`. Die zusätzliche Speisekarte aus der README liegt einmal im Markt. Erste und zweite Pause zeigten den exakten Spruch bzw. „Pause“. Der Zähler wird pro Levelstart gesetzt und überlebt einen Patchfeld-Neustart laut Code. [Halle · level1.js:69](../js/levels/level1.js#L69) · [Sportplatz · level2.js:60](../js/levels/level2.js#L60) · [Großmarkt · level3.js:60](../js/levels/level3.js#L60) · [Pause · main.js:43](../js/main.js#L43) |
| Offline, Desktop und Mobile | `file://` und HTTP-Offline in Chromium bestanden. Bedienung auf emulierten Handys geprüft. Hochformat bietet Menüs und unterbricht die Spielwelt. Ein Vereins-Unterpfad funktioniert für eine Installation. Das Nebeneinander von zwei Versionen und fremde Seiten unter dem Spielpfad verursachen Fehler, siehe TECH-01. [Offline](messungen/eingabe-offline.json) · [Unterpfade](messungen/randfaelle.json) |

## 3. Befunde und Vorschläge

Aufwand **S** für eine kleine lokale Änderung, **M** für Änderungen in mehreren Komponenten mit Gerätetests, **L** für Gestaltung oder Balancing über mehrere Levels. Nutzen **3** wirkt auf Bedienbarkeit, Fairness oder Stabilität, **2** verbessert einen wiederkehrenden Teil des Spiels, **1** ist Feinschliff. Die Einstufung ist eine Schätzung.

### UX-01 · Mobile UI · Wagenwarnung und Bossleiste freihalten

**Beobachtung · Messung und Code** Die Bodenwarnung überlappt die Sprungtaste bei 667×375 um 94×33,3 und bei 932×430 um 94×38,2 CSS-Pixel. Bei 667×375 belegt der zweizeilige Kassier-Hinweis im Canvas y=48 bis 92 und überdeckt die komplette Bossleiste bei y=69 bis 88. Bei 932×430 endet der einzeilige Hinweis bei y=68. Wagenwarnungen werden auf dem Canvas am rechten Rand gezeichnet. Die Touch-Tasten liegen darüber im DOM. [Kompakte Wagenwarnung](screenshots/warnung-667x375.png) · [Breite Wagenwarnung](screenshots/warnung-932x430.png) · [Kassier](screenshots/kassier-hud-667x375.png) · [Rechtecke](messungen/randfaelle.json) · [Renderreihenfolge · main.js:180](../js/main.js#L180)

**Wirkung** Hans muss springen, während der Daumenbereich die Warnung verdeckt. Der Lebensbalken ist beim Einstieg in den Kassierkampf je nach Breite für bis zu drei Sekunden verborgen.

**Vorschlag** Variante A. Unter dem mobilen HUD einen festen Meldungsbereich für die beiden Spuren vorsehen. Zeige je Spur Wagen-Symbol, Pfeil und Namen in mindestens 14 CSS-Pixeln. Lass die Spurmarke optional im Spielbild folgen. Nutze denselben oberen Platz in Arenen für Boss-LP, da dort keine Wagen aktiv sind. Verschiebe erklärende Texte in einen eigenen Bereich oder kürze sie auf eine Zeile. Prüfe beide Händigkeiten, Deckkraft und Tastengröße 0,85–1,30. Die Warndauer pro Wagen bleibt mindestens eine Sekunde.

**Aufwand S · Nutzen 3 · Risiko** Ein größerer HUD-Bereich kann Plattformen oder Kopfbereiche verdecken. Prüfkriterium sind überlappungsfreie Rechtecke auch bei zwei Warnungen und ohne Ton. [Mockup A/B](mockups/index.html#UX-01)

### BAL-01 · Balance · Bossangriffe vorhersagbar machen und Abstand zurückgeben

**Beobachtung · Messung und Code** Der Direktbot scheitert beim Kassier immer wieder mit vier aufeinanderfolgenden Körperkontakten nach einem Mappentreffer. Sein Anlaufabstand trägt zu der Schleife bei. `Hans.hurt()` stößt Hans gegen seine Blickrichtung. Wer beim Wegdrehen getroffen wird, kann dadurch in den Angreifer zurückgestoßen werden. Der Oberfan wirft nach Timer ohne eigene Wurfpose. Beim Kassier liegt die 0,45-s-Wurfanzeige im selben Zeichenblock wie sein blinkender Körper und kann während der Trefferimmunität ausfallen. Reflektierte Mappen behalten ihre Grundform und Farben. [Trefferlog](messungen/bot.json) · [Rückstoß · hans.js:103](../js/entities/hans.js#L103) · [Oberfan · boss.js:19](../js/entities/boss.js#L19) · [Ball im Flug](screenshots/desktop/02-oberfan-ball-im-flug.png) · [Mappen im Flug](screenshots/kompakt-quer/03-kassier-mappen-im-flug.png) · [Wurfzeichen · cashier.js:88](../js/entities/cashier.js#L88)

**Wirkung** Der körpernahe Kampf kostet besonders viele Herzen, und die sichere Antwort ist aus der Zeichnung schwer abzuleiten. Der Lernlauf zeigt, dass die Arena mit passendem Abstand und Timing zu schaffen ist.

**Vorschlag** Variante A. Übergib bei Körper- und Projektiltreffern die Quellposition an `hurt` und stoße Hans von ihr weg. Lass das Wurfzeichen 0,45–0,60 s vollständig sichtbar, auch in Schutzphasen. Der Oberfan holt mit Ball und Ausrufezeichen aus. Der Kassier zeigt bei zwei Würfen zwei Mappenstriche. Zeichne nach Reflexion einen hellen Richtungspfeil am Projektil. Zeige die Phasen und verbleibenden Treffer als Segmente. Prüfe mit beiden Bot-Stilen sowie Einsteigern, bevor Trefferzahlen oder Geschwindigkeit neu justiert werden.

**Aufwand M · Nutzen 3 · Risiko** Mehr Distanz und Vorwarnzeit können beide Bosse stark vereinfachen. Erst die Lesbarkeit und die Richtung des Rückstoßes ändern, danach Kontakt- und Projektiltreffer getrennt auswerten. [Mockup A/B für beide Bosse](mockups/index.html#BAL-01)

### UX-02 · Spielgefühl · Seitliches Ziehen, Ducken und Hochschlag entkoppeln

**Beobachtung · Messung und Code** Ein Stickzug um +45 px nach rechts und +15 px nach unten löst in allen vier Testgrößen zugleich „rechts“ und „ducken“ aus. Die gemessene Laufgeschwindigkeit lag nach 145 ms bei rund 46 px/s. Die Zielgeschwindigkeit beim Ducken beträgt 48 statt 120 px/s. Tastatur-„Oben“ setzt bereits beim Drücken einen Sprungimpuls. Mit Touch ist der Hochschlag im Stand möglich. Ein engerer geduckter Schadensbereich gilt nur gegen Gäste. Bosse, Mappen und Wagen vergleichen weiter mit dem vollen Körper. [Mehrfingertest](messungen/eingabe-offline.json) · [Stick-Achsen · input.js:64](../js/input.js#L64) · [Sprung und Ducken · hans.js:75](../js/entities/hans.js#L75) · [Gäste-Hurtbox · enemies.js:25](../js/entities/enemies.js#L25) · [Mappen-Kollision · cashier.js:45](../js/entities/cashier.js#L45)

**Wirkung** Wenig vertikaler Daumendrift bremst unbeabsichtigt und erschwert Anläufe. Wer am Rechner vor einem Tisch nach oben peitschen will, springt dabei. Die geduckte Zeichnung vermittelt einen Schutzbereich, der je nach Gegnerart unterschiedlich funktioniert.

**Vorschlag** Variante A. Vertikalen Sticksektor erst aktivieren, wenn der vertikale Ausschlag größer als der horizontale ist und die bestehende Totzone übersteigt. Mit Hysterese die einmal gewählte Richtung erst beim klaren Wechsel freigeben. Den aktiven Sektor mit Pfeil kennzeichnen. Auf Tastatur eine reine Zieltaste wie `U` zusätzlich anbieten. Bisherige Sprungbelegungen weiter unterstützen. Für die anschließende Konsistenzprüfung `hurtBox()` für Gäste und Projektilschaden gemeinsam verwenden. Der geduckte Bereich soll eine sichtbar über den Kopf fliegende Mappe passieren lassen. Wagen bleiben durch ihre Bodenposition eine Sprungaufgabe. Den Tipp am ersten Tisch und das Steuerungsmenü auf dieselben Eingaben bringen.

**Aufwand M · Nutzen 3 · Risiko** Sektorwahl kann absichtliches diagonales Zielen einschränken. Die neue Trefferbox ändert das Timing in Arenen. Testfälle sind leichter Drift, gezieltes Ducken, stehender Hochschlag, laufender Sprung plus Kabel und Kontaktabbruch. [Mockup A/B für Hochschlag und Ducken](mockups/index.html#UX-02)

### LD-01 · Level-Design · Wiederkehrende Laufabschnitte als Etappen gestalten

**Beobachtung · Messung und Code** Halle und Sportplatz haben je 14 ähnlich aufgebaute Plattformgruppen und dieselbe Grubenbreite. Der Bodenweg war im Direktlauf in der Halle schadensfrei. Der Lernbot nimmt mit kurzen Doppelsprüngen alle sechs Switches pro Level und bleibt trotzdem unter 115 s. In Level 2 und 3 liegen 6.500 Weltpixel zwischen den beiden Patchfeldern. Das waren im Lernlauf 54,25 bzw. 54,43 s. Die Wagenreihen und Regalspur im Markt unterscheiden sich spielerisch stärker. Dort traf die obere Spur bei x≈9.696, während Hans einen Switch nahm. [Bot-Daten](messungen/bot.json) · [Halle in der Mitte](screenshots/desktop/01-halle-mitte.png) · [Hallen-Gruppen · level1.js:15](../js/levels/level1.js#L15) · [Sportplatz-Gruppen · level2.js:14](../js/levels/level2.js#L14) · [Marktspuren · level3.js:20](../js/levels/level3.js#L20)

**Wirkung** Zwischen gut erkennbaren Motiven ähnelt sich die Tätigkeit über längere Zeit. Wer am hinteren Ende der langen Strecke scheitert, wiederholt viel Weg. Ob der obere Sammelweg ein eigener Entschluss ist, hängt bisher vor allem von der Höhe des Objekts ab.

**Vorschlag** Variante A. Halle in Einstieg, Doppelsprung-Übung und einen markanten optionalen Tischabzweig teilen. Platziere pro Etappe eine eigene Silhouette in der Kulisse und eine erkennbare Rückkehr auf den Boden. Im Sportplatz eine Bank als sichere Vorbereitung für den ersten Sprung und eine freie Zone zum Üben der Ballreflexion einbauen. Teste im Markt einen Vorplatz vor dem oberen Wagenswitch und sichtbare Abgänge. Prüfe ein zweites reguläres Patchfeld bei etwa x=8.000 und einen eigenen Arena-Rücksetzpunkt bei etwa x=10.500 als Ersatz für den langen Sprung im Checkpoint-Abstand. Validiere alle Kanten mit der vorhandenen Geometrieprüfung. Für 115–135 Sekunden bei Erstspielern zusätzlichen Inhalt vorsehen, etwa einen kurzen Sammelumweg oder eine neue Sprungaufgabe.

**Aufwand L · Nutzen 3 · Risiko** Mehr Aufgaben können die hohe Spitze am Kassier vorbereiten oder den Mittelteil unnötig verlängern. Die Varianten zuerst in je einer Etappe mit menschlichen Laufzeiten und Fehlversuchen abgleichen. [Mockup A/B für alle drei Orte](mockups/index.html#LD-01)

### UX-03 · Menüs · Sichtbaren Fokus und Tastaturaktion zusammenführen

**Beobachtung · Messung und Code** Auf einem emulierten Touchgerät wurde der native Fokus im Titel gezielt auf „Steuerung“ gesetzt. Ein echtes Enter startete das Spiel, weil die interne Auswahl auf Start blieb. Der globale Keydown verhindert die Standardaktion auf Buttons. Desktop-Menüs sind Canvas-Zeichnungen. Der erste Tab-Fokus landet auf dem Canvas, dessen CSS die Kontur abschaltet. Das mobile Pausenmenü war in den geprüften Formaten vollständig sichtbar. [Fokusprobe](messungen/eingabe-offline.json) · [Globaler Tastenhandler · input.js:33](../js/input.js#L33) · [Canvas-Fokus · style.css:5](../css/style.css#L5) · [Menüaktionen · main.js:86](../js/main.js#L86)

**Wirkung** Tastatur und sichtbarer Fokus können verschiedene Ziele meinen. Das betrifft Hybridgeräte und Nutzer, die durch Menüs tabben, besonders beim unbeabsichtigten Start oder Verlassen einer Runde.

**Vorschlag** Variante A. Dieselben semantischen Buttons für Desktop- und Touch-Menüs verwenden und den Pixelstil per CSS beibehalten. Bei fokussierten Buttons native Enter- und Leertastenaktion ausführen. Pfeile bewegen den sichtbaren Fokus. Beim Eintritt soll die erste Aktion erreichbar sein, bei Rückkehr der auslösende Button. Den Fokus durch Rahmen und Pfeil kennzeichnen. In der Pause „Weiter“, „Steuerung“ und „Zum Titel“ als Aktionen von „Ton“, „Bedienung“ und „Bewegung“ trennen. Der erste Pausenspruch bleibt vollständig erhalten. Titel und Menüs sollen vergrößerbar sein. Zoombegrenzung nur dort anwenden, wo Pointer-Spielgesten sie tatsächlich benötigen.

**Aufwand M · Nutzen 3 · Risiko** Beim Wechsel zwischen Touch- und Tastaturmodus können alte Tastenzustände oder Doppelaktivierungen auftreten. Regression mit Tab, Umschalt-Tab, Enter, Leertaste und Pfeilen auf beiden Profilen. [Mockup A/B für Titel und Pause](mockups/index.html#UX-03)

### ART-01 · Art Direction · Laufzone beruhigen und Rollen an Silhouetten erkennen

**Beobachtung · Screenshot und Code** Hallenfenster, Spielfeld und Lagerregale trennen die Orte mit vorhandenen Parallaxebenen. Im Markt konkurrieren Regaletiketten, Preisschilder, bewegliche Wagen und orange Staplerdetails um Aufmerksamkeit. Hans bleibt dank Brille, Kappe und Orange erkennbar. Bei Gästen sind die Rollen in Halle, Platz und Markt unterschiedlich leicht zu unterscheiden. Auf dem Sportplatz zeichnen sich Springer und Läufer beide als `fan`, im Markt beide als `customer`. Der Hintergrund und Figuren verwenden bereits `HN.P`, Menüüberblendung und CSS erzeugen zusätzliche Farben. [Großmarkt](screenshots/desktop/03-markt-speisekarte.png) · [Sprite-Auswahl · enemies.js:29](../js/entities/enemies.js#L29) · [Parallax · sprites.js:275](../js/sprites.js#L275) · [CSS-Farben · style.css:1](../css/style.css#L1)

**Wirkung** Ein Sprunggegner sieht im Markt oder am Platz zunächst wie ein Läufer aus. In der dicht gezeichneten Laufzone lässt sich Dekor schlechter von Spielobjekten trennen. Die Farbvorgabe ist in Menüs nur teilweise erfüllt.

**Vorschlag** Variante A. Regale in der Laufzone auf wenige helle Werte und weniger Etiketten reduzieren. Vordergrundplattformen und Grubenkanten mit heller Auftrittskante und dunkler Außenkontur markieren. Springer je Schauplatz mit charakteristischer Kopfform und kurzem Ausholen unterscheidbar machen. Der Läufer behält z. B. die Einkaufsliste. Orange vorrangig für Hans, interaktive Signale und Vereinsmotive nutzen. Die Menühinterlegung aus festen Palettenstufen oder als deckende Fläche zeichnen und die DOM-Farben aus denselben benannten Werten ableiten. Test mit Pixelprobe und Graustufen.

**Aufwand M · Nutzen 2 · Risiko** Zu wenig Dekor schwächt die Lagerhallenwirkung. Zuerst nur die Laufzone entschärfen und auf 1× sowie 2× vergleichen. [Mockup A/B](mockups/index.html#ART-01)

### TXT-01 · Humor und Texte · Beschwerden seltener und an ihren Ort binden

**Beobachtung · Code und Screenshot** Die Listen mit 8, 7 und 7 Beschwerden haben Ortsbezug, etwa „Mein Ping ist 999!“, „Wo ist mein Handtuch?“ und „Meine Kühlkette!“. Die Auswahl läuft zyklisch und kann denselben Gast erneut sprechen lassen. Der Kassier ist auf „Zu teuer!“ festgelegt, mit 2,5 s Dauer und 2,9 s bis zur nächsten Auswahl. Während eines langen Kampfs bleibt daher wenig Pause zwischen denselben Worten. Die Box ist cremefarben und ein einzelner Text wird automatisch umbrochen. Das Nacht-Schild hat das richtige Zitat, ist aber ein breites `sign` mit zwei Textzeilen oben. [Kassier-Blase](screenshots/kompakt-quer/03-kassier.png) · [Schild](screenshots/desktop/02-sportplatz-kalte-naechte.png) · [Sprechblasen · bubbles.js:6](../js/entities/bubbles.js#L6) · [Textlisten · level3.js:59](../js/levels/level3.js#L59)

**Wirkung** Die ortsbezogenen Sprüche stützen den Vereinsabend. Häufige Wiederholung nimmt der Pointe Raum und kann eine Wurfankündigung überdecken. Das lange Fundstück ist bei Bewegung und auf schmaler Darstellung anspruchsvoll zu lesen.

**Vorschlag** Variante A. Einen Spruch pro Gast und Annäherung, ohne unmittelbare Wiederholung aus der gleichen Liste. Den Kassier einmal bei Annäherung und mit eigener Zeile beim Phasenwechsel sprechen lassen. Während Wurfzeichen und Warnmeldungen unterbrechen oder verschieben. Die Blase an Figur und freie Bildschirmfläche klemmen, den Pfeil bei Seitenwechsel mitführen und kurze Texte auf Handys in gut lesbarer Größe testen. Das Nacht-Schild einmalig als Holzschild mit zwei Pfosten und drei geplanten Zeilen rendern. Den Wortlaut, die Fundorte und die Anzahl aller Easter Eggs beibehalten.

**Aufwand S · Nutzen 2 · Risiko** Weniger Dialog kann zu stillen Passagen führen. Pro Etappe wenigstens eine Beschwerde beim normalen Lauftempo prüfen. [Mockup A/B für Blase und Schild](mockups/index.html#TXT-01)

### A11Y-01 · Barrierefreiheit · Bewegung und Kontrast als Spieloption behandeln

**Beobachtung · Messung und Code** Creme auf Ink erreicht 13,32:1, Ink auf Orange 7,89:1. Rot gegen Holz in der Bossleiste liegt bei 1,15:1, Rot gegen Spielfeldgrün bei 1,49:1. Dunkelorange auf Creme erreicht 3,33:1, dunkle Schrift auf hellem Holz 4,33:1. Die Graustufenprobe zeigt, dass die kleine Bossfüllung schwach vom leeren Bereich abgesetzt ist. Herzen haben durch gefüllt/leer bereits eine zweite Codierung. Bei Schutz wird Hans phasenweise vollständig ausgeblendet. Kameraerschütterung und Blinken haben keinen Schalter. Es gibt eine Haptik-Einstellung und Touch-Spiegelung, aber keine freie Tastaturbelegung. [Kontrastdaten](messungen/kontrast.json) · [Farbprobe](screenshots/kontrast-treffer-farbe.png) · [Graustufen](screenshots/kontrast-treffer-graustufen.png) · [Kamerawackeln · main.js:142](../js/main.js#L142) · [Blinken · hans.js:109](../js/entities/hans.js#L109)

**Wirkung** Bei eingeschränkter Rot-Grün-Unterscheidung hilft der Farbwechsel in der Bossleiste wenig. Wer auf Wackeln oder Blinken empfindlich reagiert, kann den Effekt nicht gezielt reduzieren. Eine verschwindende Hauptfigur erschwert außerdem das Timing nach einem Treffer.

**Vorschlag** Variante B. Profil „Ruhige Anzeige“ unter Bewegung speichern und erstmals aus der Systempräferenz für reduzierte Bewegung ableiten. Es deaktiviert Kamerawackeln, beruhigt animierte Kulisse und zeichnet Hans während der Schutzzeit sichtbar mit statischer Randmarke. Verwende auch in der normalen Anzeige gefüllte und gerahmte Bosssegmente und kurze Statuswörter für aktive Patchfelder. Biete eine dokumentierte alternative Belegung und als zweite Ausbaustufe remappbare Aktionen mit Konfliktanzeige. Prüfe Kontrast von Text und Symbolen bei 1×, 2× und mobiler Zielgröße.

**Aufwand M · Nutzen 2 · Risiko** Weniger visuelle Bewegung kann den Treffer weniger spürbar machen. Die statische Kennzeichnung muss Schaden und Schutz getrennt zeigen. [Mockup A/B für Einstellung und Treffer](mockups/index.html#A11Y-01)

### AUD-01 · Audio · Lautstärken speichern und die Wagenwarnung prüfbar machen

**Beobachtung · Code und Laufzeit** Fünf 64-Achtel-Loops bei 132, 120, 158, 138 und 176 BPM ergeben rund 14,5, 16,0, 12,2, 13,9 und 10,9 s pro Wiederholung. Der Kassier variiert die Bossmelodie. Musik nutzt Rechteckmelodie, Dreieckbass, Akkorde und kurze Perkussion. Effekte und Jingles sind getrennt. Der Masterwert ist 0,70, die Musikregler stehen standardmäßig auf 0,32 am Desktop und 0,22 mobil, Effekte auf 0,62. Der nominelle Effekt-Bus hat damit rund den 1,94- bzw. 2,82-fachen Gain des Musik-Busses. Die vier Radschläge nutzen Noise-Peaks 0,085/0,067 plus Ton bis 0,035. Bei Boss-Treffer sind gleichzeitig 0,13 Ton plus 0,14 Rauschen angesetzt. Diese Werte betreffen Hüllkurven und erlauben keine Aussage über wahrgenommene Lautheit. Mobiles Audio startete nach dem ersten Tippen. Pegel und Mute werden zur Laufzeit gehalten. [Stücke · audio.js:15](../js/audio.js#L15) · [Mix · audio.js:143](../js/audio.js#L143) · [Wagen und Treffer · audio.js:223](../js/audio.js#L223) · [Gestenprobe](messungen/eingabe-offline.json)

**Wirkung** Mehrere Loops unterscheiden die Orte im Aufbau, wiederholen sich innerhalb eines Levels aber häufig. Ob ein Radschlag durch die Musik und einen kleinen Lautsprecher verständlich bleibt, muss jemand hören. Nach Neuladen müssen Regler erneut gesetzt werden.

**Vorschlag** Variante A. Pegel und Mute lokal mit Speicher-Fallback ablegen. Im Tonmenü einen Testknopf für genau das Wagensignal anbieten, mit wiederholbarer kurzer Musikprobe im selben Pegel. Erst nach Hörvergleich die Warnung anheben oder Musik für den ersten Radschlag kurz absenken. Die visuelle Spurwarnung bleibt parallel aktiv.

**Aufwand S · Nutzen 2 · Risiko** Eine lautere Warnung kann bei Wagenreihen aufdringlich wirken. Hörprobe bei normaler und niedriger Lautstärke mit Handylautsprecher und Kopfhörer. [Mockup A/B](mockups/index.html#AUD-01)

### UI-04 · Abschluss und Wiederspielwert · Sichtbar machen, was in dieser Runde gelang

**Beobachtung · Screenshot und Code** Levelende und Finale haben passende Pointen und klare Weiter-Aktionen. Die Desktop-Anzeige zeigt Gesamtpunkte, Rekord und Switch-Bonus, mobil fehlt die Bonuszeile. „Game Over“ und „Highscore“ sind prominent. Der Rekord wird bereits beim Einsammeln gespeichert. Im Lernlauf kamen 5.600, 5.500 und 5.200 Punkte zusammen. Der Direktlauf sammelte in der Halle 3.400 Punkte ohne Switches. [Abschluss](screenshots/desktop/02-level-geschafft.png) · [Mobiler Abschluss](screenshots/kompakt-quer/02-level-geschafft.png) · [Ergebnislogik · main.js:238](../js/main.js#L238) · [Mobiles Ergebnis · mobile.js:74](../js/mobile.js#L74)

**Wirkung** Der Grund für den Wert eines Umwegs wird erst beim Bonus deutlich. Auf der Abschlussseite ist kaum sichtbar, ob gute Orientierung, wenige Treffer oder der Switch-Satz für die Runde ausschlaggebend waren.

**Vorschlag** Variante A. Levelpunkte als Differenz zum Startwert, Switches mit Bonus, aktive Zeit und Anzahl der Patchfeld-Neustarts zeigen. Spielende mit „Spiel vorbei“ und „Noch einmal“ lokalisieren. Den nächsten Ort als Hauptaktion lassen. Im Finale die drei Etappen und den lokalen Punkterekord zusammenfassen. Später einen kurzen „Level üben“-Einstieg nach Freischaltung anbieten. Übung und Rekordlauf getrennt erfassen, damit beliebige Wiederholungen den Gesamtpunktestand nicht erhöhen. Der Sammelweg bietet damit einen lokalen Wiederspielanreiz, der zu den sechs Switches passt.

**Aufwand M · Nutzen 2 · Risiko** Zeitwerte können aus dem Feierabendspiel ungewollt ein Rennen machen. Die beste Zeit als optionalen persönlichen Wert behandeln und die Ergebnisse auf kleinen Geräten mit umgebrochener Bonuszeile prüfen. [Mockup A/B für alle Ergebnismenüs](mockups/index.html#UI-04)

### TECH-01 · Hosting · Service-Worker-Cache auf den Spielpfad begrenzen

**Beobachtung · Reproduktion und Code** Ein lokaler Test installierte A unter `/verein/a/`. Offline-Neuladen gelang. Online lieferte Navigation zu `/verein/a/kontakt.html` trotzdem den Spieltitel, während `fetch()` den echten Kontaktseiten-Text erhielt. Danach installierte der Test dieselbe Anwendung mit geänderter Worker-Version unter `/verein/b/`. Deren Aktivierung entfernte den Cache von A. A schlug beim nächsten Offline-Aufruf mit `net::ERR_FAILED` fehl. Die Testserver-Variante änderte nur den Versionsstring in der ausgelieferten Antwort. [Hosting-Reproduktion](messungen/randfaelle.json) · [Worker-Cleanup und Fallback · service-worker.js:29](../service-worker.js#L29)

**Wirkung** Vorschau und veröffentlichte Fassung unter derselben Domain können sich gegenseitig den Offline-Cache löschen. Eine Inhaltsseite innerhalb des Worker-Scopes kann online das falsche Dokument liefern.

**Vorschlag** Cache-Präfix aus eindeutigem Spielpfad bzw. Scope und Version bilden. Beim Aktivieren nur ältere Caches desselben Scopes entfernen. Die gecachte Startseite nur für den Spielordner und `index.html` ausliefern. Andere Navigationen im Scope an das Netzwerk durchreichen. Auf der Vereinswebsite den gesamten Spielordner als dedizierten Unterordner bereitstellen und den Link dorthin setzen. Prüfung mit zwei Unterordnern, zwei Versionen und einer benachbarten Inhaltsseite.

**Aufwand S · Nutzen 3 · Risiko** Bei der Migration können ältere Worker kurz aktiv bleiben. Einen alten und einen neuen Client sowie die bisherige Offline-Installation beim Aktualisieren prüfen.

### TECH-02 · Technik · Spielläufe und Browserprüfungen reproduzierbar bündeln

**Beobachtung · Code und Prüfungen** Leveldaten, Entitäten und Physik sind separat, weshalb die geometrischen Prüfungen und der Bot an vorhandenen Regeln ansetzen konnten. `main.js` bündelt Zustandswechsel, Kamera, Zeichnen, DOM und Audioaufrufe. Menütexte und Reihenfolge werden an mehreren Stellen beschrieben. Die mitgelieferten Browserprüfungen sind auf zwei Treiber verteilt und schreiben in `tests/`. Der Offline-Shell-Pfadbestand und der Versionsstring werden im Worker manuell gepflegt. Die Leistungsmessung rechtfertigt keine Optimierung der Physikschleife. [Spielschleife · main.js:296](../js/main.js#L296) · [Desktop-Tests · browser-smoke.mjs:1](../scripts/browser-smoke.mjs#L1) · [Mobile Tests · mobile-smoke.mjs:1](../scripts/mobile-smoke.mjs#L1) · [Offline-Liste · service-worker.js:8](../service-worker.js#L8)

**Wirkung** Ein neues Level oder ein neuer Menüpfad kann an mehreren Stellen unvollständig angeschlossen werden. Tests, die nur eine Szene setzen, entdecken Timing- und Übergangsfehler zwischen Checkpoints und Bossen schwerer.

**Vorschlag** Einen einzigen lokalen Prüfaufruf mit Zielordner für neue Ergebnisse dokumentieren. Die drei Node-Prüfungen, Desktop- und Touch-Smoke, ein vollständiger Bot-Lauf und die Pfadprüfung aus TECH-01 gehören hinein. Mindestens einen Test je Modus mit realen Eingaben beibehalten. Bei Änderungen an Menüs Zustandsdaten einmal definieren und für Canvas bzw. DOM ableiten, solange beide Oberflächen existieren. Beim Release die Worker-Shell gegen alle von `index.html` referenzierten Dateien prüfen. Neue Leveldaten vor dem Rendering auf Namen, Ziel, Bossart und Objekt-IDs validieren.

**Aufwand M · Nutzen 2 · Risiko** Ein großer Umbau der Main-Datei hätte wenig unmittelbaren Spielnutzen. Die Vereinheitlichung an konkrete Menü- oder Release-Änderungen koppeln und den Offline-Einstieg weiter in Chromium prüfen.

## 4. Priorisierte Liste

| Gruppe | Reihenfolge | Warum in dieser Reihenfolge |
| --- | --- | --- |
| Quick Wins | UX-01 → TECH-01 → TXT-01 → AUD-01 | Verdeckte Warnung zuerst, dann Vereins-Hosting absichern. Dialog und Regler sind klein genug für getrennte Änderungen. |
| Mittlere Maßnahmen | BAL-01 → UX-02 → UX-03 → A11Y-01 → ART-01 → UI-04 → TECH-02 | Zuerst Kampf, Eingabe und Navigation. Danach Wahrnehmbarkeit, visuelle Trennung, Ergebnisauswertung und Prüfablauf. |
| Größere Vorhaben | LD-01 | Etappen und Patchfelder levelweise umbauen. Ergebnisse aus Boss- und Eingabeänderungen in die Zeitmessung einbeziehen. |

## 5. Auswahlliste

| Auswahl | ID      | Titel                                                 | Aufwand | Nutzen |
| ------- | ------- | ----------------------------------------------------- | :-----: | :----: |
| [ ]     | UX-01   | Wagenwarnung und Bossleiste freihalten                |    S    |   3    |
| [ ]     | BAL-01  | Bossangriffe lesbar machen und Rückstoß korrigieren   |    M    |   3    |
| [ ]     | UX-02   | Stick und Hochschlag präzisieren                      |    M    |   3    |
| [ ]     | LD-01   | Etappen, Switch-Wege und Patchfelder gestalten        |    L    |   3    |
| [ ]     | UX-03   | Sichtbaren Menüfokus mit Tastaturaktion verbinden     |    M    |   3    |
| [ ]     | TECH-01 | Service-Worker-Cache auf den Spielpfad begrenzen      |    S    |   3    |
| [ ]     | A11Y-01 | Ruhige Anzeige und verständliche Statusformen         |    M    |   2    |
| [ ]     | ART-01  | Laufzone und Gegnerrollen klarer zeichnen             |    M    |   2    |
| [ ]     | TXT-01  | Beschwerden und Fundstücke gezielter einsetzen        |    S    |   2    |
| [ ]     | AUD-01  | Lautstärken speichern und Wagenwarnung testbar machen |    S    |   2    |
| [ ]     | UI-04   | Rundenübersicht und lokales Üben                      |    M    |   2    |
| [ ]     | TECH-02 | Spiel-, Browser- und Release-Prüfungen bündeln        |    M    |   2    |

## 6. Offene Fragen und Einschränkungen

- **Geräte** Die Bildschirmgrößen sind Chromium-Emulationen. Auf einem echten kleinen iPhone und einem Android-Handy je eine Runde quer spielen. Dabei Daumenreichweite, Safe Areas mit Browserleisten, Rotation, fühlbare Haptik, Audio-Unterbrechung und installierten Offline-Start prüfen. Mit einem physischen Gerät lässt sich auch die Verzögerung bis zur tatsächlichen Bildausgabe messen.
- **Schwierigkeit** Die zwei Bot-Stile sind reproduzierbare Verhaltensproben mit Kenntnis der Welt. Für eine Bewertung von 5/10 sollten Vereinsmitglieder je eine erste und eine zweite Runde spielen und Abschnittszeiten, Treffer, Neustarts und verstandene Warnungen festhalten. Wichtig sind der erste obere Wagenweg, der Wechsel auf die zweite Kassierphase und der lange Abschnitt zwischen den Patchfeldern.
- **Audio** Ich konnte den Ton nicht hören. Klangqualität, Durchsetzung der Radschläge, Komfort der wiederholten Melodien, effektive Lautheit und Verzerrung bleiben Hörtests. Die gemessenen Browserzustände und berechneten Gain-Werte beschreiben nur die technische Mischung.
- **Barrierefreiheit** Die Graustufenprobe testet Farbabhängigkeit. Die Wahrnehmung bei Rot-Grün-Sehschwäche, die Bedienung mit Screenreader und 200-%-Zoom auf realen Geräten bleiben zu prüfen.
- **Annahmen** „Zwei Minuten“ wurde mit dem README-Planfenster 115–135 s verglichen. Hochformat wurde gemäß README als Menüs plus Drehhinweis bewertet. „Fiktiv“ meint im Audit die dargestellten Namen, Pixelgrafiken und Figuren aus dem Projekt. Die Hosting-Reproduktion verwendet einen lokalen Vereins-Pfad mit zwei Versionen. Die spätere Website und HTTPS-Konfiguration waren nicht Teil der Messung.
- **Abgabe** Die Varianten sind eigenständige HTML-Entwürfe mit echten Spielsprites und der Originalschrift. Die Übersicht enthält den Vorher-Zustand und PNGs bei 2× sowie für mobile Varianten 1× in 667×375 und 932×430. Das Raster bleibt jeweils 480×270. Zahlen innerhalb der Entwürfe sind Beispielwerte. Die Spiel-Dateien sind bytegleich zum Beginn der Analyse. [Mockups](mockups/index.html) · [Prüfsummen](messungen/spiel-dateien.sha256)

Zum Auswählen die gewünschten Zeilen in Abschnitt 5 ankreuzen.
