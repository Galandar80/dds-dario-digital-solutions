import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];
const presets = ["food", "beauty", "salon", "professional", "local-service"];
const requiredConfig = ["businessName","shortName","category","tagline","description","address","city","phone","whatsapp","email","mapUrl","menuUrl","instagramUrl","facebookUrl","tiktokUrl","primaryColor","secondaryColor","accentColor","backgroundColor","logoType","logoPath","logoMonogram","headerAddress","heroImage","gallery","services","products","dailyMenu","catalog","openingHours","reviews","deliveryLinks","showPrices","showReviews","showGallery","showMap","demoDisclaimer"];

async function exists(file) { try { await stat(file); return true; } catch { return false; } }
for (const preset of presets) {
  for (const file of ["index.html", "config.js", "preset.css", "content-backend.js"]) {
    if (!await exists(path.join(root, "presets", preset, file))) errors.push(`Manca presets/${preset}/${file}`);
  }
  const config = await readFile(path.join(root, "presets", preset, "config.js"), "utf8");
  for (const key of requiredConfig) if (!config.includes(`${key}:`)) errors.push(`Preset ${preset}: campo ${key} assente`);
  if (preset === "food" && !config.includes('type:"menu"')) errors.push("Preset food: catalogo menu assente");
  if (preset !== "food" && !config.includes('type:"services"')) errors.push(`Preset ${preset}: catalogo servizi assente`);
}
const demos = (await readdir(path.join(root, "demos"), { withFileTypes: true })).filter(item => item.isDirectory());
for (const demo of demos) {
  const dir = path.join(root, "demos", demo.name);
  const html = await readFile(path.join(dir, "index.html"), "utf8");
  if (!html.includes('name="robots" content="noindex,nofollow"')) errors.push(`${demo.name}: robots noindex,nofollow assente`);
  for (const file of ["config.js", "assets"]) if (!await exists(path.join(dir, file))) errors.push(`${demo.name}: ${file} assente`);
  if (demo.name === "astone-panificio-gastronomia") {
    for (const file of ["content-backend.js", "admin/index.html"]) if (!await exists(path.join(dir, file))) errors.push(`${demo.name}: ${file} assente`);
  }
  const config = await readFile(path.join(dir, "config.js"), "utf8");
  if (!config.includes("demoDisclaimer:true") && !config.includes("demoDisclaimer: true")) errors.push(`${demo.name}: disclaimer non attivo`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Validazione completata: ${presets.length} preset, ${demos.length} demo.`);
