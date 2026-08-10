// Central filesystem anchors for the cheat-sheet build.

import path from "node:path";

// src/ → repo root
export const ROOT = path.resolve(import.meta.dirname, "..");

export const CONTENT = path.join(ROOT, "content");
export const THEME = path.join(ROOT, "src/theme");
export const THEME_RESOURCES = path.join(THEME, "resources");
export const OUT = path.join(ROOT, "out");

// Spawned as a child process by the build: one isolated browser per render
// keeps memory bounded and failures contained.
export const PDF_WORKER = path.join(ROOT, "src/pdf-worker.ts");
