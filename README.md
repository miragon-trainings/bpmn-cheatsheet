# BPMN 2.0 — Cheat Sheet

Zweiseitiges Referenzblatt zu BPMN 2.0 (A4 quer, für Duplexdruck auf **ein** Blatt),
gebaut für Menschen, die ihr **erstes** Prozessmodell erstellen.

**→ [out/bpmn-cheatsheet.pdf](out/bpmn-cheatsheet.pdf)**

| | Inhalt |
|---|---|
| **Seite 1** | Beispielprozess · „So baust du dein erstes Modell" in fünf Schritten · „Vom Text zum Modell" mit Extraktionsregeln · das Vokabular fürs erste Modell · die fünf Grundregeln · Benennungskonventionen |
| **Seite 2** | vollständige Ereignis-Matrix (13 Typen × 8 Ausprägungen) · Gateway-Verhalten beim Verzweigen und Zusammenführen · typische Fehler (Deadlock, Multimerge, Livelock) mit Falsch/Richtig-Bildern · Register „Es gibt noch mehr" |

Die Seite ist bewusst **zweiklassig** gewichtet: was man für das erste Modell braucht,
steht groß und mit Erklärsatz; alles Weitere erscheint als gedämpftes Register. Zwanzig
Symbole in voller Größe, zwanzig als Hinweis — statt fünfzig gleichrangig nebeneinander.

## Bauen

```bash
npm install
npm run build
```

Braucht **Node ≥ 22.6** (das Projekt führt TypeScript ohne Build-Schritt aus) und lädt
beim Installieren ein Chromium für Puppeteer. Der Build läuft danach offline.

Zwei Stufen:

1. `content/beispielprozess.bpmn` → SVG, gezeichnet von **bpmn-js**, dem Renderer von
   bpmn.io (derselbe wie im Camunda Modeler)
2. `content/cheatsheet.yaml` + Handlebars-Theme → HTML → PDF über **Paged.js** in
   headless Chrome

## Inhalte ändern

| Was | Wo |
|---|---|
| Texte, Symbole, Reihenfolge | `content/cheatsheet.yaml` |
| Beispielprozess | `content/beispielprozess.bpmn` — in [Camunda Modeler](https://camunda.com/download/modeler/) oder auf [demo.bpmn.io](https://demo.bpmn.io) öffnen |
| Layout, Farben, Typografie | `src/theme/cheatsheet.css` |
| Struktur der Seiten | `src/theme/cheatsheet.hbs` |

`content/cheatsheet.yaml` kennt die Kartentypen `items` (Symbol + Label + Text,
`compact: true` zweispaltig), `rules`, `table`, `figure`, `prose` sowie die
Seite-1-Bausteine `plan`, `vocab` und `glyphstrip`.

Die Ziffern in `plan.steps[].num` und `vocab.groups[].num` **müssen übereinstimmen** —
sie verbinden Bauschritt und Symbolgruppe über zwei getrennte Karten hinweg.

## Fallstricke, die Zeit gekostet haben

**Das Höhenbudget ist hart.** Beide Seiten liegen bei rund 100 % Kapazität. Passt etwas
nicht, erzeugt Paged.js still eine dritte Seite. Prüfe die **Seitenhülle**, nicht die
einzelnen Karten — eine Karte kann passen, während die Spalte ihr Band sprengt:

```js
sheetPage.scrollHeight > sheetPage.clientHeight   // das ist der verlässliche Test
```

**Im Vokabularraster streckt ein zweizeiliger Eintrag die ganze Rasterzeile.** Einzelne
Texte zu kürzen bringt nichts — alle vier einer Zeile müssen einzeilig werden. Die Grenze
liegt bei rund 32 Zeichen.

**bpmn-js zeichnet Labels mit fester Pixelgröße** relativ zum Koordinatenraum des Modells.
Ein weit auseinandergezogenes Modell bekommt winzige Schrift: bei 1410 Einheiten Breite
landet man bei 4,3 pt, bei rund 990 Einheiten bei lesbaren 6,7 pt. Halte die
`dc:Bounds` im BPMN kompakt und das Modell flach (etwa 2:1) — es füllt ein 176 mm
breites Band.

**Aufgaben brauchen mindestens 52 Einheiten Höhe**, sonst zentriert bpmn-js die
Beschriftung in den Typmarker in der linken oberen Ecke hinein.

**Nachbar-Kombinatoren im CSS (`.a + .b::before`) überleben Paged.js nicht** — es baut das
DOM in Seitenfragmente um. Trennzeichen und Ähnliches gehören ins Template.

## Lizenzen

Der Inhalt dieses Repos steht unter keiner ausdrücklichen Lizenz; alle Rechte liegen bei
der Miragon GmbH. **Vor einer Weiterverwendung durch Dritte ist eine Lizenz zu wählen.**

Mitgelieferte Fremdbestandteile:

| Bestandteil | Lizenz |
|---|---|
| [Barlow Semi Condensed](https://github.com/jpt/barlow) (`src/theme/resources/barlow-*.woff2`) | SIL OFL 1.1 — [Lizenztext](src/theme/resources/barlow-LICENSE.txt) |
| [bpmn-font](https://github.com/bpmn-io/bpmn-font) (`src/theme/resources/bpmn.woff2`) | SIL OFL 1.1 — [Lizenztext](src/theme/resources/bpmn-font-LICENSE.txt) |
| [bpmn-js](https://github.com/bpmn-io/bpmn-js) (Abhängigkeit) | MIT mit Zusatzklausel zum bpmn.io-Wasserzeichen |
| BPMN-Symbolik | OMG-Standard BPMN 2.0.2, frei verwendbar |
| Miragon-Logo | Marke der Miragon GmbH |

> **Zur bpmn-js-Klausel.** Die Lizenz verlangt, dass der Quellcode für das
> bpmn.io-Wasserzeichen nicht entfernt oder verändert wird und dass es in Websites und
> Anwendungen sichtbar bleibt. Der `saveSVG()`-Export der Bibliothek enthält **kein**
> sichtbares Wasserzeichen — dieses gehört zum interaktiven Viewer-Canvas. Wir nutzen den
> dokumentierten Exportweg unverändert und lassen die Attribution
> (`<!-- created with bpmn-js / http://bpmn.io -->`) im erzeugten SVG stehen. Für die
> Verbreitung des PDFs außerhalb des Hauses ist das einmal rechtlich zu bestätigen.

**Die Schrift ist bewusst nicht die Hausschrift.** Calibre ist kommerziell lizenziert und
darf in einem öffentlichen Repository nicht mitgeliefert werden. Barlow Semi Condensed
wurde als Ersatz durch Messung ausgewählt: deutscher Fließtext setzt 1,6 % breiter als in
Calibre, womit das millimetergenau gesetzte Layout unverändert trägt. Die nächstbesten
offenen Alternativen lagen 9 – 26 % darüber und hätten es gesprengt.
