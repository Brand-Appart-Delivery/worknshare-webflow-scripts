// scripts/check-redirects.js — vérifie les redirections 301 de webflow/redirections-301.csv
//   node scripts/check-redirects.js                                  -> teste https://www.workandshare.com
//   node scripts/check-redirects.js https://work-share.webflow.io    -> teste le staging
// Pour chaque ligne : l'ancienne URL (avec et sans slash final) doit finir en 200
// sur la nouvelle URL attendue. Les règles (.*) sont testées avec un exemple.

const fs = require("fs");
const path = require("path");

const BASE = (process.argv[2] || "https://www.workandshare.com").replace(/\/$/, "");
const CSV = path.join(__dirname, "..", "webflow", "redirections-301.csv");

// Lignes du CSV, sans l'en-tête
const rows = fs
  .readFileSync(CSV, "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((l) => l.trim().split(","));

// Exemple concret pour chaque règle générique
function sample(source) {
  return source.replace("(.*)", "exemple/test");
}

// Suit les redirections et renvoie { status, finalPath, hops }
async function follow(url) {
  let current = url;
  for (let hops = 0; hops < 6; hops++) {
    const res = await fetch(current, { redirect: "manual" });
    const loc = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && loc) {
      current = new URL(loc, current).href;
      continue;
    }
    return { status: res.status, finalPath: new URL(current).pathname, hops };
  }
  return { status: "boucle", finalPath: "", hops: 6 };
}

async function main() {
  let errors = 0;
  for (const [source, target] of rows) {
    // Langue EN désactivée dans Webflow : ces lignes ne sont pas testables pour l'instant
    if (source.startsWith("/en/")) {
      console.log(`--- ${source} (EN désactivé, ignoré)`);
      continue;
    }
    const src = sample(source);
    for (const variant of [src, src.endsWith(".pdf") || src.endsWith(".xml") || src.endsWith(".php") ? null : src + "/"]) {
      if (!variant) continue;
      const r = await follow(BASE + variant);
      const ok = r.status === 200 && r.finalPath.replace(/\/$/, "") === target.replace(/\/$/, "");
      if (!ok) errors++;
      console.log(`${ok ? "OK " : "ERR"} ${variant} -> ${r.finalPath} (${r.status}, ${r.hops} saut${r.hops > 1 ? "s" : ""})${ok ? "" : `  attendu : ${target}`}`);
    }
  }
  console.log(`\n${rows.length} redirections testées sur ${BASE} : ${errors ? errors + " erreur(s)" : "tout est bon"}`);
  process.exit(errors ? 1 : 0);
}

main();
