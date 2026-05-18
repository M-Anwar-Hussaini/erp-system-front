import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { dirname, join, relative, extname, basename } from "path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const SOURCE = join(ROOT, "../ERP-system-front-end/src");
const TARGET = join(ROOT, "src");

const ROUTE_MAP = [
  { src: "app/page.js", dest: "app/[locale]/(dashboard)/page.tsx" },
  { src: "app/approval", dest: "app/[locale]/(dashboard)/approval" },
  { src: "app/production", dest: "app/[locale]/(dashboard)/production" },
  { src: "app/sell", dest: "app/[locale]/(dashboard)/sell" },
  { src: "app/buy", dest: "app/[locale]/(dashboard)/buy" },
  { src: "app/suppliers", dest: "app/[locale]/(dashboard)/suppliers" },
  { src: "app/customers", dest: "app/[locale]/(dashboard)/customers" },
  { src: "app/expense", dest: "app/[locale]/(dashboard)/expense" },
  { src: "app/stock", dest: "app/[locale]/(dashboard)/stock" },
  { src: "app/staff", dest: "app/[locale]/(dashboard)/staff" },
  { src: "app/branches", dest: "app/[locale]/(dashboard)/branches" },
  { src: "app/wallet", dest: "app/[locale]/(dashboard)/wallet" },
  { src: "app/shareholders", dest: "app/[locale]/(dashboard)/shareholders" },
  { src: "app/fixed-asset", dest: "app/[locale]/(dashboard)/fixed-asset" },
  { src: "app/project", dest: "app/[locale]/(dashboard)/project" },
  { src: "app/journalEntries", dest: "app/[locale]/(dashboard)/journalEntries" },
  { src: "app/reconciliation", dest: "app/[locale]/(dashboard)/reconciliation" },
  { src: "app/setting", dest: "app/[locale]/(dashboard)/setting" },
  { src: "app/login", dest: "app/[locale]/(auth)/login" },
  { src: "app/home", dest: "features/home" },
];

const SHARED_DIRS = [
  { src: "components", dest: "components" },
  { src: "constants", dest: "lib/constants" },
  { src: "hook", dest: "hooks" },
  { src: "lottie", dest: "lottie" },
  { src: "services", dest: "services" },
  { src: "provider/TabProvider.js", dest: "components/providers/TabProvider.tsx", file: true },
];

function toTsExt(file) {
  const ext = extname(file);
  if (ext === ".jsx") return file.replace(/\.jsx$/, ".tsx");
  if (ext === ".js") return file.replace(/\.js$/, ".ts");
  return file;
}

function transformContent(content, filePath) {
  let out = content;
  out = out.replace(/from ['"]@\/provider\/home\/provider['"]/g, "from '@/hooks/use-app-translations'");
  out = out.replace(/from ["']@\/provider\/home\/provider["']/g, "from '@/hooks/use-app-translations'");
  out = out.replace(/useLanguage\(\)/g, "useAppTranslations()");
  out = out.replace(/export const useLanguage/g, "export const useAppTranslations");
  if (!out.includes("'use client'") && !out.includes('"use client"')) {
    if (filePath.includes("/components/") || filePath.includes("/app/") || filePath.includes("page.")) {
      out = "'use client';\n\n" + out;
    }
  }
  return out;
}

function copyDir(srcDir, destDir) {
  if (!existsSync(srcDir)) return;
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    const srcPath = join(srcDir, entry);
    const stat = statSync(srcPath);
    if (stat.isDirectory()) {
      copyDir(srcPath, join(destDir, entry));
      continue;
    }
    const ext = extname(entry);
    if (![".js", ".jsx", ".css", ".json", ".svg", ".png"].includes(ext)) continue;
    const destName = ext === ".css" || ext === ".json" || ext === ".svg" || ext === ".png" ? entry : toTsExt(entry);
    const destPath = join(destDir, destName);
    mkdirSync(dirname(destPath), { recursive: true });
    if (ext === ".js" || ext === ".jsx") {
      let content = readFileSync(srcPath, "utf8");
      content = transformContent(content, destPath);
      writeFileSync(destPath, content);
    } else {
      cpSync(srcPath, destPath);
    }
  }
}

mkdirSync(TARGET, { recursive: true });

for (const { src, dest } of ROUTE_MAP) {
  const srcPath = join(SOURCE, src);
  const destPath = join(TARGET, dest);
  if (existsSync(srcPath)) {
    const stat = statSync(srcPath);
    if (stat.isDirectory()) copyDir(srcPath, destPath);
    else {
      mkdirSync(dirname(destPath), { recursive: true });
      let content = readFileSync(srcPath, "utf8");
      content = transformContent(content, destPath);
      writeFileSync(toTsExt(destPath), content);
    }
  }
}

for (const item of SHARED_DIRS) {
  if (item.file) {
    const srcPath = join(SOURCE, item.src);
    const destPath = join(TARGET, item.dest);
    if (existsSync(srcPath)) {
      mkdirSync(dirname(destPath), { recursive: true });
      let content = readFileSync(srcPath, "utf8");
      content = transformContent(content, destPath);
      writeFileSync(destPath, content);
    }
    continue;
  }
  copyDir(join(SOURCE, item.src), join(TARGET, item.dest));
}

// globals.css
cpSync(join(SOURCE, "app/globals.css"), join(TARGET, "app/globals.css"));

console.log("Migration complete.");
