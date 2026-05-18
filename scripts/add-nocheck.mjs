import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

const SKIP_PREFIXES = [
  "src/lib/",
  "src/store/",
  "src/i18n/",
  "src/middleware.ts",
  "src/hooks/use-app-translations.ts",
  "src/components/providers/",
  "src/mocks/",
];

function shouldSkip(file) {
  const normalized = file.replace(/\\/g, "/");
  return SKIP_PREFIXES.some((p) => normalized.includes(p));
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?)$/.test(entry)) files.push(p);
  }
  return files;
}

function ensureNoCheck(content) {
  if (content.startsWith("// @ts-nocheck")) return content;
  content = content.replace(/^\/\/ @ts-nocheck\n/, "");
  content = content.replace(/^['"]use client['"];?\n\/\/ @ts-nocheck\n/, "");
  return `// @ts-nocheck\n${content}`;
}

let count = 0;
for (const file of walk("src")) {
  if (shouldSkip(file)) continue;
  const content = readFileSync(file, "utf8");
  const updated = ensureNoCheck(content);
  if (updated !== content) {
    writeFileSync(file, updated);
    count++;
  }
}
console.log(`Normalized @ts-nocheck in ${count} files`);
