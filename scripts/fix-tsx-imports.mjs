import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?)$/.test(entry)) files.push(p);
  }
  return files;
}

let count = 0;
for (const file of walk("src")) {
  let content = readFileSync(file, "utf8");
  const fixed = content
    .replace(/\.tsx"/g, '"')
    .replace(/\.tsx'/g, "'")
    .replace(/\.ts"/g, '"')
    .replace(/from "(@\/[^"]+)\.tsx"/g, 'from "$1"');
  if (fixed !== content) {
    writeFileSync(file, fixed);
    count++;
  }
}
console.log(`Fixed ${count} files`);
