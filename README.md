# lvglMultiSw → lvglMultiSwNG: Konverter und Editor

**Deutsch** | [English](README.en.md)

**Konverter:** https://mnorden81.github.io/lvglmultisw-to-ng/ ·
**Editor:** https://mnorden81.github.io/lvglmultisw-to-ng/editor.html
(beide laufen komplett im Browser, es wird nichts hochgeladen; Deutsch/Englisch umschaltbar)

Übernimmt die gespeicherte Konfiguration des alten EdgeTX-Widgets `lvglMultiSw` („MultiSwE/L“) in das neue
Widget `lvglMultiSwNG` von Wilhelm Meier ([wimalopaan/LUA](https://github.com/wimalopaan/LUA)) und bearbeitet
NG-Konfigurationen am PC.

## Was der Konverter macht

* Liest `MODELS/*.yml` und `WIDGETS/lvglMultiSw/<Modell>_<Adresse>.lua` von der SD-Karte (oder einer Sicherung davon).
* Findet jedes alte Widget eines Modells mit seinen Widget-Optionen (CRSF/S.Port, Intervall, ...).
* Mehrere alte Widgets eines Modells werden zu **Tabs** einer NG-Konfiguration, weil NG pro Modell genau eine
  Konfiguration kennt. Du wählst, welche Widgets übernommen werden, die Tab-Namen und die Reihenfolge.
* Schreibt `model_<hex(Modelldateiname)>.a.lua`. Eine vorhandene NG-Konfiguration wird nur nach Bestätigung ersetzt,
  mit höherer Generation, im jeweils anderen der beiden Speicherplätze.
* Alte Dateien und Modelldateien werden nie verändert. Das alte Dateiformat wird gelesen, nie ausgeführt.
* Chrome/Edge schreiben direkt auf die Karte (File System Access API). Andere Browser laden ein ZIP herunter.
* Der NG-Zielordner (`models/` oder neben dem Code) wird an der installierten NG-Version erkannt.

Danach im Modell das Widget „MultiSw NG“ statt „MultiSwE/L“ auf den Bildschirm legen.
Das Werkzeug ändert keine Modelldateien.

## Editor: NG-Konfiguration am PC bearbeiten

Bearbeitet die vorhandene `lvglMultiSwNG`-Konfiguration eines Modells direkt auf der SD-Karte des Senders:

1. Sender per USB anstecken und *USB-Speicher (SD)* wählen.
2. Editor in Chrome oder Edge öffnen, *SD-Karte öffnen* klicken und das Hauptverzeichnis der Karte wählen.
3. Modell wählen. Der Editor zeigt das Widget ungefähr wie auf einem 480 × 272-Sender, mit denselben Formen
   (Button eckig, Taster rund, Schalter als Kippschalter, 3-Positionen, Schieberegler). Änderbar sind
   Allgemein (Name, Protokoll, Ziel, Intervall, LED-Farben), Tabs (Name, Adresse, Spalten, Höhe) und
   Buttons (Name, Typ, Ausgang, Adresse, Texte, Farben, Schrift, Gruppe, Bild, sichtbar), die Reihenfolge,
   neu und löschen. *Beispielkarte* zeigt alles auch ohne Sender.
4. *Auf SD speichern* kopiert die bisherigen `model_<hex>.a.lua` / `.b.lua` nach `/PIPERPILOT/Sicherung/<Datum>/`,
   prüft mit den Regeln aus `config.lua` des Widgets, schreibt den **anderen** Speicherplatz mit Generation + 1
   (das Widget lädt den neuesten gültigen Platz, der vorige bleibt als Rückfall) und liest die Datei zurück.

Schalter- und Quellenzuordnungen sind interne Nummern des Senders: Der Editor zeigt und behält sie, ändert sie
aber nicht; zugeordnet werden sie am Sender. Modelldateien werden nie verändert. Felder neuerer NG-Versionen
(lokale Schalter) werden nur geschrieben, wenn die installierte `config.lua` sie kennt. Andere Browser können
*SD-Karte nur lesen* nutzen und die erzeugte Datei kopieren. Am TX16S getestet (Dezember 2026). Geänderte Modelle trotzdem
zuerst am Boden prüfen.

## Am Sender: EdgeTX-Toolskript

[`edgetx/SCRIPTS/TOOLS/msw2ng.lua`](edgetx/SCRIPTS/TOOLS/msw2ng.lua) macht die Umwandlung direkt am Sender:

1. `msw2ng.lua` nach `/SCRIPTS/TOOLS/` auf die SD-Karte kopieren (lvglMultiSwNG muss installiert sein).
2. *SYSTEM → Tools → MultiSw -> NG* öffnen. Das Tool liest die SD-Karte und listet **alle alten Konfigurationen**
   (`WIDGETS/lvglMultiSw/<Modell>_<Adresse>.lua`) mit dem zugehörigen Modell, oder `?`, wenn kein Modell mehr so
   heißt, und markiert unbrauchbare (leere oder abgeschnittene) Dateien.
3. Zu übernehmende Konfigurationen ankreuzen: ENTER schaltet eine um, die erste Zeile kreuzt alle zugeordneten an.
4. ENTER lang (oder PAGE, oder Tippen auf `>`) öffnet die Einstellungen einer Konfiguration, also die Zuordnung alt → neu:
   * Zielmodell (nötig bei umbenannten Modellen) und NG-Tab-Adresse,
   * für alle Tabs dieses Zielmodells: Protokoll (CRSF, S.Port WM, ACW 1.5, ACW 1.4), Intervall, CRSF-Ziel,
     S.Port Physical- und App-ID.

   Vorgaben kommen aus den Optionen des alten Widgets in der Modelldatei (`destination` aus `commandBroadcastAddress`).
   Liegt das alte Widget nicht mehr auf einem Bildschirm des Modells, gelten die Standardwerte und der Bericht sagt das.
5. *Angekreuzte umwandeln* wählen. Alle angekreuzten Konfigurationen eines Modells werden Tabs (sortiert nach
   Tab-Adresse) der NG-Konfiguration dieses Modells, geschrieben dorthin, wo die installierte NG-Version sie
   erwartet. Eine vorhandene NG-Konfiguration wird nur nach Bestätigung ersetzt, in den anderen Speicherplatz,
   so bleibt die vorige als Rückfall erhalten.
6. Jede geschriebene Datei wird mit `config.lua`/`storage.lua` des installierten NG-Widgets geprüft. Der Bericht
   listet alles, was nicht übernommen wurde (mit dem Drehgeber scrollen).

Dann in diesen Modellen „MultiSw NG“ statt „MultiSwE/L“ einsetzen. War schon ein NG-Widget im geladenen Modell,
das Modell neu laden. Die Texte sind auf einem deutschen Sender deutsch, sonst englisch.

Alte Dateien werden nie als Code ausgeführt: Nur reine Tabellen-Syntax besteht eine Prüfung, bevor eine Datei mit
leerer Umgebung geladen wird. Die Arbeit ist in kleine Schritte pro Durchlauf aufgeteilt, damit das CPU-Limit von
EdgeTX pro Skriptaufruf eingehalten wird (die Tests prüfen jeden Aufruf gegen ein Befehlsbudget).

## Nicht übernommen

Die Werkzeuge melden pro Button/Tab:

* Logische/virtuelle EdgeTX-Schalter, die Buttons setzen (`external_switch`): Neuere NG-Versionen können lokale
  Schalter setzen (`Schalter setzen`, L01..L64 Sticky / VS01..VS64). Das EdgeTX-Skript ordnet sie automatisch zu,
  wenn das installierte NG das kann (es ermittelt die Schalternummer mit `getSwitchName` am Sender, aktiviert
  benutzte VS-Schalter und lässt Schieberegler, Doppelte und Selbstbezüge weg). Das Browser-Werkzeug kann den Sender
  nicht nach Schalternamen fragen; für ein neueres NG nimmt es die TX16S-Nummerierung an (Nummer 169 = L01, geprüft
  gegen Sticky-Schalter L01..L64 in der Modelldatei) und ordnet logische Schalter L01..L64 genauso zu.
  VS-Schalter und alles andere werden nur gemeldet; bei einem älteren NG werden die Schalter nur gemeldet.
* von NG noch nicht unterstützt: virtuelle Eingänge, Telemetrie-Aktionen, SHM-Kodierung, Status-Durchleitung
* Elemente, die gegen NG-Regeln verstoßen (Adresse/Ausgang doppelt über Tabs, Schieberegler mit S.Port WM,
  3-Positionen/Schieberegler mit ACW)

Zuordnung: Das CRSF-Ziel kommt aus dem alten `commandBroadcastAddress`; die alte Widget-Option `Address` wird zur
Tab-Adresse.

## Stand

Getestet mit einer echten TX16S-SD-Kartensicherung; die erzeugten Dateien laden sauber mit der echten
`storage.lua`/`config.lua` von `lvglMultiSwNG`. **Noch nicht am Sender getestet**: ein umgewandeltes Modell bitte
zuerst am Boden prüfen. Rückmeldungen und Beispielkonfigurationen gerne als Issue.

## Entwicklung

```
node build.js                      # baut src/*.js in docs/index.html und docs/editor.html ein (GitHub Pages)
node test/editor.test.js out-dir   # Tests des Editor-Dateiformats; prüfen mit test/validate_ng.py <NG-Ordner> out-dir
test/all.sh "/pfad/zur/SD-Karte"   # braucht node, python3 + lupa und jsdom in /tmp/jsd
```

`src/core.js` Parser, Zuordnung und Schreiben · `src/scan.js` Kartensuche und Schreibplan · `src/app.js` Oberfläche
des Konverters · `src/ngfile.js` NG-Dateiformat und Regeln · `src/editor.js` Oberfläche des Editors.

Das EdgeTX-Skript ist eine Lua-Portierung von `src/core.js`. Seine Tests führen das Skript mit
[fengari](https://fengari.io/) im Browser gegen eine SD-Karte im Speicher mit nachgebildeten EdgeTX-Funktionen aus,
prüfen, dass es byte-gleiche Dateien wie `src/core.js` schreibt, und laden das Ergebnis mit der echten NG
`config.lua`/`storage.lua`:

```
test/edgetx/build.sh "/pfad/zu/WIDGETS/lvglMultiSwNG" test-out/edgetx-test.html
# test-out/ über http://localhost ausliefern und die Seite öffnen: der Titel zeigt PASSED oder FAILED
```

## Lizenz

GPL-3.0-or-later, wie die Widgets, zwischen denen umgewandelt wird. Siehe `LICENSE`.
