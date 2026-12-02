import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pdfjsPkgPath = require.resolve("pdfjs-dist/package.json");
const pdfjsRoot = path.dirname(pdfjsPkgPath);
const targetDir = path.resolve(import.meta.dirname, "..", "public", "pdfjs");

fs.mkdirSync(targetDir, { recursive: true });

fs.copyFileSync(
  path.join(pdfjsRoot, "build", "pdf.worker.min.mjs"),
  path.join(targetDir, "pdf.worker.min.mjs")
);

for (const subDir of ["wasm", "standard_fonts", "iccs", "cmaps"]) {
  const src = path.join(pdfjsRoot, subDir);
  const dest = path.join(targetDir, subDir);
  if (fs.existsSync(src)) {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(src, dest, { recursive: true });
  }
}
