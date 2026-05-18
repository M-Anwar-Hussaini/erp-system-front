import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

const SRC = "src";

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, files);
    else if (/\.(tsx?|ts)$/.test(entry)) files.push(p);
  }
  return files;
}

const replacements = [
  [/from ['"]@\/provider\/home\/provider['"]/g, "from '@/hooks/use-app-translations'"],
  [/from ['"]@\/provider\/TabProvider['"]/g, "from '@/components/providers/TabProvider'"],
  [/from ['"]@\/app\/login\/page['"]/g, "from '@/app/[locale]/(auth)/login/page'"],
  [/useLanguage\(\)/g, "useAppTranslations()"],
  [/import \{ useLanguage \}/g, "import { useAppTranslations }"],
  [/from ['"]\.\.\/loading['"]/g, "from '@/components/loading'"],
  [/from ['"]\.\/loading['"]/g, "from '@/components/loading'"],
  [/\.services\.jsx['"]/g, ".services.tsx\""],
  [/\.services\.jsx'/g, ".services.tsx'"],
  [/\.jsx['"]/g, ".tsx\""],
  [/\.jsx'/g, ".tsx'"],
  [/from ['"]\.\/home\/pages\//g, "from '@/features/home/pages/"],
  [/from ['"]\.\.\/\.\.\/\.\.\/constants\/provinces&district['"]/g, "from '@/lib/constants/provinces&district'"],
  [/from ['"]\.\.\/\.\.\/\.\.\/public\/animation\/lottie\/Welcome\.json['"]/g, "from '@/lottie/Welcome.json'"],
  [/from ['"]\.\.\/\.\.\/\.\.\/public\/animation\/lottie\//g, "from '@/lottie/"],
];

let count = 0;
for (const file of walk(SRC)) {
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
console.log(`Fixed ${count} files`);
