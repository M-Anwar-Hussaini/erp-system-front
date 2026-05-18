import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

const DASHBOARD = "@/app/[locale]/(dashboard)";

const replacements = [
  [/@\/app\/branches\//g, `${DASHBOARD}/branches/`],
  [/@\/app\/customers\//g, `${DASHBOARD}/customers/`],
  [/@\/app\/suppliers\//g, `${DASHBOARD}/suppliers/`],
  [/@\/app\/production\//g, `${DASHBOARD}/production/`],
  [/@\/app\/setting\//g, `${DASHBOARD}/setting/`],
  [/@\/app\/sell\//g, `${DASHBOARD}/sell/`],
  [/@\/app\/buy\//g, `${DASHBOARD}/buy/`],
  [/@\/app\/stock\//g, `${DASHBOARD}/stock/`],
  [/@\/app\/staff\//g, `${DASHBOARD}/staff/`],
  [/@\/app\/shareholders\//g, `${DASHBOARD}/shareholders/`],
  [/@\/app\/wallet\//g, `${DASHBOARD}/wallet/`],
  [/@\/app\/project\//g, `${DASHBOARD}/project/`],
  [/@\/app\/fixed-asset\//g, `${DASHBOARD}/fixed-asset/`],
  [/@\/app\/expense\//g, `${DASHBOARD}/expense/`],
  [/@\/app\/approval\//g, `${DASHBOARD}/approval/`],
  [/@\/app\/reconciliation\//g, `${DASHBOARD}/reconciliation/`],
  [/@\/app\/journalEntries\//g, `${DASHBOARD}/journalEntries/`],
  [/@\/constants\//g, "@/lib/constants/"],
  [/from ['"]\.\.\/\.\.\/\.\.\/constants\//g, 'from "@/lib/constants/'],
  [/from ['"]\.\.\/\.\.\/constants\//g, 'from "@/lib/constants/'],
];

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
  const original = content;
  for (const [pattern, replacement] of replacements) {
    content = content.replace(pattern, replacement);
  }
  if (content !== original) {
    writeFileSync(file, content);
    count++;
  }
}
console.log(`Fixed paths in ${count} files`);
