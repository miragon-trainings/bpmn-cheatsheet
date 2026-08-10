# BPMN 2.0 Cheat Sheet

A two-page reference sheet for BPMN 2.0 (A4 landscape, made to print duplex on **one**
sheet), built for people creating their **first** process model.

**→ Download the PDF: [English](out/bpmn-cheatsheet-en.pdf) · [Deutsch](out/bpmn-cheatsheet-de.pdf)**

The sheet ships in two language editions — same layout, same symbols, translated text and
worked example.

## What this is

Most BPMN references throw fifty symbols at you as equal peers. This one doesn't. It's
deliberately **two-tier**. Everything you need for a first model is big and comes with a
sentence that explains it. Everything else sits in a muted "there's more" register. Twenty
symbols at full size, twenty as a hint, so a newcomer knows where to start.

| | Contents |
|---|---|
| **Page 1** | An example process · "How to build your first model" in five steps · "From text to model" with extraction rules · the vocabulary for a first model · the four ground rules · naming conventions |
| **Page 2** | The full event matrix (13 types × 8 variants) · gateway behavior when splitting and merging · common mistakes (deadlock, multi-merge, livelock) with wrong/right illustrations · a "there's more" register |

## Build it yourself

We check both finished PDFs into `out/`, so you can download them without building. To
regenerate them:

```bash
npm install
npm run build
```

Requires **Node ≥ 22.6** (the project runs TypeScript with no build step) and downloads a
Chromium for Puppeteer on install. The build itself runs offline. It has two stages:

1. Every `content/*.bpmn` → SVG, drawn by **bpmn-js**, the bpmn.io renderer (the same one
   used in the Camunda Modeler).
2. Each language edition's YAML + a Handlebars theme → HTML → PDF via **Paged.js** in
   headless Chrome.

The editions are declared in `EDITIONS` in `src/build.ts`. To add a language, add a
`content/cheatsheet-<lang>.yaml`, a translated `content/beispielprozess-<lang>.bpmn` (which
its YAML references via `svgFile`), and one entry in that array.

## Contributing

We welcome contributions. Corrections, clearer wording, and layout fixes especially. Open
an issue to discuss a change, or send a pull request. Most edits don't touch the build
code:

| To change | Edit |
|---|---|
| Text, symbols, ordering | `content/cheatsheet-de.yaml` (German) · `content/cheatsheet-en.yaml` (English) |
| The example process | `content/beispielprozess-de.bpmn` / `…​-en.bpmn`, opened in the [Camunda Modeler](https://camunda.com/download/modeler/) or on [demo.bpmn.io](https://demo.bpmn.io) |
| Layout, colors, typography | `src/theme/cheatsheet.css` |
| Page structure | `src/theme/cheatsheet.hbs` |

An edit to the wording usually needs the matching change in both language files.

Run `npm run build` and check the resulting PDF before opening a PR.

**Good to know when editing:**

- **The height budget is hard.** Both pages sit at ~100% capacity. If content overflows,
  Paged.js silently spills onto a third page. Check the *page envelope*, not individual
  cards (`sheetPage.scrollHeight > sheetPage.clientHeight`).
- **In the vocabulary grid, one two-line entry stretches the whole grid row.** All four
  entries in a row must stay single-line. The limit is roughly 32 characters.
- **The digits in `plan.steps[].num` and `vocab.groups[].num` must match.** They connect a
  build step to its symbol group across two separate cards.
- **Keep the BPMN model compact and flat (~2:1).** bpmn-js renders labels at a fixed pixel
  size relative to the model's coordinate space, so a stretched-out model gets tiny type.

## License

Released under the **[MIT License](LICENSE)** — © Miragon GmbH. You may use, adapt and
redistribute the sheet, including commercially, as long as the copyright and license notice
are kept.

Bundled third-party components keep their own licenses:

| Component | License |
|---|---|
| [Geist](https://vercel.com/font) (`src/theme/resources/geist-*.woff2`) | SIL OFL 1.1 ([license text](src/theme/resources/geist-LICENSE.txt)) |
| [bpmn-font](https://github.com/bpmn-io/bpmn-font) (`src/theme/resources/bpmn.woff2`) | SIL OFL 1.1 ([license text](src/theme/resources/bpmn-font-LICENSE.txt)) |
| [bpmn-js](https://github.com/bpmn-io/bpmn-js) (dependency) | MIT, with a clause on the bpmn.io watermark |
| BPMN notation | OMG standard BPMN 2.0.2, free to use |
| Miragon logo | Trademark of Miragon GmbH — not covered by the MIT license |

> **On the bpmn-js clause.** Its license requires that the bpmn.io watermark source not be
> removed or altered and that it stay visible in websites and apps. The library's
> `saveSVG()` export contains **no** visible watermark. That watermark belongs to the
> interactive viewer canvas. We use the documented export path unchanged and keep the
> attribution comment (`<!-- created with bpmn-js / http://bpmn.io -->`) in the generated
> SVG. Confirm this once, legally, before distributing the PDF externally.

The font is **Geist** (Vercel), the Miragon house font. It ships under the SIL Open Font
License, so it lives in `src/theme/resources/` and the build is fully offline. Geist sets
wider than the earlier semi-condensed stand-in, so the type scale and tracking were re-tuned
to keep each page on a single A4 — check the *page envelope* (`sheetPage.scrollHeight >
sheetPage.clientHeight`), not individual cards, after any text change.

## Want to go deeper?

This cheat sheet gets you to your first model. It won't make your team fluent. When you're
ready for that, Miragon's **[BPMN Training](https://miragon.io/trainings/bpmn-training/)**
works hands-on with your own processes, so your team can model on its own afterward.
