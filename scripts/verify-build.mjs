import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const required = [
  pkg.main,
  "dist-electron/preload/index.js",
  "out/renderer/index.html"
];
const missing = required.filter(file => !existsSync(resolve(process.cwd(), file)));

if (missing.length) {
  console.error("Build output validation failed. Missing required files:");
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}

console.log("Build output validation passed:");
for (const file of required) console.log(` - ${file}`);
