// Render BPMN 2.0 XML to standalone SVG using bpmn-js — the bpmn.io renderer.
//
// Hand-drawn SVG approximations of BPMN symbols never look right: the envelope,
// the clock hands, the gateway cross and the arrowheads all carry proportions
// the specification fixes. This renders the real thing instead.

import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import { ROOT, THEME_RESOURCES } from "./paths.ts";

const VIEWER = path.join(ROOT, "node_modules/bpmn-js/dist/bpmn-viewer.production.min.js");

const FONT = "Barlow Semi Condensed";
const BRAND_INK = "#1D1D1D";

function brandify(svg: string): string {
    return (
        svg
            // No quoted family names: bpmn-js writes font-family into a style="…"
            // attribute, so an inner double quote would terminate the attribute and
            // the whole declaration would be dropped (text falls back to serif).
            .replace(/font-family:\s*Arial,\s*sans-serif/g, `font-family: ${FONT}, Arial, sans-serif`)
            .replace(/rgb\(34,\s*36,\s*42\)/g, BRAND_INK)
            .replace(/#22242A/gi, BRAND_INK)
            // Prolog and DOCTYPE are invalid once the SVG is inlined into HTML.
            // The bpmn.io attribution comment stays.
            .replace(/<\?xml[^>]*\?>\s*/g, "")
            .replace(/<!DOCTYPE[^>]*>\s*/g, "")
            .trim()
    );
}

// bpmn-js measures label widths at render time to decide line breaks. Without
// the real font loaded it wraps against a fallback, and since the output is
// then restyled, words break mid-syllable. So the font is embedded first.
function fontFaceCss(): string {
    const faces: Array<[string, number]> = [
        ["barlow-semi-condensed-latin-400-normal.woff2", 400],
        ["barlow-semi-condensed-latin-600-normal.woff2", 600],
    ];
    return faces
        .map(([file, weight]) => {
            const data = fs.readFileSync(path.join(THEME_RESOURCES, file)).toString("base64");
            return (
                `@font-face{font-family:"${FONT}";font-weight:${weight};font-style:normal;` +
                `src:url(data:font/woff2;base64,${data}) format("woff2")}`
            );
        })
        .join("");
}

export async function renderBpmn(xml: string): Promise<string> {
    if (!fs.existsSync(VIEWER)) {
        throw new Error("bpmn-js is not installed — run: npm install");
    }
    const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    });
    try {
        const page = await browser.newPage();
        await page.setContent(
            `<!doctype html><html><head><style>${fontFaceCss()}
             .djs-label,.djs-label tspan{font-family:"${FONT}",Arial,sans-serif!important}
             </style></head><body><div id="c" style="width:2000px;height:1200px"></div></body></html>`
        );
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.addScriptTag({ path: VIEWER });
        const svg = await page.evaluate(async (source: string) => {
            const w = window as unknown as {
                BpmnJS: new (o: unknown) => {
                    importXML: (x: string) => Promise<unknown>;
                    saveSVG: () => Promise<{ svg: string }>;
                };
            };
            const viewer = new w.BpmnJS({ container: "#c" });
            await viewer.importXML(source);
            return (await viewer.saveSVG()).svg;
        }, xml);
        return brandify(svg);
    } finally {
        await browser.close();
    }
}
