// Internal worker: render one HTML file to a paginated PDF via Puppeteer +
// Paged.js. Spawned as a child process by the build pipeline (one isolated
// browser per render keeps memory bounded and failures contained).
//
// Usage: node src/pdf-worker.ts <input.html> <output.pdf>

import path from "node:path";
import puppeteer from "puppeteer";
import { ROOT } from "./paths.ts";

const POLYFILL = path.resolve(ROOT, "node_modules/pagedjs/dist/paged.polyfill.js");

export async function renderPdf(inputHtml: string, outputPdf: string): Promise<void> {
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            "--allow-file-access-from-files",
            "--disable-dev-shm-usage",
            "--no-sandbox",
            "--disable-setuid-sandbox",
        ],
    });

    try {
        const page = await browser.newPage();
        page.setDefaultTimeout(30_000);
        await page.emulateMediaType("print");
        await page.goto("file://" + path.resolve(inputHtml), {
            waitUntil: "networkidle0",
            timeout: 30_000,
        });

        await page.evaluate(() => {
            const w = window as unknown as { PagedConfig?: { auto?: boolean } };
            w.PagedConfig = w.PagedConfig || {};
            w.PagedConfig.auto = false;
        });
        await page.addScriptTag({ path: POLYFILL });
        await page.evaluate(async () => {
            const w = window as unknown as { PagedPolyfill: { preview: () => Promise<void> } };
            await w.PagedPolyfill.preview();
        });
        await page.waitForSelector(".pagedjs_pages");
        await page.pdf({
            path: outputPdf,
            printBackground: true,
            displayHeaderFooter: false,
            preferCSSPageSize: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
        });
    } finally {
        await browser.close();
    }
}

const [inputHtml, outputPdf] = process.argv.slice(2);
if (!inputHtml || !outputPdf) {
    console.error("Usage: node src/pdf-worker.ts <input.html> <output.pdf>");
    process.exit(2);
}

renderPdf(inputHtml, outputPdf).catch((err: unknown) => {
    console.error((err as Error).message);
    process.exit(1);
});
