// Build the BPMN cheat sheet: BPMN model → SVG → HTML → PDF.
//
//   node src/build.ts
//
// Two stages, both deterministic:
//   1. every content/*.bpmn is rendered to SVG by bpmn-js (the bpmn.io renderer)
//   2. each edition's YAML + the Handlebars theme become a paginated PDF
//      via Paged.js in headless Chrome (see EDITIONS below)
//
// Everything the renderer needs is bundled in src/theme/resources, so the build
// is offline and reproducible.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import Handlebars from "handlebars";
import { parse } from "yaml";
import { renderBpmn } from "./bpmn.ts";
import { CONTENT, OUT, PDF_WORKER, ROOT, THEME, THEME_RESOURCES } from "./paths.ts";

// ── Stage 1: BPMN → SVG ─────────────────────────────────────────────────────

async function renderDiagrams(): Promise<void> {
    const models = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".bpmn"));
    for (const file of models) {
        const svg = await renderBpmn(fs.readFileSync(path.join(CONTENT, file), "utf8"));
        const out = path.join(CONTENT, `${path.basename(file, ".bpmn")}.svg`);
        fs.writeFileSync(out, svg, "utf8");
        console.log(`  ✓ Diagramm: ${path.relative(ROOT, out)}`);
    }
}

// ── Stage 2: YAML + theme → PDF ─────────────────────────────────────────────

// Replace every `svgFile: "<name>.svg"` with the file's contents under `svg`,
// so the content file references the generated artefact instead of carrying
// thousands of path commands.
function inlineSvgFiles(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(inlineSvgFiles);
    if (!value || typeof value !== "object") return value;

    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
        if (key === "svgFile" && typeof val === "string") {
            const file = path.join(CONTENT, val);
            if (!fs.existsSync(file)) throw new Error(`svgFile nicht gefunden: ${val}`);
            out.svg = fs.readFileSync(file, "utf8");
        } else {
            out[key] = inlineSvgFiles(val);
        }
    }
    return out;
}

// Shared base CSS is concatenated with the document CSS and inlined into one
// <style>; CSS @import is not used because it would resolve relative to the
// rendered HTML rather than the theme directory.
function readCss(): string {
    return ["base/fonts.css", "base/tokens.css", "base/bpmn-icons.css", "cheatsheet.css"]
        .map((f) => fs.readFileSync(path.join(THEME, f), "utf8"))
        .join("\n");
}

// One PDF per language edition. Each pairs a YAML content file with an output
// PDF and a document language (the `lang` attribute drives hyphenation). The
// worked example is baked into a language-specific SVG, so every edition's YAML
// references its own diagram via `svgFile`.
interface Edition {
    source: string; // content/<file>.yaml
    pdf: string; // out/<file>.pdf
    lang: string; // <html lang="…">
}

const EDITIONS: Edition[] = [
    { source: "cheatsheet-de.yaml", pdf: "bpmn-cheatsheet-de.pdf", lang: "de" },
    { source: "cheatsheet-en.yaml", pdf: "bpmn-cheatsheet-en.pdf", lang: "en" },
];

function renderHtml(data: unknown, lang: string): string {
    Handlebars.registerHelper("add", (a: number, b: number) => a + b);
    const template = Handlebars.compile(fs.readFileSync(path.join(THEME, "cheatsheet.hbs"), "utf8"));
    return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <title>BPMN 2.0 — Cheat Sheet</title>
    <style>${readCss()}</style>
  </head>
  <body>
${template(data)}
  </body>
</html>
`;
}

function buildPdf(edition: Edition): void {
    const source = path.join(CONTENT, edition.source);
    const data = inlineSvgFiles(parse(fs.readFileSync(source, "utf8")));

    fs.mkdirSync(OUT, { recursive: true });
    const resDir = path.join(OUT, "resources");
    fs.mkdirSync(resDir, { recursive: true });
    for (const f of fs.readdirSync(THEME_RESOURCES)) {
        fs.copyFileSync(path.join(THEME_RESOURCES, f), path.join(resDir, f));
    }

    const html = path.join(OUT, "cheatsheet.tmp.html");
    const pdf = path.join(OUT, edition.pdf);
    try {
        fs.writeFileSync(html, renderHtml(data, edition.lang), "utf8");
        execFileSync(process.execPath, [PDF_WORKER, html, pdf], { stdio: "inherit" });
        console.log(`  ✓ PDF: ${path.relative(ROOT, pdf)}`);
    } finally {
        // Resources are embedded in the PDF; drop the copies.
        if (fs.existsSync(html)) fs.unlinkSync(html);
        for (const f of fs.readdirSync(resDir)) fs.unlinkSync(path.join(resDir, f));
        fs.rmdirSync(resDir);
    }
}

await renderDiagrams();
for (const edition of EDITIONS) buildPdf(edition);
