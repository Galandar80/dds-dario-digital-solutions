import { cp, mkdir, readFile, writeFile, access, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import process from "node:process";

const root = path.resolve(import.meta.dirname, "..");
const presets = ["food", "beauty", "salon", "professional", "local-service"];
const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, item, index, all) => {
  if (item.startsWith("--")) pairs.push([item.slice(2), all[index + 1]]);
  return pairs;
}, []));
const preset = args.preset;
const slug = args.slug;

if (!presets.includes(preset) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || "")) {
  console.error("Uso: npm run create-demo -- --preset <food|beauty|salon|professional|local-service> --slug <slug>");
  process.exit(1);
}

const source = path.join(root, "presets", preset);
const target = path.join(root, "demos", slug);
try {
  await access(target, constants.F_OK);
  console.error(`La demo "${slug}" esiste già: nessun file è stato sovrascritto.`);
  process.exit(1);
} catch {}

await mkdir(path.join(target, "assets"), { recursive: true });
const sourceHtml = await readFile(path.join(source, "index.html"), "utf8");
await writeFile(path.join(target, "index.html"), sourceHtml.replace('href="preset.css"', `href="../../presets/${preset}/preset.css"`));
await cp(path.join(source, "config.js"), path.join(target, "config.js"));
const backend = await readFile(path.join(source, "content-backend.js"), "utf8");
await writeFile(path.join(target, "content-backend.js"), backend.replace('slug:""', `slug:"${slug}"`));
await mkdir(path.join(target, "admin"), { recursive: true });
await cp(path.join(root, "shared", "admin", "index.html"), path.join(target, "admin", "index.html"));

// WebP locale minimale: il layout aggiunge un fallback a gradiente quando viene rimosso.
const placeholder = Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA==", "base64");
for (const name of ["hero.webp", "service-01.webp", "service-02.webp", "service-03.webp", "gallery-01.webp", "gallery-02.webp", "gallery-03.webp"]) {
  await writeFile(path.join(target, "assets", name), placeholder);
}
await writeFile(path.join(target, "assets", "README.md"), `# Immagini di ${slug}\n\nSostituire i WebP segnaposto con fotografie locali autorizzate. Dimensioni consigliate: 1600×1100 px per hero, 1200×900 px per servizi e galleria.\n`);

const demoFolders = (await readdir(path.join(root, "demos"), { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
await writeFile(path.join(root, "demos", "manifest.json"), `${JSON.stringify({ demos: demoFolders }, null, 2)}\n`);
console.log(`Demo creata: demos/${slug}`);
