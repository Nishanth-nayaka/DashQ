import { cp, mkdir, rm, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "public");
const output = resolve(root, "dist");
for (const file of ["index.html", "styles.css", "app.js", "catalog.js"]) await stat(resolve(source, file));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
console.log("DashQ built successfully into dist/.");
